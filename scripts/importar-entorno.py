#!/usr/bin/env python3
"""Importa el entorno real de un lugar de `src/data/geografia.json` en metros locales (Three.js).

Combina:
  - Catastro (WFS INSPIRE `BU:Building`): huellas reales de edificios y número de plantas.
  - OpenStreetMap (Overpass API): calles, escalinatas, gasolineras, monumentos y comercios.
  - IGN (WCS MDT / fichero ArcGrid `--mdt`): malla de elevación real del terreno.
  - Google Maps Places API (opcional con `--google-key` o `GOOGLE_MAPS_API_KEY`): POIs reales.

Uso:
  python3 scripts/importar-entorno.py risco-san-nicolas --radio 140
  python3 scripts/importar-entorno.py triana --radio 120 --salida src/data/entornos/triana.json
"""
from __future__ import annotations

import argparse
import json
import math
import os
import ssl
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
GEOGRAFIA = ROOT / "src/data/geografia.json"
SALIDA_DIR = ROOT / "src/data/entornos"
USER_AGENT = "CanaryQuest-Entorno/1.0 (+https://github.com/erseco/canaryquest)"


def buscar_lugar(slug: str) -> tuple[str, float, float]:
    datos = json.loads(GEOGRAFIA.read_text(encoding="utf-8"))
    for isla, lugares in datos.items():
        if slug in lugares:
            lon, lat = lugares[slug]
            return isla, float(lon), float(lat)
    raise SystemExit(f"No se encontró '{slug}' en {GEOGRAFIA}")


def proyectar(lon: float, lat: float, lon0: float, lat0: float) -> list[float]:
    """Proyecta WGS84 a metros locales de Three.js (+x este, -z norte)."""
    x = (lon - lon0) * 111320.0 * math.cos(math.radians(lat0))
    z = -(lat - lat0) * 110540.0
    return [round(x, 2), round(z, 2)]


def bbox_desde_radio(lon0: float, lat0: float, radio_m: float) -> tuple[float, float, float, float]:
    dlat = radio_m / 110540.0
    dlon = radio_m / (111320.0 * math.cos(math.radians(lat0)))
    return (lat0 - dlat, lon0 - dlon, lat0 + dlat, lon0 + dlon)


def peticion(url: str, data: bytes | None = None, timeout: int = 25) -> bytes:
    req = urllib.request.Request(url, data=data, headers={"User-Agent": USER_AGENT})
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
        return resp.read()


def consultar_overpass(
    bbox: tuple[float, float, float, float],
    lon0: float,
    lat0: float,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    s, o, n, e = bbox
    query = f"""
    [out:json][timeout:12];
    (
      way["highway"]({s},{o},{n},{e});
      node["name"][~"^(amenity|historic|shop|tourism)$"~"."]({s},{o},{n},{e});
      way["name"][~"^(amenity|historic|shop|tourism)$"~"."]({s},{o},{n},{e});
    );
    out body;
    >;
    out skel qt;
    """
    cuerpo = urllib.parse.urlencode({"data": query}).encode("utf-8")
    crudo: dict[str, Any] | None = None
    for endpoint in (
        "https://overpass.private.coffee/api/interpreter",
        "https://overpass-api.de/api/interpreter",
        "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    ):
        try:
            raw = peticion(endpoint, data=cuerpo, timeout=12)
            crudo = json.loads(raw.decode("utf-8"))
            break
        except Exception as exc:
            print(f"[OSM] Aviso en {endpoint}: {exc}", file=sys.stderr)
    if not crudo:
        return [], [], []

    nodos: dict[int, tuple[float, float]] = {}
    vias: list[dict[str, Any]] = []
    edificios_osm: list[dict[str, Any]] = []
    pois: list[dict[str, Any]] = []

    for el in crudo.get("elements", []):
        if el["type"] == "node":
            nodos[el["id"]] = (el["lon"], el["lat"])
            tags = el.get("tags", {})
            if "name" in tags and any(k in tags for k in ("amenity", "historic", "shop", "tourism", "leisure")):
                x, z = proyectar(el["lon"], el["lat"], lon0, lat0)
                tipo = (
                    tags.get("amenity")
                    or tags.get("historic")
                    or tags.get("shop")
                    or tags.get("tourism")
                    or tags.get("leisure")
                    or "poi"
                )
                pois.append({"nombre": tags["name"], "tipo": tipo, "x": x, "z": z, "fuente": "osm"})

    for el in crudo.get("elements", []):
        if el["type"] != "way":
            continue
        tags = el.get("tags", {})
        pts = [proyectar(*nodos[nid], lon0, lat0) for nid in el.get("nodes", []) if nid in nodos]
        if len(pts) < 2:
            continue
        if "highway" in tags:
            vias.append(
                {
                    "nombre": tags.get("name", ""),
                    "tipo": tags["highway"],
                    "puntos": pts,
                }
            )
        elif "building" in tags and len(pts) >= 3:
            plantas = 1
            if "building:levels" in tags:
                try:
                    plantas = max(1, int(float(tags["building:levels"])))
                except ValueError:
                    plantas = 1
            edificios_osm.append(
                {
                    "poligono": pts[:-1] if pts[0] == pts[-1] else pts,
                    "plantas": plantas,
                    "altura": round(plantas * 3.1, 1),
                    "uso": tags.get("building", "yes"),
                    "nombre": tags.get("name", ""),
                    "fuente": "osm",
                }
            )
        elif "name" in tags and any(k in tags for k in ("amenity", "historic", "shop", "tourism")):
            cx = round(sum(p[0] for p in pts) / len(pts), 2)
            cz = round(sum(p[1] for p in pts) / len(pts), 2)
            tipo = tags.get("amenity") or tags.get("historic") or tags.get("shop") or tags.get("tourism") or "poi"
            pois.append({"nombre": tags["name"], "tipo": tipo, "x": cx, "z": cz, "fuente": "osm"})

    return vias, edificios_osm, pois


def consultar_catastro(
    bbox: tuple[float, float, float, float],
    lon0: float,
    lat0: float,
) -> list[dict[str, Any]]:
    """Consulta edificios reales (polígono + plantas) al WFS INSPIRE del Catastro."""
    s, o, n, e = bbox
    # En WFS 2.0.0 con EPSG:4326 el orden de ejes es lat,lon; si no devuelve nodos probamos lon,lat.
    urls = [
        f"https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&version=2.0.0&request=GetFeature&Typenames=BU:Building&SRSNAME=EPSG:4326&bbox={s},{o},{n},{e},EPSG:4326",
        f"http://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&version=2.0.0&request=GetFeature&Typenames=BU:Building&SRSNAME=EPSG:4326&bbox={o},{s},{e},{n}",
    ]
    xml_bytes: bytes | None = None
    for url in urls:
        try:
            raw = peticion(url, timeout=30)
            if b"Building" in raw:
                xml_bytes = raw
                break
        except Exception as exc:
            print(f"[Catastro] Aviso en {url}: {exc}", file=sys.stderr)
    if not xml_bytes:
        return []

    root = ET.fromstring(xml_bytes)
    edificios: list[dict[str, Any]] = []
    for bld in root.iter():
        if not bld.tag.endswith("}Building") and bld.tag != "Building":
            continue
        plantas = 1
        uso = "residential"
        pos_list_txt = ""
        for elem in bld.iter():
            tag = elem.tag.split("}")[-1]
            if tag == "numberOfFloorsAboveGround" and elem.text:
                try:
                    plantas = max(1, int(elem.text.strip()))
                except ValueError:
                    pass
            elif tag == "currentUse" and elem.text:
                uso = elem.text.strip()
            elif tag == "posList" and elem.text and not pos_list_txt:
                pos_list_txt = elem.text.strip()
        if not pos_list_txt:
            continue
        nums = [float(v) for v in pos_list_txt.split()]
        if len(nums) < 6:
            continue
        # Detectar si el par es (lat, lon) o (lon, lat) comparando con lat0/lon0
        p0, p1 = nums[0], nums[1]
        lat_primero = abs(p0 - lat0) < abs(p0 - lon0)
        poligono: list[list[float]] = []
        for i in range(0, len(nums) - 1, 2):
            lat, lon = (nums[i], nums[i + 1]) if lat_primero else (nums[i + 1], nums[i])
            poligono.append(proyectar(lon, lat, lon0, lat0))
        if len(poligono) >= 3 and poligono[0] == poligono[-1]:
            poligono = poligono[:-1]
        if len(poligono) >= 3:
            edificios.append(
                {
                    "poligono": poligono,
                    "plantas": plantas,
                    "altura": round(plantas * 3.1, 1),
                    "uso": uso,
                    "fuente": "catastro",
                }
            )
    return edificios


def consultar_ign_elevacion(
    bbox: tuple[float, float, float, float],
    lon0: float,
    lat0: float,
) -> dict[str, Any] | None:
    """Consulta una malla de elevación al servicio WCS INSPIRE MDT del IGN (o devuelve None si no es GML)."""
    s, o, n, e = bbox
    url = (
        "https://servicios.idee.es/wcs-inspire/mdt"
        "?service=WCS&version=2.0.1&request=GetCoverage"
        "&CoverageId=Elevacion4258_5"
        f"&subset=Long({o},{e})&subset=Lat({s},{n})"
        "&format=application/gml+xml"
    )
    try:
        raw = peticion(url, timeout=25)
        if b"tupleList" not in raw and b"DataBlock" not in raw:
            return None
        root = ET.fromstring(raw)
        valores_txt = ""
        low = high = None
        for elem in root.iter():
            tag = elem.tag.split("}")[-1]
            if tag == "low" and elem.text:
                low = [int(v) for v in elem.text.split()]
            elif tag == "high" and elem.text:
                high = [int(v) for v in elem.text.split()]
            elif tag == "tupleList" and elem.text:
                valores_txt = elem.text.strip()
        if not valores_txt or not low or not high:
            return None
        cols = high[0] - low[0] + 1
        filas = high[1] - low[1] + 1
        nums = [round(float(v), 2) for v in valores_txt.replace(",", " ").split()]
        if len(nums) < cols * filas:
            return None
        cotas = [nums[r * cols : (r + 1) * cols] for r in range(filas)]
        min_x, max_z = proyectar(o, s, lon0, lat0)
        max_x, min_z = proyectar(e, n, lon0, lat0)
        return {
            "fuente": "ign-wcs-mdt05",
            "x_min": min_x,
            "x_max": max_x,
            "z_min": min_z,
            "z_max": max_z,
            "filas": filas,
            "columnas": cols,
            "cotas": cotas,
        }
    except Exception as exc:
        print(f"[IGN WCS] Aviso: {exc}", file=sys.stderr)
        return None


def consultar_google_places(
    lon0: float,
    lat0: float,
    radio_m: float,
    api_key: str,
) -> list[dict[str, Any]]:
    """Consulta POIs cercanos en Google Places API (opcional, requiere API key)."""
    url = (
        "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
        f"?location={lat0},{lon0}&radius={int(radio_m)}&language=es&key={urllib.parse.quote(api_key)}"
    )
    try:
        raw = peticion(url, timeout=20)
        data = json.loads(raw.decode("utf-8"))
    except Exception as exc:
        print(f"[Google Places] Aviso: {exc}", file=sys.stderr)
        return []
    pois: list[dict[str, Any]] = []
    for res in data.get("results", []):
        loc = res.get("geometry", {}).get("location")
        if not loc:
            continue
        x, z = proyectar(float(loc["lng"]), float(loc["lat"]), lon0, lat0)
        tipos = res.get("types", [])
        pois.append(
            {
                "nombre": res.get("name", ""),
                "tipo": tipos[0] if tipos else "place",
                "x": x,
                "z": z,
                "fuente": "google-places",
            }
        )
    return pois


def main() -> None:
    parser = argparse.ArgumentParser(description="Importa entorno real (Catastro + IGN + OSM + Google opcional).")
    parser.add_argument("lugar", help="Clave del lugar en src/data/geografia.json (p. ej. risco-san-nicolas)")
    parser.add_argument("--radio", type=float, default=140.0, help="Radio en metros alrededor del centro (defecto: 140)")
    parser.add_argument("--google-key", default=os.environ.get("GOOGLE_MAPS_API_KEY", ""), help="API key de Google Maps Places (opcional)")
    parser.add_argument("--salida", help="Ruta del JSON de salida (por defecto src/data/entornos/<lugar>.json)")
    args = parser.parse_args()

    isla, lon0, lat0 = buscar_lugar(args.lugar)
    bbox = bbox_desde_radio(lon0, lat0, args.radio)
    print(f"Importando '{args.lugar}' ({isla}) en [{lon0}, {lat0}] con radio {args.radio} m...")

    vias, edificios_osm, pois_osm = consultar_overpass(bbox, lon0, lat0)
    edificios_catastro = consultar_catastro(bbox, lon0, lat0)
    terreno = consultar_ign_elevacion(bbox, lon0, lat0)
    pois_google = consultar_google_places(lon0, lat0, args.radio, args.google_key) if args.google_key else []

    edificios = edificios_catastro if edificios_catastro else edificios_osm
    fuentes = []
    if vias or pois_osm or edificios_osm:
        fuentes.append("openstreetmap")
    if edificios_catastro:
        fuentes.append("catastro-inspire")
    if terreno:
        fuentes.append("ign-mdt05")
    if pois_google:
        fuentes.append("google-places")

    resultado = {
        "lugar": args.lugar,
        "isla": isla,
        "centro": {"lon": lon0, "lat": lat0},
        "radio": args.radio,
        "fuentes": fuentes,
        "vias": vias,
        "edificios": edificios,
        "pois": pois_osm + pois_google,
        "terreno": terreno,
    }

    destino = Path(args.salida) if args.salida else SALIDA_DIR / f"{args.lugar}.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(resultado, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Guardado en {destino}: {len(vias)} vías, {len(edificios)} edificios "
        f"({len(edificios_catastro)} de Catastro, {len(edificios_osm)} de OSM), "
        f"{len(resultado['pois'])} POIs, terreno={'sí' if terreno else 'no'}."
    )


if __name__ == "__main__":
    main()

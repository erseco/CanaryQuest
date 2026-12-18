import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { playaMogan } from '../src/puerto/sitios/mogan';
import { alturaPaseo, transitable } from '../src/puerto/paseo';
import { ALTO_MAR, FUNDIDO, perfilMarino, pintarOceano, SEMIARCO_MAR, SOLAPE_COSTA } from '../src/puerto/horizonte';
import { huellaCosta, mecerBarcos, NIVEL_MAR } from '../src/puerto/oleaje';

describe('Oleaje de los puertos', () => {
  it('distingue la costa, las rocas instanciadas y el casco de una embarcación', () => {
    const exterior = new T.Group(), barco = new T.Group();
    const material = new T.MeshStandardMaterial();
    const caja = new T.BoxGeometry(2, 1, 2);
    const muelle = new T.Mesh(caja, material);
    muelle.position.set(-1, NIVEL_MAR, 0);
    const roca = new T.InstancedMesh(caja, material, 1);
    roca.setMatrixAt(0, new T.Matrix4().makeTranslation(1, NIVEL_MAR, 8));
    const techo = new T.Mesh(caja, material);
    techo.position.set(1, 3, -8);
    const casco = new T.Mesh(caja, material);
    casco.position.x = -1;
    barco.add(casco);
    barco.position.set(8, NIVEL_MAR, 0);
    exterior.add(muelle, roca, techo, barco);
    const mapa = huellaCosta(exterior, [barco]);
    const { data, width } = mapa.image;
    if (!data) throw new Error('Falta el mapa de la costa');
    const medir = (x: number, z: number, canal: number) => {
      const px = Math.floor(width * (0.5 + x / 108)), pz = Math.floor(width * (0.5 + z / 108));
      return data[2 * (pz * width + px) + canal];
    };

    expect(medir(0, 0, 0)).toBe(255);
    expect(medir(0, 0, 1)).toBe(0);
    expect(medir(0, 8, 0)).toBe(255);
    expect(medir(0, -8, 0)).toBe(0);
    expect(medir(8, 0, 1)).toBe(255);
    expect(medir(8, 0, 0)).toBe(0);
    expect(medir(1, 0, 0)).toBeGreaterThan(medir(2, 0, 0));
    expect(medir(4.5, 0, 0)).toBe(0);
    expect(data.byteLength).toBeLessThanOrEqual(512 * 1024);
    mapa.dispose();
    caja.dispose();
    material.dispose();
    roca.dispose();
  });

  it('ajusta la arena al paseo y deja libre el último paso entre las escolleras', () => {
    const esfera = new T.IcosahedronGeometry(1, 0);
    const roca = new T.Mesh(esfera, new T.MeshBasicMaterial());
    const playa = playaMogan({
      formas: { esfera, caja: esfera, poste: esfera, piramide: esfera },
      pieza(_g, _color, x, y, z, w, h, d, rx, ry) {
        roca.position.set(x, y, z);
        roca.scale.set(w, h, d);
        roca.rotation.set(rx ?? 0, ry ?? 0, 0);
        const b = new T.Box3().setFromObject(roca, true).expandByScalar(0.23);
        if (b.min.z > 4.85) return;
        expect(b.max.x < -30.4 || b.min.x > -15).toBe(true);
      },
    });
    const pos = playa.getAttribute('position');
    const normal = playa.getAttribute('normal');
    let puntos = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      if (!transitable(x, z)) continue;
      expect(pos.getY(i)).toBeCloseTo(alturaPaseo(x, z), 5);
      expect(normal.getY(i)).toBeGreaterThan(0.9);
      puntos++;
    }
    expect(puntos).toBeGreaterThan(500);
    esfera.dispose();
    roca.material.dispose();
    playa.dispose();
  });

  it('conserva amarre y rumbo, desincroniza los cascos y permite detener el balanceo', () => {
    const a = new T.Group(), b = new T.Group();
    a.position.set(-5.25, 0, 6.76);
    b.position.set(7.25, 0, 6);
    b.userData.rumbo = 0;
    mecerBarcos([a, b], 2.4, false);
    expect(a.position.y).not.toBeCloseTo(b.position.y, 3);
    expect(a.rotation.x).not.toBe(0);
    expect(b.rotation.y).toBe(0);
    expect(a.position.x).toBe(-5.25);
    expect(a.position.z).toBe(6.76);
    mecerBarcos([a, b], 11, true);
    const antes = a.position.clone();
    mecerBarcos([a, b], 24, true);
    expect(a.position.equals(antes)).toBe(true);
    expect(a.rotation.x).toBe(0);
    expect(a.rotation.z).toBe(0);
    expect(b.rotation.y).toBe(0);
  });
});

it('mantiene la espuma en los dos extremos de El Golfo sin ampliar la textura', () => {
  const costa = new T.Group(), piedra = new T.BoxGeometry(2, 1, 2), m = new T.MeshStandardMaterial();
  for (const x of [-80, 80]) {
    const bloque = new T.Mesh(piedra, m);
    bloque.position.set(x, NIVEL_MAR, 0);
    costa.add(bloque);
  }
  const mapa = huellaCosta(costa, [], 216);
  const { data, width } = mapa.image;
  if (!data) throw new Error('Falta el mapa de la costa de El Golfo');
  expect(data.byteLength).toBeLessThanOrEqual(512 * 1024);
  for (const x of [-81, 81]) {
    const i = Math.floor(width * (0.5 + x / 216));
    expect(data[width * width + i * 2]).toBe(255);
  }
  mapa.dispose();
  piedra.dispose();
  m.dispose();
});

it('el cielo ya es opaco cuando se acaba la panorámica de tierra', () => {
  const arco = 2 * (SEMIARCO_MAR + SOLAPE_COSTA);
  // Margen para la interpolación de dos texeles en el ángulo de unión.
  expect(FUNDIDO).toBeGreaterThan(0);
  expect(arco * (FUNDIDO + 2 / 256)).toBeLessThan(SOLAPE_COSTA);
});

it('funde el oleaje con el tono del lienzo a la altura del agua en cada costa', () => {
  const paradas: [number, string][] = [];
  pintarOceano({
    canvas: { height: 256, width: 256 },
    createLinearGradient: () => ({ addColorStop: (y: number, color: string) => paradas.push([y, color]) }),
    fillRect() {},
  } as unknown as CanvasRenderingContext2D);
  for (const [altura, escala] of [[15, 1], [24, 1.6], [20.2, 1.6], [22, 1.6], [4, 1.6]]) {
    const { centro, azul, radio } = perfilMarino(altura, escala, NIVEL_MAR);
    const y = 0.5 + (centro - NIVEL_MAR) / (escala * ALTO_MAR);
    const i = paradas.findIndex(([fila]) => fila > y);
    const [y0, a] = paradas[i - 1], [y1, b] = paradas[i];
    const c = new T.Color(a).convertLinearToSRGB();
    c.lerp(new T.Color(b).convertLinearToSRGB(), (y - y0) / (y1 - y0));
    expect(c.b).toBeGreaterThan(c.r);
    expect(azul.getHex()).toBe(c.convertSRGBToLinear().getHex());
    expect(radio).toBeLessThan(50 * escala);
  }
});

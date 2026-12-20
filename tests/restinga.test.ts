import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { puntoCarta } from '../src/data/islas';
import { PUEBLOS } from '../src/data/pueblos';
import { DISTANCIA_INICIAL, mirarDetalle, seguirPaseo } from '../src/puerto/encuadre';
import { alturaPaseo, inicio, rutaPuerto, tocarPaseo, transitable, umbral } from '../src/puerto/paseo';
import {
  BAJADA, BAJADAS, BRAZOS, CANTIL, CODOS, CORONA, COTA_ARENA, EJE, FLOTANTE, LAVAPIES,
  BAJIO, MADERA, MUELLE, ORIENTE, ORILLA, PANCHO, PIE, PUENTE, SENDA, VALLAS, bordeVereda, cotaArena, sobreRejilla,
} from '../src/puerto/sitios/restinga-plano';
import { cotaRestinga } from '../src/puerto/sitios/malpaisRestinga';

const puerto = PUEBLOS['la-restinga'];

describe('La Restinga vista desde el dique', () => {
  it('sitúa la marca de la carta en el puerto, junto a la estación LRES del IGN', () => {
    const p = puntoCarta(-(17 + 58 / 60 + 44.83551 / 3600), 27 + 38 / 60 + 26.44761 / 3600);
    const marca = SITIOS['la-restinga'].carta;
    expect(Math.hypot(marca.x - p.x, marca.y - p.y)).toBeLessThan(0.01);
  });

  it('abre la bahía al sur y deja el borde del cono por encima de la depresión central', () => {
    expect(cotaRestinga(0, 14)).toBeLessThan(-0.84);
    expect(cotaRestinga(-6, -59)).toBeGreaterThan(cotaRestinga(-5, -54));
    expect(cotaRestinga(-6, -59)).toBeGreaterThan(cotaRestinga(27, -38));
    expect(cotaRestinga(-6, -59)).toBeGreaterThan(cotaRestinga(-6, -22) + 10);
  });

  it('enmarca al viajero y el labio del cráter tanto en vertical como en apaisado', () => {
    const dique = puerto.rincones.find(p => p.x === -21 && p.z === 28)!;
    const pos = new Vector3(dique.x, 0, dique.z);
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
      const camara = new PerspectiveCamera(37, w / h, 0.5, 175);
      seguirPaseo(camara, pos.clone(), pos, puerto.plano, dique.vista!, DISTANCIA_INICIAL, h, 0.05);
      camara.updateMatrixWorld();
      const pico = new Vector3(-6, cotaRestinga(-6, -59), -59).project(camara);
      expect(Math.abs(pico.x)).toBeLessThan(0.25);
      expect(pico.y).toBeLessThan(0.94);
      expect(pico.y).toBeGreaterThan(0.4);
      expect(pos.clone().project(camara).y).toBeGreaterThan(-0.45);
    }
  });
});

describe('Paseo del espaldón', () => {
  const id = 'la-restinga';
  it('sube por cualquiera de los dos pies y mantiene el camino de servicio', () => {
    const arriba = { x: 6, z: EJE };
    expect(alturaPaseo(arriba.x, arriba.z, id)).toBeCloseTo(CORONA);
    for (const x of [-19, 31]) {
      expect(alturaPaseo(x, EJE, id)).toBeCloseTo(CORONA / 2);
      expect(alturaPaseo(x, 28, id)).toBe(0);
      expect(transitable(x, 29.2, id)).toBe(false);
    }
    for (const x of [-23, 35]) {
      const ruta = rutaPuerto({ x, z: 28 }, arriba, id);
      expect(ruta.at(-1)).toEqual(arriba);
      expect(ruta.some(p => p.z >= 29.9 && Math.abs(p.x - x) <= 1.1)).toBe(true);
    }
    for (const p of puerto.rincones) expect(rutaPuerto(inicio(id), p, id).at(-1)).toEqual(p);
  });

  it('atraviesa un peldaño oculto al pulsar en la calzada que se ve detrás', () => {
    const origen = new Vector3(-19, 5, 38), fin = new Vector3(-19, 0, 28);
    const dir = fin.clone().sub(origen).normalize();
    const escalon = tocarPaseo(origen, dir, id, 100);
    expect(escalon?.z).toBeCloseTo(30.44);
    const calzada = tocarPaseo(origen, dir, id, 100, (_x, y) => y > 1);
    expect(calzada?.z).toBeCloseTo(28);
  });
});

describe('Las dos entradas y los tres brazos del pantalán', () => {
  const id = 'la-restinga';
  const altura = (x: number, z: number) => alturaPaseo(x, z, id);

  it('une ambos muelles sin obligar a volver a la avenida ni atravesar la dársena', () => {
    const puntos = [{ x: -18, z: 16.6 }, { x: ORIENTE, z: 5.5 }, ...BRAZOS.map(b => ({ x: b.x, z: b.fin }))];
    expect(BRAZOS).toHaveLength(3);
    for (const agua of [-16, -10.5, -2.72]) expect(transitable(agua, 15, id)).toBe(false);
    for (const a of puntos) for (const b of puntos) {
      if (a === b) continue;
      const ruta = rutaPuerto(a, b, id);
      expect(ruta.at(-1)).toEqual(b);
      expect(ruta.every(p => p.z > 5)).toBe(true);
      let previo = a, y = altura(a.x, a.z);
      for (const p of ruta) {
        const n = Math.ceil(25 * Math.hypot(p.x - previo.x, p.z - previo.z));
        for (let i = 1; i <= n; i++) {
          const x = previo.x + (p.x - previo.x) * i / n, z = previo.z + (p.z - previo.z) * i / n;
          const h = altura(x, z);
          if (!transitable(x, z, id) || Math.abs(h - y) > 0.013) throw new Error('Discontinuidad en ' + x + ', ' + z);
          y = h;
        }
        previo = p;
      }
    }
  });

  it('la altura de las pasarelas coincide con la que recibe el puntero', () => {
    const dir = new Vector3(0, -1, 0);
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      for (const [x, z] of [[ORIENTE, CANTIL + (BAJADA - CANTIL) * t], [MUELLE + (PUENTE - MUELLE) * t, CODOS.z]]) {
        expect(altura(x, z)).toBeCloseTo(FLOTANTE * t, 5);
        const toque = tocarPaseo(new Vector3(x, 6, z), dir, id, 10);
        expect(toque?.distancia).toBeCloseTo(6 - FLOTANTE * t, 5);
      }
    }
  });

  it('al mirar hacia el pueblo se ven las tablas por encima del espaldón', () => {
    for (const { x, fin } of BRAZOS) for (const [w, h] of [[320, 568], [844, 390], [1440, 900]]) {
      const pos = new Vector3(x, FLOTANTE, fin);
      const camara = new PerspectiveCamera(37, w / h, 0.5, 175);
      seguirPaseo(camara, pos.clone(), pos, puerto.plano, 0, DISTANCIA_INICIAL, h, 0.05);
      const y = FLOTANTE + (camara.position.y - FLOTANTE) * (EJE - fin) / (camara.position.z - fin);
      expect(y).toBeGreaterThan(CORONA + 1);
    }
  });
});

describe('Orilla de arena negra de La Restinga', () => {
  const id = 'la-restinga';
  it('solo deja bajar por la rampa y las dos escaleras, sin atravesar el muro', () => {
    expect(BAJADAS.filter(b => b.escalones)).toHaveLength(2);
    expect(BAJADAS.filter(b => !b.escalones)).toHaveLength(1);
    for (const { x } of BAJADAS) {
      for (let i = 0; i <= 30; i++) {
        const z = MADERA + (PIE - MADERA) * i / 30;
        expect(transitable(x, z, id)).toBe(true);
        expect(alturaPaseo(x, z, id)).toBeCloseTo(COTA_ARENA * i / 30);
      }
      const partida = { x, z: 3.91 }, destino = { x, z: 6.18 };
      expect(rutaPuerto(partida, destino, id)).toEqual([destino]);
      expect(rutaPuerto(destino, partida, id)).toEqual([partida]);
    }
    for (const x of [5.6, LAVAPIES.x]) expect(transitable(x, 5.3, id)).toBe(false);
  });

  it('da el último paso hasta la rejilla incluso si ya aparece el botón', () => {
    const destino = puerto.rincones.find(r => r.x === LAVAPIES.x && r.z === LAVAPIES.z)!;
    expect(destino.pisar).toBe(true);
    for (const desde of [{ x: 8.9664, z: 5.8241 }, { x: 10.27, z: 6.24 }, { x: 9.69, z: 6.72 }]) {
      expect(Math.hypot(desde.x - destino.x, desde.z - destino.z)).toBeLessThan(1.12);
      expect(sobreRejilla(desde.x, desde.z)).toBe(false);
      expect(rutaPuerto(desde, destino, id)).toEqual([destino]);
    }
    expect(sobreRejilla(destino.x, destino.z)).toBe(true);
    expect(sobreRejilla(destino.x - .56, destino.z + .43)).toBe(true);
  });

  it('encuadra el grifo, las botas y el pulsador al girar sin perder la descarga bajo el texto', () => {
    const r = puerto.rincones.find(s => s.detalle?.tema === 'lavapies')!;
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
      const camara = new PerspectiveCamera(37, w / h, .5, 175);
      for (let i = 0; i < 16; i++) {
        mirarDetalle(camara, r.detalle!, r.vista! + i * Math.PI / 8, DISTANCIA_INICIAL);
        camara.updateMatrixWorld();
        for (const [x, y, z] of [[9.14, .23, 5.72], [9.56, -.45, 6.24], [9.69, 1.12, 5.61], [9.69, .99, 6.24]]) {
          const p = new Vector3(x, y, z).project(camara);
          expect(Math.abs(p.x)).toBeLessThan(.78);
          expect(p.y).toBeGreaterThan(-.41);
          expect(p.y).toBeLessThan(.84);
        }
      }
    }
  });

  it('se recorre toda la playa y se puede regresar al lavapiés por la arena', () => {
    for (const x of [3.1, 5.3, 8, 10.6, 12.6]) {
      for (const z of [PIE + 0.1, 6.5, 7.38, ORILLA]) {
        expect(transitable(x, z, id)).toBe(true);
        expect(alturaPaseo(x, z, id)).toBeCloseTo(cotaArena(z));
        expect(rutaPuerto({ x, z }, LAVAPIES, id)).toEqual([LAVAPIES]);
      }
      expect(transitable(x, ORILLA + 0.1, id)).toBe(false);
    }
    expect(cotaArena(ORILLA)).toBeGreaterThan(-0.79);
  });
});

describe('La avenida de La Restinga', () => {
  const id = 'la-restinga';
  it('rodea el mobiliario y deja libres el paseo, el paso de peatones y las nueve puertas', () => {
    for (const [x0, z0, x1, z1] of VALLAS) {
      expect(transitable((x0 + x1) / 2, (z0 + z1) / 2, id)).toBe(false);
    }
    const este = { x: 12.8, z: 1.99 };
    expect(rutaPuerto({ x: -29.36, z: este.z }, este, id)).toEqual([este]);
    const muelle = { x: -18, z: 16.6 };
    expect(rutaPuerto({ x: muelle.x, z: -2.72 }, muelle, id)).toEqual([muelle]);
    for (const casa of puerto.casas) {
      const puerta = umbral(casa);
      expect(transitable(puerta.x, puerta.z, id)).toBe(true);
      expect(rutaPuerto(inicio(id), puerta, id).at(-1)).toEqual(puerta);
      expect(rutaPuerto(puerta, inicio(id), id).at(-1)).toEqual(inicio(id));
    }
  });

  it('una pulsación en la cofradía desde el vial queda por encima de la baranda', () => {
    const casa = puerto.casas.find(c => c.z > 0)!;
    const puerta = new Vector3(casa.x, 0.969, casa.z + casa.fondo / 2);
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
      const camara = new PerspectiveCamera(37, w / h, 0.5, 175);
      const pos = new Vector3(casa.x, 0, 27.99);
      seguirPaseo(camara, pos.clone(), pos, puerto.plano, -0.18, DISTANCIA_INICIAL, h, 0.05);
      const d = camara.position.clone().sub(puerta);
      expect(puerta.y + d.y * (EJE - 1.12 - puerta.z) / d.z).toBeGreaterThan(CORONA + 0.72);
    }
  });
});

describe('La plaza y la vereda junto al muelle', () => {
  const id = 'la-restinga';
  it('baja en la plaza, cruza la colada y sube al muelle sin pisar el agua', () => {
    const { oeste, este, z, inicio, pie, y } = BAJIO;
    for (let i = 0; i <= 100; i++) {
      const t = i / 100, x = oeste + (este - oeste) * t;
      expect(transitable(x, bordeVereda(x), id)).toBe(true);
      expect(alturaPaseo(x, bordeVereda(x), id)).toBeCloseTo(y);
      expect(alturaPaseo(oeste, inicio + (pie - inicio) * t, id)).toBeCloseTo(y * t, 2);
      expect(alturaPaseo(este - (este + 19) * t, z, id)).toBeCloseTo(y * (1 - t), 2);
    }
    const salida = { x: oeste, z: 6.61 }, muelle = { x: -18, z };
    expect(transitable(PANCHO.x, PANCHO.z, id)).toBe(false);
    expect(transitable(SENDA.x, SENDA.z + 1, id)).toBe(false);
    for (const extremo of [salida, muelle]) {
      const ida = rutaPuerto(extremo, SENDA, id), vuelta = rutaPuerto(SENDA, extremo, id);
      expect(ida.at(-1)).toEqual(SENDA);
      expect(vuelta.at(-1)).toEqual(extremo);
      expect([...ida, ...vuelta].every(p => p.z > 6)).toBe(true);
    }
  });

  it('encuadra el labio y la cola en el primer plano, incluso en un teléfono vertical', () => {
    const plaza = puerto.rincones.find(p => p.detalle)!;
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
      const camara = new PerspectiveCamera(37, w / h, 0.5, 175);
      for (const [angulo, x, y, z] of [[plaza.vista!, 0.16, -0.154, -1.02], [0.656, -0.14, 0, 1.147]]) {
        mirarDetalle(camara, plaza.detalle!, angulo, DISTANCIA_INICIAL);
        camara.updateMatrixWorld();
        const punto = new Vector3(PANCHO.x + x, plaza.detalle!.y + y, PANCHO.z + z).project(camara);
        expect(Math.abs(punto.x)).toBeLessThan(0.85);
        expect(Math.abs(punto.y)).toBeLessThan(0.53);
        expect(Math.abs(punto.z)).toBeLessThan(1);
      }
    }
  });
});

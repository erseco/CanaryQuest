import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { COMEDOR } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import {
  alturaInterior,
  enPuertaInterior,
  inicio,
  rutaPuerto,
  sueloInterior,
  transitable,
  umbral,
} from '../src/puerto/paseo';
import {
  BARRA,
  ESCALERA,
  escalera,
  MESAS,
  PORCHE,
  proyectarComedor,
  PUERTA_PENA,
  RELLANO,
  rutaComedor,
  sueloComedor,
} from '../src/puerto/pena/comedor-plano';
import { camaraSala } from '../src/puerto/pena/comedor-camara';
import { MAR } from '../src/puerto/pena/golfo';

const id = 'la-pena';
const casa = PUEBLOS[id].casas.find(c => c.interior === 'comedor')!;
const salida = { x: 0, z: 2.673 };
const entrada = { x: 0, z: 2.25 };

describe('El salón bajo la terraza del Mirador de La Peña', () => {
  it('conecta la puerta de cristal y los dos niveles del paseo en ambos sentidos', () => {
    expect(umbral(casa)).toEqual(PUERTA_PENA);
    expect(transitable(PUERTA_PENA.x, PUERTA_PENA.z, id)).toBe(true);
    for (const a of [inicio(id), ...PUEBLOS[id].rincones]) {
      expect(rutaPuerto(a, PUERTA_PENA, id).at(-1)).toEqual(PUERTA_PENA);
      expect(rutaPuerto(PUERTA_PENA, a, id).at(-1)).toEqual(a);
    }
    expect(enPuertaInterior(salida.x, salida.z)).toBe(true);
    expect(enPuertaInterior(entrada.x, entrada.z)).toBe(false);
  });

  it('desciende peldaño a peldaño y apoya al viajero a la altura de cada huella', () => {
    expect(PORCHE).toBeCloseTo(3.276);
    expect(escalera(entrada.z)).toBe(PORCHE);
    for (let i = 0; i < ESCALERA.n; i++) {
      const z = ESCALERA.inicio - (i + 0.5) * ESCALERA.huella;
      expect(alturaInterior(z, casa)).toBeCloseTo(PORCHE - (i + 0.5) * ESCALERA.salto);
      expect(sueloInterior(0, z, casa)).toBe(true);
      expect(sueloInterior(1.25, z, casa)).toBe(false);
    }
    expect(escalera(RELLANO)).toBe(0);
    expect(escalera(-12.112)).toBe(0);
  });

  it('llega a las seis paradas sin atravesar el pasamanos, los pilares ni la barra', () => {
    expect(COMEDOR.piezas.length).toBe(MESAS.length);
    const puntos = [entrada, salida, ...MESAS, { x: -7.13, z: -6.681 }, { x: 7.13, z: -6.921 }, { x: 1.689, z: -13.299 }];
    for (const a of puntos)
      for (const b of puntos) {
        const pasos = rutaComedor(a, b);
        expect(pasos.at(-1)).toEqual(b);
        let p = a;
        for (const q of pasos) {
          for (let i = 0; i <= 31; i++) {
            const x = p.x + ((q.x - p.x) * i) / 31,
              z = p.z + ((q.z - p.z) * i) / 31;
            if (!sueloInterior(x, z, casa)) throw new Error(JSON.stringify({ a, b, x, z }));
          }
          p = q;
        }
      }
    expect(rutaComedor(entrada, BARRA)).toEqual([]);
    expect(sueloComedor(-3.097, -8.843)).toBe(false);
    expect(sueloComedor(3.169, -10.274)).toBe(false);
    expect(sueloComedor(2.995, BARRA.z)).toBe(true);
    expect(sueloComedor(0, -14.351)).toBe(false);
  });

  it('proyecta cada toque al plano correcto incluso en las juntas entre escalera y suelo', () => {
    const ojo = new Vector3(0.683, 8.739, 3.8);
    for (const p of [entrada, { x: 0.31, z: ESCALERA.inicio }, { x: -0.652, z: RELLANO }, ...MESAS]) {
      const r = new Vector3(p.x, escalera(p.z), p.z).sub(ojo).normalize();
      const pie = proyectarComedor(ojo, r);
      expect(pie?.x).toBeCloseTo(p.x, 7);
      expect(pie?.z).toBeCloseTo(p.z, 7);
    }
    expect(proyectarComedor(ojo, new Vector3(0, 1, 0))).toBeUndefined();
    expect(proyectarComedor(new Vector3(5, 2, -9), new Vector3(0, -1, 0))).toBeUndefined();
  });

  it('deja la puerta y la cubierta de Puntagrande a la vista por encima de los diálogos', () => {
    const sala = camaraSala(),
      pos = new Vector3(MESAS[4].x, 0, MESAS[4].z);
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      sala.marco(cab, pie);
      for (const ang of [-0.38, 0, 0.38]) {
        sala.mirar(c, pos, ang, 18, 4, true, w, h);
        c.updateMatrixWorld(true);
        for (const [x, y, z] of [
          [-23.319, MAR + 1.93, -61.821],
          [-23.319, MAR + 3.517, -63.262],
          [-23.319, MAR + 1.31, -58.03],
        ]) {
          const q = new Vector3(x, y, z).project(c),
            py = (1 - q.y) * h * 0.5;
          expect(Math.abs(q.x)).toBeLessThan(1);
          expect(Math.abs(q.z)).toBeLessThan(1);
          expect(py).toBeGreaterThan(cab);
          expect(py).toBeLessThan(pie);
        }
      }
    }
  });
});

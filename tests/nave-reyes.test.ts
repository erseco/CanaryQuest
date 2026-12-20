import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { NAVE_REYES } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { rutaPuerto, transitable, sueloInterior, alturaInterior, umbral } from '../src/puerto/paseo';
import { desmontarPiezas } from '../src/puerto/piezas';
import {
  ESCALONES,
  FILAS,
  PIEZAS_REYES,
  UMBRAL_REYES,
  rutaReyes,
  sueloReyes,
  peldaños,
} from '../src/puerto/reyes/nave-plano';
import { camaraNave } from '../src/puerto/reyes/nave-camara';
import { montarReyes } from '../src/puerto/reyes/nave';

const id = 'los-reyes',
  ermita = PUEBLOS[id].casas[0];
describe('La nave y la capilla mayor de Los Reyes', () => {
  it('permite entrar desde cualquier parada del patio o la pista', () => {
    expect(ermita.interior).toBe('santuario');
    expect(umbral(ermita)).toEqual(UMBRAL_REYES);
    expect(transitable(0, UMBRAL_REYES.z, id)).toBe(true);
    for (const p of PUEBLOS[id].rincones) {
      expect(rutaPuerto(p, umbral(ermita), id).at(-1)).toMatchObject(UMBRAL_REYES);
      expect(rutaPuerto(umbral(ermita), p, id).at(-1)).toMatchObject({ x: p.x, z: p.z });
    }
  });
  it('rodea los bancos, se ciñe a las columnas y visita en cualquier orden las seis piezas', () => {
    expect(PIEZAS_REYES).toHaveLength(NAVE_REYES.piezas.length);
    for (const z of FILAS) {
      expect(sueloInterior(1.33, z, ermita)).toBe(false);
      expect(sueloReyes(-1.163, z)).toBe(false);
      expect(sueloReyes(0, z)).toBe(true);
    }
    expect(sueloInterior(-2, ESCALONES[0], ermita)).toBe(false);
    expect(rutaReyes({ x: 0, z: 2 }, { x: 1.415, z: FILAS[0] })).toEqual([]);
    const puntos = [
      { x: 0, z: 2.25 },
      { x: -2, z: 1.856 },
      { x: 2, z: -9.137 },
      { x: 1.69, z: -12.386 },
      { x: 0.51, z: 0 },
      ...PIEZAS_REYES,
    ];
    for (const a of puntos)
      for (const b of puntos) {
        const ruta = rutaReyes(a, b);
        expect(ruta.at(-1)).toBe(b);
        let p = a;
        for (const q of ruta) {
          const n = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) * 23);
          for (let j = 1; j <= n; j++) {
            const x = p.x + ((q.x - p.x) * j) / n,
              z = p.z + ((q.z - p.z) * j) / n;
            if (!sueloInterior(x, z, ermita)) throw Error(JSON.stringify({ a, b, p, q, x, z }));
          }
          p = q;
        }
      }
  });
  it('salva veinte centímetros en dos pasos y vuelve al mismo nivel', () => {
    for (const [j, z] of ESCALONES.entries()) {
      expect(alturaInterior(z + 0.111, ermita)).toBeCloseTo(j * 0.1);
      expect(alturaInterior(z, ermita)).toBeCloseTo(j * 0.1 + 0.05);
      expect(alturaInterior(z - 0.111, ermita)).toBeCloseTo((j + 1) * 0.1);
    }
    expect(peldaños(-12.31)).toBe(0.2);
    expect(peldaños(2.25)).toBe(0);
    expect(alturaInterior(-12, PUEBLOS['caleta-de-sebo'].casas[0])).toBe(0);
  });
  it('deja a la vista las tres coronas al subir y encaja la ventana y los querubines con el texto abierto', () => {
    const { marco, mirar } = camaraNave();
    const pos = new Vector3(0.435, 0.2, -12.216);
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [3840, 2160, 106, 1870],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      marco(cab, pie);
      for (const giro of [-0.297, 0, 0.297])
        for (const zoom of [21, 28.5, 33]) {
          for (const [i, pagina, x, y, z] of [
            [-1, 0, pos.x, pos.y, pos.z],
            [-1, 0, 0, 4.87, -15.19],
            [-1, 0, -1.429, 2.669, -15.167],
            [-1, 0, 1.429, 2.669, -15.167],
            [0, 1, 0, 3.051, -8.981],
            [1, 0, 0, 3.271, -10.717],
            [2, 0, -2.444, 3.565, -12.92],
            [2, 1, -0.401, 0.231, -12.892],
            [3, 0, -1.432, 2.824, -15.218],
            [3, 1, 1.033, 1.534, -15.161],
            [4, 0, 0, 4.731, -15.143],
            [4, 1, 0, 5.602, -15.245],
            [5, 0, 0.171, 2.759, -14.851],
            [5, 1, -0.397, 1.347, -14.917],
            [5, 1, 0.397, 1.347, -14.917],
          ]) {
            mirar(c, pos, giro, zoom, i, pagina === 1, w, h);
            c.updateMatrixWorld(true);
            const p = new Vector3(x, y, z).project(c),
              izq = Math.abs(p.x),
              py = (1 - p.y) * h * 0.5;
            if (izq >= 1 || Math.abs(p.z) >= 1 || py <= cab || py >= pie)
              throw Error(JSON.stringify({ i, pagina, w, h, giro, zoom, py, izq }));
          }
        }
    }
  });
  it('reconoce al tacto las seis piezas y cambia de luz sin duplicar la nave', () => {
    const sala = new Group(),
      nave = montarReyes(sala);
    const c = new PerspectiveCamera(37, 390 / 844, 0.5, 175);
    const r = new Raycaster(),
      pos = new Vector3();
    nave.marco(63, 565);
    for (const [i, pz, x, y, z] of [
      [0, 2.25, -1.576, 0.954, 1.14],
      [1, -6.111, -2.278, 1.669, -10.645],
      [2, -11.6, -0.397, 0.534, -13.112],
      [3, -12.161, -1.426, 2.624, -15.192],
      [3, -12.161, 1.426, 2.624, -15.192],
      [4, -12.246, 0, 4.717, -15.245],
      [5, -12.24, 0, 2.661, -15.169],
    ]) {
      pos.set(0, peldaños(pz), pz);
      nave.mirar(c, pos, 0, 28.5, -1, false, 390, 844);
      c.updateMatrixWorld(true);
      sala.updateMatrixWorld(true);
      const p = new Vector3(x, y, z).project(c);
      r.setFromCamera(new Vector2(p.x, p.y), c);
      expect(nave.elegir(r), String(i)).toBe(i);
    }
    const n = sala.children.length;
    expect(nave.luz()).toBe(0);
    nave.cambiar();
    const tono = nave.encender(0.05, 0.05, false);
    expect(tono).toBeGreaterThan(0);
    expect(tono).toBeLessThan(1);
    expect(nave.encender(0, 1, false)).toBe(tono);
    expect(nave.encender(0.01, 2, true)).toBe(1);
    nave.cambiar();
    expect(nave.encender(1, 2, true)).toBe(2);
    nave.cambiar();
    expect(nave.encender(1, 4, true)).toBe(0);
    expect(sala.children.length).toBe(n);
    desmontarPiezas(sala);
    expect(sala.children).toHaveLength(0);
  });
});

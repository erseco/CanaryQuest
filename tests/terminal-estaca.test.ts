import { describe, expect, it } from 'vitest';
import { Group, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { ESTACION } from '../src/data/dialogos';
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
import { tallerSalon } from '../src/puerto/pena/madera';
import { camaraEstacion } from '../src/puerto/estaca/terminal-camara';
import {
  BILLETES,
  UMBRAL_ESTACION,
  COTA,
  PELDANOS,
  PUENTE,
  MESAS_ESTACION,
  rutaEstacion,
  sueloEstacion,
  tocarEstacion,
} from '../src/puerto/estaca/terminal-plano';
import { cintaMaletas } from '../src/puerto/estaca/equipaje';
import { correillo } from '../src/puerto/estaca/correillo';

const id = 'la-estaca';
const casa = PUEBLOS[id].casas.find(c => c.interior === 'estacion')!;
const salida = { x: 0, z: 2.673 };
const entrada = { x: 0, z: 2.25 };
describe('La estación de La Estaca', () => {
  it('se puede visitar desde el embarcadero y todas las paradas del puerto', () => {
    expect(umbral(casa)).toEqual(UMBRAL_ESTACION);
    expect(transitable(UMBRAL_ESTACION.x, UMBRAL_ESTACION.z, id)).toBe(true);
    for (const a of [inicio(id), PUEBLOS[id].embarcadero!, ...PUEBLOS[id].rincones]) {
      expect(rutaPuerto(a, UMBRAL_ESTACION, id).at(-1)).toEqual(UMBRAL_ESTACION);
      expect(rutaPuerto(UMBRAL_ESTACION, a, id).at(-1)).toEqual(a);
    }
    expect(enPuertaInterior(salida.x, salida.z)).toBe(true);
    expect(enPuertaInterior(entrada.x, entrada.z)).toBe(false);
  });
  it('cruza el vano y llega a cada objeto desde los demás y desde la calle', () => {
    expect(ESTACION.piezas.length).toBe(MESAS_ESTACION.length);
    const puntos = [
      entrada,
      salida,
      ...MESAS_ESTACION,
      { x: -1.032, z: -4.412 },
      { x: 1.04, z: -7.118 },
      { x: -2.854, z: -15.383 },
      { x: 3.654, z: -11.673 },
    ];
    for (const a of puntos)
      for (const b of puntos) {
        const pasos = rutaEstacion(a, b);
        expect(pasos.at(-1)).toEqual(b);
        let p = a;
        for (const q of pasos) {
          for (let i = 0; i <= 36; i++) {
            const x = p.x + ((q.x - p.x) * i) / 36,
              z = p.z + ((q.z - p.z) * i) / 36;
            if (!sueloInterior(x, z, casa) || alturaInterior(z, casa) < 0 || alturaInterior(z, casa) > COTA)
              throw Error(JSON.stringify({ a, b, p, q, x, z }));
          }
          p = q;
        }
      }
    for (const objeto of MESAS_ESTACION) expect(sueloEstacion(objeto.cx, objeto.cz)).toBe(false);
    expect(rutaEstacion(entrada, BILLETES)).toEqual([]);
    expect(rutaEstacion(BILLETES, salida)).toEqual([]);
    expect(sueloEstacion(1.47, -2.16)).toBe(false);
    expect(rutaEstacion({ x: 0, z: 0 }, { x: 0, z: -5 })).toHaveLength(1);
  });
  it('atraviesa la misma huella al ir a pie y al tocarla desde ambos pisos', () => {
    const c = new PerspectiveCamera(37, 1, 0.5, 175),
      cam = camaraEstacion(),
      r = new Raycaster();
    for (let i = 0; i <= PELDANOS.total; i++) {
      const z = PELDANOS.inicio - i * PELDANOS.huella;
      const y = alturaInterior(z, casa);
      expect(y).toBeCloseTo(i * PELDANOS.alto, 9);
      for (const dz of [-1.17, 0.927]) {
        const origen = new Vector3(0.129, alturaInterior(z + dz, casa), z + dz);
        cam.mirar(c, origen, dz * 0.17, 28.5, -1, false, 480, 320);
        c.updateMatrixWorld(true);
        const q = new Vector3(-0.439, y, z).project(c);
        r.setFromCamera(new Vector2(q.x, q.y), c);
        const meta = tocarEstacion(r.ray.origin, r.ray.direction);
        expect(meta?.x).toBeCloseTo(-0.439, 8);
        expect(meta?.z).toBeCloseTo(z, 8);
      }
    }
    expect(alturaInterior(PUENTE - 1, casa)).toBeCloseTo(COTA, 8);
    expect(tocarEstacion(new Vector3(3.147, 5, -8.7), new Vector3(0, -1, 0))).toBeUndefined();
  });
  it('deja visibles la etiqueta, el billete, el puerto, las flores, las papas y el vapor', () => {
    const tomas = [
      [
        [-2.92, 0.687, -1.642],
        [-2.92, 0.687, -2.262],
      ],
      [
        [2.398, 1.097, 0.04],
        [2.398, 1.097, 0.68],
      ],
      [
        [15.766, -0.962, -11.62],
        [19.773, -1.21, -13.343],
      ],
      [
        [-4.023, 3.113, -13.756],
        [-3.578, 3.189, -12.665],
      ],
      [
        [-0.113, 3.08, -16.411],
        [-1.308, 3.144, -16.452],
        [-1.713, 3.545, -16.462],
      ],
      [
        [3.834, 3.219, -15.879],
        [2.331, 3.11, -15.89],
        [3.666, 3.557, -15.805],
      ],
    ];
    const sala = camaraEstacion();
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [3840, 2160, 106, 1870],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      sala.marco(cab, pie);
      for (const [i, puntos] of tomas.entries())
        for (const ang of [-0.38, 0.38]) {
          sala.mirar(c, new Vector3(), ang, 18, i, true, w, h);
          c.updateMatrixWorld(true);
          for (const [x, y, z] of puntos) {
            const q = new Vector3(x, y, z).project(c),
              fila = (h * (1 - q.y)) / 2;
            expect(Math.max(Math.abs(q.x), Math.abs(q.z))).toBeLessThan(1);
            expect(fila).toBeGreaterThan(cab);
            expect(fila).toBeLessThan(pie);
          }
        }
    }
  });
  it('encuadra a Chispa y a Bizcocho dos metros más abajo al subir por la escalera', () => {
    const sala = camaraEstacion(),
      can = new Group(),
      gato = new Group();
    sala.mascotas(can, gato);
    for (const [w, h, cab, pie] of [
      [320, 568, 46, 390],
      [780, 420, 48, 352],
      [480, 320, 49, 134],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      sala.marco(cab, pie);
      for (const giro of [-0.297, 0, 0.297])
        for (const z of [-3.45, -5, -6.59, -8.6]) {
          const v = new Vector3(0, alturaInterior(z, casa), z);
          can.position.set(0, alturaInterior(z + 1.02, casa), z + 1.02);
          gato.position.set(0, alturaInterior(z + 2.04, casa), z + 2.04);
          sala.mirar(c, v, giro, 21, -1, false, w, h);
          c.updateMatrixWorld(true);
          for (const p of [
            v.clone().add(new Vector3(0, 1.66, 0)),
            can.position,
            gato.position.clone().add(new Vector3(0, 0, 0.413)),
          ]) {
            const q = p.clone().project(c),
              fila = (h * (1 - q.y)) / 2;
            expect(Math.abs(q.x)).toBeLessThan(1);
            expect(fila).toBeGreaterThan(cab);
            expect(fila).toBeLessThan(pie);
          }
        }
    }
  });
  it('lleva las seis maletas tangentes a la cinta, sin saltarse las curvas ni alcanzarse', () => {
    let minimo = Infinity;
    for (let i = 0; i < 200; i++) {
      const a = cintaMaletas(i / 200),
        b = cintaMaletas(i / 200 + 1 / 6),
        sig = cintaMaletas(i / 200 + 0.00001);
      const v = new Vector2(sig.x - a.x, sig.z - a.z).normalize();
      const rumbo = (g: number) => new Vector2(Math.sin(g), Math.cos(g));
      expect(v.dot(rumbo(a.giro))).toBeGreaterThan(0.999);
      const eje = new Vector2(b.x - a.x, b.z - a.z);
      const hueco = (g: number) => {
        const u = rumbo(g),
          radio = (a: number) => 0.226 * Math.abs(Math.sin(g - a)) + 0.397 * Math.abs(Math.cos(g - a));
        return Math.abs(eje.dot(u)) - radio(a.giro) - radio(b.giro);
      };
      // Separación de dos bultos orientados en los cuatro ejes de sus aristas.
      minimo = Math.min(
        minimo,
        Math.max(hueco(a.giro), hueco(b.giro), hueco(a.giro + Math.PI / 2), hueco(b.giro + Math.PI / 2)),
      );
    }
    expect(minimo).toBeGreaterThan(0.03);
    expect(cintaMaletas(1)).toEqual(cintaMaletas(0));
  });
  it('mueve la bandera y el humo sin desplazar el casco fondeado', () => {
    const o = tallerSalon(false),
      g = new Group(),
      barco = correillo(o, g);
    o.cerrar();
    function estado() {
      g.updateMatrixWorld(true);
      const matrices: number[][] = [];
      g.traverse(m => matrices.push(m.matrixWorld.toArray()));
      return matrices;
    }
    barco.avanzar(1.11);
    const antes = estado();
    barco.avanzar(1.73);
    const despues = estado();
    expect(despues[1]).toEqual(antes[1]);
    expect(despues.filter((m, i) => m.some((n, k) => n !== antes[i][k])).length).toBeGreaterThan(6);
    barco.avanzar(1.11);
    expect(estado()).toEqual(antes);
  });
});

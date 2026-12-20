import { describe, expect, it } from 'vitest';
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { FONDA } from '../src/data/dialogos';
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
import { camaraFonda } from '../src/puerto/pozo/fonda-camara';
import { NAIPES, POSTIGO, RINCONES_FONDA, rutaFonda, sueloFonda } from '../src/puerto/pozo/fonda-plano';
import { cantadora } from '../src/puerto/pozo/cantadora';
import { PARCHE } from '../src/puerto/pozo/tambor';
import { postigo } from '../src/puerto/pozo/ventana';
import { GOLPES, VUELTA, toqueDelPozo } from '../src/sistemas/ToqueDelPozo';
import { muestraTambor } from '../src/puerto/pozo/toque';

const id = 'pozo-de-la-salud';
const casa = PUEBLOS[id].casas.find(c => c.interior === 'fonda')!;
const salida = { x: 0, z: 2.673 };
const entrada = { x: 0, z: 2.25 };
describe('La fonda del viento', () => {
  it('permite desviarse desde los tres niveles del pozo y volver sin atravesar la isleta', () => {
    expect(umbral(casa)).toEqual(POSTIGO);
    expect(transitable(POSTIGO.x, POSTIGO.z, id)).toBe(true);
    for (const a of [inicio(id), ...PUEBLOS[id].rincones]) {
      expect(rutaPuerto(a, POSTIGO, id).at(-1)).toEqual(POSTIGO);
      expect(rutaPuerto(POSTIGO, a, id).at(-1)).toEqual(a);
    }
    expect(enPuertaInterior(salida.x, salida.z)).toBe(true);
    expect(enPuertaInterior(entrada.x, entrada.z)).toBe(false);
  });
  it('cruza el vano y llega a cada objeto desde los demás y desde la calle', () => {
    expect(FONDA.piezas.length).toBe(RINCONES_FONDA.length);
    const puntos = [
      entrada,
      salida,
      ...RINCONES_FONDA,
      { x: -4.029, z: -2.876 },
      { x: 3.721, z: -5.508 },
      { x: 1.381, z: -6.578 },
    ];
    for (const a of puntos)
      for (const b of puntos) {
        const pasos = rutaFonda(a, b);
        expect(pasos.at(-1)).toEqual(b);
        let p = a;
        for (const q of pasos) {
          for (let i = 0; i <= 36; i++) {
            const x = p.x + ((q.x - p.x) * i) / 36,
              z = p.z + ((q.z - p.z) * i) / 36;
            if (!sueloInterior(x, z, casa) || alturaInterior(z, casa) !== 0)
              throw Error(JSON.stringify({ a, b, p, q, x, z }));
          }
          p = q;
        }
      }
    for (const objeto of RINCONES_FONDA) expect(sueloFonda(objeto.cx, objeto.cz)).toBe(false);
    expect(rutaFonda(entrada, NAIPES)).toEqual([]);
    expect(rutaFonda(NAIPES, salida)).toEqual([]);
    expect(sueloFonda(1.47, -2.16)).toBe(false);
    expect(rutaFonda({ x: 0, z: 0 }, { x: 0, z: -5 })).toHaveLength(1);
  });
  it('mantiene el mapa, la copla y el quinqué entre las barras del móvil', () => {
    const sala = camaraFonda();
    const vistas = [
      { i: 0, a: [-3.63, 0.738, 0.301], b: [-3.165, 0.737, -0.115] },
      { i: 2, a: [-5.754, 1.951, -3.324], b: [-5.754, 1.521, -5.353] },
      { i: 3, a: [1.641, 2.117, -16.599], b: [0.987, 1.351, -7.311] },
    ];
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.05, 175);
      sala.marco(cab, pie);
      for (const ang of [-0.38, 0, 0.38])
        for (const { i, a, b } of vistas) {
          sala.mirar(c, new Vector3(), ang, 18, i, true, w, h);
          c.updateMatrixWorld(true);
          for (const xyz of [a, b]) {
            const p = new Vector3(...xyz).project(c),
              y = (h * (1 - p.y)) / 2;
            expect(Math.abs(p.x)).toBeLessThan(1);
            expect(y).toBeGreaterThan(cab);
            expect(y).toBeLessThan(pie);
          }
        }
    }
  });
  it('ve la caseta a través de las hojas en movimiento en las dos vistas', () => {
    const g = new Group(),
      o = tallerSalon(false),
      mar = postigo(o, g);
    o.cerrar();
    const c = new PerspectiveCamera(),
      plano = camaraFonda(),
      rayo = new Raycaster();
    const p = new Vector3();
    for (const t of [0, 0.9, 2.34, 4.611, 7.13, 11.44]) {
      mar.actualizar(t, 1, false);
      g.updateMatrixWorld(true);
      for (const detalle of [false, true])
        for (const a of [-0.38, 0.38]) {
          plano.mirar(c, p, a, 28.5, 3, detalle, 960, 540);
          rayo.set(c.position, p.set(1.641, 2.117, -16.599).sub(c.position).normalize());
          const hit = rayo.intersectObject(g, true)[0];
          expect(hit.point.z).toBeLessThan(-15.7);
          expect(hit.point.z).toBeGreaterThan(-16.41);
        }
    }
  });
});
describe('El toque de Nela', () => {
  it('conserva los acentos al variar los fotogramas o parar el reloj', () => {
    for (const fps of [10, 24, 30, 60, 144]) {
      const dt = 1 / fps,
        frase = [];
      for (let t = 0; t < 3 * VUELTA; t += dt) {
        const paso = toqueDelPozo(t, dt);
        if (!paso.golpe) continue;
        frase.push(paso.golpe);
        expect(paso.gesto).toBe(1);
        expect(paso.luz).toBe(1);
        expect(toqueDelPozo(t, 0).golpe).toBeUndefined();
      }
      expect(frase).toEqual(Array(3).fill(['grave', 'abierto', 'seco']).flat());
    }
    for (const t of GOLPES) expect(toqueDelPozo(t + 0.05, 0.05).golpe).toBeUndefined();
  });
  it('apoya la punta sobre la piel y deja el parche visible por encima del aro', () => {
    const o = tallerSalon(false),
      g = new Group(),
      n = cantadora(o, g);
    o.cerrar();
    n.cuerpo.position.set(5.041, 0, -4.383);
    n.cuerpo.rotation.y = -1.148;
    const c = new PerspectiveCamera(),
      plano = camaraFonda(),
      rayo = new Raycaster();
    for (const t of GOLPES) {
      expect(n.tocar(t, 0.05, false, true)).toBeDefined();
      g.updateMatrixWorld(true);
      const punta = n.caja.worldToLocal(n.palo.localToWorld(new Vector3(0, 0.352, 0)));
      expect(punta.y - 0.029).toBeCloseTo(PARCHE, 7);
      expect(Math.hypot(punta.x, punta.z)).toBeLessThan(0.289);
      for (const detalle of [false, true]) {
        plano.mirar(c, new Vector3(), 0.32, 28.5, 5, detalle, 960, 540);
        rayo.set(
          c.position,
          n.parche
            .localToWorld(new Vector3(0.09, 0.002, 0.112))
            .sub(c.position)
            .normalize(),
        );
        expect(rayo.intersectObject(n.cuerpo, true)[0].object === n.membrana).toBe(true);
      }
    }
    n.tocar(0.424, 0.05, true, false);
    const mano = n.palo.position.clone();
    expect(n.membrana.material.emissiveIntensity).toBeGreaterThan(1);
    n.tocar(0.813, 0.05, true, false);
    expect(mano.equals(n.palo.position)).toBe(true);
    expect(n.membrana.material.emissiveIntensity).toBe(0);
  });
  it('produce tres muestras distintas que empiezan y terminan en silencio', () => {
    const c = {
      sampleRate: 24000,
      createBuffer: (_n: number, l: number) => {
        const canal = new Float32Array(l);
        return { getChannelData: () => canal };
      },
    } as unknown as AudioContext;
    const voces = new Set<number>();
    for (const golpe of ['grave', 'abierto', 'seco'] as const) {
      const d = muestraTambor(c, golpe).getChannelData(0);
      expect(Math.abs(d[0])).toBe(0);
      expect(Math.abs(d[d.length - 1])).toBe(0);
      const pico = d.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
      expect(pico).toBeGreaterThan(0.1);
      expect(pico).toBeLessThan(1);
      voces.add(d[273]);
    }
    expect(voces.size).toBe(3);
  });
});

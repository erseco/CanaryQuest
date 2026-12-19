import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { GOLFO } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { DESDE_PUNTAS, HASTA_MACETA, planeo, VELOCIDAD_ALA, VueloPardela } from '../src/sistemas/Pardelas';
import { ESCALAS, mirarPardela } from '../src/puerto/pardelas/vista';
import { bandoPardelas, vueltaPardela } from '../src/puerto/pardelas/bando';
import { pardela } from '../src/puerto/pardelas/ave';
import { desmontarPiezas } from '../src/puerto/piezas';
import { rutaPuerto } from '../src/puerto/paseo';
import { MIRADORES } from '../src/puerto/sitios/sendero-plano';
import { NIVEL_MAR } from '../src/puerto/oleaje';

const xs = ESCALAS.map(e => e.x);

describe('En vuelo entre Puntagrande y La Maceta', () => {
  it('permite bajar a doce lugares reales del paseo, con los miradores en orden', () => {
    expect(ESCALAS.map(e => e.nombre)).toEqual([
      GOLFO.hotel,
      GOLFO.ermita.nombre,
      ...[...MIRADORES].reverse().map(m => m.parada.nombre),
      GOLFO.dragon,
      GOLFO.maceta,
    ]);
    const rincones = ESCALAS.map(e => PUEBLOS.frontera.rincones.find(r => e.nombre === r.nombre)!);
    for (const [i, r] of rincones.entries()) {
      if (!i) continue;
      expect(xs[i]).toBeLessThan(xs[i - 1]);
      expect(rutaPuerto(rincones[i - 1], r, 'frontera').at(-1)).toEqual(r);
      expect(rutaPuerto(r, rincones[i - 1], 'frontera').at(-1)).toEqual(rincones[i - 1]);
    }
  });
  it('empieza por la parada cercana y se dirige al otro extremo', () => {
    const j = new VueloPardela(xs, -43.1);
    expect(j.x).toBe(-43);
    expect(j.sentido).toBe(1);
    expect(j.destino).toBe(0);
    expect(new VueloPardela(xs, 23).destino).toBe(11);
  });
  it('atraviesa las doce vistas en ambos sentidos sin perder tiempo al pausar ni rebasar los extremos', () => {
    for (const dt of [1 / 120, 1 / 30, 0.17]) {
      const j = new VueloPardela(xs, 82);
      for (const s of [-1, 1]) {
        const vistas = new Set<number>([j.masProxima()]);
        expect(j.sentido).toBe(s);
        for (let i = 0; i < Math.ceil(39 / dt); i++) {
          j.avanzar(dt);
          vistas.add(j.masProxima());
        }
        expect([...vistas]).toEqual(s === -1 ? xs.map((_, i) => i) : xs.map((_, i) => 11 - i));
        expect(j.x).toBe(s === -1 ? HASTA_MACETA : DESDE_PUNTAS);
        expect(j.fin && j.pausa).toBe(true);
        const t = j.t;
        j.avanzar(1);
        expect(j.t).toBe(t);
        expect(t * VELOCIDAD_ALA).toBeCloseTo((s === 1 ? 2 : 1) * (DESDE_PUNTAS - HASTA_MACETA), 6);
        j.continuar();
      }
    }
  });
  it('con movimiento reducido deja el paisaje fijo y permite elegir sin límite de tiempo', () => {
    const j = new VueloPardela(xs, -80, true);
    j.avanzar(0.18);
    expect(j.fraccion).toBe(1);
    j.siguiente(-1);
    expect(j.x).toBe(xs[10]);
    j.buscar(0.51);
    expect(j.fraccion).toBeCloseTo(0.51);
    j.avanzar(0.18);
    expect(j.t).toBe(0);
    j.elegir(-2);
    expect(j.fin).toBe(true);
    j.siguiente(1);
    expect(j.fin).toBe(false);
    j.buscar(2);
    j.continuar();
    j.avanzar(0.1);
    expect(j.x).toBeCloseTo(HASTA_MACETA + VELOCIDAD_ALA * 0.1);
    const x = j.x;
    j.buscar(NaN);
    j.elegir(Infinity);
    j.avanzar(NaN);
    j.avanzar(-1);
    j.avanzar(Infinity);
    expect(j.x).toBe(x);
  });
  it('el paseo y el seguimiento comparten las aves, sin que una animación deshaga la otra', () => {
    const g = new T.Group(),
      b = bandoPardelas(g),
      ave = b.g.children[0];
    b.libres(0, -80, true);
    const p = ave.position.clone();
    b.libres(55, -80, true);
    expect(ave.position).toEqual(p);
    b.seguir(35, 1, 1, false);
    b.libres(37, -80, false);
    expect(ave.position.x).toBe(35);
    b.soltar();
    b.libres(37, -80, true);
    expect(ave.position).toEqual(p);
    desmontarPiezas(g);
  });
  it('sigue el rumbo en las dos curvas y libra las olas y la cresta del Dragón', () => {
    let concordancia = 1,
      min = Infinity,
      cresta = Infinity;
    for (let i = 0; i < 3; i++)
      for (let n = 0; n < 850; n++) {
        const t = n * 0.163;
        const v = vueltaPardela(t, i),
          u = vueltaPardela(t + 0.001, i);
        const rumbo = Math.atan2(u.x - v.x, u.z - v.z);
        concordancia = Math.min(concordancia, Math.cos(v.rumbo - rumbo));
        min = Math.min(min, v.y - NIVEL_MAR);
        if (v.x < -67 && v.x > -74) cresta = Math.min(cresta, -v.z);
      }
    expect(concordancia).toBeGreaterThan(0.999);
    expect(min).toBeGreaterThan(0.7);
    expect(cresta).toBeGreaterThan(14.55);
  });
  it('las plumas extremas quedan dentro del hueco entre mandos', () => {
    const a = pardela(),
      cam = new T.PerspectiveCamera(42, 1, 0.054, 183),
      p = new T.Vector3();
    let borde = 0;
    for (const [w, h, alto] of [
      [320, 568, 350],
      [844, 390, 211],
      [1440, 900, 631],
    ]) {
      const m = { x: w * 0.5, y: alto * 0.5 + 55, w: w - 21, h: alto };
      for (const s of [-1, 1] as const)
        for (let i = 0; i < 113; i++) {
          const v = planeo(-81 + i * 1.44, s, i * 0.171);
          a.posar(v, false);
          a.g.updateMatrixWorld(true);
          for (const zoom of [0, 1]) {
            mirarPardela(cam, v, s, zoom, w, h, m);
            a.g.traverse(o => {
              if (!(o instanceof T.Mesh) || o.children.length || !(o.parent instanceof T.Mesh)) return;
              const pos = o.geometry.attributes.position;
              for (let j = 0; j < pos.count; j += 3) {
                p.fromBufferAttribute(pos, j).applyMatrix4(o.matrixWorld).project(cam);
                borde = Math.max(borde, Math.abs((p.x + 1) * w - 2 * m.x) / m.w, Math.abs((1 - p.y) * h - 2 * m.y) / m.h);
              }
            });
          }
        }
    }
    expect(borde).toBeGreaterThan(0.5);
    expect(borde).toBeLessThan(1);
    desmontarPiezas(a.g);
  });
});

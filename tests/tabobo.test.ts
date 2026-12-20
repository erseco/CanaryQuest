import { describe, it, expect } from 'vitest';
import { Box3, PerspectiveCamera, Vector3, Mesh } from 'three';
import { REYES } from '../src/data/dialogos';
import { pasosDeTabobo, quietoEn, vueloDeTabobo, POSADEROS, CANTO, VUELO_LENTO } from '../src/sistemas/Tabobo';
import { RINCONES, PARADAS } from '../src/puerto/sitios/reyes-plano';
import { inicio, camino, rutaPuerto, transitable } from '../src/puerto/paseo';
import { mirarDetalle, encajarEnPantalla } from '../src/puerto/encuadre';
import { modeloTabobo } from '../src/puerto/reyes/tabobo';
import { reclamo, voz } from '../src/puerto/reyes/reclamo';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('El tabobo de La Dehesa', () => {
  it('permite observarlo desde el empedrado sin modificar la vuelta del santuario', () => {
    const r = RINCONES.find(p => p.nombre === REYES.tabobo.nombre)!;
    const id = 'los-reyes';
    expect(PARADAS).toHaveLength(8);
    expect(transitable(r.x, r.z, id)).toBe(true);
    for (const a of [inicio(id), camino(id), camino(id, 'orchilla'), ...PARADAS]) {
      expect(rutaPuerto(a, r, id).at(-1)).toMatchObject({ x: r.x, z: r.z });
      expect(rutaPuerto(r, a, id).at(-1)).toMatchObject({ x: a.x, z: a.z });
    }
  });
  it('se va al tejado al acercarnos y vuelve cuando le dejamos espacio', () => {
    const ave = pasosDeTabobo();
    const paso = (d: number) => ave.avanzar(0.05, 'libre', d, false);
    expect(paso(3).apoyo).toBe('jardin');
    paso(2);
    expect(paso(2).apoyo).toBeUndefined();
    for (let i = 0; i < 200; i++) paso(2.98);
    expect(paso(2.7).apoyo).toBe('pared');
    for (let i = 0; i < 36; i++) paso(4);
    expect(paso(4).apoyo).toBe('jardin');
  });
  it('despega al oír la primera campana y los demás golpes no lo devuelven a la torre', () => {
    const ave = pasosDeTabobo();
    const paso = (dt = 0.05) => ave.avanzar(dt, 'torre', 9, false);
    expect(paso().apoyo).toBe('bronce');
    ave.repique();
    expect(paso(0).apoyo).toBe('bronce');
    paso();
    expect(paso().x).toBeGreaterThan(POSADEROS.bronce[0]);
    for (let i = 0; i < 66; i++) {
      ave.repique();
      paso();
    }
    expect(paso().apoyo).toBe('jardin');
    ave.avanzar(0.05, 'libre', 8, false);
    expect(paso().apoyo).toBe('bronce');
  });
  it('conserva el avance y el ángulo durante las pausas incluso al cambiar de ritmo', () => {
    const ave = pasosDeTabobo(),
      v = { lento: false, pausa: false, pose: 0 };
    const paso = (dt = 0.05) => ave.avanzar(dt, 'seguir', 2.84, false, v);
    for (let i = 0; i < 70; i++) paso();
    const antes = paso(0);
    expect(antes.apertura).toBe(1);
    expect(v.pose).toBe(1);
    v.pausa = true;
    v.lento = true;
    expect(paso()).toEqual(antes);
    v.pausa = false;
    for (let i = 0; i < 20; i++) paso();
    expect(paso(0).tiempo - antes.tiempo).toBeCloseTo(VUELO_LENTO);
    v.lento = false;
    const poses = new Set([v.pose]);
    for (let i = 0; i < 113; i++) poses.add(paso().pose);
    expect([...poses]).toEqual([1, 2, 3, 0]);
  });
  it('ofrece cuatro siluetas estables con movimiento reducido y retira el ave al tocar un bronce', () => {
    const ave = pasosDeTabobo();
    for (let pose = 0; pose < 4; pose++) {
      const paso = (dt: number) => ave.avanzar(dt, 'seguir', 3, true, { lento: false, pausa: false, pose });
      expect(paso(0).pose).toBe(pose);
      expect(paso(10)).toEqual(paso(0.05));
    }
    expect(ave.avanzar(0.1, 'torre', 7, true).apoyo).toBe('bronce');
    ave.repique();
    expect(ave.avanzar(0.1, 'torre', 7, true).apoyo).toBe('jardin');
  });
  it('ajusta las patas al suelo y abre las alas sin perder las puntas bajo el diálogo', () => {
    const m = modeloTabobo(),
      box = new Box3();
    for (const s of ['jardin', 'pared', 'bronce'] as const) {
      for (const t of [0, 0.495, 2.028, 3.546]) {
        const g = quietoEn(s, t);
        m.mover(g);
        m.raiz.updateMatrixWorld(true);
        box.setFromObject(m.raiz, true);
        expect(box.min.y - g.y).toBeCloseTo(0.0005, 4);
      }
    }
    const detalle = RINCONES.find(r => r.nombre === REYES.tabobo.nombre)!.detalle!;
    const puntos: Vector3[] = [];
    for (const vuelo of ['subir', 'bajar'] as const)
      for (const t of [0.096, 0.33, 0.557, 0.781, 0.875]) {
        const g = vueloDeTabobo(vuelo, t);
        m.mover(g);
        m.raiz.updateMatrixWorld(true);
        puntos.length = 0;
        m.raiz.traverse(o => {
          if (!(o instanceof Mesh) || o.geometry.attributes.position.count < 3000) return;
          const p = o.geometry.attributes.position;
          for (let i = 0; i < p.count; i += 43)
            puntos.push(new Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
        });
        expect(puntos.length).toBeGreaterThan(300);
        for (const [w, h, a, b] of [
          [320, 568, 58, 292],
          [480, 320, 49, 134],
          [1280, 720, 75, 463],
        ]) {
          const c = new PerspectiveCamera(37, w / h, 0.5, 175),
            r = Math.min(0.38 * h, 0.384 * w);
          const d = {
            ...detalle,
            x: g.x,
            y: g.y + 0.22,
            z: g.z,
            vuelo: { pose: g.pose, pausa: true, lento: false, amplitud: g.encuadre },
          };
          mirarDetalle(c, d, 0, 15.55);
          encajarEnPantalla(c, w, h, a, b, h * 0.5 - r, h * 0.5 + r);
          c.updateMatrixWorld(true);
          box.setFromPoints(puntos.map(p => p.clone().project(c)));
          expect(((1 - box.max.y) * h) / 2).toBeGreaterThan(a);
          expect(((1 - box.min.y) * h) / 2).toBeLessThan(b);
          expect(Math.max(-box.min.x, box.max.x)).toBeLessThan(1);
        }
      }
    desmontarPiezas(m.raiz);
  });
  it('separa las cuatro notas, mueve el pico al cantarlas y reanuda el reclamo desde la misma sílaba', () => {
    const inicios: number[] = [];
    let cortes = 0;
    const context = {
      sampleRate: 24000,
      state: 'running',
      createBuffer: (_: number, n: number) => {
        const a = new Float32Array(n);
        return { getChannelData: () => a };
      },
      createBufferSource: () => ({
        connect() {},
        disconnect() {},
        stop() {
          cortes++;
        },
        start(_: number, t: number) {
          inicios.push(t);
        },
      }),
    } as unknown as AudioContext;
    for (const lento of [true, false]) {
      const a = reclamo(context, lento).getChannelData(0);
      const intensidad = (t: number) => {
        const i = Math.round((t * context.sampleRate) / (lento ? VUELO_LENTO : 1));
        return Math.max(...a.subarray(i, i + 69));
      };
      for (const inicio of [0, 0.211, 0.422, 0.633]) {
        expect(intensidad(inicio + 0.073)).toBeGreaterThan(0.07);
        expect(intensidad(inicio + 0.172)).toBeLessThan(0.0001);
        expect(quietoEn('jardin', CANTO + inicio + 0.079).voz).toBeCloseTo(1);
      }
    }
    const v = voz(() => ({ context, destination: {} as AudioNode }));
    v.cantar(0.05, false);
    v.cantar(0.1, false);
    v.cantar(0.15, true);
    v.callar();
    v.callar();
    expect(inicios).toEqual([0.05, 0.15 / VUELO_LENTO]);
    expect(cortes).toBe(2);
  });
});

import { describe, it, expect } from 'vitest';
import { Box3, PerspectiveCamera, Vector3, Matrix4 } from 'three';
import { CONTACTO, ENTRADA, LENTO, PERIODO, SEGUIR, pasadaGuincho, vueloGuincho } from '../src/sistemas/Guincho';
import { modeloGuincho } from '../src/puerto/tacoron/guincho';
import { chapoteo } from '../src/puerto/tacoron/zambullida';
import { TACORON } from '../src/data/dialogos';
import { PARADAS, siguienteTacoron } from '../src/puerto/sitios/tacoron-plano';
import { NIVEL_MAR } from '../src/puerto/oleaje';
import { encajarEnPantalla, mirarDetalle } from '../src/puerto/encuadre';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('El guincho de Tacorón', () => {
  it('vuelve al banco tras el vuelo y también lo encuentra desde la vereda este', () => {
    expect(siguienteTacoron(1.994, 6.251, TACORON.guincho.nombre)).toBe(TACORON.banco);
    expect(siguienteTacoron(8.711, 9.813)).toBe(TACORON.banco);
    expect(siguienteTacoron(11.9, 19.616)).toBe(TACORON.lapillas);
  });
  it('conserva rumbo y velocidad al cerrar la pasada y acelera hasta llegar al agua', () => {
    const inicio = pasadaGuincho(0);
    const fin = pasadaGuincho(PERIODO - 1e-6);
    for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz'] as const) expect(fin[k]).toBeCloseTo(inicio[k], 4);
    const golpe = pasadaGuincho(CONTACTO);
    expect(golpe.x).toBeCloseTo(ENTRADA.x);
    expect(golpe.z).toBeCloseTo(ENTRADA.z);
    expect(golpe.vy).toBeLessThan(-8);
    expect(golpe.velocidad).toBeGreaterThan(pasadaGuincho(3.43).velocidad);
    expect(pasadaGuincho(CONTACTO + 0.15).y).toBeLessThan(0);
    expect(pasadaGuincho(CONTACTO + 0.71).vy).toBeGreaterThan(1.3);
  });
  it('pliega las alas y entra con las dos patas por delante del pecho', () => {
    const a = modeloGuincho(),
      caja = new Box3();
    a.mover(pasadaGuincho(0), 0);
    // Medir la envergadura en el eje del ave, independientemente de su rumbo en la cala.
    a.raiz.rotation.y = 0;
    const ancho = caja.setFromObject(a.raiz, true).getSize(new Vector3()).x;
    expect(ancho).toBeGreaterThan(1.5);
    expect(ancho).toBeLessThan(1.8);
    a.mover(pasadaGuincho(CONTACTO), 0);
    a.raiz.updateMatrixWorld(true);
    expect(caja.setFromObject(a.dedos, true).min.y).toBeCloseTo(0, 1);
    expect(caja.setFromObject(a.cabeza, true).min.y).toBeGreaterThan(0.116);
    for (const ala of a.alas) expect(caja.setFromObject(ala.brazo, true).min.y).toBeGreaterThan(0);
    const g = pasadaGuincho(4.19);
    expect(g.ancho).toBeLessThan(0.56);
    expect(g.patas).toBeGreaterThan(0.7);
    desmontarPiezas(a.raiz);
  });
  it('respeta pausa, velocidad y movimiento reducido sin depender del refresco', () => {
    for (const fps of [20, 30, 60, 90, 120]) {
      const f = vueloGuincho(),
        v = { lento: false, pausa: false, pose: 0 };
      let g = f.avanzar(0, 'lance', false, v);
      for (let i = 0; i < fps * 3; i++) g = f.avanzar(1 / fps, 'lance', false, v);
      expect(g.t).toBeCloseTo(1 + SEGUIR * 3, 6);
      v.pausa = true;
      v.lento = true;
      expect(f.avanzar(0.5, 'lance', false, v)).toEqual(g);
      v.pausa = false;
      expect(f.avanzar(0.2, 'lance', false, v).t).toBeCloseTo(g.t + LENTO * 0.2, 6);
      for (v.pose = 0; v.pose < 4; v.pose++) {
        const pose = f.avanzar(0, 'lance', true, v);
        expect(pose.pose).toBe(v.pose);
        expect(f.avanzar(0.7, 'lance', true, v)).toEqual(pose);
      }
      expect(f.avanzar(0.2, 'lejos', false).t).toBeGreaterThan(5);
      expect(f.avanzar(0, 'planeo', false, v).t).toBeCloseTo(1);
    }
  });
  it('deja visibles las puntas de las alas y los pies al girar y al acercarse', () => {
    const parada = PARADAS.find(r => r.detalle?.motivo === 'guincho')!;
    const detalle = { ...parada.detalle!, vuelo: { pose: 0, lento: false, pausa: false, amplitud: 1 } };
    const ave = modeloGuincho();
    const v = new Vector3(),
      p = new Matrix4(),
      m = new Matrix4();
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [2560, 1440, 87, 1179],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      const margen = Math.min(0.38 * h, 0.384 * w);
      encajarEnPantalla(c, w, h, cab, pie, h / 2 - margen, h / 2 + margen);
      let peor = -Infinity;
      for (const t of [1.01, 3, 4.492, CONTACTO, 4.821, 5.438, 7.36, 7.84]) {
        const g = pasadaGuincho(t);
        ave.mover(g, NIVEL_MAR);
        ave.raiz.updateMatrixWorld(true);
        detalle.x = g.x;
        detalle.z = g.z;
        detalle.y = g.y + NIVEL_MAR;
        detalle.vuelo.amplitud = g.ancho;
        for (const a of [0, detalle.segunda!, Math.PI * 0.5, -Math.PI * 0.67]) {
          mirarDetalle(c, detalle, a, 18);
          c.updateMatrixWorld(true);
          p.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
          for (const o of ave.superficies) {
            const puntos = o.geometry.attributes.position;
            m.multiplyMatrices(p, o.matrixWorld);
            for (let j = 0; j < puntos.count; j += 5) {
              v.fromBufferAttribute(puntos, j).applyMatrix4(m);
              const y = ((1 - v.y) * h) / 2;
              peor = Math.max(peor, Math.abs(v.x) - 1, Math.abs(v.z) - 1, (cab - y) / h, (y - pie) / h);
            }
          }
        }
      }
      expect(peor).toBeLessThan(0);
    }
    desmontarPiezas(ave.raiz);
  });
  it('alarga el sonido de las gotas y deja margen antes de la saturación', () => {
    for (const frecuencia of [22050, 48000]) {
      for (const ritmo of [1, SEGUIR, LENTO]) {
        let datos = new Float32Array();
        const c = {
          sampleRate: frecuencia,
          createBuffer(_canales: number, n: number) {
            datos = new Float32Array(n);
            return { getChannelData: () => datos };
          },
        } as unknown as AudioContext;
        chapoteo(c, ritmo);
        expect((datos.length * ritmo) / frecuencia).toBeCloseTo(1.194, 3);
        const pico = datos.reduce((v, x) => Math.max(v, Math.abs(x)), 0);
        expect(pico).toBeGreaterThan(0.043);
        expect(pico).toBeLessThan(0.67);
      }
    }
  });
});

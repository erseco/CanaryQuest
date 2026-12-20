import { describe, it, expect } from 'vitest';
import { Mesh, Vector3 } from 'three';
import { RayoDeLaCaleta, CHARCOS, roca } from '../src/sistemas/RayoDeLaCaleta';
import { visor } from '../src/puerto/caleta/rayo/camara';
import { orilla } from '../src/puerto/caleta/rayo/escena';
import { ventana } from '../src/puerto/caleta/rayo/ventana';
import { muestraRayo, BRILLOS } from '../src/puerto/caleta/rayo/sonido';

describe('El espejo, la sombra y la ventana de lava', () => {
  it('permite tocar el espejo y las piedras de detrás con el campo desplazado', () => {
    const ojo = visor();
    for (const [w, h, x, y, an, al] of [
      [320, 568, 160, 242, 306, 330],
      [480, 320, 146, 160, 277, 302],
      [844, 390, 306, 193, 592, 376],
      [1280, 720, 640, 309, 1251, 434],
      [3840, 2160, 1920, 985, 3702, 1719],
    ]) {
      const m = { x, y, w: an, h: al };
      for (const c of CHARCOS) {
        ojo.colocar(c, w, h, m, 0);
        for (let z = 0; z < 5; z++)
          for (let x = 0; x < 7; x++) {
            if (c.suelo[z][x] === '~') continue;
            const v = new Vector3(x, roca(c, { x, z }) ? 0 : 0.565, z).project(ojo.camara);
            const u = ((v.x + 1) * w) / 2,
              r = ((1 - v.y) * h) / 2;
            expect(Math.abs(u - m.x)).toBeLessThan(an / 2);
            expect(Math.abs(r - m.y)).toBeLessThan(al / 2);
            expect(ojo.leer(c, u, r)).toEqual({ x, z });
          }
        for (const u of [0, 0.28, 0.61, 1]) {
          ojo.colocar(c, w, h, m, u);
          for (const s of [-1, 1]) {
            const v = new Vector3(c.concha, 0.799 + s * 0.704, -1.052 - s * 0.447).project(ojo.camara);
            expect(Math.abs(((1 - v.y) * h) / 2 - m.y)).toBeLessThan(al / 2);
          }
        }
      }
    }
  });
  it('mantiene iluminado el tramo de entrada mientras se gira la placa', () => {
    const j = new RayoDeLaCaleta();
    j.accion();
    for (let i = 0; i < 5; i++) j.actualizar(0.19);
    expect(j.cercano).toBe(0);
    j.accion();
    j.actualizar(0.108);
    expect(j.giro).toBeGreaterThan(0);
    expect(j.pulso).toBe(j.luz.rebotes[0]);
    j.actualizar(0.19);
    expect(j.pulso).toBeGreaterThan(j.luz.rebotes[0]);
  });
  it('puede detener, rebobinar y recorrer la historia del corte bajo movimiento reducido', () => {
    const j = new RayoDeLaCaleta(undefined, false, true);
    const m = ventana();
    try {
      j.accion();
      j.actualizar(0.14);
      expect(j.fecha).toBeGreaterThan(0);
      const v = j.fecha;
      j.pausar();
      j.epoca(1.7, true);
      j.actualizar(0.15);
      expect(j.fecha).toBe(v);
      j.pausar();
      j.reducido = true;
      for (const u of [2, 0.64, 1, 0.28, 0]) {
        j.epoca(u);
        m.presentar(j, 320, 568, { x: 160, y: 208, w: 302, h: 282 });
        expect(j.fecha).toBe(u);
      }
      j.accion();
      expect(j.fecha).toBe(1);
    } finally {
      m.cerrar();
    }
    expect(m.escena.children).toHaveLength(0);
  });
  it('desmonta y libera el suelo anterior al cambiar de poza', () => {
    const m = orilla(),
      j = new RayoDeLaCaleta();
    let liberados = 0;
    const pintar = () => m.presentar(j, 640, 380, { x: 210, y: 190, w: 400, h: 358 });
    pintar();
    m.escena.traverse(o => {
      if (o instanceof Mesh) o.geometry.addEventListener('dispose', () => liberados++);
    });
    try {
      j.ayudar();
      j.accion();
      for (let i = 0; i < 19; i++) {
        j.actualizar(0.18);
        pintar();
      }
      expect(j.etapa).toBe('relieve');
      j.accion();
      pintar();
      expect(j.nivel).toBe(1);
      expect(liberados).toBeGreaterThan(5);
    } finally {
      m.cerrar();
    }
    expect(m.escena.children).toHaveLength(0);
  });
  it('cada nota y efecto empieza en silencio y vuelve a él sin saturar', () => {
    for (const evento of [
      ...BRILLOS,
      'paso',
      'metal',
      'salto',
      'salpicar',
      'sombra',
      'concha',
      'ventana',
    ] as const) {
      let d = new Float32Array();
      const c = {
        sampleRate: 24000,
        createBuffer(_: number, n: number) {
          d = new Float32Array(n);
          return { getChannelData: () => d };
        },
      } as unknown as AudioContext;
      muestraRayo(c, evento);
      const pico = d.reduce((v, x) => Math.max(v, Math.abs(x)), 0);
      expect(pico).toBeGreaterThan(0.023);
      expect(pico).toBeLessThan(0.541);
      expect(Math.abs(d[0])).toBe(0);
      expect(Math.abs(d.at(-1)!)).toBeLessThan(0.001);
    }
  });
});

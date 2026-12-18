import { describe, it, expect } from 'vitest';
import { Colada, OJALES, POZO, NUDOS, CORDON, RADIO, ANCHO, FONDO, puntadasValidas } from '../src/sistemas/Colada';

describe('El pañuelo de los lavaderos', () => {
  it('recupera la posición de la última puntada y deja el pozo para el final', () => {
    expect(puntadasValidas({ 0: 1 })).toEqual([]);
    const j = new Colada([2, 0, '1', 2, null], true);
    expect(j.puntadas).toEqual([2, 0]);
    expect(j).toMatchObject(OJALES[0]);
    Object.assign(j, POZO);
    j.paso(0.01, 0);
    expect(j.fin).toBe(false);
    Object.assign(j, OJALES[1]);
    j.paso(0.01, 0);
    expect(j.puntadas).toEqual([2, 0, 1]);
    const vuelta = new Colada(j.puntadas);
    expect(vuelta).toMatchObject({ ...OJALES[1], alPozo: true, fin: false });
  });

  it('conserva la inercia al soltar, rebota en el dobladillo y no rueda sola', () => {
    const j = new Colada([]);
    for (let i = 0; i < 10; i++) j.avanzar(1 / 20, 1, 0);
    const antes = j.x;
    j.avanzar(0.05, 0, 0);
    expect(j.x).toBeGreaterThan(antes);
    for (let i = 0; i < 20 && !j.golpe; i++) j.avanzar(0.05, 1, 0);
    expect(j.golpe).toBeGreaterThan(0.5);
    expect(j.x).toBeLessThan(ANCHO - RADIO);
    j.ritmo(false);
    const x = j.x, z = j.z;
    for (let i = 0; i < 600; i++) j.avanzar(1 / 20, 0, 0);
    expect([j.x, j.z]).toEqual([x, z]);
  });

  it('no atraviesa un cordón al cambiar de ritmo ni permite jugar en pausa', () => {
    const j = new Colada([], true);
    j.x = -0.75;
    for (let i = 0; i < 16; i++) j.paso(0, -1);
    expect(j.z).toBeGreaterThan(0.11);
    expect(j.puntadas).toEqual([1]);
    j.pausa();
    const foto = { ...j, puntadas: [...j.puntadas] };
    j.ayudar();
    j.paso(1, 0);
    j.avanzar(0.1, 1, 0);
    expect(j).toEqual(foto);
    j.pausa();
    j.ritmo(false);
    for (let i = 0; i < 12; i++) j.avanzar(0.05, 0, -1);
    expect(j.z).toBeGreaterThan(0.11);
    j.ritmo(true);
    j.avanzar(0.1, -1, 1);
    expect(j.vx).toEqual(0);
    expect(j.vz).toEqual(0);
  });

  it('la ayuda puede salir de la punta curva del primer cordón tras jugar por pasos', () => {
    const j = new Colada([], true);
    for (const tecla of 'WWWWAWWAAAS') j.paso(tecla === 'A' ? -1 : 0, tecla === 'W' ? -1 : tecla === 'S' ? 1 : 0);
    const a = NUDOS[0][0];
    expect(Math.hypot(j.x - a.x, j.z - a.z)).toBeCloseTo(CORDON + RADIO, 8);
    for (let i = 0; i < 35 && !j.fin; i++) j.ayudar();
    expect(j).toMatchObject({ ...POZO, fin: true });
  });

  it('la ayuda rodea los nudos desde sus dos lados y los desvíos ya alcanzados', () => {
    const inicios = [{ x: 1.1240000000000003, z: 0.11299999999999996 },
      { x: -0.23199999999999998, z: 0.034999999999999976 }];
    for (const extremos of NUDOS) for (const [a, b] of [extremos, [...extremos].reverse()]) {
      // Probar también el semicírculo exterior, donde el ángulo de
      // salida cambia aunque la distancia al cordón sea la misma.
      const rumbo = Math.atan2(a.z - b.z, a.x - b.x);
      for (let i = -4; i <= 4; i++) {
        const arco = rumbo + i * Math.PI / 8;
        inicios.push({ x: a.x + (CORDON + RADIO) * Math.cos(arco), z: a.z + (CORDON + RADIO) * Math.sin(arco) });
      }
    }
    for (const [a, b] of NUDOS) {
      const t = Math.atan2(b.z - a.z, b.x - a.x);
      for (const f of [-1, 1]) inicios.push({
        x: (a.x + b.x) / 2 + f * (CORDON + RADIO) * Math.sin(t),
        z: (a.z + b.z) / 2 - f * (CORDON + RADIO) * Math.cos(t),
      });
    }
    for (const inicio of inicios) for (const lista of [[], [0], [1, 0], [0, 2, 1]]) {
      const j = Object.assign(new Colada(lista), inicio);
      for (let i = 0; i < 35 && !j.fin; i++) {
        j.ayudar();
        expect(Math.abs(j.z)).toBeLessThan(FONDO - RADIO);
      }
      expect(j).toMatchObject({ ...POZO, fin: true });
      expect(new Set(j.puntadas).size).toBe(3);
    }
  });
});

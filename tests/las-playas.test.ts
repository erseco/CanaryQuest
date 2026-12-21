import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { PLAYAS as B, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { ISLAS } from '../src/data/islas';
import { SITIOS } from '../src/atlas/carta';
import { PANORAMAS } from '../src/data/panoramas';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';
import {
  inicio,
  camino,
  alturaPaseo,
  transitable,
  rutaPuerto,
  tocarPaseo,
  puebloDeTerminal,
} from '../src/puerto/paseo';
import {
  PARADAS,
  INICIO,
  SALIDA,
  SUR,
  ALTO,
  GIRO,
  LLANO,
  ARRIBA,
  ABAJO,
  PUENTE,
  BONANZA,
  siguientePlayas,
} from '../src/puerto/sitios/playas-plano';
import { PARADAS as ROQUE, SUR as HI2 } from '../src/puerto/sitios/bonanza-plano';
import { buscar, POSES, VUELTA } from '../src/puerto/playas/vuelvepiedras';
import { CADENAS, anguloColumpio } from '../src/puerto/playas/merendero';
import { PERIODO, ola, grava } from '../src/puerto/playas/orilla';
import { bisagra } from '../src/puerto/playas/ronda';
import { mirarPlayas } from '../src/puerto/playas/camara';

const id = 'las-playas',
  norte = 'roque-de-la-bonanza';
describe('Del merendero a la punta de Las Playas', () => {
  it('permite ir y volver al roque y conservar la postal al viajar', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.x).toBeLessThan(SITIOS[norte].carta.x);
    expect(PANORAMAS.find(p => p.pueblo === id)).toBeDefined();
    expect(PUEBLOS[id].salidas.tierra).toBe(norte);
    expect(PUEBLOS[norte].salidas.desvio?.destino).toBe(id);
    expect(camino(norte, id)).toEqual(HI2);
    expect(camino(id, norte)).toEqual(SALIDA);
    expect(inicio(id)).toEqual(INICIO);
    for (const punto of ROQUE) expect(Math.hypot(HI2.x - punto.x, HI2.z - punto.z)).toBeGreaterThan(2.42);
    const p = SaveManager.nueva();
    descubrir(p, norte);
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
  it('las dos vueltas conservan la cota sin atajar por el muro ni por las mesas', () => {
    for (const [a, b] of [
      [-30, -25],
      [3, 22.6],
    ]) {
      expect(alturaPaseo(a, ARRIBA, id)).toBeCloseTo(ALTO);
      expect(alturaPaseo(a, ABAJO, id)).toBeCloseTo(LLANO);
      for (const z of [ARRIBA, ABAJO]) {
        expect(alturaPaseo(b, z, id)).toBeCloseTo(GIRO);
        expect(alturaPaseo((a + b) * 0.5, z, id)).toBeCloseTo((GIRO + (z === ARRIBA ? ALTO : LLANO)) * 0.5);
      }
      expect(transitable(b - 1, -8.4, id)).toBe(false);
      expect(transitable(b + 1, -8.4, id)).toBe(true);
    }
    for (const [x, z] of [
      [-6.83, -7.65],
      [-24, -1.47],
      [-16.72, -0.67],
      [0, 18],
      [PUENTE.x, PUENTE.z + 0.19],
      [-5.74, -15.52],
    ]) {
      expect(transitable(x, z, id)).toBe(false);
    }
    const puntos = [INICIO, SALIDA, SUR, ...PARADAS];
    for (const a of puntos) {
      const y = alturaPaseo(a.x, a.z, id);
      expect(tocarPaseo({ x: a.x, y: 17, z: a.z }, { x: 0, y: -1, z: 0 }, id, 34)?.distancia).toBeCloseTo(17 - y, 4);
      for (const b of puntos) {
        if (a === b) continue;
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toMatchObject({ x: b.x, z: b.z });
        let u = a,
          h = y;
        for (const v of ruta) {
          const pasos = Math.ceil(Math.hypot(v.x - u.x, v.z - u.z) / 0.114);
          for (let j = 1; j <= pasos; j++) {
            const x = u.x + ((v.x - u.x) * j) / pasos,
              z = u.z + ((v.z - u.z) * j) / pasos,
              q = alturaPaseo(x, z, id);
            if (!transitable(x, z, id) || Math.abs(q - h) > 0.056) throw Error(JSON.stringify({ x, z, h, q }));
            h = q;
          }
          u = v;
        }
      }
    }
  });
  it('con T recorre un circuito completo entre la rampa y la escalera', () => {
    for (const a of [SALIDA, INICIO]) expect(siguientePlayas(a.x, a.z)).toBe(B.panel);
    for (const [i, p] of PARADAS.entries()) {
      const siguiente = PARADAS[(i + 1) % PARADAS.length].nombre;
      expect(siguientePlayas(p.x, p.z).nombre).toBe(siguiente);
      expect(siguientePlayas(p.x, p.z, p.nombre).nombre).toBe(siguiente);
    }
  });

  it('el pico llega hasta la piedra antes de volcarla y el ave vuelve sin saltos', () => {
    const pasos = POSES.map(buscar);
    expect(pasos.map(p => p.pose)).toEqual([0, 1, 2, 3]);
    const p = pasos[1];
    const x =
      p.x +
      0.185 * Math.cos(p.cuello) -
      0.134 * Math.sin(p.cuello) +
      0.256 * Math.cos(p.pico) +
      0.026 * Math.sin(p.pico);
    const y =
      p.y +
      p.altura +
      0.185 * Math.sin(p.cuello) +
      0.134 * Math.cos(p.cuello) +
      0.256 * Math.sin(p.pico) -
      0.026 * Math.cos(p.pico);
    expect(Math.abs(x - p.piedra.x + 0.137)).toBeLessThan(0.041);
    expect(Math.abs(y - grava(x, p.z))).toBeLessThan(0.05);
    expect(pasos[2].piedra.y).toBeGreaterThan(p.piedra.y + 0.049);
    expect(pasos[3].x).toBeGreaterThan(p.x + 0.078);
    expect(pasos[3].piedra.x).toBeGreaterThan(p.piedra.x + 0.22);
    const a = buscar(0),
      b = buscar(VUELTA - 0.00001);
    expect(a.x).toBeCloseTo(b.x);
    expect(a.piedra.x).toBeCloseTo(b.piedra.x);
    expect(Math.cos(a.angulo)).toBeCloseTo(Math.cos(b.angulo));
    const camara = new PerspectiveCamera(37, 320 / 568, 0.5, 175);
    const d = PARADAS.find(p => p.detalle?.motivo === 'vuelvepiedras')!.detalle!;
    const punto = new Vector3();
    for (let i = 0; i < 200; i++) {
      const v = buscar((i * VUELTA) / 200);
      for (const giro of [0, Math.PI]) {
        mirarPlayas(camara, { ...d, x: v.x, y: v.y, z: v.z }, giro, 1);
        camara.updateMatrixWorld(true);
        punto.set(v.x, v.y + 0.267, v.z).project(camara);
        if (Math.abs(punto.x) > 0.6 || Math.abs(punto.y) > 0.6 || Math.abs(punto.z) >= 1)
          throw Error(JSON.stringify(punto));
      }
    }
    const curva = PARADAS.find(p => p.detalle?.motivo === 'curva')!.detalle!;
    mirarPlayas(camara, curva, 0, 1);
    camara.updateMatrixWorld(true);
    punto.set(BONANZA.x, 1.287, BONANZA.z).project(camara);
    expect(Math.hypot(punto.x, punto.y)).toBeLessThan(0.005);
  });
  it('la ola alcanza la grava y los dos columpios se desfasan sin depender del refresco', () => {
    expect(ola(0, 0)).toBeCloseTo(1);
    expect(ola(PERIODO / 2, 0)).toBeLessThan(0.05);
    for (const [i, l] of CADENAS.entries()) {
      const periodo = 2 * Math.PI * Math.sqrt(l / 9.81);
      expect(anguloColumpio(periodo, i)).toBeCloseTo(anguloColumpio(0, i));
      expect(anguloColumpio(0.5 * periodo, i)).toBeCloseTo(-anguloColumpio(0, i));
    }
    expect(anguloColumpio(4.4, 1)).toBeGreaterThan(anguloColumpio(4.4, 0) + 0.2);
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const d = new Float32Array(n);
        return { getChannelData: () => d };
      },
    } as unknown as AudioContext;
    const d = bisagra(c).getChannelData(0);
    expect(d.some(t => Math.abs(t) > 0.014)).toBe(true);
    expect(d.every(t => Number.isFinite(t) && Math.abs(t) < 0.054)).toBe(true);
    expect(Math.abs(d[0]) + Math.abs(d.at(-1)!)).toBeLessThan(0.0001);
  });
});

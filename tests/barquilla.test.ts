import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { alAgua, CESTOS, freno, ID_APAREJOS, origenCesto, distancia } from '../src/sistemas/Barquilla';
import { alcanza, orientar, pista, probar, surcar, tirar, travesia, FUERZA } from '../src/sistemas/Palada';
import { QuestManager } from '../src/sistemas/QuestManager';
import { vistaBarquilla } from '../src/puerto/barquilla/camara';
import { NIVEL_MAR } from '../src/puerto/oleaje';
import { PUEBLOS } from '../src/data/pueblos';
import { DIALOGOS, OBJETIVOS } from '../src/data/dialogos';

describe('La barquilla de Felo', () => {
  it('desvía la barquilla según la corriente y reproduce exactamente la estela prevista', () => {
    const b = alAgua(),
      p = probar(b, { x: 0, z: 1000 });
    expect(p.fin.x).toBeGreaterThan(b.x + 0.6);
    expect(p.fin.z - b.z).toBeCloseTo(FUERZA);
    for (const [i, q] of p.puntos.entries()) expect(distancia(q, surcar(p, i / (p.puntos.length - 1)))).toBeLessThan(1e-10);
    expect(probar(b, { x: 0, z: 0 }).fin).toBe(b);
    expect(probar(b, { x: NaN, z: 1 }).fin).toBe(b);
    expect(tirar(b)).toBe(b);
  });
  it('se detiene antes de agotar el espacio de los remos y revierte sin entregar ni quitar aparejos', () => {
    const b = alAgua();
    expect(probar(b, { x: 0, z: -3 }).freno).toBe('limite');
    expect(probar(b, { x: 3, z: 1 }).freno).toBe('proa');
    expect(probar({ ...b, x: 3, z: 13.33 }, { x: 0, z: 3 }).freno).toBe('boya');
    expect(probar({ ...b, x: 10.4, z: 19 }, { x: 0, z: 3 }).freno).toBe('dique');
    const viaje = travesia(b);
    viaje.avanzar(orientar(b));
    expect(viaje.atras).toBe(true);
    viaje.deshacer();
    expect(viaje.barca).toEqual(b);
    for (let i = 0; i < 4 && !alcanza(viaje.barca); i++) viaje.avanzar(pista(viaje.barca)!);
    const conCarga = viaje.izar();
    expect(conCarga.recogidos).toBe(1);
    expect(viaje.izar()).toBe(conCarga);
    viaje.deshacer();
    expect(viaje.barca).toBe(conCarga);
    viaje.reiniciar();
    expect(viaje.barca).toEqual(alAgua(1, conCarga.paladas));
  });
  it('permite recuperar los tres cestos con pistas, incluso al retomar contra un dique', () => {
    for (const inicio of [
      alAgua(),
      { ...alAgua(), x: 7.17, z: 24.06 },
      { ...alAgua(1), x: -3.13, z: 8.33 },
      { ...alAgua(2), x: 0.06, z: 22.98 },
    ]) {
      let b = inicio;
      for (let i = 0; i < 30 && b.recogidos < 3; i++) {
        if (alcanza(b)) {
          b = tirar(b);
          continue;
        }
        const d = pista(b)!;
        expect(d).toBeDefined();
        const p = probar(b, d);
        expect(p.freno).toBeUndefined();
        expect(p.fin).not.toBe(b);
        expect(p.puntos.every(q => !freno(q))).toBe(true);
        b = p.fin;
      }
      expect(b.recogidos).toBe(3);
      expect(tirar(b)).toBe(b);
      expect(pista(b)).toBeUndefined();
    }
  });
  it('exige hablar en La Laja, tres orígenes distintos y una única entrega', () => {
    const qm = new QuestManager({});
    const felo = PUEBLOS['caleta-de-sebo'].personaje!;
    expect(felo.mision).toBe(ID_APAREJOS);
    expect(OBJETIVOS[ID_APAREJOS].pasos).toHaveLength(3);
    expect(DIALOGOS['pescador-gracias']).toBeTruthy();
    const hablar = { tipo: 'hablar', objetivo: felo.npc } as const;
    qm.activar(ID_APAREJOS);
    qm.notificar(hablar);
    for (let i = 0; i < 3; i++) {
      const recoger = { tipo: 'recoger', objetivo: 'aparejo', origen: origenCesto(i) } as const;
      qm.notificar(recoger);
      qm.notificar(recoger);
      if (i < 2) expect(qm.pasoActual(ID_APAREJOS)?.tipo).toBe('recoger');
    }
    expect(qm.pasoActual(ID_APAREJOS)?.tipo).toBe('hablar');
    qm.notificar(hablar);
    expect(qm.estaCompletada(ID_APAREJOS)).toBe(true);
    expect(qm.notificar(hablar)).toEqual([]);
  });
  it('encuadra barco y bandera entre mandos y convierte un toque en coordenadas del puerto', () => {
    const v = vistaBarquilla();
    for (const [w, h] of [
      [320, 617],
      [414, 896],
      [742, 320],
      [1180, 720],
    ]) {
      const libre = { x: w * 0.492, y: h * 0.439, w: w - 32, h: h - 162 };
      for (const i of [0, 1, 2]) {
        const b = alAgua(i),
          c = CESTOS[i];
        v.encuadrar(b, w, h, libre);
        for (const [q, y] of [
          [b, 0.4],
          [c, 1.58],
        ] as const) {
          const p = new Vector3(q.x, NIVEL_MAR + y, q.z).project(v.camara);
          const x = (w * (1 + p.x)) / 2,
            z = (h * (1 - p.y)) / 2;
          expect(Math.abs(x - libre.x)).toBeLessThan(libre.w / 2);
          expect(Math.abs(z - libre.y)).toBeLessThan(libre.h / 2);
          expect(v.tocar(x, z, q)).toBe(q);
        }
        const u = v.direccion(1, 0);
        expect(v.deriva(u)).toBeCloseTo(0);
        const p = new Vector3(b.x, NIVEL_MAR, b.z).project(v.camara);
        expect(distancia(b, v.tocar((w * (1 + p.x)) / 2, (h * (1 - p.y)) / 2)!)).toBeLessThan(0.0001);
      }
    }
  });
});

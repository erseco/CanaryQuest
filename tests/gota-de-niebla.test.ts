import { describe, it, expect } from 'vitest';
import { Group, Vector3 } from 'three';
import { NUBE, etapaGuardada } from '../src/sistemas/Nube';
import { ANCHO, FONDO, TRAMOS, RADIO, ALTO_BARRERA, cabe, distancia, senda, cruce } from '../src/sistemas/Gotas';
import { GotaDeNiebla } from '../src/sistemas/GotaDeNiebla';
import { SaveManager } from '../src/sistemas/SaveManager';
import { lupa } from '../src/puerto/garoe/gotas/camara';
import { eco } from '../src/puerto/garoe/gotas/sonido';

function pasar(j: GotaDeNiebla, n: number) {
  for (let i = 0; i < n; i++) j.avanzar(0.05);
}

describe('El viaje de una gota por el Garoé', () => {
  it('permite recuperar el rumbo desde cada rincón y en cualquier orden de recogida', () => {
    for (const t of TRAMOS) {
      expect([t.mapa.length, t.perlas.length]).toEqual([FONDO, 3]);
      for (const fila of t.mapa) expect(fila.length).toBe(ANCHO);
      for (let z = 0; z < FONDO; z++)
        for (let x = 0; x < ANCHO; x++)
          if (t.piso(x, z)) {
            expect(cabe(t, { x, z })).toBe(true);
            for (let n = 0; n < 8; n++) {
              const tomas = [1, 2, 4].map(b => !!(n & b));
              const s = senda(t, { x, z }, tomas);
              const destino = s.at(-1)!;
              expect(s[0]).toEqual({ x, z });
              expect(n === 7 ? [t.meta] : t.perlas.filter((_, k) => !tomas[k])).toContainEqual(destino);
              for (let j = 1; j < s.length; j++) {
                const p = s[j - 1],
                  q = s[j];
                if (distancia(p, q) !== 1 && (t.poro(p) < 0 || t.poro(q) !== 1 - t.poro(p)))
                  throw Error('Atajo imposible');
              }
            }
          }
    }
  });
  it('se frena al tocar un nervio, lo salta al mantener rumbo y cae sin atravesar una oruga', () => {
    const j = new GotaDeNiebla();
    j.mover(0, 1);
    pasar(j, 18);
    expect(j.z).toBeCloseTo(j.mapa.barreras[0].z0 - RADIO);
    expect(j.sonidos.filter(a => a === 'barrera')).toHaveLength(1);
    j.accion();
    pasar(j, 5);
    expect(j.h).toBeGreaterThan(ALTO_BARRERA);
    const v = j.vy;
    j.accion();
    expect(j.vy).toBe(v);
    pasar(j, 14);
    expect(j.z).toBeGreaterThan(5);
    expect(j.h).toBe(0);
    j.repetir();
    j.mover(0, -1);
    pasar(j, 47);
    expect(j.x).toBe(1);
    expect(j.z).toBeCloseTo(1.5 + RADIO);
    j.apuntar({ x: 2, z: 3 });
    pasar(j, 29);
    j.apuntar({ x: 2, z: 2 });
    pasar(j, 23);
    expect(j.cantidad).toBe(1);
    j.mover(1, 0);
    j.accion();
    pasar(j, 13);
    expect(j.x).toBeLessThanOrEqual(2.5 - RADIO);
    expect(j.cantidad).toBe(1);
    expect(cabe(j.mapa, j)).toBe(true);
  });
  it('cierra el aro hasta reunir las tres gotas y no cuenta una perla dos veces', () => {
    const j = new GotaDeNiebla();
    j.apuntar(j.mapa.perlas[1]);
    pasar(j, 28);
    expect(j.cantidad).toBe(1);
    expect(j.sonidos.filter(a => a === 'perla')).toHaveLength(1);
    j.apuntar(j.mapa.partida);
    pasar(j, 22);
    j.apuntar(j.mapa.meta);
    pasar(j, 60);
    j.accion();
    pasar(j, 22);
    expect(distancia(j, j.mapa.meta)).toBeLessThan(0.11);
    expect(j.abierta).toBe(false);
    expect(j.fase).toBe('rodar');
    expect(j.borde).toBeGreaterThan(0);
  });
  it('se puede entrar y volver por el mismo poro sin que se repita la inmersión al salir', () => {
    const j = new GotaDeNiebla(1, true);
    for (let i = 0; i < 42 && j.accionGuia !== 'poro' && j.enMarcha; i++) j.accion();
    expect(j.enPoro).toBe(0);
    j.reducir(false);
    j.alternar();
    j.accion();
    pasar(j, 4);
    expect(j.fase).toBe('poro');
    j.pausar();
    const t = j.t;
    pasar(j, 19);
    j.accion();
    j.mover(1, 1);
    j.repetir();
    expect(j.t).toBe(t);
    expect(j.fase).toBe('poro');
    j.pausar();
    pasar(j, 27);
    expect(j.enPoro).toBe(1);
    j.accion();
    pasar(j, 13);
    expect(j.enPoro).toBe(0);
  });
  it('reaparece en la otra boca y señala la gota de esa zona antes de ofrecer el regreso', () => {
    const j = new GotaDeNiebla(1);
    j.alternar();
    for (let i = 0; i < 12; i++) j.accion();
    j.alternar();
    expect(j.cantidad).toBe(2);
    expect(j.zonaActual).toBe('cruzar');
    j.accion();
    pasar(j, 4);
    expect(j.puntoVisible).toMatchObject(j.mapa.poros[0]);
    pasar(j, 5);
    expect(j.puntoVisible).toMatchObject(j.mapa.poros[1]);
    expect(j.fase).toBe('poro');
    pasar(j, 5);
    expect(j.enPoro).toBe(1);
    expect(j.zonaActual).toBe('abajo');
    expect(j.gotasDeMiLado).toBe(1);
    j.accion();
    pasar(j, 14);
    expect(j.enPoro).toBe(0);
    expect(j.zonaActual).toBe('cruzar');
  });
  it('cambiar el movimiento con el poro en pausa aplaza la salida y el sonido', () => {
    const j = new GotaDeNiebla(1);
    j.alternar();
    for (let i = 0; i < 12; i++) j.accion();
    j.alternar();
    j.accion();
    pasar(j, 4);
    j.pausar();
    const s = j.pasoPorRoca;
    j.reducir(true);
    pasar(j, 44);
    expect(j.pasoPorRoca).toBe(s);
    expect(j.fase).toBe('poro');
    expect(j.sonidos).not.toContain('brote');
    j.pausar();
    expect(j.guia).toBe(true);
    expect(j.enPoro).toBe(1);
    expect(j.sonidos.filter(s => s === 'brote')).toHaveLength(1);
  });
  it('la corriente arrastra a ras de suelo y se puede nadar en contra', () => {
    const j = new GotaDeNiebla(2);
    j.x = 2;
    j.z = 6;
    j.mover(1, 0);
    j.soltar();
    pasar(j, 11);
    expect(j.x).toBeGreaterThan(2.6);
    j.mover(-1, 0);
    pasar(j, 14);
    expect(j.x).toBeLessThan(2);
  });

  it('recorre los tres tramos a mano, a distintas frecuencias y sin cortar las esquinas', () => {
    for (const dt of [0.016, 0.05, 0.125]) {
      const j = new GotaDeNiebla();
      let saltos = 0,
        viajes = 0;
      for (let k = 0; k < 131 && !j.final; k++) {
        if (j.fase === 'llegada') {
          j.accion();
          continue;
        }
        const a = senda(j.mapa, j, j.tomas),
          o = a[1] ?? a[0];
        if (a.length >= 2 && cruce(j.mapa, a[0], o) === 'poro') {
          pasar(j, 14);
          expect(j.enPoro).toBe(0);
          j.accion();
          viajes++;
          pasar(j, 14);
          continue;
        }
        j.apuntar(o);
        let i = 0;
        while (distancia(j, o) > 0.139 && j.enMarcha && i++ < 96) {
          j.avanzar(dt);
          if (!cabe(j.mapa, j)) throw Error('La gota ha salido del camino');
          if (j.t - j.choque < dt + 0.0001 && !j.vy) {
            j.accion();
            saltos++;
          }
        }
        expect(i).toBeLessThan(96);
      }
      expect(j.cantidad).toBe(3);
      expect(j.final).toBe(true);
      expect(viajes).toBe(1);
      expect(saltos).toBeGreaterThanOrEqual(7);
    }
  });
  it('la guía admite cambios de rumbo, reinicio de tramo y modo reducido a mitad de salto', () => {
    const j = new GotaDeNiebla();
    j.mover(1, 0);
    j.accion();
    pasar(j, 5);
    j.pausar();
    j.reducir(true);
    j.pausar();
    expect(j.guia).toBe(true);
    expect(j.h).toBe(0);
    j.mover(1, 0);
    j.mover(0, -1);
    j.repetir();
    expect(distancia(j, j.mapa.partida)).toBe(0);
    let intentos = 0;
    for (let n = 0; n < 3; n++) {
      expect(j.etapa).toBe(n);
      while (j.enMarcha && intentos++ < 75) {
        const x = j.x,
          z = j.z;
        pasar(j, 24);
        expect([j.x, j.z]).toEqual([x, z]);
        j.accion();
      }
      expect(j.cantidad).toBe(3);
      expect(j.etapa).toBe(n);
      j.accion();
    }
    expect(j.final).toBe(true);
  });
  it('toca el plano inclinado bajo toda la senda y recoge también al pulsar el destello', () => {
    for (const [w, h, a, b, c, d] of [
      [320, 568, 9, 71, 302, 299],
      [568, 320, 9, 9, 356, 302],
      [1280, 720, 36, 96, 1208, 407],
      [260, 570, 6, 97, 248, 240],
      [1920, 1080, 26, 102, 1868, 728],
    ]) {
      const g = new Group(),
        o = lupa(g),
        m = { x: a + c / 2, y: b + d / 2, w: c, h: d };
      for (const [n, t] of TRAMOS.entries()) {
        o.mirar(n, w, h, m);
        const j = new GotaDeNiebla(n);
        const pantalla = (x: number, y: number, z: number) => {
          const p = new Vector3(x, y, z).applyMatrix4(g.matrixWorld).project(o.camara);
          const px = (w * (1 + p.x)) / 2,
            py = (h * (1 - p.y)) / 2;
          if (px < a || px > a + c || py < b || py > b + d) throw Error(JSON.stringify({ n, w, h, x, y, z, px, py }));
          return [px, py] as const;
        };
        for (let z = 0; z < FONDO; z++)
          for (let x = 0; x < ANCHO; x++)
            if (t.piso(x, z)) {
              const p = o.leer(...pantalla(x, 0, z));
              expect(distancia(p, { x, z })).toBeLessThan(0.00001);
              pantalla(x, 1.261, z);
            }
        for (const p of t.perlas) expect(o.leer(...pantalla(p.x, 0.517, p.z), j)).toEqual(p);
      }
    }
  });
  it('recupera cada etapa y descarta datos inválidos y marcas de una nube ya conseguida', () => {
    for (const n of [undefined, 0, 3, -1, 1.5, NaN, null, '1', {}]) expect(etapaGuardada(n)).toBeUndefined();
    const p = SaveManager.nueva();
    p.escalaEstaca = 1;
    try {
      for (const n of [1, 2, -1, 5, undefined]) {
        p.nieblaGaroe = n;
        SaveManager.guardar(p);
        const leida = SaveManager.cargar();
        expect(leida?.nieblaGaroe).toBe(etapaGuardada(n));
        expect(leida?.escalaEstaca).toBe(1);
      }
      p.nieblaGaroe = 2;
      p.inventario.push(NUBE);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.nieblaGaroe).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toEqual([NUBE]);
    } finally {
      SaveManager.borrar();
    }
  });
  it('sintetiza los diez sonidos del agua sin recortes al inicio o al acabar', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const d = new Float32Array(n);
        return { getChannelData: () => d };
      },
    } as unknown as AudioContext;
    for (const s of [
      'salto',
      'suelo',
      'perla',
      'barrera',
      'abrir',
      'viaje',
      'brote',
      'lluvia',
      'salida',
      'final',
    ] as const) {
      const d = eco(c, s).getChannelData(0);
      expect(d.every(a => Number.isFinite(a) && Math.abs(a) < 0.557)).toBe(true);
      expect(d.some(a => Math.abs(a) > 0.041)).toBe(true);
      expect(Math.abs(d[0]) + Math.abs(d.at(-1)!)).toBeLessThan(0.001);
    }
  });
});

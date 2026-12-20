import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import { RespuestaFonda, RESPUESTAS } from '../src/sistemas/RespuestaFonda';
import { TamborBolsillo } from '../src/sistemas/TamborBolsillo';
import { TAMBOR_POZO, leerCompasPozo, marcaCoplas, VERSOS_POZO, type Pulso } from '../src/sistemas/Coplas';
import { SaveManager } from '../src/sistemas/SaveManager';
import { RESPUESTA } from '../src/data/dialogos';
import { palillo } from '../src/puerto/pozo/respuesta/palillo';
import { ojoDelPatio } from '../src/puerto/pozo/respuesta/camara';
import { tallerSalon } from '../src/puerto/pena/madera';
import { PARCHE } from '../src/puerto/pozo/tambor';
import { muestraRespuesta } from '../src/puerto/pozo/respuesta/sonidos';

function hastaElEco(j: RespuestaFonda) {
  for (let n = 0; n < 300 && j.parte !== 'eco'; n++) j.actualizar(0.041);
  expect(j.parte).toBe('eco');
}
function acompañar(j: RespuestaFonda) {
  for (const p of j.notas) {
    if (p) j.tocar(p);
    else j.aire();
  }
}
describe('La respuesta de la fonda', () => {
  it('permite escuchar y contestar los cuatro versos, primero un golpe aislado y dos juntos', () => {
    expect(RESPUESTAS).toHaveLength(VERSOS_POZO);
    expect(RESPUESTA.letra).toHaveLength(VERSOS_POZO);
    expect(RESPUESTAS[0].notas).toEqual(['grave', null, 'abierto', 'seco']);
    for (const fps of [10, 24, 30, 60, 144]) {
      for (const desvio of [-0.106, 0, 0.112]) {
        const j = new RespuestaFonda();
        for (let r = 0; r < VERSOS_POZO; r++) {
          j.tocar();
          const timbres = [];
          let pulsado = -1;
          for (let n = 0; n < fps * 16 && j.suena; n++) {
            j.actualizar(1 / fps);
            if (j.parte === 'nela' && j.sonidos.length) {
              expect(j.gesto).toBe(1);
              timbres.push(...j.sonidos);
            }
            j.sonidos.length = 0;
            if (j.parte === 'eco' && pulsado !== j.cursor && j.reloj >= j.cursor * j.paso + desvio) {
              pulsado = j.cursor;
              if (!j.falta) {
                j.tocar();
                j.tocar();
              }
            }
          }
          expect(timbres).toEqual(j.notas.filter(Boolean));
          expect(j.resueltas).toBe(r + 1);
          expect(j.fallos).toBe(0);
        }
        expect(j.final).toBe(true);
        j.tocar();
        j.repetir();
        expect(j.final).toBe(true);
        expect(j.t).toBeGreaterThan(30);
        expect(j.t).toBeLessThan(42);
      }
    }
  });
  it('distingue el golpe de más del que falta y repite únicamente el verso pendiente', () => {
    const j = new RespuestaFonda(2, true);
    j.tocar();
    hastaElEco(j);
    j.sonidos.length = 0;
    for (const g of j.notas)
      if (g) j.aire();
      else j.tocar();
    expect(j.parte).toBe('ensayo');
    expect(j.marcas[0]).toBe('falta');
    expect(j.marcas[2]).toBe('sobra');
    expect(j.fallos).toBe(j.notas.length);
    expect(j.resueltas).toBe(2);
    j.repetir();
    hastaElEco(j);
    acompañar(j);
    expect(j.resueltas).toBe(3);
    expect(j.parte).toBe('verso');
  });
  it('deja tiempo ilimitado en cada ficha con movimiento reducido y respeta las pausas', () => {
    const j = new RespuestaFonda(undefined, true);
    j.tocar();
    hastaElEco(j);
    j.tocar();
    const reloj = j.reloj;
    for (let i = 0; i < 5000; i++) j.actualizar(0.1);
    expect(j.reloj).toBe(reloj);
    expect(j.espera).toBe(true);
    expect(j.falta).toBe(true);
    const tiempo = j.t;
    j.pausar();
    j.repetir();
    j.tocar();
    j.aire();
    j.ayudar();
    j.actualizar(0.06);
    expect(j.cursor).toBe(1);
    expect(j.t).toBe(tiempo);
    expect(j.sonidos).toEqual([]);
    j.pausar();
    j.aire();
    j.tocar();
    j.tocar();
    expect(j.resueltas).toBe(1);
  });
  it('puede pasar de tiempo real a turnos tras un toque y volver por la misma ficha', () => {
    const j = new RespuestaFonda();
    j.tocar();
    hastaElEco(j);
    j.tocar();
    j.ayudar();
    expect(j.cursor).toBe(1);
    j.aire();
    j.ayudar();
    expect(j.parte).toBe('preparar');
    hastaElEco(j);
    expect(j.cursor).toBe(2);
    j.tocar();
    j.reducir(true);
    expect(j.cursor).toBe(3);
    j.tocar();
    expect(j.resueltas).toBe(1);
    j.tocar();
    hastaElEco(j);
    acompañar(j);
    expect(j.resueltas).toBe(2);
  });
  it('no da por bueno golpear siempre ni quedarse esperando sin contestar', () => {
    const j = new RespuestaFonda();
    for (const insistir of [true, false]) {
      j.repetir();
      for (let q = 0; q < 290 && j.suena; q++) {
        j.actualizar(0.05);
        if (insistir && j.parte === 'eco') j.tocar();
      }
      expect(j.parte).toBe('ensayo');
      expect(j.resueltas).toBe(0);
      expect(j.fallos).toBe(insistir ? 1 : 3);
    }
  });
});

describe('Tambor del Pozo', () => {
  it('deja improvisar sin borrar el ritmo, reproduce los silencios y admite correcciones', () => {
    const frase: Pulso[] = ['grave', null, 'abierto', 'seco', 'grave', 'abierto', null, 'grave'];
    const j = new TamborBolsillo();
    for (const n of frase) expect(j.tocar(n)).toBe(true);
    expect(j.tocar('seco')).toBe(false);
    expect(j.notas).toEqual(frase);
    expect(j.ultimo).toBe('seco');
    j.sonidos.length = 0;
    j.escuchar();
    for (let i = 0; i < 349; i++) j.actualizar(0.01);
    expect(j.sonidos).toEqual(frase.filter(Boolean));
    j.actualizar(0.01);
    expect(j.indice).toBe(0);
    j.elegir(1);
    expect(j.sonando).toBe(false);
    j.tocar('seco');
    expect(j.notas[1]).toBe('seco');
    j.deshacer();
    expect(j.notas[1]).toBe('abierto');
    j.elegir(-2);
    j.deshacer();
    expect(j.cursor).toBe(0);
    while (j.notas.length) j.deshacer();
    expect(j.deshacer()).toBe(false);
    j.escuchar();
    expect(j.sonando).toBe(false);
  });
  it('no importa versos parciales ni muestras inválidas y conserva las partidas anteriores', () => {
    for (const n of [null, undefined, '1', 0, 4, 0.5, -2, Infinity]) expect(marcaCoplas(n)).toBeUndefined();
    for (const q of [[], [true], ['seco', 0], [null, 'otro'], {}, Array(9).fill(null), Array(2)])
      expect(leerCompasPozo(q)).toBeUndefined();
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.coplasPozo).toBeUndefined();
      p.coplasPozo = 2;
      p.compasPozo = [null, 'abierto'];
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.compasPozo).toBeUndefined();
      expect(new RespuestaFonda(SaveManager.cargar()?.coplasPozo).indice).toBe(2);
      p.inventario.push(TAMBOR_POZO);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.coplasPozo).toBeUndefined();
      const j = new TamborBolsillo(SaveManager.cargar()?.compasPozo);
      expect(j.notas).toEqual([null, 'abierto']);
      j.tocar('grave');
      expect(SaveManager.cargar()?.compasPozo).toEqual([null, 'abierto']);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('separa centro, media distancia y borde en la piel inclinada y apoya el palo en el punto tocado', () => {
    const o = tallerSalon(false),
      g = new T.Group();
    const m = palillo(o, g),
      vista = ojoDelPatio();
    m.caja.rotation.x = 0.866;
    m.caja.position.set(0.531, 0.538, 0.424);
    m.caja.scale.setScalar(1.791);
    o.cerrar();
    for (const [w, h, an, al] of [
      [304, 580, 291, 252],
      [480, 300, 267, 246],
      [844, 390, 601, 307],
      [1440, 900, 1417, 604],
    ]) {
      vista.medir(w, h, { x: an / 2 + 6, y: h / 2, w: an, h: al });
      g.updateMatrixWorld(true);
      for (const [x, esperado] of [
        [0.062, 'grave'],
        [-0.169, 'abierto'],
        [-0.229, 'seco'],
      ] as const) {
        const q = m.parche.localToWorld(new T.Vector3(x, 0, 0)).project(vista.camara);
        const punto = vista.punto((w * (1 + q.x)) / 2, (h * (1 - q.y)) / 2, w, h, m.parche);
        expect(m.apuntar(punto)).toBe(esperado);
        m.colocar(esperado, 1, 0.25, false, false, true);
        const punta = m.caja.worldToLocal(m.palo.localToWorld(new T.Vector3(0, 0.494, 0)));
        expect(punta.y - 0.041).toBeCloseTo(PARCHE, 7);
        expect(punta.x).toBeCloseTo(x, 2);
      }
    }
  });
  it('genera avisos breves y distintos de los tres golpes', () => {
    const c = {
      sampleRate: 24000,
      createBuffer: (_: number, n: number) => {
        const muestras = new Float32Array(n);
        return { getChannelData: () => muestras };
      },
    } as unknown as AudioContext;
    const diferencias = new Set<number>();
    for (const s of ['grave', 'abierto', 'seco', 'entrada', 'falta', 'verso', 'copla'] as const) {
      const d = muestraRespuesta(c, s).getChannelData(0);
      const pico = d.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
      expect(pico).toBeGreaterThan(0.01);
      expect(pico).toBeLessThan(0.74);
      diferencias.add(d.length + d[151]);
    }
    expect(diferencias.size).toBe(7);
  });
});

import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import {
  VozBarro,
  TRIO,
  FIN_TRIO,
  MAX_ARENA,
  PERFILES,
  COPLAS,
  TONOS,
  CAPACIDAD,
  litros,
  nivel,
  tono,
  recuperarAfinacion,
  recuperarCopla,
} from '../src/sistemas/VozBarro';
import { SaveManager } from '../src/sistemas/SaveManager';
import { dejarHuecoAlPie, DISTANCIA_INICIAL, mirarDetalle } from '../src/puerto/encuadre';
import { VISITAS } from '../src/puerto/betancuria/pasos';
import { mesa } from '../src/puerto/betancuria/coro/mesa';
import { muestraBarro } from '../src/puerto/betancuria/coro/sonido';

const jugar = (i = 0) => new VozBarro(i, false, undefined);
describe('La voz del barro', () => {
  it('mide el volumen bajo el perfil y sube la nota al reducir el aire', () => {
    for (let i = 0; i < PERFILES.length; i++) {
      const total = litros(i);
      expect(total).toBeGreaterThan(0.61);
      let ultima = 0,
        anterior = 0;
      for (let n = 1; n <= 80; n++) {
        const fraccion = (n * MAX_ARENA) / 80;
        const h = nivel(i, fraccion),
          f = tono(i, fraccion);
        expect(h).toBeGreaterThan(anterior);
        expect(f).toBeGreaterThan(ultima);
        expect(litros(i, h) / total).toBeCloseTo(fraccion, 5);
        expect(f / tono(i, 0)).toBeCloseTo(1 / Math.sqrt(1 - fraccion), 6);
        anterior = h;
        ultima = f;
      }
      expect(tono(i, 1)).toBe(tono(i, MAX_ARENA));
      expect(tono(i, -0.51)).toBe(tono(i, 0));
      expect(tono(i, jugar(i).meta)).toBeCloseTo(TONOS[i], 5);
    }
  });
  it('se puede afinar desde cualquier altura, a ambos lados de la meta y sin audio', () => {
    for (let i = 0; i < 3; i++)
      for (let n = 0; n <= 128; n++) {
        const j = jugar(i);
        j.probar();
        expect(j.fase).toBe(i);
        j.ajustar((MAX_ARENA * n) / 128);
        for (let k = 0; k < 51 && !j.coincide; k++) j.mover(j.arena < j.meta ? 1 : -1);
        expect(j.coincide).toBe(true);
        j.probar();
        expect(j.fase).toBe(i + 1);
      }
  });
  it('cada frase se oye en orden, permite pausar, repetir y retomar desde la nota correcta', () => {
    const j = jugar(3);
    for (const serie of COPLAS) {
      expect(j.cantando).toBe(true);
      j.actualizar(1);
      j.pausar();
      j.tocar(0);
      const antes = j.tiempo;
      j.actualizar(9);
      expect(j.tiempo).toBe(antes);
      expect(j.sonidos).toEqual([]);
      j.pausar();
      for (let k = 0; k < 480; k++) j.actualizar(1 / 60);
      expect(j.cantando).toBe(false);
      expect(j.sonidos.map(s => s.hz)).toEqual(serie.map(n => TONOS[n]));
      j.tocar(serie[0]);
      j.tocar((serie[1] + 1) % 3);
      expect(j.aviso).toBeGreaterThan(0);
      expect(j.acertadas).toBe(1);
      j.escuchar();
      j.tocar(serie[1]);
      expect(j.acertadas).toBe(1);
      j.probar();
      expect(j.cantando).toBe(false);
      for (const i of serie.slice(1)) j.tocar(i);
    }
    expect(j.fin).toBe(true);
    expect(j.copla).toEqual([]);
  });
  it('la ayuda deja completar ambas frases por turnos y un reintento conserva la composición', () => {
    const base = [1, 0, 2];
    const j = new VozBarro(1, true, base);
    j.repetir();
    expect(j.fase).toBe(0);
    for (let i = 0; i < 3; i++) {
      j.ayudar();
      j.probar();
    }
    j.ayudar();
    for (const serie of COPLAS)
      for (const i of serie) {
        expect(j.sugerencia).toBe(i);
        j.probar();
      }
    expect(j.fin).toBe(true);
    expect(j.copla).toEqual(base);
    for (let i = 0; i < 15; i++) j.tocar(i % 3);
    expect(j.copla.length).toBe(CAPACIDAD);
    expect(j.copla).toEqual([0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]);
    j.probar();
    j.actualizar(0.22);
    expect(j.tocadas).toBe(1);
    j.tocar(1);
    expect(j.copla.at(-1)).toBe(2);
    j.ayudar();
    expect(j.copla.at(-1)).toBe(1);
    expect(j.cantando).toBe(false);
    expect(base).toEqual([1, 0, 2]);
  });
  it('deshacer una nota con la melodía llena recupera también la primera, incluso si era un cero', () => {
    const base = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2];
    const j = new VozBarro(0, true, base);
    for (let k = 0; k < CAPACIDAD; k++) j.tocar(1);
    expect(j.copla).toEqual(Array(CAPACIDAD).fill(1));
    for (let k = 0; k < CAPACIDAD; k++) j.ayudar();
    expect(j.copla).toEqual(base);
    j.tocar(1);
    j.pausar();
    j.ayudar();
    expect(j.copla).toEqual([...base.slice(1), 1]);
    j.pausar();
    j.ayudar();
    expect(j.copla).toEqual(base);
    j.ayudar();
    expect(j.copla).toEqual(base.slice(0, -1));
  });
  it('solo guarda las notas del instrumento ganado y recupera las dos partes del eco', () => {
    const datos = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => datos.set(k, v),
      getItem: (k: string) => datos.get(k) ?? null,
      removeItem: (k: string) => datos.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      p.copla = [1, 0, 1];
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.copla).toBeUndefined();
      for (let i = 1; i < FIN_TRIO; i++) {
        p.afinacion = i;
        SaveManager.guardar(p);
        expect(SaveManager.cargar()?.afinacion).toBe(i);
      }
      p.inventario.push(TRIO);
      SaveManager.guardar(p);
      const q = SaveManager.cargar()!;
      expect(q.afinacion).toBeUndefined();
      expect(q.copla).toEqual(p.copla);
      p.copla = [1, -1, 0];
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.copla).toBeUndefined();
      for (const n of [null, undefined, FIN_TRIO, '1', NaN, Infinity, -2, 2.1]) expect(recuperarAfinacion(n)).toBe(0);
      for (const c of [null, '120', undefined, [], [1, 2, 4], [1, false], ['0']]) expect(recuperarCopla(c)).toEqual([]);
      expect(recuperarCopla([...Array(19).fill(0), 2])).toEqual([...Array(11).fill(0), 2]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('coinciden las posiciones en la cámara y los blancos táctiles con el móvil girado', () => {
    const m = mesa();
    try {
      for (const [w, h] of [
        [320, 568],
        [568, 320],
        [412, 844],
        [844, 390],
        [1432, 863],
        [150, 252],
      ]) {
        const marco = { x: w * 0.47, y: h * 0.497, w: w * 0.9, h: h * 0.67 };
        const lugar = (x: number, y: number, z: number) => {
          const a = new T.Vector3(x, y, z).project(m.camara);
          expect(Math.max(Math.abs(a.x), Math.abs(a.y))).toBeLessThan(1);
          return [((a.x + 1) * w) / 2, ((1 - a.y) * h) / 2] as const;
        };
        for (let i = 0; i < 3; i++) {
          const j = jugar(i);
          j.ayudar();
          m.dibujo(j, w, h, marco, true);
          const oro = m.escena.children.find(
            o => o.isObject3D && o.position.x > 0.902 && o.position.x < 0.909 && o.position.y > 0.15 && o.visible,
          )!;
          expect(m.enPajaro(...lugar(oro.position.x, oro.position.y, oro.position.z))).toBe(true);
        }
        m.dibujo(jugar(3), w, h, marco, false);
        for (let i = 0; i < 3; i++) {
          const { x, y, z } = m.escena.getObjectByName('replica-' + i)!.position;
          for (const d of [-0.431, 0.463]) expect(m.vaso(...lugar(x + d, y + 0.639, z + 0.12))).toBe(i);
          expect(m.vaso(...lugar(x, y + 1.423, z))).toBe(i);
        }
      }
    } finally {
      m.cerrar();
    }
    expect(m.escena.children).toHaveLength(0);
  });
  it('en la peana el toque sobre el asa que da al centro sigue eligiendo la vasija lateral', () => {
    const m = mesa(),
      j = new VozBarro(0, true, []);
    const w = 390,
      h = 718;
    try {
      for (const pulso of [0, 0.737]) {
        j.indice = 0;
        j.pulso = pulso;
        m.dibujo(j, w, h, { x: w / 2, y: h * 0.433, w: w - 24, h: 488 }, false);
        expect(m.marco().escalon).toBe(true);
        m.escena.updateMatrixWorld(true);
        for (let i = 0; i < 3; i++) {
          const objeto = m.escena.getObjectByName('replica-' + i)!.children[0] as T.Mesh;
          const pos = objeto.geometry.attributes.position;
          let cerca = 0;
          for (let k = 0; k < pos.count; k += 39) {
            const p = new T.Vector3().fromBufferAttribute(pos, k).applyMatrix4(objeto.matrixWorld);
            if (Math.abs(p.x) > 0.423 || p.y < 0.493 || p.y > 1.937) continue;
            p.project(m.camara);
            expect(m.vaso((w * (1 + p.x)) / 2, (h * (1 - p.y)) / 2)).toBe(i);
            cerca++;
          }
          expect(cerca).toBeGreaterThan(0);
        }
      }
    } finally {
      m.cerrar();
    }
  });
  it('mantiene la boca del coro entre los controles al cambiar la altura del pie', () => {
    const camara = new T.PerspectiveCamera(37, 480 / 320, 0.5, 175);
    const vasija = VISITAS.find(r => r.detalle?.motivo === 'vasija')!.detalle!;
    for (const pie of [134, 185, 218, 278]) {
      for (const zoom of [0.79, 1, 1.173]) {
        mirarDetalle(camara, vasija, 1, DISTANCIA_INICIAL / zoom);
        dejarHuecoAlPie(camara, true, 480, 320, 49, pie);
        camara.updateMatrixWorld(true);
        for (const y of [-0.214, 0, 0.214]) {
          const borde = new T.Vector3(-0.854, vasija.y + y, vasija.z);
          const p = borde.clone().project(camara);
          const fila = 160 * (1 - p.y);
          expect(fila).toBeGreaterThan(49);
          expect(fila).toBeLessThan(pie);
          const rayo = new T.Raycaster();
          rayo.setFromCamera(new T.Vector2(p.x, p.y), camara);
          expect(rayo.ray.distanceToPoint(borde)).toBeLessThan(1e-5);
        }
      }
    }
    expect(camara.view?.enabled).toBe(false);
  });
  it('genera soplos con la fundamental prevista y sin saturación', () => {
    for (const sampleRate of [16000, 48000]) {
      const ctx = {
        sampleRate,
        createBuffer: (_: number, n: number) => {
          const a = new Float32Array(n);
          return { getChannelData: () => a };
        },
      } as unknown as AudioContext;
      for (const hz of TONOS) {
        const a = muestraBarro(ctx, { tipo: 'vasija', hz }).getChannelData(0);
        const energia = (f: number) => {
          let c = 0,
            s = 0;
          for (let i = 0; i < a.length; i++) {
            const ang = (2 * Math.PI * f * i) / sampleRate;
            c += a[i] * Math.cos(ang);
            s += a[i] * Math.sin(ang);
          }
          return Math.hypot(s, c);
        };
        expect(energia(hz)).toBeGreaterThan(4 * Math.max(energia(hz - 9), energia(hz + 9)));
        expect(a.every(x => Number.isFinite(x) && Math.abs(x) < 0.7)).toBe(true);
      }
    }
  });
});

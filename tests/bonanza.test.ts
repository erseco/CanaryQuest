import { describe, it, expect } from 'vitest';
import { Group, Matrix4, Mesh, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { BONANZA as B, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { SITIOS } from '../src/atlas/carta';
import { ISLAS } from '../src/data/islas';
import { PANORAMAS } from '../src/data/panoramas';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';
import { SaveManager } from '../src/sistemas/SaveManager';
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
  INICIO,
  SALIDA,
  SUR,
  cota,
  orilla,
  local,
  PARADAS,
  MAR,
  siguienteBonanza,
} from '../src/puerto/sitios/bonanza-plano';
import { siguienteTimijiraque } from '../src/puerto/sitios/timijiraque-plano';
import { roque } from '../src/puerto/bonanza/roque';
import { CHAPUZON, figuraCharran, vuelo, VUELTA, POSES } from '../src/puerto/bonanza/charran';
import { golpe, PERIODO } from '../src/puerto/bonanza/rompiente';
import { muestra } from '../src/puerto/bonanza/sonido';
import { mirarBonanza } from '../src/puerto/bonanza/camara';
import { encajarEnPantalla } from '../src/puerto/encuadre';
import { relojAnimal } from '../src/puerto/observar-animal';
import type { Obras } from '../src/puerto/sitios/pinar-taller';

const id = 'roque-de-la-bonanza',
  pueblo = 'timijiraque';
describe('Por la orilla de Las Playas', () => {
  it('sitúa el dique al SO de Timijiraque y conserva la postal al volver', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.x).toBeLessThan(SITIOS[pueblo].carta.x);
    expect(SITIOS[id].carta.y).toBeGreaterThan(SITIOS[pueblo].carta.y);
    expect(PUEBLOS[id].salidas.tierra).toBe(pueblo);
    expect(PUEBLOS[pueblo].salidas.desvio?.destino).toBe(id);
    const salida = camino(pueblo, id);
    expect(salida.z).toBeGreaterThan(24);
    const banco = PUEBLOS[pueblo].rincones.find(r => r.detalle?.motivo === 'banco')!;
    expect(siguienteTimijiraque(salida.x, salida.z).nombre).toBe(banco.nombre);
    // El pie del cartel tampoco puede caer en el radio táctil del banco.
    expect(Math.hypot(salida.x - banco.x, salida.z - banco.z)).toBeGreaterThan(1.3 + 1.12);
    expect(transitable(-2, 27.327, pueblo)).toBe(false);
    for (const a of [inicio(pueblo), camino(pueblo), ...PUEBLOS[pueblo].rincones]) {
      expect(rutaPuerto(a, salida, pueblo).at(-1)).toMatchObject(salida);
      expect(rutaPuerto(salida, a, pueblo).at(-1)).toMatchObject({ x: a.x, z: a.z });
    }
    expect(PANORAMAS.some(p => p.pueblo === id)).toBe(true);
    const p = SaveManager.nueva();
    descubrir(p, pueblo);
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, pueblo);
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
  it('conecta la grava de la curva sin pisar la calzada ni el ramal cerrado', () => {
    expect(camino(id, pueblo)).toEqual(SALIDA);
    expect(inicio(id)).toEqual(INICIO);
    for (const [s, d] of [
      [-1.42, 0.09],
      [-4.7, 2.4],
      [2, -4],
      [17, -3],
      [31, -4],
      [48, -4],
      [32, 6.6],
    ]) {
      const { x, z } = orilla(s, d);
      expect(transitable(x, z, id)).toBe(false);
    }
    const puntos = [INICIO, SALIDA, SUR, ...PARADAS];
    for (const a of puntos) {
      const h = alturaPaseo(a.x, a.z, id);
      expect(tocarPaseo({ x: a.x, y: 17, z: a.z }, { x: 0, y: -1, z: 0 }, id, 34)?.distancia).toBeCloseTo(17 - h, 4);
      for (const b of puntos) {
        if (a === b) continue;
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toMatchObject({ x: b.x, z: b.z });
        let ultimo = a,
          altura = h;
        for (const fin of ruta) {
          const n = Math.ceil(Math.hypot(fin.x - ultimo.x, fin.z - ultimo.z) / 0.119);
          for (let j = 1; j <= n; j++) {
            const x = ultimo.x + ((fin.x - ultimo.x) * j) / n,
              z = ultimo.z + ((fin.z - ultimo.z) * j) / n,
              y = alturaPaseo(x, z, id);
            if (!transitable(x, z, id) || Math.abs(y - altura) > 0.053 || Math.abs(cota(x, z) - y) > 0.001)
              throw Error(JSON.stringify({ x, y, z, altura }));
            altura = y;
          }
          ultimo = fin;
        }
      }
    }
  });
  it('recorre cada parada con T sin repetir la misma vista al volver de la lupa', () => {
    for (const p of [INICIO, SALIDA]) expect(siguienteBonanza(p.x, p.z)).toBe(B.paso);
    for (const [i, p] of PARADAS.entries()) {
      const siguiente = PARADAS[(i + 1) % PARADAS.length].nombre;
      expect(siguienteBonanza(p.x, p.z).nombre).toBe(siguiente);
      expect(siguienteBonanza(p.x, p.z, p.nombre).nombre).toBe(siguiente);
    }
  });
  it('deja pasar la luz por las dos ventanas pero conserva los pilares y la clave', () => {
    let semilla = 241;
    const o = {
      t: {
        escena: new Group(),
        azar: () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296,
      },
      hitos: [],
    } as unknown as Obras;
    o.marcar = (nombre, m) => {
      o.hitos.push({ nombre, superficies: [m] });
      return m;
    };
    const m = roque(o);
    m.updateMatrixWorld(true);
    const ray = new Raycaster();
    const hueco = (x: number, y: number, d: number) => {
      const a = new Vector3(...local(x, y, d)),
        b = new Vector3(...local(x, y, -d));
      ray.set(a, b.sub(a).normalize());
      return ray.intersectObject(m).length === 0;
    };
    for (const d of [5, -5]) {
      expect(hueco(-2.268, 2.414, d)).toBe(true);
      expect(hueco(4.65, 1.077, d)).toBe(true);
      for (const [x, y] of [
        [-2.268, 5.02],
        [-5.216, 2.414],
        [0, 2.414],
        [3.6, 1.02],
        [5.532, 1.02],
      ])
        expect(hueco(x, y, d)).toBe(false);
    }
    const camara = new PerspectiveCamera(37, 16 / 9, 0.5, 175);
    for (const i of [2, 7]) {
      let libre = Infinity;
      for (let grados = -180; grados < 180; grados += 4) {
        mirarBonanza(camara, PARADAS[i].detalle!, (grados * Math.PI) / 180, 1.147);
        camara.updateMatrixWorld(true);
        ray.set(camara.position, camara.getWorldDirection(new Vector3()));
        libre = Math.min(libre, ray.intersectObject(m)[0]?.distance ?? Infinity);
      }
      expect(libre).toBeGreaterThan(2);
      expect(libre).toBeLessThan(18);
    }
    expect(m.geometry.index!.count / 3).toBeLessThan(10400);
    m.geometry.dispose();
    for (const material of [m.material].flat()) material.dispose();
  });

  it('encuadra el calado grande y la rendija con el pie de texto en vertical y apaisado', () => {
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [375, 724, 66, 409],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      const m = Math.min(0.38 * h, 0.384 * w);
      encajarEnPantalla(c, w, h, cab, pie, h / 2 - m, h / 2 + m);
      for (const [i, pagina, x, y] of [
        [2, 0, -2.62, 8.85],
        [2, 1, -2.268, 2.414],
        [2, 1, 6.34, 0.73],
        [2, 1, -3.17, 8.7],
        [7, 0, 4.65, 1.12],
        [7, 1, 4.65, 1.12],
      ]) {
        const d = PARADAS[i].detalle!;
        mirarBonanza(c, d, pagina * d.segunda, 1);
        c.updateMatrixWorld(true);
        const p = new Vector3(...local(x, y, 0)).project(c);
        expect(Math.abs(p.x)).toBeLessThan(0.963);
        expect(Math.abs(p.z)).toBeLessThan(1);
        expect((1 - p.y) * h * 0.5).toBeGreaterThan(cab);
        expect((1 - p.y) * h * 0.5).toBeLessThan(pie);
      }
    }
  });
  it('conserva las puntas de las alas en la lupa durante el vuelo entero', () => {
    const { cuerpo, volar } = figuraCharran();
    const d = PARADAS[6].detalle!,
      vp = new Matrix4(),
      mvp = new Matrix4(),
      p = new Vector3();
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 493],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [375, 724, 66, 409],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175),
        m = Math.min(0.38 * h, 0.384 * w);
      encajarEnPantalla(c, w, h, cab, pie, h / 2 - m, h / 2 + m);
      let extremo = 0;
      for (let i = 0; i < 60; i++) {
        const v = vuelo((i * VUELTA) / 60);
        volar(v);
        cuerpo.position.set(v.x, v.y, v.z);
        cuerpo.updateMatrixWorld(true);
        mirarBonanza(c, { ...d, x: v.x, y: v.y, z: v.z }, d.segunda, 1.147);
        c.updateMatrixWorld(true);
        vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
        cuerpo.traverseVisible(q => {
          if (!(q instanceof Mesh)) return;
          const a = q.geometry.attributes.position;
          mvp.multiplyMatrices(vp, q.matrixWorld);
          for (let j = 0; j < a.count; j += 4) {
            p.fromBufferAttribute(a, j).applyMatrix4(mvp);
            extremo = Math.max(extremo, Math.abs(p.x), Math.abs((1 - p.y) * h - cab - pie) / (pie - cab));
          }
        });
      }
      expect(extremo).toBeGreaterThan(0.28);
      expect(extremo).toBeLessThan(0.99);
    }
  });
  it('encadena planeo, cernido, picado y recuperación sin giros bruscos ni saltos al repetir', () => {
    expect(POSES.map(t => vuelo(t).pose)).toEqual([0, 1, 2, 3]);
    expect(vuelo(CHAPUZON).y - MAR).toBeLessThan(0.16);
    let a = vuelo(0);
    for (let i = 1; i <= 1800; i++) {
      const b = vuelo(i / 120);
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > 0.108 || Math.abs(a.picado - b.picado) > 0.089)
        throw Error('Salto en el picado');
      a = b;
    }
    const reloj = relojAnimal(POSES);
    const v = { lento: false, pausa: false, pose: 0 };
    expect(reloj(VUELTA, false, v)).toBe(VUELTA);
    v.pausa = true;
    expect(reloj(2, false, v)).toBe(VUELTA);
    v.lento = true;
    v.pausa = false;
    expect(reloj(1, false, v)).toBeCloseTo(VUELTA + 0.226);
    for (let i = 0; i < 4; i++) {
      v.pose = i;
      expect(reloj(0.7, true, v)).toBe(POSES[i]);
    }
  });
  it('mueve la espuma sobre los callaos y deja margen a la voz, el golpe y el chapuzón', () => {
    expect(golpe(1.13, 26.586)).toBeGreaterThan(0.9);
    expect(golpe(1.13 + PERIODO / 2, 26.586)).toBeLessThan(0.1);
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const d = new Float32Array(n);
        return { getChannelData: () => d };
      },
    } as unknown as AudioContext;
    for (const clave of ['grito', 'callaos', 'entrada'] as const) {
      const d = muestra(c, clave).getChannelData(0);
      expect(d.some(a => Math.abs(a) > 0.046)).toBe(true);
      expect(d.every(a => Number.isFinite(a) && Math.abs(a) < 0.628)).toBe(true);
      expect(Math.abs(d[0]) + Math.abs(d.at(-1)!)).toBeLessThan(0.0001);
    }
  });
});

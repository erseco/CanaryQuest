import { describe, it, expect, vi } from 'vitest';
import { Group, PerspectiveCamera, Vector3, type MeshStandardMaterial } from 'three';
import { SaveManager } from '../src/sistemas/SaveManager';
import { Repique, leerRepique, MAX_GOLPES, type Golpe } from '../src/sistemas/Repique';
import { armarReloj } from '../src/puerto/teror/pino';
import type { Sitio } from '../src/puerto/maqueta';
import { mirarDetalle, DISTANCIA_INICIAL } from '../src/puerto/encuadre';
import { PARADAS } from '../src/puerto/sitios/teror-plano';

const repique: Golpe[] = [
  { voz: 0, espera: 0 },
  { voz: 1, espera: 215 },
  { voz: 1, espera: 348 },
  { voz: 0, espera: 934 },
];

describe('Dos campanas en la espadaña del Pino', () => {
  it('descarta el rebote, limita una pausa larga y deja corregir el último golpe', () => {
    const r = new Repique();
    const sonar = vi.fn();
    expect(r.escuchar()).toBeUndefined();
    expect(r.deshacer()).toBe(false);
    expect(r.tocar(0)).toBe(true);
    r.avanzar(0.109, sonar);
    expect(r.tocar(1)).toBe(false);
    r.avanzar(0.106, sonar);
    expect(r.tocar(1)).toBe(true);
    r.avanzar(18.349, sonar);
    r.tocar(0);
    expect(r.guardar()).toEqual([...repique.slice(0, 2), { voz: 0, espera: 1800 }]);
    expect(r.deshacer()).toBe(true);
    expect(r.tocar(1)).toBe(true);
    expect(r.notas[2]).toEqual({ voz: 1, espera: 400 });
    expect(sonar).not.toHaveBeenCalled();
  });
  it('reproduce el mismo compás sin acumular retrasos y conserva la última nota', () => {
    for (const fps of [10, 20, 30, 60, 90, 120, 144]) {
      const r = new Repique(repique);
      const voces = [r.escuchar()],
        instantes = [0];
      expect(r.reproduciendo).toBe(true);
      expect(r.deshacer()).toBe(false);
      expect(r.tocar(0)).toBe(false);
      for (let f = 1; f <= 3 * fps; f++)
        r.avanzar(1 / fps, v => {
          voces.push(v);
          instantes.push(f / fps);
        });
      expect(voces).toEqual([0, 1, 1, 0]);
      for (const [i, t] of [0, 0.215, 0.563, 1.497].entries()) {
        expect(instantes[i]).toBeGreaterThanOrEqual(t - 0.0001);
        expect(instantes[i] - t).toBeLessThan(1 / fps + 0.0001);
      }
      expect(r.indice).toBe(-1);
      expect(r.notas).toEqual(repique);
    }
  });
  it('al salir no suena el resto y el reinicio vuelve al primer golpe', () => {
    const r = new Repique(repique);
    const sonar = vi.fn();
    r.escuchar();
    r.avanzar(0.33, sonar);
    expect(sonar).toHaveBeenCalledTimes(1);
    r.parar();
    r.avanzar(8, sonar);
    expect(sonar).toHaveBeenCalledTimes(1);
    expect(r.escuchar()).toBe(0);
    r.avanzar(1.7, sonar);
    expect(sonar.mock.calls.flat()).toEqual([1, 1, 1, 0]);
    expect(r.indice).toBe(3);
  });
  it('no borra las primeras notas al llenar los ocho huecos ni comparte referencias', () => {
    const r = new Repique(repique);
    const copia = r.guardar();
    copia[0].voz = 1;
    for (let i = 0; i < MAX_GOLPES; i++) {
      r.avanzar(0.157, () => {});
      r.tocar(1);
    }
    expect(r.notas).toHaveLength(MAX_GOLPES);
    expect(r.notas.slice(0, 4)).toEqual(repique);
    expect(r.tocar(0)).toBe(false);
    r.deshacer();
    expect(r.tocar(0)).toBe(true);
    expect(r.notas.at(-1)?.voz).toBe(0);
  });
  it('recupera partidas antiguas y descarta solo la partitura dañada', () => {
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      p.pueblo = 'teror';
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.repique).toBeUndefined();
      p.repique = repique;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.repique).toEqual(repique);
      for (const mal of [
        null,
        23,
        [null],
        {},
        [{ voz: 0, espera: 4 }],
        [...repique, { voz: 1, espera: 0.5 }],
        [repique[0], repique[0]],
        [...repique, { voz: 2, espera: 230 }],
        [...repique, { voz: 0, espera: 1801 }],
        [...repique, ...repique, ...repique],
      ]) {
        expect(leerRepique(mal)).toEqual([]);
        SaveManager.guardar({ ...p, repique: mal as Golpe[] });
        const copia = SaveManager.cargar();
        expect(copia?.pueblo).toBe('teror');
        expect(copia?.repique).toBeUndefined();
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('ilumina el bronce elegido aun en silencio y detiene los martillos al salir', () => {
    const hitos: NonNullable<Sitio['hitos']> = [];
    const audio = vi.fn(() => undefined);
    const reloj = armarReloj({ escena: new Group(), audio }, hitos);
    const [grave, aguda] = [0, 1].map(n => {
      const [m, brazo] = hitos[0].superficies.filter(m => m.userData.campana === n);
      return { color: m.material as MeshStandardMaterial, giro: brazo.parent!.rotation };
    });
    reloj.repicar(0);
    reloj.actualizar(0.06, 0.06, true, false);
    expect(grave.color.emissiveIntensity).toBeGreaterThan(0);
    expect(grave.giro.z).toBeLessThan(0);
    expect(aguda.giro.z).toBe(0);
    reloj.repicar(1);
    reloj.actualizar(0.06, 0.12, true, true);
    expect(aguda.color.emissiveIntensity).toBeGreaterThan(0);
    expect(aguda.giro.z).toBe(0);
    expect(grave.giro.z).toBe(0);
    expect(audio).toHaveBeenCalledTimes(2);
    reloj.actualizar(0.041, 0.161, false, false);
    expect(grave.color.emissiveIntensity + aguda.color.emissiveIntensity).toBe(0);
  });
  it('mantiene visibles la cruz, los dos martillos y la vidriera en vertical y apaisado', () => {
    for (const aspecto of [0.374, 0.48, 0.56, 1, 1.81, 2.17]) {
      const camara = new PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const [clave, objetivos] of [
        [
          'plaza',
          [
            [-7.3, 0.47, 3.573],
            [-7.3, 3.19, 3.57],
          ],
        ],
        [
          'basilica',
          [
            [0, 5.25, 0.78],
            [0, 7.041, 0.748],
          ],
        ],
        [
          'bronce',
          [
            [-2.67, 8.35, 1.3],
            [2.65, 8.75, 1.22],
            [0, 9.779, 0.755],
            [0, 7.77, 0.91],
          ],
        ],
        [
          'amarilla',
          [
            [7.4, 10.43, -0.1],
            [9.63, 10.67, -0.5],
          ],
        ],
      ] as const) {
        const d = PARADAS.find(r => r.detalle?.motivo === clave)!.detalle!;
        mirarDetalle(camara, d, d.segunda, DISTANCIA_INICIAL);
        camara.updateMatrixWorld();
        for (const [x, y, z] of objetivos) {
          const p = new Vector3(x, y, z).project(camara);
          expect(Math.max(Math.abs(p.x), Math.abs(p.y)), clave).toBeLessThan(0.92);
          expect(Math.abs(p.z)).toBeLessThan(1);
        }
      }
    }
  });
});

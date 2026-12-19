import { describe, it, expect, vi } from 'vitest';
import { RAYOS, corazonAbierto, turnoTeide, ENTRADA_TEIDE, ESPIRITU, SOMBRA_TEIDE } from '../src/sistemas/CorazonTeide';
import { Guayota, FOCOS, dentroDeRosa, ROTURA } from '../src/sistemas/Guayota';
import { LUCES, TEIDE_ID } from '../src/sistemas/AgujaTeide';
import { iniciarOrquestador } from '../src/sistemas/Orquestador';
import { SOL, dSol } from '../src/sistemas/Galerias';
import { SaveManager } from '../src/sistemas/SaveManager';
import { DIALOGOS, OBJETIVOS } from '../src/data/dialogos';
const islas = LUCES.map(l => l.isla);

function adelantar(j: Guayota, s: number) {
  while (s > 0.000001) {
    j.actualizar(Math.min(0.05, s));
    s -= 0.05;
  }
}
describe('La última cámara de la brújula', () => {
  it('solo se abre con las siete islas distintas y el disco, en cualquier orden', () => {
    const p = SaveManager.nueva();
    p.simbolos.push(...islas, ...islas);
    expect(corazonAbierto(p)).toBe(false);
    p.inventario.push(SOL);
    expect(corazonAbierto(p)).toBe(true);
    for (const isla of islas) {
      expect(corazonAbierto({ ...p, simbolos: [...p.simbolos.filter(i => i !== isla), 'tenerife'] })).toBe(false);
    }
    expect(FOCOS.map(f => f.isla)).toEqual(islas);
    for (const f of FOCOS) expect(dSol(f, dentroDeRosa(f))).toBeCloseTo(0);
  });
  it('las siete brasas encuentran el disco a distintas cadencias, con guía y sin ella', () => {
    for (const dt of [1 / 60, 0.05, 0.1, 0.25])
      for (const guia of [false, true]) {
        const j = new Guayota(0, guia);
        let anterior = -1;
        for (let i = 0; i < 60 / dt && !j.fin; i++) {
          if (j.estado !== 'rebote') {
            if (j.luces !== anterior || (!j.dentro && j.dolor > 0 && !j.destino)) j.ir(j.meta);
            anterior = j.luces;
            if (j.dentro && !j.escudo && (guia || j.resta <= 0.59)) j.accion();
          }
          j.actualizar(dt);
        }
        expect(j.fin).toBe(true);
        expect(j.luces).toBe(RAYOS);
        expect(j.fallos).toBe(0);
        expect(j.sonidos.filter(s => s === 'devuelto')).toHaveLength(7);
        if (guia) expect(j.golpes).toBe(0);
        j.reiniciar();
        j.detener();
        j.accion();
        j.mover(0, 1);
        adelantar(j, 5);
        expect(j.sonidos.filter(s => s === 'libre')).toHaveLength(1);
      }
  });
  it('permite saltar una grieta y distingue el golpe del aviso', () => {
    for (const salta of [true, false]) {
      const j = new Guayota(2);
      j.ir(j.pos);
      adelantar(j, 0.21 + ROTURA - 0.124);
      expect(j.marcas[0].ardio).toBe(false);
      if (salta) j.accion();
      adelantar(j, 0.23);
      expect(j.marcas[0].ardio).toBe(true);
      expect(j.golpes).toBe(salta ? 0 : 1);
    }
  });
  it('un escudo prematuro, la pausa y el reinicio conservan las luces anteriores', () => {
    const j = new Guayota(1);
    j.ir(j.meta);
    adelantar(j, 1.3);
    j.accion();
    expect(j.escudo).toBeGreaterThan(0);
    j.detener();
    const antes = structuredClone({ ...j });
    adelantar(j, 40);
    j.ir({ x: 900, z: 500 });
    j.accion();
    expect({ ...j }).toEqual(antes);
    j.detener();
    adelantar(j, 2.1);
    expect(j.desviado).toBe(true);
    adelantar(j, 0.7);
    expect(j.fallos).toBe(1);
    j.reiniciar();
    expect(j.luces).toBe(1);
    expect(j.estado).toBe('entrada');
    j.ir({ x: Infinity, z: 4 });
    j.mover(0, NaN);
    j.actualizar(NaN);
    j.mover(1, 1);
    adelantar(j, 5);
    expect(dSol(j.pos, dentroDeRosa(j.pos))).toBeLessThan(1e-10);
  });
  it('con guía no hace falta medir el tiempo ni ver el arma para devolver el fuego', () => {
    for (let n = 0; n < 7; n++) {
      const j = new Guayota(n);
      j.ir(j.meta);
      adelantar(j, 0.1);
      j.ayuda();
      j.accion();
      adelantar(j, 60);
      expect(j.dentro).toBe(true);
      expect(j.fallos).toBe(0);
      expect(j.marcas).toHaveLength(0);
      j.accion();
      adelantar(j, 7);
      expect(j.luces).toBe(n + 1);
      expect(j.golpes).toBe(0);
    }
  });
  it('recupera solo el último rebote completo durante el duelo', () => {
    const p = SaveManager.nueva();
    p.simbolos.push(...islas);
    p.inventario.push(SOL);
    try {
      p.rayos = 3;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.rayos).toBeUndefined();
      p.misiones[TEIDE_ID] = { estado: 'activa', paso: 1, progreso: 0 };
      for (const n of [0, -5, 1.5, 1, 2, 3, 4, 5, 6, 7, 8, 90]) {
        p.rayos = n;
        SaveManager.guardar(p);
        expect(SaveManager.cargar()?.rayos).toBe(Number.isInteger(n) && n >= 1 && n <= 6 ? n : undefined);
      }
      p.misiones[TEIDE_ID].paso = 2;
      p.rayos = 5;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.rayos).toBeUndefined();
    } finally {
      SaveManager.borrar();
    }
  });
  it('el encuentro deja la conversación pendiente y la recompensa solo se entrega una vez', () => {
    const p = SaveManager.nueva();
    const registry = new Map<string, unknown>([['partida', p]]),
      acciones = new Map<string, (dato: unknown) => void>();
    const on = (nombre: string, f: (dato: unknown) => void) => acciones.set(nombre, f);
    const emit = vi.fn((nombre: string, dato?: unknown) => acciones.get(nombre)?.(dato));
    const game = { registry, events: { on, emit } } as unknown as Parameters<typeof iniciarOrquestador>[0];
    const guardar = vi.spyOn(SaveManager, 'guardar').mockImplementation(() => undefined);
    const entrar = () => emit('llegar', { poi: ENTRADA_TEIDE }),
      vencer = () => emit('derrotado', { enemigo: SOMBRA_TEIDE }),
      hablar = () => emit('npc-hablar', { npc: ESPIRITU });
    try {
      iniciarOrquestador(game);
      entrar();
      hablar();
      p.simbolos.push(...islas);
      entrar();
      hablar();
      expect(p.misiones[TEIDE_ID]).toBeUndefined();
      p.inventario.push(SOL);
      hablar();
      expect(p.misiones[TEIDE_ID]).toBeUndefined();
      entrar();
      expect(turnoTeide(p)).toBe('guayota');
      p.rayos = 6;
      vencer();
      hablar();
      entrar();
      expect(p.misiones[TEIDE_ID].paso).toBe(1);
      p.rayos = 7;
      vencer();
      expect(p.rayos).toBeUndefined();
      expect(turnoTeide(p)).toBe('amanecer');
      expect(p.simbolos).toHaveLength(7);
      hablar();
      entrar();
      vencer();
      hablar();
      expect(turnoTeide(p)).toBe('recuerdo');
      expect(p.simbolos).toEqual([...islas, 'tenerife']);
      expect(emit.mock.calls.filter(([k]) => k === 'simbolo-conseguido')).toHaveLength(1);
      expect(OBJETIVOS[TEIDE_ID].pasos).toHaveLength(3);
      expect(DIALOGOS.final.length).toBeGreaterThan(1);
    } finally {
      guardar.mockRestore();
    }
  });
});

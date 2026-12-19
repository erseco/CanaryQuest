import { describe, expect, it, vi } from 'vitest';
import { ID_QUESO } from '../src/sistemas/Queso';
import { SaveManager } from '../src/sistemas/SaveManager';
import { iniciarOrquestador } from '../src/sistemas/Orquestador';
import {
  ANCHO,
  ALTO,
  CARGAS,
  RAYOS,
  Reparto,
  vecino,
  casilla,
  turnoCarro,
  avanceReparto,
  type Rumbo,
} from '../src/sistemas/Reparto';

function andar(j: Reparto, pasos: Rumbo[]) {
  for (const d of pasos) expect(j.mover(d)).toBe('andar');
}
function empujar(j: Reparto, d: Rumbo) {
  const plan = j.prepararEmpuje(d)!;
  andar(j, plan.camino);
  return j.mover(d);
}
describe('Las cajas de Rosa', () => {
  it('mantiene los dos puentes, los márgenes y una sola pinta válida en cada reparto', () => {
    expect(vecino(8, 1)).toBe(-1);
    expect(vecino(9, -1)).toBe(-1);
    expect(casilla(-1, 1)).toBe(-1);
    expect(casilla(5, 2.1)).toBe(-1);
    expect(casilla(0, 0)).toBe(0);
    for (const { calles, soles } of CARGAS) {
      expect(calles).toHaveLength(ALTO);
      for (const fila of calles) expect(fila).toHaveLength(ANCHO);
      for (const unico of ['T', '@', '-', '=', ...soles.map((_, i) => String(i))])
        expect(calles.join('').split(unico)).toHaveLength(2);
      expect(soles.filter(s => s.every(n => n === RAYOS))).toHaveLength(1);
    }
  });
  it('no se lleva una caja cerrada o con un sol distinto en el reverso', () => {
    const j = new Reparto({ entregas: 1 });
    expect(j.mirar(0)).toBe(false);
    expect(j.elegir()).toBe('sin-caja');
    andar(j, j.acercar(1)!.camino);
    expect(j.mirar(1)).toBe(true);
    expect(j.rayos).toBe(8);
    expect(j.elegir()).toBe('mira-debajo');
    expect(j.mover(1)).toBe('tope');
    expect(j.pista()).toBeUndefined();
    expect(j.voltear()).toBe(true);
    expect(j.rayos).toBe(6);
    expect(j.elegir()).toBe('otra');
    expect(new Reparto(j.guardar()).otras.has(1)).toBe(true);
    expect(j.pista()?.caja).toBe(0);
    expect(j.carro).toBeUndefined();
  });
  it('resuelve tres entregas, cambiando de lado y reanudando entre cada dos acciones', () => {
    let j = new Reparto();
    for (let lote = 0; lote < CARGAS.length; lote++) {
      let vueltas = 0,
        empujes = 0;
      while (!j.entregado && vueltas++ < 24) {
        const antes = j.guardar();
        const plan = j.pista()!;
        expect(j.guardar()).toEqual(antes);
        andar(j, plan.camino);
        if (plan.caja !== undefined) {
          expect(j.mirar(plan.caja)).toBe(true);
          j.voltear();
          expect(['seleccion', 'otra']).toContain(j.elegir());
        } else {
          expect(['empujar', 'entrega']).toContain(j.mover(plan.empujar!));
          empujes++;
        }
        const copia = avanceReparto(JSON.parse(JSON.stringify(j.guardar())))!;
        expect(copia).toEqual(j.guardar());
        if (!j.entregado) j = new Reparto(copia);
      }
      expect(j.entregado).toBe(true);
      expect(j.fin).toBe(lote === CARGAS.length - 1);
      expect(j.guardar().entregas).toBe(lote + 1);
      expect(empujes).toBe([5, 6, 11][lote]);
      expect(j.deshacer()).toBe(false);
      expect(j.mover(1)).toBe('tope');
      j = new Reparto(j.guardar());
    }
  });
  it('permite deshacer incluso si el último empuje había desandado el anterior', () => {
    const j = new Reparto();
    expect(j.mover(1)).toBe('mirar');
    j.voltear();
    expect(j.elegir()).toBe('seleccion');
    expect(empujar(j, 1)).toBe('empujar');
    expect(empujar(j, -1)).toBe('empujar');
    expect(j.deshacer()).toBe(true);
    expect(j.carro).toBe(casilla(3, 2));
    expect(j.jugador).toBe(casilla(4, 2));
    expect(j.deshacer()).toBe(true);
    expect(j.deshacer()).toBe(false);
    empujar(j, -1);
    empujar(j, -1);
    expect(j.pista()).toBeUndefined();
    expect(j.deshacer()).toBe(true);
    expect(j.pista()?.empujar).toBe(1);
  });
  it('conserva la posición tras más de 256 empujes y limita datos dañados', () => {
    const j = new Reparto({ entregas: 0, elegida: 0 });
    for (let i = 0; i < 270; i++) empujar(j, i % 2 ? -1 : 1);
    const s = j.guardar();
    expect(s.empujes.length).toBeLessThanOrEqual(256);
    const k = new Reparto(s);
    expect([j.carro, j.jugador]).toEqual([k.carro, k.jugador]);
    expect(k.deshacer()).toBe(true);
    for (const dato of [true, '', null, [], { entregas: 1.5 }, { entregas: 7 }]) expect(avanceReparto(dato)).toBeUndefined();
    const corrupta = { entregas: 1, otras: [1, 0], elegida: 1, empujes: [1, -9], jugador: 4 };
    expect(avanceReparto(corrupta)).toEqual({ entregas: 1, jugador: 46, otras: [1], empujes: [] });
    expect(avanceReparto({ entregas: 0, elegida: 0, empujes: [1, 1, 1, 1, 1, 1], jugador: 0 })?.empujes).toHaveLength(4);
    expect(avanceReparto({ entregas: 0, elegida: 0, empujes: [1, 'x', 9] })?.empujes).toEqual([1]);
  });
});

describe('Recuperar los quesos en la plaza o en el malpaís', () => {
  it('no descarta la pinta de Rosa ni conserva una victoria incoherente al reanudar', () => {
    const j = new Reparto();
    j.mirar(0);
    j.voltear();
    expect(j.descartar()).toBe(false);
    expect(j.elegir()).toBe('seleccion');
    const tercero = { estado: 'activa' as const, paso: 3, progreso: 0 };
    expect(avanceReparto({ entregas: 3 }, tercero)?.entregas).toBe(2);
    expect(avanceReparto({ entregas: 3 }, { ...tercero, paso: 4 })?.entregas).toBe(3);
  });
  for (const pacifica of [true, false])
    it(
      pacifica ? 'lleva las tres cajas sin combate' : 'mantiene la vía del mapa de tiles aunque haya un reparto sin terminar',
      () => {
        const p = SaveManager.nueva();
        const registro = new Map<string, unknown>([['partida', p]]);
        const acciones = new Map<string, (v?: unknown) => void>();
        const on = (nombre: string, escuchar: (v?: unknown) => void) => acciones.set(nombre, escuchar);
        const emit = vi.fn((nombre: string, dato?: unknown) => acciones.get(nombre)?.(dato));
        const game = { registry: registro, events: { on, emit } } as unknown as Parameters<typeof iniciarOrquestador>[0];
        const guardar = vi.spyOn(SaveManager, 'guardar').mockImplementation(() => undefined);
        const turno = () => turnoCarro(p.misiones[ID_QUESO]);
        try {
          iniciarOrquestador(game);
          expect(turno()).toBe('texto');
          emit('npc-hablar', { npc: 'quesera' });
          expect(turno()).toBe('consultar');
          emit('npc-hablar', { npc: 'testigo-dunas' });
          expect(turno()).toBe('templo');
          p.reparto = avanceReparto({ entregas: 3 });
          emit('reparto-quesos');
          expect(turno()).toBe('templo');
          emit('llegar', { poi: 'betancuria' });
          p.reparto = avanceReparto({ entregas: 2 });
          emit('reparto-quesos');
          expect(turno()).toBe('recuperar');
          if (pacifica) {
            p.reparto = avanceReparto({ entregas: 3 });
            emit('reparto-quesos');
            expect(emit.mock.calls.some(([k]) => k === 'derrotado')).toBe(false);
          } else emit('derrotado', { enemigo: 'ladron' });
          expect(turno()).toBe('final');
          expect(p.simbolos).toEqual([]);
          emit('reparto-quesos');
          emit('derrotado', { enemigo: 'ladron' });
          expect(p.misiones[ID_QUESO].paso).toBe(4);
          emit('npc-hablar', { npc: 'quesera' });
          expect(turno()).toBe('otra');
          emit('npc-hablar', { npc: 'quesera' });
          emit('reparto-quesos');
          expect(p.simbolos).toEqual(['fuerteventura']);
          expect(emit.mock.calls.filter(([k]) => k === 'simbolo-conseguido')).toHaveLength(1);
        } finally {
          guardar.mockRestore();
        }
      },
    );
});

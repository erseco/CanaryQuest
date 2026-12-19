import { describe, expect, it, vi } from 'vitest';
import { QuestManager } from '../src/sistemas/QuestManager';
import { iniciarOrquestador } from '../src/sistemas/Orquestador';
import { SaveManager } from '../src/sistemas/SaveManager';
import {
  PASTOR, cabrasPendientes, distanciaAlCangrejo, huellas, MIN_PASO, MAX_PASO,
} from '../src/sistemas/RastroDunas';

const puntos = [
  { id: 2, x: 220, y: 280 }, { id: 3, x: 400, y: 320 }, { id: 4, x: 560, y: 250 },
];
const paso = { estado: 'activa', paso: 1, progreso: 0 } as const;

describe('Rastro de Maspalomas', () => {
  it.each(['234', '243', '324', '342', '423', '432'])('recarga en cada rescate, en orden %s', orden => {
    let qm = new QuestManager({ [PASTOR]: paso });
    const iniciales = cabrasPendientes(puntos, paso);
    expect(new Set(iniciales.map(c => c.textura)).size).toBe(3);
    for (const [i, id] of [...orden].entries()) {
      const origen = 'dunas-' + id;
      const restantes = cabrasPendientes(puntos, qm.exportar()[PASTOR]);
      expect(restantes).toHaveLength(3 - i);
      expect(restantes.find(c => c.origen === origen)).toEqual(iniciales[Number(id) - 2]);
      const evento = { tipo: 'recoger', objetivo: 'cabra', origen } as const;
      expect(qm.registrar(evento)).toEqual({ cambio: true, avanzadas: i === 2 ? [PASTOR] : [] });
      qm = new QuestManager(qm.exportar());
      expect(qm.registrar(evento)).toEqual({ cambio: false, avanzadas: [] });
      expect(cabrasPendientes(puntos, qm.exportar()[PASTOR]).map(c => c.origen)).not.toContain(origen);
    }
    expect(qm.pasoActual(PASTOR)?.tipo).toBe('derrotar');
    expect(qm.exportar()[PASTOR]).not.toHaveProperty('origenes');
    expect(cabrasPendientes(puntos, qm.exportar()[PASTOR])).toEqual([]);
  });

  it('admite un contador antiguo, una misión de otra versión y un mapa sin objetos', () => {
    expect(cabrasPendientes(puntos)).toEqual([]);
    const anterior = { ...paso, progreso: 1 };
    const qm = new QuestManager({ [PASTOR]: anterior, futura: paso });
    expect(cabrasPendientes([], anterior)).toHaveLength(2);
    const pendientes = cabrasPendientes(puntos, anterior);
    expect(pendientes).toHaveLength(2);
    for (const { origen } of pendientes) qm.notificar({ tipo: 'recoger', objetivo: 'cabra', origen });
    expect(qm.pasoActual(PASTOR)?.tipo).toBe('derrotar');
    expect(qm.exportar().futura).toEqual(paso);
  });

  it('guarda y avisa una sola vez cuando cambia un contador parcial', () => {
    const partida = SaveManager.nueva();
    partida.misiones[PASTOR] = { ...paso };
    const registro = new Map<string, unknown>([['partida', partida]]);
    const oyentes = new Map<string, (dato: unknown) => void>();
    const emit = vi.fn((nombre: string, dato?: unknown) => oyentes.get(nombre)?.(dato));
    const game = { registry: registro, events: {
      on: (nombre: string, f: (dato: unknown) => void) => oyentes.set(nombre, f), emit,
    } };
    const guardar = vi.spyOn(SaveManager, 'guardar').mockImplementation(() => undefined);
    try {
      iniciarOrquestador(game as unknown as Parameters<typeof iniciarOrquestador>[0]);
      for (let i = 0; i < 2; i++) emit('recoger', { item: 'cabra', origen: 'dunas-3' });
      expect(guardar).toHaveBeenCalledTimes(1);
      expect(partida.misiones[PASTOR]).toEqual({ ...paso, progreso: 1, origenes: ['dunas-3'] });
      expect(emit.mock.calls.filter(([nombre]) => nombre === 'mision-cambiada')).toEqual([['mision-cambiada', false]]);
    } finally {
      guardar.mockRestore();
    }
  });

  it('las huellas rodean la roca y paran antes de la pezuña', () => {
    const inicio = { x: 496, y: 608 };
    for (const p of puntos) {
      const pista = huellas(inicio, p);
      expect(pista.length).toBeGreaterThan(8);
      for (const h of pista) {
        expect(h.y).toBeGreaterThan(p.y);
        expect(h.y).toBeLessThan(inicio.y);
        expect(Math.hypot(h.x - 300, h.y - 450)).toBeGreaterThan(25);
      }
    }
    expect(huellas(inicio, inicio)).toEqual([]);
  });

  it('deja libre el camino del cangrejo, incluidos ambos bordes de la señal', () => {
    const comprobar = (x: number) => distanciaAlCangrejo({ x, y: 1 }, { x: 0, y: 1 });
    expect(comprobar(MIN_PASO - 1)).toBe('cerca');
    expect(comprobar(-MIN_PASO)).toBe('libre');
    expect(comprobar(MAX_PASO)).toBe('libre');
    expect(comprobar(MAX_PASO + 1)).toBe('lejos');
  });
});

import { describe, expect, it, vi } from 'vitest';
import { iniciarOrquestador } from '../src/sistemas/Orquestador';
import type { QuestManager } from '../src/sistemas/QuestManager';
import { SaveManager } from '../src/sistemas/SaveManager';
import { PASTOR } from '../src/sistemas/RastroDunas';

describe('Cambiar de partida sin recargar la página', () => {
  it('conserva los oyentes y sustituye las misiones al empezar o continuar desde la portada', () => {
    const anterior = SaveManager.nueva(), nueva = SaveManager.nueva();
    const registry = new Map<string, unknown>([['partida', anterior]]);
    const listeners = new Map<string, () => void>();
    const on = vi.fn((nombre: string, f: () => void) => listeners.set(nombre, f));
    const game = { registry, events: { on } } as unknown as Parameters<typeof iniciarOrquestador>[0];
    const guardar = vi.spyOn(SaveManager, 'guardar').mockImplementation(() => undefined);
    try {
      iniciarOrquestador(game);
      const n = on.mock.calls.length;
      const gestor = registry.get('quest-manager') as QuestManager;
      gestor.activar(PASTOR);
      iniciarOrquestador(game);
      expect(gestor.estaActiva(PASTOR)).toBe(true);
      listeners.get('guardar-partida')!();
      expect(anterior.misiones[PASTOR].estado).toBe('activa');

      registry.set('partida', nueva);
      iniciarOrquestador(game);
      listeners.get('guardar-partida')!();
      expect(nueva.misiones).toEqual({});
      expect(gestor.estaActiva(PASTOR)).toBe(false);

      registry.set('partida', structuredClone(anterior));
      iniciarOrquestador(game);
      expect(gestor.estaActiva(PASTOR)).toBe(true);
      expect(on).toHaveBeenCalledTimes(n);
      expect(guardar).toHaveBeenCalledTimes(2);
    } finally {
      guardar.mockRestore();
    }
  });
});

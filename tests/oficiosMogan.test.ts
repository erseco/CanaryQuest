import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { QuestManager } from '../src/sistemas/QuestManager';
import { SaveManager } from '../src/sistemas/SaveManager';
import { entregas, HILOS, PERFIL, cosido, pistaRed, reanudar, terminado, trabajar, vecinos } from '../src/sistemas/OficiosMogan';

describe('oficios de Mogán', () => {
  it('solo admite pescado entre dos capas de hielo y no vuelve a entregar la caja', () => {
    const vacia: number[] = [];
    expect(trabajar('lonja', vacia, 1)).toBe(vacia);
    expect(reanudar('lonja', [0, 0, 1])).toEqual([0]);
    const caja = reanudar('lonja', [0, 1, 0]);
    expect(terminado('lonja', caja)).toBe(true);
    expect(trabajar('lonja', caja, 0)).toBe(caja);
  });

  it('no permite saltos, retrocesos sobre hilo cosido ni cerrar antes del último rombo', () => {
    expect(reanudar('red', [999, 1, 3])).toEqual([0]);
    const p = [0, 1];
    expect(trabajar('red', p, 0)).toBe(p);
    expect(trabajar('red', p, 9)).toBe(p);
    const vuelta = reanudar('red', [0, 1, 3, 2, 0]);
    expect(terminado('red', vuelta)).toBe(false);
    expect(pistaRed(vuelta)).toBeUndefined();
    expect(pistaRed(vuelta.slice(0, 3))).toBe(4);
  });

  it.each([1, 2])('puede remendar en ambos sentidos, empezando por %i', primero => {
    let pasos = trabajar('red', [0], primero);
    for (let i = 1; i < HILOS.length; i++) {
      const n = pistaRed(pasos);
      expect(vecinos(pasos)).toContain(n);
      pasos = trabajar('red', pasos, n!);
      expect(reanudar('red', [...pasos, 999])).toEqual(pasos);
    }
    expect(terminado('red', pasos)).toBe(true);
    expect(HILOS.every(([a, b]) => cosido(pasos, a, b))).toBe(true);
    expect(trabajar('red', pasos, 1)).toBe(pasos);
  });

  it('no pierde los churros bien ajustados al rectificar la boca del cuenco', () => {
    const aMedias = reanudar('barro', [3, 5, 4]);
    expect(aMedias).toEqual([3, 5]);
    expect(terminado('barro', aMedias)).toBe(false);
    expect(terminado('barro', reanudar('barro', PERFIL))).toBe(true);
  });
});

describe('La pesca del día en guardados v1', () => {
  const id = 'pesca-de-mogan';
  const red = [0, 1, 3, 4, 6, 7, 9, 8, 6, 5, 3, 2, 0];
  const casas = PUEBLOS.mogan.casas;

  it('no basta con entrar o llevar la lanzadera. Respeta el trabajo hecho fuera de orden', () => {
    const p = SaveManager.nueva();
    p.inventario.push('lanzadera-de-redes');
    p.oficios = { red };
    expect(entregas(p, casas)).toEqual([]);
    p.misiones[id] = { estado: 'activa', paso: 1, progreso: 0 };
    expect(entregas(p, casas)).toEqual([]);
    p.oficios.lonja = [0, 1];
    expect(entregas(p, casas)).toEqual([]);
    p.oficios.lonja.push(0);
    expect(entregas(p, casas)).toEqual(['lonja-mogan', 'taller-redes-mogan']);
  });

  it.each([1, 2, 3])('retoma el paso %i sin repetir encargos ni alterar la pesca de Lidia', paso => {
    const p = SaveManager.nueva();
    p.misiones[id] = { estado: 'activa', paso, progreso: 0 };
    p.tramoCanario = { mogan: { fase: 'identificar', pistas: 1 } };
    expect(entregas(p, casas)).toEqual([]);
    const qm = new QuestManager(p.misiones);
    p.oficios = { red, lonja: [0, 1, 0] };
    const puntos = entregas(p, casas);
    expect(puntos).toHaveLength(3 - paso);
    for (const objetivo of puntos) qm.notificar({ tipo: 'llegar', objetivo });
    expect(qm.pasoActual(id)).toMatchObject({ tipo: 'hablar', npc: 'pescador-mogan' });
    qm.notificar({ tipo: 'hablar', objetivo: 'pescador-mogan' });
    p.misiones = qm.exportar();
    expect(qm.estaCompletada(id)).toBe(true);
    expect(entregas(p, casas)).toEqual([]);
    expect(p.tramoCanario.mogan).toEqual({ fase: 'identificar', pistas: 1 });
  });
});

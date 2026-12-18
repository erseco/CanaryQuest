import { describe, expect, it } from 'vitest';
import { ECO, EJERCICIOS, VueloSilbo, leccion, recuperarSilbo, soplos, turnoSilbo } from '../src/sistemas/Silbo';

describe('El cuaderno de Ada', () => {
  it('vuela por las tres curvas a ritmos distintos, incluso al dar el mismo tono en dos aros seguidos', () => {
    for (const fps of [15, 30, 60, 120]) {
      for (const [ronda, notas] of EJERCICIOS.entries()) {
        const vuelo = new VueloSilbo(leccion(ronda));
        vuelo.empezar();
        for (const [i, tono] of notas.entries()) {
          vuelo.elegir(tono);
          for (let j = 0; j < fps * 2 && vuelo.pasados === i; j++) vuelo.actualizar(1 / fps);
          expect(vuelo.pasados).toBe(i + 1);
          expect(vuelo.altura).toBeCloseTo(tono);
        }
        expect(vuelo.guardar().trazo).toEqual(notas);
        expect(vuelo.fase).toBe('completo');
        vuelo.elegir(0);
        vuelo.empezar();
        expect(vuelo.fase).toBe('completo');
      }
    }
  });

  it('al fallar conserva el vuelo, permite corregir y respeta la pausa', () => {
    const vuelo = new VueloSilbo({ ronda: 1, trazo: [3, 2, 1] });
    vuelo.empezar();
    for (let i = 0; i < 50; i++) vuelo.actualizar(0.05);
    expect(vuelo.fase).toBe('corregir');
    expect(vuelo.objetivo).toBe(0);
    vuelo.elegir(3);
    expect(vuelo.pasados).toBe(3);
    vuelo.elegir(0);
    expect(vuelo.pasados).toBe(4);
    vuelo.actualizar(0.05);
    vuelo.pausar();
    const posicion = vuelo.posicion;
    vuelo.elegir(2);
    vuelo.actualizar(100);
    expect(vuelo.posicion).toEqual(posicion);
    expect(vuelo.tono).toBe(0);
    vuelo.cambiarRitmo();
    expect(vuelo.porTurnos).toBe(true);
    vuelo.empezar();
    for (let i = 0; i < 100; i++) vuelo.actualizar(0.05);
    expect(vuelo.pasados).toBe(4);
    vuelo.elegir(2);
    vuelo.elegir(3);
    expect(vuelo.fase).toBe('completo');
  });

  it('permite jugar por turnos sin sonido, sin tiempo límite y sin compartir el guardado', () => {
    for (const [ronda, notas] of EJERCICIOS.entries()) {
      const vuelo = new VueloSilbo(leccion(ronda), true);
      vuelo.empezar();
      for (const [i, tono] of notas.entries()) {
        vuelo.elegir(tono === 1 ? 2 : 1);
        expect(vuelo.pasados).toBe(i);
        vuelo.elegir(tono);
        const guardado = vuelo.guardar();
        const otro = new VueloSilbo(guardado);
        guardado.trazo.pop();
        expect(otro.pasados).toBe(i + 1);
        expect(vuelo.pasados).toBe(otro.pasados);
      }
      expect(new VueloSilbo(vuelo.guardar()).fase).toBe('completo');
    }
  });

  it('el corte separa dos soplos y ocupa su propio intervalo', () => {
    const modelo = soplos(EJERCICIOS[1]);
    expect(modelo.map(s => s.inicio)).toEqual([0, 4]);
    expect(modelo[0].notas).toEqual([1580, 1150, 840]);
    expect(modelo[1].notas).toEqual([1150, 1580]);
    expect(soplos([0, 0])).toEqual([]);
  });

  it('recupera sólo el prefijo que se completó sin huecos', () => {
    expect(recuperarSilbo({ ronda: -1 })).toBeUndefined();
    expect(recuperarSilbo({ ronda: 3.2 })).toBeUndefined();
    expect(recuperarSilbo({ ronda: 1, trazo: [3, 2, 0, 0, 2, 3] })).toEqual({ ronda: 1, trazo: [3, 2] });
    expect(recuperarSilbo({ ronda: 0, trazo: '12332' })).toEqual(leccion());
    expect(recuperarSilbo({ ronda: 3, trazo: [2] })).toEqual(leccion(3));
  });

  it('mantiene la visita directa de las partidas antiguas en el último paso y permite repasar al terminar', () => {
    const estado = { estado: 'activa', paso: 2, progreso: 0 } as const;
    expect(turnoSilbo(estado)).toBeUndefined();
    expect(turnoSilbo(estado, leccion(ECO))).toBe('eco');
    expect(turnoSilbo(estado, leccion(ECO + 1))).toBeUndefined();
    expect(turnoSilbo({ ...estado, paso: 1 })).toBe('clase');
    expect(turnoSilbo({ ...estado, estado: 'completada' })).toBe('practica');
  });
});

import { describe, expect, it } from 'vitest';
import { horaCanaria } from '../src/sistemas/HoraCanaria';
import { cuerdaValida, horaVisible, HORAS, pasosEntre, Reloj } from '../src/sistemas/Reloj';

describe('El reloj de los vencejos', () => {
  it('en el bolsillo marca la hora canaria de invierno y de verano, incluida la medianoche', () => {
    expect(horaCanaria(new Date('2026-01-19T07:15:53Z')))
      .toEqual({ texto: '07:15', corta: 7.25, larga: 3, etapa: 0 });
    expect(horaCanaria(new Date('2026-08-03T11:30:07Z')))
      .toEqual({ texto: '12:30', corta: 0.5, larga: 6, etapa: 1 });
    expect(horaCanaria(new Date('2026-08-03T23:00:00Z')))
      .toEqual({ texto: '00:00', corta: 0, larga: 0, etapa: 2 });
  });

  it('el minutero cruza las doce en ambas direcciones y arrastra la corta', () => {
    expect(pasosEntre(11, 1)).toBe(2);
    expect(pasosEntre(1, 11)).toBe(-2);
    const j = new Reloj({ etapa: 2, paso: 86, golpes: 0 });
    j.girar(pasosEntre(2, 9));
    expect(horaVisible(j.paso)).toBe('6:45');
    expect(j.enHora).toBe(true);
    j.girar(1);
    expect(j.paso).toBe(81);
    expect(horaVisible(144)).toBe('12:00');
    expect(horaVisible(156)).toBe('1:00');
  });

  it('el péndulo respeta el lado marcado, los fallos, la pausa y el cambio de ritmo', () => {
    const j = new Reloj({ etapa: 1, paso: 144, golpes: 0 });
    j.avanzar(j.hora.periodo * 0.75); // derecha
    expect(j.tocar()).toBeUndefined();
    expect(j.error).toBe(true);
    j.avanzar(j.hora.periodo * 0.5);
    expect(j.aTiro).toBe(true);
    expect(j.error).toBe(false);
    j.pausa();
    const anterior = j.fase;
    j.avanzar(1);
    expect(j.fase).toBe(anterior);
    expect(j.tocar()).toBeUndefined();
    j.pausa();
    expect(j.tocar()).toBe(-1);
    expect(j.error).toBe(false);
    expect(j.tocar()).toBeUndefined();
    expect(j.golpes).toBe(1);
    const siguiente = new Reloj(j.guardar(), true);
    expect(siguiente.lado).toBe(1);
    siguiente.avanzar(15);
    expect(siguiente.barrido).toBe(0);
    for (let k = 0; k < 3; k++) siguiente.tocar();
    expect(siguiente.guardar()).toEqual({ etapa: 2, paso: HORAS[2].salida, golpes: 0 });
  });

  it('todas las muescas se pueden corregir con un solo botón, también desde una partida v1', () => {
    for (const [etapa, { meta }] of HORAS.entries()) {
      for (let paso = meta - 12; paso <= meta + 12; paso++) {
        const j = new Reloj({ etapa, paso, golpes: 0 }, true);
        for (let i = 0; !j.mirar && i < 32; i++) j.ayudar();
        expect(j.mirar).toBe(true);
        expect(j.fin).toBe(etapa === 2);
        expect(j.guardar()?.etapa).toBe(j.fin ? undefined : etapa + 1);
      }
    }
  });

  it('solo acepta campanadas de la hora que se está tocando', () => {
    for (const [etapa, paso, golpes] of [[-1,87,0], [3,0,0], [1,144,2], [0,87,1], [1,143,1], [2,81,-1], [2,81,3], [0,88.5,0], [1,9,0]])
      expect(cuerdaValida({ etapa, paso, golpes })).toBeUndefined();
  });
});

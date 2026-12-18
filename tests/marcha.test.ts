import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { ANDAR, CORRER, girar, nuevaPisada, pasoViajero } from '../src/puerto/marcha';
import { persona } from '../src/puerto/persona';

describe('Paso del viajero', () => {
  it('apoya al menos una bota sin hundir la suela ni dejar los pies en el aire', () => {
    const viajero = persona(0, 0, false);
    const botas = ['Bota izquierda', 'Bota derecha'].map(n => viajero.getObjectByName(n)!);
    let suelo = Infinity, despegue = 0, alto = 0;
    for (const peso of [0, 0.3, 0.8, 1, 1.2, 1.42]) {
      for (let j = 0; j < 80; j++) {
        viajero.caminar(j * Math.PI / 40, peso * 0.48);
        viajero.updateMatrixWorld(true);
        const alturas = botas.map(b => Math.min(...[-0.09, 0.194].map(z =>
          new Vector3(0, -0.09, z).applyMatrix4(b.matrixWorld).y)));
        suelo = Math.min(suelo, ...alturas);
        despegue = Math.max(despegue, Math.min(...alturas));
        alto = Math.max(alto, ...alturas);
      }
    }
    expect(suelo).toBeGreaterThan(-0.001);
    expect(despegue).toBeLessThan(0.001);
    expect(alto).toBeGreaterThan(0.14);
  });

  it('al empujar contra una pared se detiene el ciclo de los pies', () => {
    const salto = pasoViajero(1.3, 1.42, 0, 0.3);
    expect(salto.fase).toBe(1.3);
    expect(salto.peso).toBeLessThan(0.01);
    expect(pasoViajero(1.3, 0, 5, 0)).toEqual({ fase: 1.3, peso: 0 });
  });

  it('alarga la zancada al correr y conserva la cadencia con distintos ritmos de pantalla', () => {
    function prueba(rapidez: number, hz: number) {
      let s = { fase: 0, peso: 0 };
      for (let i = 0; i < hz; i++) s = pasoViajero(s.fase, s.peso, rapidez / hz, 1 / hz);
      return s;
    }
    const a = prueba(ANDAR, 30), b = prueba(CORRER, 30), c = prueba(CORRER, 120);
    expect(b.peso).toBeGreaterThan(a.peso);
    expect(b.fase / CORRER).toBeLessThan(a.fase / ANDAR);
    expect(Math.abs(b.fase - c.fase)).toBeLessThan(0.1);
  });

  it('gira por el arco corto al cruzar el ángulo de media vuelta', () => {
    expect(girar(3.12, -3.12, 0.05)).toBeGreaterThan(3.12);
    expect(girar(-3.12, 3.12, 0.05)).toBeLessThan(-3.12);
    expect(girar(girar(0, 1.4, 0.03), 1.4, 0.03)).toBeCloseTo(girar(0, 1.4, 0.06));
  });
});

it('imprime la bota adelantada una sola vez por apoyo, también al cambiar de marcha', () => {
  const viajero = persona(0, 0, false);
  let fase = 0, peso = 0;
  let ultimo: string | undefined, pasos = 0;
  for (let i = 0; i < 450; i++) {
    const dt = [1 / 60, 1 / 20, 1 / 30][i % 3];
    const v = i < 100 || i > 380 ? ANDAR : i < 310 ? CORRER : 0;
    const paso = pasoViajero(fase, peso, v * dt, dt);
    const pie = nuevaPisada(fase, paso.fase);
    expect(nuevaPisada(fase, fase)).toBeUndefined();
    if (v === 0) expect(pie).toBeUndefined();
    if (pie) {
      expect(pie).not.toBe(ultimo);
      viajero.caminar(paso.fase, paso.peso * 0.48);
      const apoyo = viajero.getObjectByName(pie)!.getWorldPosition(new Vector3());
      // Al arrancar, la primera zancada todavía no alcanza la amplitud de marcha.
      expect(apoyo.z).toBeGreaterThan(0.1 * Math.min(1, paso.peso));
      expect(Math.sign(apoyo.x)).toBe(pie === 'Bota izquierda' ? -1 : 1);
      expect(apoyo.y).toBeCloseTo(0.09, 2);
      ultimo = pie;
      pasos++;
    }
    fase = paso.fase;
    peso = paso.peso;
  }
  expect(pasos).toBeGreaterThan(50);
});

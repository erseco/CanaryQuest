import { describe, expect, it } from 'vitest';
import { PASO, PIEZAS, Postal, sellosValidos } from '../src/sistemas/Postal';

describe('Colección naval de Puntagrande', () => {
  it('solo deja sacar la postal al reconocer los tres objetos', () => {
    const j = new Postal([], 'postal');
    expect(j.vista).toBe('arturo');
    for (const id of ['brujula', 'telegrafo', 'arturo'] as const) {
      j.elegir(id);
      j.elegir('postal');
      expect(j.vista).toBe(id);
      expect(j.sellar()).toBe(false);
      j.arrastrar(6 * Math.PI + j.falta);
      expect(j.alineada).toBe(true);
      expect(j.sellar()).toBe(true);
      expect(j.sellar()).toBe(false);
      j.elegir(id);
      expect(j.encontrada).toBe(true);
    }
    expect(j.siguiente).toBe('postal');
    j.elegir('postal');
    j.arrastrar(Math.PI);
    j.girar(PASO);
    expect(j.angulo).toBe(0);
    expect(j.sellar()).toBe(false);
  });

  it('un paso de teclado no sella mientras la aguja está en movimiento', () => {
    const j = new Postal([], 'brujula');
    for (let i = 0; i < 5; i++) j.girar(PASO);
    expect(j.sellar()).toBe(false);
    j.avanzar(1 / 60);
    expect(j.girando).toBe(true);
    j.avanzar(0, true);
    expect(j.angulo).toBe(0);
    expect(j.sellar()).toBe(true);
  });

  it('tras un arrastre continúa desde el ángulo visible y cruza de −π a π sin dar una vuelta completa', () => {
    const j = new Postal([], 'arturo');
    j.girar(-PASO);
    j.arrastrar(Math.PI + 0.41 - j.angulo);
    expect(j.girando).toBe(false);
    expect(j.falta).toBeCloseTo(-0.41);
    j.acercar();
    j.avanzar(1 / 60);
    expect(Math.abs(j.falta)).toBeLessThan(0.41);
    for (let i = 0; i < 10; i++) j.avanzar(1 / 60);
    expect(j.sellar()).toBe(true);
  });

  it('permite completar la visita solo con la ayuda desde cualquier orientación', () => {
    for (const id of PIEZAS) for (let i = -16; i <= 16; i++) {
      const j = new Postal([], id);
      j.arrastrar(i * PASO / 2);
      for (let n = 0; n < 4; n++) {
        j.acercar();
        j.avanzar(0, true);
      }
      expect(j.sellar()).toBe(true);
    }
  });

  it('prosigue por el primer sello que falte y conserva intacta la partida de entrada', () => {
    const datos = ['mar', 'arturo', 'arturo', 'telegrafo', null];
    const j = new Postal(datos);
    expect(j.vista).toBe('brujula');
    j.arrastrar(Infinity);
    j.girar(NaN);
    j.girar(PASO);
    j.avanzar(NaN);
    expect(Number.isFinite(j.angulo)).toBe(true);
    j.arrastrar(-j.angulo);
    expect(j.sellar()).toBe(true);
    expect(sellosValidos(datos)).toEqual(['arturo', 'telegrafo']);
    expect(sellosValidos({})).toEqual([]);
  });
});

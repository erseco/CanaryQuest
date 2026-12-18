import { describe, expect, it } from 'vitest';
import { anguloEspejo, BORDE, reflejos, SOLANAS, Solana, solesGuardados, TOPE } from '../src/sistemas/Solana';

describe('Un palmo de sol', () => {
  it('solo alcanza la diana con todos los espejos en el recorrido previsto', () => {
    for (const tablero of SOLANAS) {
      const soluciones = [];
      const n = tablero.espejos.length;
      for (let k = 0; k < 4 ** n; k++) {
        const giros = tablero.espejos.map((_, i) => (k >> (i * 2)) & 3);
        const ruta = reflejos(tablero, giros);
        const fin = ruta.at(-1)!;
        expect(['sol', 'marco', 'laja']).toContain(fin.fin);
        if (fin.fin === 'marco') expect(Math.max(Math.abs(fin.x), Math.abs(fin.z))).toBeCloseTo(BORDE);
        if (fin.fin !== 'laja') continue;
        expect(ruta.map(r => r.fin)).toEqual([...tablero.espejos.keys(), 'laja']);
        expect(fin.x).toBeCloseTo(tablero.laja.x);
        expect(fin.z).toBeCloseTo(tablero.laja.z);
        soluciones.push(giros);
      }
      expect(soluciones).toEqual([tablero.espejos.map(e => e.meta)]);
    }
  });

  it('muestra la reflexión continua al arrastrar sin conceder una solución entre muescas', () => {
    const j = new Solana();
    const [primero, segundo] = reflejos(j.tablero, [2.4]);
    expect(primero.fin).toBe(0);
    expect(Math.atan2(segundo.z - primero.z, segundo.x - primero.x)).toBeCloseTo(2 * anguloEspejo(2.4) - 2 * Math.PI);
    j.girar(0, 0.961);
    expect(j.giros).toEqual([2]);
    j.girar(0, -3);
    expect(j.fase).toBe('pisadas');
    j.girar(0, 1);
    expect(j.giros).toEqual([-1]);
    expect(j.ganados).toBe(0);
  });

  it('la ayuda siempre llega, también tras dar varias vueltas en sentido contrario', () => {
    for (const [n, tablero] of SOLANAS.entries()) {
      for (let k = 0; k < 4 ** tablero.espejos.length; k++) {
        const j = new Solana(n, true);
        for (const i of tablero.espejos.keys()) j.girar(i, ((k >> (i * 2)) & 3) - 12);
        for (let i = 0; i < tablero.espejos.length * 2; i++) {
          if (j.fase === 'espejos') j.ayudar();
        }
        expect(j.fase).toBe('pisadas');
        expect(j.ganados).toBe(n);
        for (let i = 0; i <= tablero.huellas.length; i++) j.ayudar();
        expect(j.fase).toBe('mirar');
        expect(j.ganados).toBe(n + 1);
        expect(j.fin).toBe(n + 1 === SOLANAS.length);
      }
    }
  });

  it('llegar primero a la flor no evita las huellas ni entrega el juguete', () => {
    const j = new Solana(3, true);
    for (let i = 0; i < 6; i++) j.ayudar();
    expect(j.fase).toBe('pisadas');
    j.irA(j.tablero.laja);
    expect(j.fin).toBe(false);
    j.irA(j.tablero.huellas[1]);
    expect(j.huella).toBe(0);
    j.irA(j.objetivo);
    expect(j.huella).toBe(1);
    j.ritmo(false);
    j.ayudar();
    for (let i = 0; i < 440; i++) j.avanzar(1 / 120);
    expect(j.huella).toBe(2);
    expect(j.fin).toBe(false);
    j.ayudar();
    for (let i = 0; i < 98; i++) j.avanzar(1 / 24);
    expect(j.fin).toBe(true);
    expect(j.mirada).toBe(1);
  });

  it('pausar cancela el toque, bloquea los giros y reanuda con las patas quietas', () => {
    const j = new Solana();
    j.pausa();
    j.girar(0, 1);
    j.ayudar();
    expect(j.giros).toEqual([2]);
    j.pausa();
    j.ayudar();
    j.irA({ x: -1.02, z: 0 });
    for (let k = 0; k < 27; k++) j.avanzar(1 / 24);
    j.pausa();
    const { x, z, paso } = j;
    j.irA(j.objetivo);
    j.avanzar(1 / 30, 0, 1);
    j.pausa();
    j.avanzar(1 / 24);
    expect(j).toMatchObject({ x, z, paso, marcha: 0, destino: undefined });
    for (let i = 0; i < 100; i++) j.avanzar(1 / 20, -1, 1);
    expect(j).toMatchObject({ x: -TOPE, z: TOPE, marcha: 0 });
  });

  it('no inventa avances a partir de una partida incompleta', () => {
    for (const n of [-1, 0, 2.4, '1', null, 4, Infinity, {}, NaN]) expect(solesGuardados(n)).toBe(0);
    for (const n of [1, 2, 3]) expect(solesGuardados(n)).toBe(n);
  });
});

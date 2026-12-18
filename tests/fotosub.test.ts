import { describe, expect, it } from 'vitest';
import { ESPECIES, Fotosub, LENTE, nadar, recuperarFotos, silueta, type Especie } from '../src/sistemas/Fotosub';

function centrar(m: Fotosub, especie: Especie) {
  const p = silueta(especie, m.t);
  m.desplazar(p.x - m.x, p.v - m.v);
  for (let i = 0; i < 2; i++) m.ampliar(LENTE[especie] - m.lente);
}

describe('Fotosub en la bocana de La Restinga', () => {
  it('deja elegir el orden, conserva el instante y no cuenta dos veces el mismo pez', () => {
    const m = new Fotosub();
    expect(m.disparar()).toBeUndefined();
    for (const especie of ['pejeverde', 'mero', 'angelote'] as const) {
      m.actualizar(3.127);
      centrar(m, especie);
      expect(m.guia).toBe('lista');
      const foto = m.disparar()!;
      expect(foto.especie).toBe(especie);
      expect(m.disparar()).toBeUndefined();
      expect(foto.t).toBe(m.t);
    }
    const antes = m.t;
    m.actualizar(8);
    expect(m.t).toBe(antes);
    expect(m.completo).toBe(true);
    expect(recuperarFotos(JSON.parse(JSON.stringify(m.fotos)))).toEqual(m.fotos);
    expect(m.objetivo).toBeUndefined();
  });

  it('orienta al cambiar el aumento, al perder el centro y al congelar el nado', () => {
    const m = new Fotosub();
    centrar(m, 'mero');
    m.ampliar(-1);
    expect(m.guia).toBe('acercar');
    expect(m.disparar()).toBeUndefined();
    m.ampliar(1);
    m.ampliar(1);
    expect(m.guia).toBe('alejar');
    m.ampliar(-1);
    m.actualizar(2.4);
    expect(m.disparar()).toBeUndefined();
    m.tranquilo = true;
    const pez = nadar('mero', m.t);
    m.actualizar(729);
    expect(nadar('mero', m.t)).toEqual(pez);
    centrar(m, 'mero');
    expect(m.disparar()?.especie).toBe('mero');
  });

  it('las flechas y los dos aumentos bastan sin puntero ni límite de tiempo', () => {
    for (let j = 0; j < 50; j++) {
      const m = new Fotosub();
      m.actualizar(j * 0.97);
      m.tranquilo = true;
      for (let k = 0; k < 120 && !m.completo; k++) {
        const guia = m.guia;
        if (guia === 'lista') m.disparar();
        else if (guia === 'acercar' || guia === 'alejar') m.ampliar(guia === 'acercar' ? 1 : -1);
        else if (guia === 'arriba' || guia === 'abajo') m.desplazar(0, guia === 'arriba' ? m.paso : -m.paso);
        else m.desplazar(guia === 'derecha' ? m.paso : -m.paso, 0);
        m.actualizar(1.39);
      }
      expect(m.fotos).toHaveLength(ESPECIES.length);
    }
  });

  it('se puede encuadrar cualquier giro, incluso en los extremos del recorrido', () => {
    for (let i = 0; i <= 144; i++) {
      const m = new Fotosub();
      m.actualizar(i * 0.173);
      for (const especie of ESPECIES) {
        centrar(m, especie);
        expect(m.disparar()?.especie).toBe(especie);
      }
    }
  });

  it('descarta duplicados, instantes imposibles y poses con el animal fuera de campo', () => {
    const m = new Fotosub();
    centrar(m, 'angelote');
    const f = m.disparar()!;
    const bien = { ...f, pixel: 1 };
    const rotas = [null, 11, { ...f, especie: 'bicicleta' }, { ...f, v: '2' }, { ...f, x: Infinity },
      { ...f, t: NaN }, { ...f, t: -1 }, { ...f, x: 4.93 }];
    expect(recuperarFotos(rotas)).toEqual([]);
    expect(recuperarFotos([...rotas, bien, f])).toEqual([f]);
    const otra = new Fotosub(m.fotos);
    centrar(otra, 'mero');
    otra.disparar();
    expect(m.fotos).toEqual([f]);
  });
});

import { describe, expect, it } from 'vitest';
import { AGUACATE, Budare, PASADA, PEDIDOS, QUESO, SECTORES, recuperarTurno } from '../src/sistemas/Arepas';
import { PUEBLOS } from '../src/data/pueblos';
import { PINAR } from '../src/data/dialogos';
import { alturaPaseo, inicio, rutaPuerto, juntoALaMesa, sueloInterior, transitable, umbral } from '../src/puerto/paseo';
import { PLAZA } from '../src/puerto/sitios/pinar-plano';

function redonda(j: Budare) {
  for (let k = 0; k < SECTORES; k++) j.palmear(j.siguiente);
  expect(j.fase).toBe('redonda');
}
describe('El budare de Mireya', () => {
  it('exige una vuelta entera al borde y acepta cualquier orden, también al reanudar', () => {
    for (let b = 0; b < 1 << SECTORES; b++) {
      let j = new Budare();
      for (let i = SECTORES - 1; i >= 0; i--)
        if (b & (1 << i)) {
          expect(j.palmear(i)).toBe(true);
          expect(j.palmear(i)).toBe(false);
          j = new Budare(j.guardar());
        }
      expect(j.turno.borde).toBe(b);
      expect(j.palmear(1.3) || j.palmear(-1) || j.palmear(6)).toBe(false);
      if (b !== (1 << SECTORES) - 1) expect(j.poner()).toBe(false);
      redonda(j);
      expect(j.poner()).toBe(true);
      expect(j.palmear(0)).toBe(false);
    }
  });
  it('dora cada cara por separado y permite corregir un volteo prematuro', () => {
    for (const fps of [20, 30, 60, 90, 120, 144]) {
      let j = new Budare();
      redonda(j);
      j.poner();
      const cocer = (s: number) => {
        for (let i = 0; i < Math.round(fps * s); i++) j.calentar(1 / fps);
      };
      cocer(2);
      j.voltear();
      cocer(4.5);
      expect(j.doradas || j.sacar()).toBe(false);
      expect(j.cociendo).toBeGreaterThan(1);
      j = new Budare(j.guardar());
      j.voltear();
      expect(j.cociendo).toBeCloseTo(2 / 4.1);
      expect(j.sacar() || j.rellenar(QUESO) || j.servir()).toBe(false);
      cocer(2.5);
      expect(j.parejas && j.sacar()).toBe(true);
      j.calentar(30);
      expect(j.fase).toBe('rellenar');
      expect(j.rellenar(AGUACATE)).toBe(false);
      expect(j.rellenar(QUESO)).toBe(true);
      expect(j.servir()).toBe(true);
      expect(j.turno.parejas).toBe(1);
    }
  });
  it('permite rehacer solo la que se pasó de tueste sin perder las ya servidas', () => {
    const j = new Budare();
    redonda(j);
    j.poner();
    j.calentar(5);
    j.voltear();
    j.calentar(6.6);
    expect(j.parejas).toBe(false);
    j.sacar();
    j.rellenar(QUESO);
    j.servir();
    redonda(j);
    j.poner();
    for (const n of [NaN, Infinity, -1]) j.calentar(n);
    expect(j.cociendo).toBe(0);
    j.calentar(19);
    expect(j.cociendo).toBe(PASADA);
    expect(j.fase).toBe('pasada');
    expect(j.sacar() || j.voltear() || j.servir()).toBe(false);
    expect(new Budare(j.guardar()).fase).toBe('pasada');
    expect(j.otraMasa()).toBe(true);
    expect(j.fase).toBe('redonda');
    expect(j.turno.pedido).toBe(1);
    expect(j.turno.calor).toEqual([0, 0]);
  });
  it('completa los tres pedidos sin reloj y guarda cada ingrediente', () => {
    for (const primero of [QUESO, AGUACATE]) {
      let j = new Budare();
      j.turno.sinPrisa = true;
      for (const pedido of PEDIDOS) {
        redonda(j);
        j.poner();
        for (let cara = 0; cara < 2; cara++) {
          j.calentar(3600);
          expect(j.cociendo).toBe(0);
          expect(j.dorar()).toBe(true);
          expect(j.dorar()).toBe(false);
          if (cara === 0) j.voltear();
        }
        j.sacar();
        expect(j.falta).toBe(pedido);
        expect(j.servir() || j.rellenar(QUESO | AGUACATE)).toBe(false);
        for (const que of [primero, 3 - primero])
          if (que & pedido) {
            expect(j.rellenar(que)).toBe(true);
            j = new Budare(j.guardar());
            expect(j.rellenar(que)).toBe(false);
          }
        expect(j.servir()).toBe(true);
      }
      expect(j.fase).toBe('fin');
      expect(j.turno.parejas).toBe(3);
      expect(j.servir() || j.palmear(0) || j.poner() || j.otraMasa()).toBe(false);
      expect(new Budare(j.guardar())).toEqual(j);
    }
  });
  it('ignora platos imposibles, máscaras adulteradas y tiempos no finitos', () => {
    for (const pedido of [-1, undefined, null, 4, 0.5, '1']) expect(recuperarTurno({ pedido })).toBeUndefined();
    const a = { pedido: 1, sinPrisa: true, sitio: 'plato', relleno: AGUACATE, parejas: 5, borde: 63 };
    for (const calor of [[0, 0], [1, 1.9], [1, NaN], [1], [], Array(2), ['1', 1], [1.025, PASADA]]) {
      const s = recuperarTurno({ ...a, calor });
      expect(s).toEqual({ pedido: 1, borde: 63, sitio: 'tabla', sinPrisa: true, parejas: 0, relleno: 0, calor: [0, 0] });
    }
    const calor = [1, 1.1];
    expect(recuperarTurno({ ...a, calor, relleno: QUESO })?.relleno).toBe(0);
    expect(recuperarTurno({ ...a, calor, borde: 127 })?.borde).toBe(0);
  });
  it('conecta la puerta de la esquina, el budare y la salida con la Travesía del Pino', () => {
    const id = 'el-pinar';
    const c = PUEBLOS[id].casas.find(x => x.nombre === PINAR.chachi.nombre)!;
    const u = umbral(c);
    expect(u.z).toBeCloseTo(-3.146);
    expect(alturaPaseo(u.x, u.z, id)).toBe(PLAZA);
    expect(transitable(u.x, u.z, id)).toBe(true);
    expect(rutaPuerto(inicio(id), u, id).at(-1)).toEqual(u);
    expect(rutaPuerto(u, inicio(id), id).at(-1)).toEqual(inicio(id));
    expect(sueloInterior(-2.39, -0.15, c) || sueloInterior(2.45, 0.21, c)).toBe(false);
    expect(juntoALaMesa(0.67, 0.21, c) && sueloInterior(0.67, 0.21, c)).toBe(true);
    for (let z = -2; z < 2.8; z += 0.125) expect(sueloInterior(0, z, c)).toBe(true);
  });
});

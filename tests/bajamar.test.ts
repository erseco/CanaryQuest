import { describe, expect, it } from 'vitest';
import { Bajamar, CALLAOS, contarCallaos, LAJAS, PERIODO, rocaAbierta, SALIDA } from '../src/sistemas/Bajamar';

function avanzar(b: Bajamar, n: number) {
  for (let i = 0; i < n; i++) b.avanzar(1 / 30);
}

describe('A salto de ola', () => {
  it('la primera palanca abre un puente sin atajos por las esquinas', () => {
    const b = new Bajamar(0, false, true);
    b.saltar('arriba');
    expect(b.aviso).toBe('hueco');
    b.ir(24);
    expect(b.apoyo).toBe(SALIDA);
    expect(b.pasos(CALLAOS[1].roca)).toEqual([]);
    b.ir(CALLAOS[0].roca);
    avanzar(b, 28);
    expect(b.levantar).toBe(true);
    b.accion();
    avanzar(b, 220);
    expect(b.aTiempo).toBe(true);
    b.accion();
    b.accion();
    expect(b.estado).toBe('vuelco');
    expect(rocaAbierta(15, b.cuenta)).toBe(false);
    avanzar(b, 31);
    expect(b.cuenta).toBe(1);
    expect(b.estado).toBe('hallazgo');
    expect(b.pasos(b.meta)[0]).toBe(15);
  });

  it('hay que introducir el pico antes de levantar el callao', () => {
    const b = new Bajamar();
    b.ir(20);
    avanzar(b, 28);
    b.accion();
    b.accion();
    expect(b.aviso).toBe('pronto');
    b.accion();
    avanzar(b, 38);
    b.accion();
    expect(b.aviso).toBe('tarde');
    expect(b.cuenta).toBe(0);
    b.accion();
    b.cambiarRitmo();
    b.accion();
    avanzar(b, 32);
    expect(b.cuenta).toBe(1);
  });

  it('espera si el paso está cubierto y la ola devuelve al último apoyo sin borrar hallazgos', () => {
    const b = new Bajamar(1);
    b.ir(10);
    avanzar(b, 27);
    expect(b.apoyo).toBe(10);
    for (let i = 0; i < 250 && !b.cubierta(11); i++) avanzar(b, 1);
    b.saltar('der');
    expect(b.aviso).toBe('ola');
    expect(b.apoyo).toBe(10);
    avanzar(b, 30 * 10);
    expect(b.apoyo).toBe(10);
    expect(b.cuenta).toBe(1);
    expect(b.aviso).toBe('seco');
    expect(b.ruta).toEqual([]);
  });

  it('permite completar y reanudar en cada fase de la marea', () => {
    for (const n of [0, 1, 2, 3]) for (let k = 0; k < 18; k++) {
      const b = new Bajamar(n);
      b.tiempo = PERIODO * k / 18;
      for (let i = 0; i < 30 * 32 && b.estado !== 'fin'; i++) {
        if (b.estado === 'hallazgo' || (b.estado === 'pico' && b.aTiempo)) b.accion();
        else if (b.estado === 'libre' && !b.ruta.length) b.ir(b.meta);
        b.avanzar(1 / 30);
      }
      expect(b.estado).toBe('fin');
      expect(b.apoyo).toBe(SALIDA);
      expect(b.cuenta).toBe(CALLAOS.length);
    }
    expect(new Bajamar(3, false).estado).toBe('libre');
    expect(new Bajamar(3, true).estado).toBe('fin');
  });

  it('guía y botón de salto coinciden aunque cambie la rama seca de la bifurcación', () => {
    const b = new Bajamar(1);
    b.apoyo = 10;
    const direcciones = new Set<number>();
    for (let k = 0; k < 60; k++) {
      b.tiempo = PERIODO * k / 60;
      const flecha = b.siguientePaso!;
      expect(flecha).toBe(b.pasos(b.meta)[0]);
      const otro = new Bajamar(1);
      otro.apoyo = 10;
      otro.tiempo = b.tiempo;
      otro.accion();
      expect(otro.ruta[0] ?? otro.destino).toBe(flecha);
      direcciones.add(flecha);
    }
    expect(direcciones).toEqual(new Set([5, 11]));
  });

  it('cada destino táctil es una roca y no se salta de un borde al otro', () => {
    const b = new Bajamar(3);
    for (const i of LAJAS) {
      let origen = b.apoyo;
      for (const j of b.pasos(i)) {
        const d = Math.abs(origen % 5 - j % 5) + Math.abs(Math.floor(origen / 5) - Math.floor(j / 5));
        expect(d).toBe(1);
        origen = j;
      }
      expect(origen).toBe(i);
    }
    for (const v of [4, '1', -1, null, 2.8, Infinity]) expect(contarCallaos(v)).toBe(0);
  });
});

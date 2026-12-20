import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { bajio } from '../src/puerto/bajamar/escena';
import { posicionCallao } from '../src/puerto/bajamar/lajial';
import { xLaja, zLaja, altoLaja, Bajamar, CALLAOS, contarCallaos, LAJAS, PERIODO, rocaAbierta, SALIDA } from '../src/sistemas/Bajamar';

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

describe('El destello y las piedras de La Caleta', () => {
  it('un toque llega a cada meta sin que la ola sorprenda al ave entre saltos', () => {
    for (let n = 0; n <= CALLAOS.length; n++) for (let k = 0; k < 96; k++) {
      const b = new Bajamar(n);
      const dt = [0.06, 1 / 20, 1 / 30, 1 / 60][k % 4];
      b.tiempo = PERIODO * k / 96;
      b.ir(b.meta);
      for (let i = 0; i < 10 / dt && b.apoyo !== b.meta; i++) b.avanzar(dt);
      expect(b.apoyo).toBe(b.meta);
      expect(b.cuenta).toBe(n);
    }
  });

  it('tocar la tercera estrella lleva al callao, incluso desde la laja baja contigua', () => {
    const v = bajio();
    const estrella = v.escena.getObjectByName('Destello del callao')!;
    for (const [w, h, ancho, alto] of [[320, 568, 294, 302], [510, 335, 480, 154], [1280, 720, 1240, 478]]) {
      const ventana = { x: 8 + ancho / 2, y: 7 + alto / 2, w: ancho, h: alto };
      for (const sinPrisa of [true, false]) for (let n = 0; n <= CALLAOS.length; n++) {
        const b = new Bajamar(n, false, sinPrisa);
        function tocar(x: number, y: number, z: number, dx = 0, dy = 0) {
          const p = new Vector3(x, y, z).project(v.camara);
          return v.tocar(b, Math.round((1 + p.x) * w / 2 + dx), Math.round((1 - p.y) * h / 2 + dy), w, h);
        }
        for (let i = 0; i < 8; i++) {
          v.pintar(b, .217, w, h, ventana);
          const { x, y, z } = estrella.position;
          expect(estrella.visible).toBe(true);
          for (const [dx, dy] of [[0, 0], [9, 0], [0, -9], [-9, 0], [0, 9]])
            expect(tocar(x, y, z, dx, dy)).toBe(b.meta);
          if (n < CALLAOS.length) {
            const piedra = posicionCallao(n, 0);
            expect(tocar(piedra.x, piedra.y, piedra.z)).toBe(b.meta);
          }
          for (const j of LAJAS) if (rocaAbierta(j, n))
            expect(tocar(xLaja(j), altoLaja(j), zLaja(j))).toBe(j);
        }
        if (n !== 2) continue;
        b.apoyo = 14;
        v.pintar(b, 1 / 30, w, h, ventana);
        const { x, y, z } = estrella.position;
        b.ir(tocar(x, y, z));
        avanzar(b, 18);
        expect(b.levantar).toBe(true);
        v.pintar(b, 1 / 30, w, h, ventana);
        expect(estrella.visible).toBe(false);
      }
    }
    v.destruir();
    expect(v.escena.children).toHaveLength(0);
  });
});

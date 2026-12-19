import { describe, it, expect } from 'vitest';
import { Vector3 } from 'three';
import { CajaDeCosta, NOTAS } from '../src/sistemas/CajaDeCosta';
import { PUEBLOS } from '../src/data/pueblos';
import { escenaCaja } from '../src/puerto/musica/escena';
import { PARADAS_CAJA } from '../src/puerto/musica/costa';

describe('El vapor del sendero', () => {
  it('toca una sola vez cada lugar y acaba en La Maceta con la misma duración en los dos modos', () => {
    const total = NOTAS.reduce((s, n) => s + n[1], 0);
    for (const dt of [1 / 24, 1 / 60, 0.084, 0.173])
      for (const reducir of [true, false]) {
        const j = new CajaDeCosta();
        const lista = [j.seleccion];
        expect(j.enMarcha).toBe(false);
        j.tocar();
        let t = 0;
        while (t < 20 && j.enMarcha) {
          j.avanzar(dt, reducir);
          t += dt;
          if (j.seleccion !== lista.at(-1)) lista.push(j.seleccion);
        }
        expect(lista).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        expect(Math.abs(t - total)).toBeLessThan(dt + 1e-6);
        expect(j.suena).toBe(false);
        expect(j.posicion).toBe(9);
        expect(j.parada).toBe(9);
      }
  });

  it('la parada elegida no cambia si se corta la música en pleno giro', () => {
    const j = new CajaDeCosta();
    j.tocar();
    for (let i = 0; i < 27; i++) j.avanzar(0.05, false);
    expect(j.seleccion).toBe(1);
    j.tocar();
    expect(j.suena).toBe(false);
    for (let i = 0; i < 80; i++) j.avanzar(0.05, false);
    expect(j.posicion).toBe(1);
    expect(j.enMarcha).toBe(false);
  });

  it('una pulsación a la izquierda llega a las piscinas y arrastrar mueve la rueda en los dos sentidos', () => {
    const j = new CajaDeCosta();
    j.girar(-1);
    expect(j.seleccion).toBe(9);
    j.avanzar(0.05, true);
    expect(j.posicion).toBe(-1);
    j.tocar();
    j.arrastrar(-1.37);
    expect(j.suena).toBe(false);
    j.avanzar(0.05, true);
    expect(j.posicion).toBeCloseTo(-2.37);
    j.detener();
    j.avanzar(0.05, true);
    expect(j.posicion).toBe(-2);
    j.arrastrar(2.84);
    j.detener();
    j.avanzar(0.05, true);
    expect(j.posicion).toBe(1);
  });

  it('cada nota corresponde a una parada única del paseo, de este a oeste', () => {
    const rincones = PUEBLOS.frontera.rincones!;
    expect(PARADAS_CAJA).toHaveLength(NOTAS.length);
    let anterior = Infinity;
    for (const parada of PARADAS_CAJA) {
      const hallados = rincones.filter(r => r.nombre === parada.nombre);
      expect(hallados).toHaveLength(1);
      expect(hallados[0].x).toBeLessThan(anterior);
      anterior = hallados[0].x;
    }
  });

  it('se pueden tocar la llave y el vapor en los diez encuadres', () => {
    const modelo = escenaCaja(),
      j = new CajaDeCosta();
    for (const [w, h] of [
      [320, 568],
      [844, 390],
      [1440, 900],
    ]) {
      const ventana = { x: w * 0.5, y: h * 0.46, w: w * 0.94, h: h * 0.67 };
      for (let i = 0; i < NOTAS.length; i++) {
        j.elegir(i);
        j.avanzar(0, true);
        modelo.pintar(j, 0, w, h, ventana, true);
        for (const [x, y, z] of [
          [0, -0.331, 6.421],
          [0.927, 0.368, 5.538],
        ]) {
          const p = new Vector3(x, y, z).project(modelo.camara);
          const u = ((p.x + 1) * w) / 2,
            v = ((1 - p.y) * h) / 2;
          expect(Math.abs(v - ventana.y)).toBeLessThan(ventana.h / 2);
          expect(modelo.tocar(u, v)).toBe(-1);
        }
      }
    }
    modelo.destruir();
    expect(modelo.escena.children).toHaveLength(0);
  });
});

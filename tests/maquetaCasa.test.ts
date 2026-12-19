import { describe, it, expect } from 'vitest';
import { escenaCasa } from '../src/puerto/mamposteria/escena';
import { Mamposteria, huecos } from '../src/sistemas/Mamposteria';

describe('Mesa de Cira', () => {
  it('deja elegir todas las piedras y todos los huecos sin pisar los mandos', () => {
    const m = escenaCasa();
    // Se recorre exclusivamente la superficie libre del diálogo.
    // La piedra se comprueba primero, igual que en el gesto de pulsar.
    for (const [w, h, x, y, ancho, alto] of [
      [320, 568, 160, 197, 300, 284],
      [390, 844, 195, 379, 365, 548],
      [568, 320, 192, 160, 376, 301],
      [844, 390, 283, 195, 545, 359],
      [1440, 900, 720, 425, 1360, 640],
    ]) {
      const juego = new Mamposteria();
      const ventana = { x, y, w: ancho, h: alto };
      for (let i = 0; i < 10; i++) {
        m.presentar(juego, 0.016, w, h, ventana, true, false);
        const restantes = new Set(juego.bandeja);
        const destinos = new Set(huecos(juego.pasos));
        for (let cy = y - alto / 2 + 5; cy < y + alto / 2 - 5 && (restantes.size || destinos.size); cy += 13)
          for (let cx = x - ancho / 2 + 5; cx < x + ancho / 2 - 5; cx += 13) {
            const piedra = m.piedraEn(cx, cy, juego);
            if (piedra !== undefined) {
              restantes.delete(piedra);
              continue;
            }
            if (destinos.size) {
              const hueco = m.huecoEn(cx, cy);
              if (hueco !== undefined) destinos.delete(hueco);
            }
          }
        expect([...restantes, ...destinos]).toEqual([]);
        juego.ayudar();
        const paso = juego.actual;
        expect(juego.colocar()).toBeUndefined();
        m.colocar(paso);
        expect(m.moviendo).toBe(true);
        m.presentar(juego, 0.016, w, h, ventana, true, false);
        expect(m.moviendo).toBe(false);
      }
      expect(m.enTejado).toBe(true);
      expect(m.huecoEn(x, y)).toBeUndefined();
      expect(m.piedraEn(x, y, juego)).toBeUndefined();
    }
    m.destruir();
    expect(m.escena.children).toHaveLength(0);
  });
  it('respeta el tiempo de vuelo de la última pieza antes de abrir las contraventanas', () => {
    const m = escenaCasa();
    const j = new Mamposteria();
    const paso = (dt: number) => m.presentar(j, dt, 600, 400, { x: 300, y: 192, w: 572, h: 246 }, false, false);
    for (let i = 0; i < 10; i++) {
      j.ayudar();
      paso(0.1);
      const p = j.actual;
      j.colocar();
      m.colocar(p);
      paso(0.22);
      expect(m.moviendo).toBe(true);
      expect(m.enTejado).toBe(false);
      paso(0.24);
      expect(m.moviendo).toBe(false);
    }
    paso(0.73);
    expect(m.enTejado).toBe(false);
    paso(1.2);
    expect(m.enTejado).toBe(true);
    m.destruir();
  });
});

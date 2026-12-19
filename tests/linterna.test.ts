import { describe, expect, it } from 'vitest';
import { AMARRE, BOCANAS, BORDA, DESTELLO, farolValido, FLOTADOR, LIMITE, Linterna, VUELTA } from '../src/sistemas/Linterna';

const bien = [0, 3, 6, 9];
const mar = (tramo = 0, tranquilo = false) => new Linterna({ lentes: bien, tramo }, tranquilo);

describe('La primera luz', () => {
  it('solo permite encender la rueda cuando emite cuatro destellos espaciados cinco segundos', () => {
    const j = new Linterna();
    j.embarcar();
    expect(j.enMar).toBe(false);
    j.elegir(0);
    j.mover(19);
    expect(j.lentes).toEqual([0, 3, 4, 11]);
    j.elegir(2);
    j.mover(6.411);
    j.elegir(3);
    j.mover(8.7);
    expect(j.encendida).toBe(true);
    j.mover(4);
    expect(j.lentes.map(n => n * VUELTA / 12)).toEqual([0, 5, 10, 15]);
    j.embarcar();
    expect(j.tramo).toBe(0);
    expect(j.remando).toBe(true);
  });

  it('llega con la ayuda desde las 165 posiciones posibles, sin cruzar las lentes', () => {
    let n = 0;
    for (let a = 1; a < 10; a++) for (let b = a + 1; b < 11; b++) for (let c = b + 1; c < 12; c++) {
      const j = new Linterna({ lentes: [0, a, b, c], tramo: -1 }, true);
      for (let i = 0; i < 16 && !j.encendida; i++) {
        j.ayudar();
        expect(farolValido(j.guardar())).toEqual(j.guardar());
      }
      expect(j.lentes).toEqual(bien);
      n++;
    }
    expect(n).toBe(165);
  });

  it('rechaza posiciones imposibles y tramos que no se han podido abrir', () => {
    for (const lentes of [[], [0, 2, 4], [1, 3, 6, 9], [0, 3, 3, 8], [0, 3.1, 4, 7], [0, 5, 4, 8], [0, 3, 9, 12]])
      expect(farolValido({ lentes, tramo: -1 })).toBeUndefined();
    for (const tramo of [-2, 0.1, BOCANAS.length, '1'])
      expect(farolValido({ lentes: bien, tramo })).toBeUndefined();
    expect(farolValido({ lentes: [0, 3, 6, 10], tramo: 0 })).toBeUndefined();
    const visita = mar(1).guardar();
    expect(farolValido(visita)).toEqual(visita);
  });

  it('la señal debe repetir su pulso, incluso si se llega pronto', () => {
    const j = mar();
    const boya = j.cala.boyas.find(b => b.periodo === DESTELLO)!;
    j.apuntar(boya.x, boya.z);
    const segundos = (n: number) => { for (let i = 0; i < n; i++) j.avanzar(1 / 60); };
    segundos(281);
    expect(j.junto).toBe(boya);
    expect(j.aviso).toBe('espera');
    expect(j.escala).toBe(false);
    j.pausa();
    const momento = j.tiempo;
    j.apuntar(0, 0);
    segundos(200);
    j.ayudar();
    expect(j.tiempo).toBe(momento);
    j.pausa();
    segundos(24);
    expect(j.escala).toBe(true);
    expect(j.guardar()).toEqual({ lentes: bien, tramo: 1 });
    j.embarcar();
    expect(j).toMatchObject({ x: new Linterna(j.guardar()).x, z: 4.04, tramo: 1 });
  });

  it('al volver de la pausa aplica el nuevo ritmo sin esperar una remada', () => {
    for (const b of BOCANAS[0].boyas) {
      const j = mar();
      j.x = b.x;
      j.z = b.z + BORDA + FLOTADOR;
      j.avanzar(1 / 60);
      expect(j.aviso).toBe('espera');
      j.pausa();
      j.ritmo(true);
      expect(j.guardar()?.tramo).toBe(0);
      j.pausa();
      expect(j.aviso).toBe(b.periodo === DESTELLO ? '' : 'otra');
      expect(j.guardar()?.tramo).toBe(b.periodo === DESTELLO ? 1 : 0);
    }
  });

  it('una boya equivocada permite seguir y repetir en calma sin esperar otro destello', () => {
    const j = mar(0, true);
    const otra = j.cala.boyas.find(b => b.periodo !== DESTELLO)!;
    j.x = otra.x;
    j.z = otra.z + AMARRE;
    j.apuntar(otra.x, otra.z);
    expect(j.aviso).toBe('otra');
    expect(j.z - otra.z).toBeCloseTo(FLOTADOR + BORDA);
    j.apuntar(otra.x, -LIMITE);
    expect(j.z - otra.z).toBeCloseTo(FLOTADOR + BORDA);
    expect(j.escala).toBe(false);
    for (let i = 0; i < 32 && !j.fin; i++) j.ayudar();
    expect(j.fin).toBe(true);
    expect(j.guardar()).toBeUndefined();
    expect(j.tiempo).toBe(0);
  });

  it('basta tocar el agua y las boyas para terminar sin ayuda en tiempo real', () => {
    const j = mar();
    const pasos = [[], [[-0.84, 2.98], [-0.81, -1.69]], [[-3.66, 1.27], [-1.95, 0.28], [-1.84, -2.05]]];
    for (const [tramo, via] of pasos.entries()) {
      if (tramo) j.embarcar();
      expect(j.tramo).toBe(tramo);
      const b = j.cala.boyas.find(b => b.periodo === DESTELLO)!;
      for (const [x, z] of [...via, [b.x, b.z]]) {
        j.apuntar(x, z);
        for (let k = 0; k < 360; k++) j.avanzar(1 / 60);
        expect(j.aviso).not.toBe('roca');
      }
      expect(j.escala).toBe(true);
    }
    expect(j.fin).toBe(true);
  });

  it('se puede salir de los roques con el casco rozando la piedra y el borde de la mesa', () => {
    for (const [tramo, cala] of BOCANAS.entries()) {
      expect(cala.boyas.filter(b => b.periodo === DESTELLO)).toHaveLength(1);
      const j = mar(tramo, true);
      const obstaculos = [...cala.roques, ...cala.boyas.map(b => ({ ...b, radio: FLOTADOR }))];
      const libre = (x: number, z: number) => Math.max(Math.abs(x), Math.abs(z)) <= LIMITE
        && obstaculos.every(r => Math.hypot(x - r.x, z - r.z) >= BORDA + r.radio - 1e-8);
      for (const r of obstaculos) for (let i = 0; i < 40; i++) {
        const a = i * Math.PI / 20;
        j.x = r.x + (BORDA + r.radio) * Math.sin(a);
        j.z = r.z + (BORDA + r.radio) * Math.cos(a);
        if (!libre(j.x, j.z)) continue;
        j.escala = false;
        for (let k = 0; k < 15 && !j.escala; k++) {
          j.ayudar();
          expect(libre(j.x, j.z)).toBe(true);
        }
        expect(j.escala).toBe(true);
      }
    }
  });
});

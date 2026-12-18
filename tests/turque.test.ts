import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { vueloDelTil } from '../src/puerto/sitios/vueloDelTil';
import { alturaPaseo, transitable } from '../src/puerto/paseo';

function preparar() {
  const bosque = new T.Group();
  const rama = new T.Vector3(-12.15, 0.79, -28.42);
  const avanzar = vueloDelTil(bosque, rama);
  const ave = bosque.children[0];
  return { avanzar, ave, rama };
}

describe('La turqué y el sendero de Garajonay', () => {
  it('se adelanta por tramos y vuelve a la primera baranda aunque el viajero dé media vuelta', () => {
    const { avanzar, ave, rama } = preparar();
    const origen = ave.position.clone();
    const anterior = origen.clone();
    const ver = (x: number, z: number, segundos: number) => {
      const viajero = new T.Vector3(x, alturaPaseo(x, z, 'garajonay'), z);
      for (let i = 0; i < segundos * 30; i++) {
        avanzar(1 / 30, viajero, false);
        expect(ave.position.distanceTo(anterior)).toBeLessThan(0.26);
        anterior.copy(ave.position);
      }
    };
    ver(-20, -14, 6);
    expect(ave.position.z).toBeCloseTo(-23.6);
    ver(-14, -27, 6);
    expect(ave.position.x).toBeCloseTo(rama.x);
    expect(ave.position.z).toBeCloseTo(rama.z);
    ver(-20, -16, 1);
    ver(-15, -1.25, 10);
    expect(ave.position.distanceTo(origen)).toBeLessThan(0.001);
  });

  it('deja el ave quieta al reducir el movimiento y despeja el punto de conversación', () => {
    const { avanzar, ave } = preparar();
    const reposo = ave.position.clone();
    for (let i = 0; i < 300; i++) avanzar(0.05, new T.Vector3(-14, -1.5, -27), true);
    expect(ave.position.equals(reposo)).toBe(true);
    expect(transitable(-23.6, -7.4, 'garajonay')).toBe(false);
    expect(transitable(-22.6, -6.4, 'garajonay')).toBe(true);
  });
});

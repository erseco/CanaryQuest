import { describe, expect, it } from 'vitest';
import { indiceCercano, paradaCercana } from '../src/puerto/alcance';
import { PARADAS as sabinar, siguienteSabina } from '../src/puerto/sitios/sabinar-plano';
import { PARADAS as azul, siguienteAzul } from '../src/puerto/sitios/azul-plano';
import { PARADAS as calas, siguienteCala } from '../src/puerto/sitios/barba-plano';
import { VISITAS, siguienteVega } from '../src/puerto/betancuria/pasos';

describe('Pasar a la siguiente vista después de cerrar con E', () => {
  it('mantiene el destino de T también en los últimos centímetros del alcance', () => {
    for (const [paradas, siguiente] of [
      [sabinar, siguienteSabina],
      [azul, siguienteAzul],
      [VISITAS, siguienteVega],
      [calas, (x: number, z: number, nombre?: string) => siguienteCala(x, nombre, z)],
    ] as const) {
      for (const [i, p] of paradas.entries()) {
        for (const d of [1.046, 1.091, 1.1199]) {
          for (let j = 0; j < 8; j++) {
            const x = p.x + d * Math.cos(j * Math.PI / 4), z = p.z + d * Math.sin(j * Math.PI / 4);
            if (paradas.some((r, k) => k !== i && Math.hypot(x - r.x, z - r.z) < d)) continue;
            expect(siguiente(x, z).nombre, p.nombre).toBe(siguiente(x, z, p.nombre).nombre);
          }
        }
      }
    }
  });

  it('prefiere la vasija a la ventana desde la zona de solape junto al coro', () => {
    const x = 0.924, z = -52.169;
    expect(paradaCercana(VISITAS, x, z)).toBe(VISITAS.length - 1);
    expect(siguienteVega(x, z)).toBe(siguienteVega(x, z, VISITAS.at(-1)!.nombre));
  });

  it('conserva el desempate y descarta actores ausentes y puntos fuera del radio', () => {
    const puntos = [{ x: -1, z: 0 }, { x: 1, z: 0 }, { x: 0, z: 0 }];
    expect(indiceCercano(puntos, 0, 0, (p, i) => i === 2 ? undefined : p)).toBe(0);
    expect(paradaCercana(puntos, 0, 1.12)).toBe(-1);
    expect(paradaCercana(puntos, 0, 1.1199)).toBe(2);
  });
});

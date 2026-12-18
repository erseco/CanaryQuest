import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { PUEBLOS, type Pueblo } from '../src/data/pueblos';
import { DISTANCIA_INICIAL, seguirPaseo } from '../src/puerto/encuadre';
import { paredRecortada } from '../src/puerto/visibilidad';
import { alturaPaseo, inicio, camino, muelle, tocarPaseo, umbral } from '../src/puerto/paseo';

const sitios = Object.keys(PUEBLOS) as Pueblo[];

function puntos(id: Pueblo) {
  const b = PUEBLOS[id];
  return [
    inicio(id), ...b.casas.map(umbral), ...b.rincones,
    ...(b.salidas.mar ? [muelle(id)] : []),
    ...(b.salidas.tierra ? [camino(id)] : []),
    ...(b.rastro ? [b.rastro] : []),
    ...(b.personaje ? [{ x: b.personaje.x - 0.75, z: b.personaje.z }] : []),
  ];
}

describe('Cámara del paseo', () => {
  for (const [ancho, alto, radio] of [[320, 568, 16], [390, 844, DISTANCIA_INICIAL], [844, 390, 25.5], [1280, 720, 58]]) {
    it(`muestra de pies a cabeza al llegar y al correr en ${ancho} × ${alto}`, () => {
      const camara = new PerspectiveCamera(37, ancho / alto, 0.5, 175);
      for (const id of sitios) {
        for (const p of puntos(id)) {
          const pos = new Vector3(p.x, alturaPaseo(p.x, p.z, id), p.z);
          const centro = pos.clone();
          // Primer fotograma y retraso del seguimiento durante una carrera en pendiente.
          for (const angulo of [-0.36, Math.PI, 1.24]) {
            seguirPaseo(camara, centro, pos, PUEBLOS[id].plano, angulo, radio, alto, 1 / 60);
            camara.updateMatrixWorld();
            const pie = pos.clone().project(camara);
            const cabeza = pos.clone().add(new Vector3(0, 1.58, 0)).project(camara);
            expect(Math.max(Math.abs(pie.x), Math.abs(cabeza.x)), id).toBeLessThan(0.35);
            expect(pie.y, id).toBeGreaterThan(-0.31);
            expect(cabeza.y, id).toBeLessThan(0.45);
            expect(cabeza.y - pie.y, id).toBeGreaterThan(radio > 40 ? 0.044 : 0.09);
            centro.set(pos.x - 0.7, pos.y + 0.75, pos.z - 0.45);
          }
        }
      }
    });
  }

  it('deja libre al viajero sin quitar la puerta detrás ni el muro a su lado', () => {
    const camara = new PerspectiveCamera(37, 390 / 844, 0.5, 175);
    const pos = new Vector3(9, 0, -5.38);
    seguirPaseo(camara, pos.clone(), pos, PUEBLOS.mogan.plano, -0.36, 25.5, 844, 1 / 60);
    camara.updateMatrixWorld();
    const cabeza = new Vector3(9, 1.17, -5.38);
    const pared = cabeza.clone().lerp(camara.position, 0.076);
    expect(paredRecortada(camara, pos, pared)).toBe(true);
    expect(paredRecortada(camara, pos, cabeza.clone().lerp(camara.position, -0.045))).toBe(false);
    expect(paredRecortada(camara, pos, pared.clone().setY(0))).toBe(false);
    expect(paredRecortada(camara, pos, pared.clone().add(new Vector3(3, 0, 0)))).toBe(false);
  });

  it('un toque a los pies recupera la posición 3D en todos los lugares', () => {
    const camara = new PerspectiveCamera(37, 390 / 844, 0.5, 175);
    const rayo = new Raycaster();
    for (const id of sitios) {
      for (const { x, z } of puntos(id)) {
        const pos = new Vector3(x, alturaPaseo(x, z, id), z);
        seguirPaseo(camara, pos.clone(), pos, PUEBLOS[id].plano, -0.36, DISTANCIA_INICIAL, 844, 1 / 60);
        camara.updateMatrixWorld();
        const pie = pos.project(camara);
        rayo.setFromCamera(new Vector2(pie.x, pie.y), camara);
        const toque = tocarPaseo(rayo.ray.origin, rayo.ray.direction, id, camara.far);
        expect(toque?.x, id).toBeCloseTo(x, 3);
        expect(toque?.z, id).toBeCloseTo(z, 3);
      }
    }
  });

  it('respeta la rampa, la joroba del puente, la arena y el límite del paseo', () => {
    const abajo = new Vector3(0, -1, 0);
    for (const [id, x, z] of [
      ['mogan', 0, 1], ['mogan', -20, 3.65], ['orchilla', -8, 1.4545],
      ['la-restinga', 1.25, 9.2], ['dunas', -55, 27.1], ['dunas', 8, -2.35],
    ] as const) {
      const p = tocarPaseo(new Vector3(x, 32, z), abajo, id, 100);
      expect(p?.distancia, id).toBeCloseTo(32 - alturaPaseo(x, z, id), 3);
    }
    expect(tocarPaseo(new Vector3(45, 50, 25), abajo, 'mogan', 100)).toBeUndefined();
    expect(tocarPaseo(new Vector3(0, 10, 1), abajo, 'mogan', 5)).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { PUEBLOS, type Pueblo } from '../src/data/pueblos';
import { CALETA } from '../src/data/dialogos';
import { PALMAS } from '../src/puerto/sitios/caleta-plano';
import { DISTANCIA_INICIAL, mirarDetalle, seguirPaseo } from '../src/puerto/encuadre';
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

  it('el recorte del Risco da espacio a ambos lados sin borrar los escalones bajos', () => {
    const camara = new PerspectiveCamera(37, 390 / 844, 0.5, 175);
    const pos = new Vector3(14.5, 2.4, 10);
    seguirPaseo(camara, pos.clone(), pos, PUEBLOS['risco-san-nicolas'].plano, 0, 19.45, 844, 1 / 60);
    camara.updateMatrixWorld();
    const centro = pos.clone().add(new Vector3(0, 0.8, 0));
    const azotea = centro.clone().lerp(camara.position, 0.23).add(new Vector3(1.47, 0, 0));
    expect(paredRecortada(camara, pos, azotea)).toBe(false);
    expect(paredRecortada(camara, pos, azotea, 2.834)).toBe(true);
    expect(paredRecortada(camara, pos, azotea.clone().setY(pos.y + 0.08), 2.834)).toBe(false);
  });

  it('en la subida de Mata la cámara supera las últimas azoteas incluso a zoom corto', () => {
    const camara = new PerspectiveCamera(37, 844 / 390, 0.5, 175);
    const pos = new Vector3(-17.99, alturaPaseo(-17.99, -13.3, 'risco-san-nicolas'), -13.3);
    seguirPaseo(camara, pos.clone(), pos, PUEBLOS['risco-san-nicolas'].plano, -1.919, 16, 390, 1 / 60);
    expect(camara.position.y).toBeGreaterThan(15.35);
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

it('al dejar el pescante se puede tocar la falúa en vertical', () => {
  const barrio = PUEBLOS.frontera;
  const r = barrio.rincones.find(p => p.pescante)!;
  const pos = new Vector3(r.x, alturaPaseo(r.x, r.z, 'frontera'), r.z);
  for (const [w, h] of [[320, 568], [390, 844], [360, 800], [430, 932]]) {
    const camara = new PerspectiveCamera(37, w / h, 0.5, 175);
    const centro = pos.clone();
    for (let i = 0; i < 80; i++)
      seguirPaseo(camara, centro, pos, barrio.plano, r.vista!, 21, h, 1 / 60);
    camara.updateMatrixWorld();
    for (const pieza of [pos.clone(), new Vector3(79.91, -0.44, -3.95), new Vector3(79.91, 2.8, -1.06)]) {
      pieza.project(camara);
      expect(Math.abs(pieza.x)).toBeLessThan(0.87);
      expect(Math.abs(pieza.y)).toBeLessThan(0.72);
    }
  }
});

it('en vertical se ven las tres palmas desde el solárium y los tres vasos desde la azotea', () => {
  const isla = PUEBLOS['la-caleta'];
  const camara = new PerspectiveCamera(37, 390 / 844, 0.5, 175);
  const encuadrar = (nombre: string, objetivos: number[][]) => {
    const { x, z, vista } = isla.rincones.find(r => r.nombre === nombre)!;
    const pos = new Vector3(x, alturaPaseo(x, z, 'la-caleta'), z);
    seguirPaseo(camara, pos.clone(), pos, isla.plano, vista!, DISTANCIA_INICIAL, 844, 1 / 60);
    camara.updateMatrixWorld();
    for (const [px, pz, y] of objetivos) {
      const p = new Vector3(px, y, pz).project(camara);
      expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.85);
      expect(Math.abs(p.z)).toBeLessThan(1);
    }
  };
  expect(PALMAS).toHaveLength(3);
  encuadrar(CALETA.solarium.nombre, [...PALMAS, [-9.7, 8.5, 1.27], [-14.65, 8.52, 1.395]]);
  encuadrar(CALETA.mirador.nombre, [[4.19, 5.57, 0.51], [-1.45, 16.3, 0.07], [3.6, 12.25, 0.03]]);
});

it('al girar bajo las mesas de La Maceta se toca el camino inferior a los pies del viajero', () => {
  const camara = new PerspectiveCamera(37, 390 / 844, 0.5, 175);
  const rayo = new Raycaster();
  for (const [x, z] of [[-61.28, 5.3], [-62.08, 7.07], [-63.68, 6], [-64.64, 11.61]]) {
    const pos = new Vector3(x, alturaPaseo(x, z, 'frontera'), z);
    for (const angulo of [-0.36, 0, 0.78, 1.24, -0.97]) {
      seguirPaseo(camara, pos.clone(), pos, PUEBLOS.frontera.plano, angulo, 25.5, 844, 1 / 60, 0.47);
      camara.updateMatrixWorld();
      const pie = pos.clone().project(camara);
      rayo.setFromCamera(new Vector2(pie.x, pie.y), camara);
      const toque = tocarPaseo(rayo.ray.origin, rayo.ray.direction, 'frontera', camara.far,
        (a, y, b) => paredRecortada(camara, pos, new Vector3(a, y, b)));
      expect(toque?.x).toBeCloseTo(x, 3);
      expect(toque?.z).toBeCloseTo(z, 3);
    }
  }
});

it('Valverde mantiene la cúpula en cuadro y acerca el reloj al avanzar el diálogo', () => {
  const visita = PUEBLOS.valverde.rincones.find((r) => r.detalle?.tema === 'torre')!;
  const torre = visita.detalle!;
  for (const [ancho, alto] of [[320, 568], [390, 844], [844, 390], [1280, 720]]) {
    const camara = new PerspectiveCamera(37, ancho / alto, 0.5, 175);
    mirarDetalle(camara, torre, visita.vista!, DISTANCIA_INICIAL);
    camara.updateMatrixWorld();
    const remate = new Vector3(torre.x, 11.2, torre.z).project(camara);
    expect(remate.y).toBeLessThan(0.94);
    const centro = new Vector3(2.12, 8.682, -2.17);
    const borde = centro.clone().add(new Vector3(0, 0.46, 0));
    const radio = () => borde.clone().project(camara).y - centro.clone().project(camara).y;
    const lejos = radio();
    mirarDetalle(camara, torre, torre.segunda, DISTANCIA_INICIAL);
    camara.updateMatrixWorld();
    expect(radio()).toBeGreaterThan(lejos * 4);
    expect(Math.abs(centro.clone().project(camara).x)).toBeLessThan(0.1);
    expect(borde.clone().project(camara).y).toBeLessThan(0.8);
  }
});


it('muestra la entrada del museo y sigue el quiebro de la muralla de Mata', () => {
  const visita = PUEBLOS['risco-san-nicolas'].rincones.find(r => r.detalle?.tema === 'mata')!;
  const punto = visita.detalle!;
  for (const [ancho, alto] of [[320, 568], [390, 844], [844, 390], [1280, 720]]) {
    const camara = new PerspectiveCamera(37, ancho / alto, 0.5, 175);
    const comprobar = (angulo: number, motivos: number[][]) => {
      mirarDetalle(camara, punto, angulo, DISTANCIA_INICIAL);
      camara.updateMatrixWorld();
      for (const [x, y, z] of motivos) {
        const p = new Vector3(x, y, z).project(camara);
        expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.92);
        expect(p.z).toBeLessThan(1);
      }
    };
    comprobar(visita.vista!, [[6.5, 2.814, -4.18], [11.84, 5.436, -3.32], [3.41, 7.08, -3.89]]);
    comprobar(punto.segunda, [[1.23, 6.43, -3.98], [-5.496, 5.61, 1.611]]);
  }
});

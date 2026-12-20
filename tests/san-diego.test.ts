import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { VEGA } from '../src/data/dialogos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';
import type { Taller } from '../src/puerto/maqueta';
import { ALTO, ESTE, NIVEL, OESTE, PASO, siguienteVega, VISITAS } from '../src/puerto/betancuria/pasos';
import { mirarVega } from '../src/puerto/betancuria/camara';
import { jardines } from '../src/puerto/betancuria/jardines';
import { pasoDeCanas } from '../src/puerto/betancuria/cauce';
import { sanDiego } from '../src/puerto/betancuria/san-diego';
import { desmontarPiezas } from '../src/puerto/piezas';

const id = 'betancuria',
  [gavia, puente, olivo, ermita, convento] = VISITAS;

describe('De Santa María a San Diego', () => {
  it('permite atajar entre las dos visitas y vuelve a la plaza tras las ruinas', () => {
    const inicioV = inicio(id);
    expect(siguienteVega(inicioV.x, inicioV.z)).toBe(VEGA.gavia);
    for (const [i, p] of VISITAS.entries()) {
      const siguiente = VISITAS[i + 1]?.nombre ?? VEGA.plaza.nombre;
      expect(siguienteVega(p.x, p.z, p.nombre).nombre).toBe(siguiente);
      expect(siguienteVega(p.x, p.z).nombre).toBe(siguiente);
      expect(p.texto.length).toBeLessThanOrEqual(140);
      expect((p.reverso ?? '').length).toBeLessThanOrEqual(140);
    }
    expect(ermita.x).toBeLessThan(convento.x);
    expect(ermita.z).toBeLessThan(convento.z);
  });
  it('solo deja cruzar sobre el tablero y conserva el antiguo destino a poniente', () => {
    expect(alturaPaseo(ermita.x, ermita.z, id)).toBeCloseTo(ALTO);
    for (let i = 1; i < 40; i++) {
      const x = OESTE + ((ESTE - OESTE) * i) / 40;
      expect(transitable(x, PASO, id)).toBe(true);
      expect(alturaPaseo(x, PASO, id)).toBeCloseTo(NIVEL);
      for (const lado of [-1, 1]) expect(transitable(x, PASO + lado * 1.1, id)).toBe(false);
    }
    const antes = { x: -9.6, z: -45 };
    for (const p of [antes, ermita, olivo]) {
      expect(transitable(p.x, p.z, id)).toBe(true);
      expect(rutaPuerto(p, puente, id).at(-1)).toEqual(puente);
      expect(rutaPuerto(convento, p, id).at(-1)).toEqual(p);
    }
    for (const [x, z] of [
      [-13.21, -51.741],
      [-15, -58],
      [-8.84, -53],
    ])
      expect(transitable(x, z, id)).toBe(false);
  });

  it('enseña la entrada, el encharcado y la salida sin dejar la gavia inundada al volver', () => {
    const escena = new T.Group();
    const caja = new T.BoxGeometry();
    const t = { escena, ventanas: [], formas: { caja }, pieza: () => undefined } as unknown as Taller;
    const j = jardines(t);
    const a = escena.getObjectByName('torna')!,
      b = escena.getObjectByName('gavia')!,
      c = escena.getObjectByName('tronera')!;
    const ver = () => [a.visible, b.visible, c.visible];
    try {
      j.actualizar(1, false, gavia.detalle, false);
      expect(ver()).toEqual([false, false, false]);
      j.actualizar(3, false, gavia.detalle, true);
      j.actualizar(3.21, false, gavia.detalle, true);
      expect(ver()).toEqual([true, false, false]);
      j.actualizar(5, false, gavia.detalle, true);
      expect(ver()).toEqual([true, true, false]);
      expect(b.scale.z).toBeGreaterThan(0);
      expect(b.scale.z).toBeLessThan(1);
      j.actualizar(9, false, gavia.detalle, true);
      expect(ver()).toEqual([true, true, true]);
      j.actualizar(9.1, false);
      expect(ver()).toEqual([false, false, false]);
      j.actualizar(9.2, true, gavia.detalle, true);
      expect(ver()).toEqual([true, true, true]);
      expect(c.scale.z).toBe(1);
      const rama = escena.getObjectByName('ramo-de-olivo')!;
      j.actualizar(11, true, olivo.detalle, false);
      const haz = rama.rotation.x;
      expect(ver()).toEqual([false, false, false]);
      j.actualizar(13, true, olivo.detalle, true);
      expect(haz * rama.rotation.x).toBeLessThan(0);
      const lado = rama.rotation.x;
      j.actualizar(15, true, olivo.detalle, true);
      expect(rama.rotation.x).toBe(lado);
    } finally {
      desmontarPiezas(escena);
      caja.dispose();
    }
  });
  it('deja libre el ojo del puente y se puede tocar la madera de las dos portadas del sur', () => {
    const escena = new T.Group();
    const t = { escena } as Taller;
    const p = pasoDeCanas(t),
      e = sanDiego(t, () => undefined);
    try {
      escena.updateMatrixWorld(true);
      const tocar = (x: number, y: number, z: number, puente: boolean) => {
        const ray = new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(0, 0, -1), 0, 6);
        return ray.intersectObjects(puente ? p.hito.superficies : e.hito.superficies, false);
      };
      expect(tocar(-6.03, 0.22, -44, true)).toHaveLength(0);
      expect(tocar(-6.03, 1.839, -44, true).length).toBeGreaterThan(0);
      for (const x of [-16.847, -13.163])
        expect(tocar(x - 0.158, 3.187, -54.113, false)[0].point.z).toBeGreaterThan(-57.424);
    } finally {
      desmontarPiezas(escena);
    }
  });
  it('conserva los detalles en cuadro al pasar a la segunda página con el zoom al máximo', () => {
    const objetivos = [
      [
        [3.64, 1.14, -31.23],
        [1.21, 0.842, -18.54],
        [7.28, 1.174, -28.343],
        [-3.61, 1.115, -27.413],
      ],
      [
        [-8.23, 0.013, -46.61],
        [-3.962, 0.013, -46.61],
        [-6.037, 2.104, -46.61],
      ],
      [
        [-13.43, 3.456, -50.34],
        [-11.87, 3.759, -50.257],
      ],
      [
        [-16.957, 3.697, -57.371],
        [-13.108, 4.099, -57.371],
        [-14.982, 6.431, -57.21],
      ],
    ];
    for (const aspecto of [320 / 568, 390 / 844, 844 / 390, 4 / 3, 1]) {
      const c = new T.PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const [i, puntos] of objetivos.entries()) {
        let borde = 0;
        for (let iPaso = 0; iPaso <= 24; iPaso++) {
          mirarVega(c, VISITAS[i].detalle!, iPaso / 24, 25.5 / 16);
          c.updateMatrixWorld(true);
          for (const v of puntos) {
            const p = new T.Vector3(...v).project(c);
            borde = Math.max(borde, Math.abs(p.x), Math.abs(p.y));
            if (Math.abs(p.z) > 1) throw Error('Recorte de profundidad');
          }
        }
        expect(borde).toBeLessThan(0.888);
      }
    }
  });
});

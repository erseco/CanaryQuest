import * as T from 'three';
import { describe, it, expect } from 'vitest';
import { VEGA } from '../src/data/dialogos';
import { transitable, alturaPaseo, rutaPuerto } from '../src/puerto/paseo';
import { mirarVega } from '../src/puerto/betancuria/camara';
import { PIES, EJE, CRUCERO, DIVISION, NIVEL, ESTE, VISITAS, ALCORQUES } from '../src/puerto/betancuria/pasos';
import { sanBuenaventura } from '../src/puerto/betancuria/san-buenaventura';
import type { Taller } from '../src/puerto/maqueta';
import { desmontarPiezas } from '../src/puerto/piezas';

const id = 'betancuria',
  pisar = (x: number, z: number) => transitable(x, z, id);
const capillas = VISITAS.slice(4);
const [nave, norte, sur] = capillas;

function levantar() {
  const escena = new T.Group();
  const cal = new T.MeshStandardMaterial();
  const iglesia = sanBuenaventura({ escena, materiales: { cal } } as Taller);
  escena.updateMatrixWorld(true);
  return {
    escena,
    iglesia,
    cerrar() {
      cal.dispose();
      desmontarPiezas(escena);
    },
  };
}

describe('San Buenaventura a cielo abierto', () => {
  it('permite entrar por el patio y desde el puente sin atravesar la mampostería', () => {
    for (const [a, b] of [
      [
        { x: ESTE, z: EJE },
        { x: 7, z: EJE },
      ],
      [
        { x: 4, z: -45 },
        { x: 4, z: -56.8 },
      ],
      [
        { x: 1, z: EJE },
        { x: 18, z: EJE },
      ],
      [norte, sur],
      ...[-1, 1].map(s => [
        { x: 10, z: EJE + 4.77 * s },
        { x: 16, z: EJE + 4.77 * s },
      ]),
    ]) {
      expect(rutaPuerto(a, b, id)).toEqual([b]);
      expect(rutaPuerto(b, a, id)).toEqual([a]);
    }
    for (const [x, z] of [
      [PIES, EJE - 1.6],
      [CRUCERO, -56.51],
      [CRUCERO, -47.323],
      [DIVISION, -60.27],
      [DIVISION, -47.17],
      [15, -45.58],
      [1, -50],
      [9.236, -50.412],
      [12.293, -57.937],
      [12.417, -59.082],
      ...ALCORQUES,
    ])
      expect(pisar(x, z)).toBe(false);
    // Por el lado interior de la basa sigue quedando un paso libre.
    expect(pisar(11.942, -57.956)).toBe(true);
    for (const v of capillas) expect(alturaPaseo(v.x, v.z, id)).toBeCloseTo(NIVEL);
    expect(nave.x).toBe(4);
    expect(norte.z).toBeLessThan(EJE);
    expect(sur.z).toBeGreaterThan(EJE);
  });
  it('mantiene fuera de la zona de paso las bases de los arcos, las hornacinas y los alcorques', () => {
    const { escena, cerrar } = levantar();
    try {
      let muestras = 0;
      const v = new T.Vector3();
      escena.traverse(o => {
        if (!(o instanceof T.Mesh) || !o.castShadow) return;
        const pos = o.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          if (v.y < NIVEL + 0.05 || v.y > NIVEL + 1.65) continue;
          muestras++;
          if (pisar(v.x, v.z)) throw Error('Piedra en el camino ' + v.toArray().join(', '));
        }
      });
      expect(muestras).toBeGreaterThan(1000);
    } finally {
      cerrar();
    }
  });
  it('deja pasar la luz por la puerta y la punta de la ventana y permite elegir cada relieve por separado', () => {
    const { iglesia, cerrar } = levantar();
    try {
      const todo = iglesia.hitos.flatMap(h => h.superficies);
      const mirar = (x: number, y: number, z: number, dx: number, dz: number) => {
        const r = new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(dx, 0, dz), 0, 1.87);
        return r.intersectObjects(todo, false)[0]?.object.name;
      };
      expect(mirar(4, 4.117, -49, 0, -1)).toBeUndefined();
      expect(mirar(3.045, 4.117, -49, 0, -1)).toBe(VEGA.convento.nombre);
      expect(mirar(-2.342, 3.575, EJE, 1, 0)).toBeUndefined();
      expect(mirar(0.876, 6.352, -51, 0, 1)).toBeUndefined();
      expect(mirar(1.776, 5.074, -51, 0, 1)).toBe(VEGA.ventana.nombre);
      expect(mirar(0.167, 4.61, -51.653, -1, 0)).toBe(VEGA.vasija.nombre);
      for (const capilla of [norte, sur]) expect(mirar(10.98, 3.987, capilla.z, 1, 0)).toBe(capilla.nombre);
    } finally {
      cerrar();
    }
  });
  it('mantiene el arco, las estrías, la concha, la ventana y la boca en cuadro en las dos páginas', () => {
    const detalles = [
      [
        [8.672, 2.1, -56.14],
        [8.672, 2.1, -51.26],
        [8.672, 8.118, -53.7],
        [8.672, 5.442, -56.28],
        [8.672, 5.442, -51.12],
      ],
      [
        [12.473, 3.795, -60.689],
        [12.477, 3.806, -59.614],
        [12.473, 4.301, -60.175],
        [12.473, 3.39, -60.12],
      ],
      [
        [12.385, 2.923, -46.412],
        [12.385, 4.212, -46.412],
        [12.3, 3.6, -46.513],
      ],
      [
        [0.878, 6.767, -50.349],
        [1.662, 5.522, -50.349],
        [0.07, 5.522, -50.349],
        [0.872, 4.645, -50.349],
      ],
      [
        [-0.855, 4.807, -51.653],
        [-0.855, 4.399, -51.653],
        [-0.85, 4.609, -51.87],
        [-0.85, 4.61, -51.426],
      ],
    ];
    let borde = 0;
    for (const aspecto of [320 / 568, 390 / 844, 844 / 390, 4 / 3, 1]) {
      const c = new T.PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const [i, puntos] of detalles.entries())
        for (let j = 0; j <= 32; j++) {
          mirarVega(c, capillas[i].detalle!, j / 32, 25.5 / 16);
          c.updateMatrixWorld(true);
          for (const xyz of puntos) {
            const p = new T.Vector3(...xyz).project(c);
            if (Math.abs(p.z) > 1) throw Error('Recorte de profundidad');
            borde = Math.max(borde, Math.abs(p.x), Math.abs(p.y));
          }
        }
    }
    expect(borde).toBeLessThan(0.868);
  });
});

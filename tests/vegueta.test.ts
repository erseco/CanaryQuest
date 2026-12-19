import { describe, expect, it } from 'vitest';
import { Box3, Group, type InstancedMesh, Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, seguirPaseo } from '../src/puerto/encuadre';
import { desmontarPiezas } from '../src/puerto/piezas';
import { BANCOS, FAROLES, JARDIN, PALMERAS, PARADAS, PILARES } from '../src/puerto/sitios/vegueta-plano';
import { MOLDES, moldeCan } from '../src/puerto/vegueta/canes';
import { aguaFuente } from '../src/puerto/vegueta/fuentes';

const id = 'las-palmas';
const pisa = (x: number, z: number) => transitable(x, z, id);
const { plano } = PUEBLOS[id];

describe('Plaza de Santa Ana y calles de Vegueta', () => {
  it('permite atravesar los arcos y rodear los bancos, los árboles, las fuentes y las farolas', () => {
    for (const [x, z] of [...BANCOS, ...FAROLES, ...JARDIN, ...PALMERAS]) expect(pisa(x, z)).toBe(false);
    for (const z of PILARES) expect(pisa(-17.2, z)).toBe(false);
    for (const [i, z] of PILARES.slice(1).entries()) {
      const paso = (z + PILARES[i]) / 2;
      expect(pisa(-17.2, paso)).toBe(true);
      expect(rutaPuerto({ x: -16.33, z: paso }, { x: -17.87, z: paso }, id)).toHaveLength(1);
    }
    expect(pisa(-32.5, 13)).toBe(false);
    expect(pisa(40.5, 5.5)).toBe(false);
    for (const z of [1.52, 4.59, 7.63, 10.643]) expect(pisa(13.231, z)).toBe(false);
    expect(pisa(13.231, 6.1)).toBe(true);
    expect(alturaPaseo(13.75, 6.1, id)).toBeCloseTo(0.075);
  });

  it('recorre los rincones en orden y vuelve por la calle del Espíritu Santo sin entrar en un muro', () => {
    let a = inicio(id);
    for (const destino of [...PARADAS, ...PARADAS.slice().reverse()]) {
      const ruta = rutaPuerto(a, destino, id);
      if (a === destino) continue;
      expect(ruta.at(-1), destino.nombre).toEqual(destino);
      for (const b of ruta) {
        const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 9));
        for (let j = 1; j <= n; j++) {
          const f = j / n;
          expect(pisa(a.x + f * (b.x - a.x), a.z + f * (b.z - a.z)), destino.nombre).toBe(true);
        }
        a = b;
      }
    }
  });

  it('encuadra la catedral al entrar y recupera la lente al salir', () => {
    const p = inicio(id),
      v = new Vector3(p.x, alturaPaseo(p.x, p.z, id), p.z);
    for (const aspecto of [0.4, 0.5625, 1, 16 / 9, 2.17]) {
      const c = new PerspectiveCamera(37, aspecto, 0.5, 175);
      c.zoom = 0.931;
      c.updateProjectionMatrix();
      seguirPaseo(c, v.clone(), v, plano, -1.533, 17.358, 641, 0.05);
      c.updateMatrixWorld();
      for (const foco of [v, new Vector3(19.8, 13.788, 0.85), new Vector3(19.8, 13.788, 11.35)]) {
        const q = foco.clone().project(c);
        expect(Math.abs(q.x)).toBeLessThan(0.94);
        expect(Math.abs(q.y)).toBeLessThan(0.92);
      }
      seguirPaseo(c, v.clone(), v, PUEBLOS.mogan.plano, 0.1, 18, 641, 0.05);
      expect(c.zoom).toBeCloseTo(0.931);
    }
  });

  it('mantiene en cuadro las dos hileras de perros, las torres y la celosía en vertical', () => {
    const focos = [
      [
        'canes',
        0,
        [
          [13.141, 1.632, 4.466],
          [12.764, 0.314, 1.36],
        ],
      ],
      [
        'canes',
        Math.PI,
        [
          [13.141, 1.632, 7.77],
          [12.764, 0.314, 10.899],
        ],
      ],
      [
        'catedral',
        0,
        [
          [19.791, 13.8, 0.85],
          [19.791, 13.8, 11.35],
          [18.442, 0.44, 6],
        ],
      ],
      [
        'catedral',
        Math.PI,
        [
          [18.29, 6.52, 6.1],
          [18.26, 8.508, 6.1],
        ],
      ],
      [
        'palacio',
        Math.PI,
        [
          [11.263, 2.486, -0.61],
          [13.62, 4.28, -0.613],
        ],
      ],
      [
        'pilar',
        0,
        [
          [40.51, 1.811, 5.5],
          [40.569, 0.115, 5.61],
        ],
      ],
    ] as const;
    for (const aspecto of [0.38, 0.563, 1, 1.778, 2.13]) {
      const c = new PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const [m, a, puntos] of focos) {
        const r = PARADAS.find(q => q.detalle?.motivo === m)!;
        mirarDetalle(c, r.detalle!, a, DISTANCIA_INICIAL);
        c.updateMatrixWorld();
        for (const [x, y, z] of puntos) {
          const q = new Vector3(x, y, z).project(c);
          expect(Math.abs(q.x), m).toBeLessThan(0.92);
          expect(Math.abs(q.y), m).toBeLessThan(0.89);
          expect(Math.abs(q.z), m).toBeLessThan(1);
        }
      }
    }
  });

  it('sitúa dos canes sentados y dos tumbados sobre cada tramo de piedra', () => {
    const g = new Group();
    const sentados = [];
    for (const molde of MOLDES) {
      const pieza = moldeCan(molde);
      g.add(pieza);
      const caja = new Box3().setFromObject(pieza);
      expect(Math.abs(caja.min.y)).toBeLessThan(0.026);
      expect(Math.max(-caja.min.x, caja.max.x)).toBeLessThan(0.642);
      expect(Math.max(-caja.min.z, caja.max.z)).toBeLessThan(0.328);
      if (caja.max.y > 0.798) sentados.push(molde);
    }
    expect(sentados).toEqual(['vigía', 'braco']);
    desmontarPiezas(g);
  });

  it('reutiliza las gotas, detiene el agua con movimiento reducido y retira ambas mallas al salir', () => {
    const g = new Group(),
      animar = aguaFuente(g);
    const p = new Vector3(41.8, 0, 5.46);
    const [gotas, ondas] = g.children as InstancedMesh[];
    const ver = () => {
      const m = new Matrix4();
      gotas.getMatrixAt(3, m);
      return m.elements;
    };
    animar(1, p, false);
    const uno = ver();
    animar(1.11, p, false);
    expect(ver()).not.toEqual(uno);
    animar(1.23, p, true);
    const quieta = ver();
    animar(2.545, p, true);
    expect(ver()).toEqual(quieta);
    expect(ondas.visible).toBe(false);
    animar(3, p.set(-30, 0, 15), false);
    expect(gotas.position.x).toBeCloseTo(-32.5);
    expect(ondas.visible).toBe(true);
    animar(4, p.set(0, 0, 0), false);
    expect(ondas.visible || gotas.visible).toBe(false);
    desmontarPiezas(g);
    expect(g.children).toHaveLength(0);
  });
});

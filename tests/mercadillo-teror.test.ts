import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { TEROR } from '../src/data/dialogos';
import { mirarDetalle } from '../src/puerto/encuadre';
import type { Sitio } from '../src/puerto/maqueta';
import { rutaPuerto, transitable } from '../src/puerto/paseo';
import { desmontarPiezas } from '../src/puerto/piezas';
import { PARADAS } from '../src/puerto/sitios/teror-plano';
import { mercadillo } from '../src/puerto/teror/mercadillo';
import { delante, MESAS, PUESTOS, type Puesto } from '../src/puerto/teror/mercado-plano';

const parada = (id: Puesto) => PARADAS.find(p => p.nombre === TEROR[id].nombre)!;
const aqui = (id: Puesto, u: number, y: number, v: number) => {
  const { x, z } = delante(id, u, v);
  return new Vector3(x, y, z);
};
function preparar() {
  const plaza = new Group();
  const hitos: NonNullable<Sitio['hitos']> = [];
  const mercado = mercadillo(plaza, hitos);
  const pos = new Vector3(11.25, 0, -20);
  mercado.actualizar(0.032, 0, pos, false);
  plaza.updateMatrixWorld(true);
  return { plaza, mercado, hitos, pos };
}

describe('Domingo en Teror', () => {
  it('permite entrar desde las dos plazas y seguir a Osorio sin cruzar los puestos', () => {
    for (const id of MESAS) {
      const { x, z } = parada(id);
      expect(transitable(x, z, 'teror')).toBe(true);
      for (const u of [-1.76, 0, 1.76]) {
        const p = delante(id, u, 0.987);
        expect(transitable(p.x, p.z, 'teror')).toBe(false);
      }
      for (const m of ['teresa', 'plaza', 'episcopal', 'esfera', 'finca']) {
        const origen = PARADAS.find(p => p.detalle?.motivo === m || (m === 'finca' && p.nombre === TEROR.finca.nombre))!;
        expect(rutaPuerto(origen, { x, z }, 'teror').at(-1)).toEqual({ x, z });
      }
    }
    // La antigua salida de Osorio no debe convertirse en un callejón sin salida.
    for (let i = 0; i < 97; i++) expect(transitable(6.655 + i * 0.05, -26.91, 'teror')).toBe(true);
    for (let i = 0; i < 120; i++) expect(transitable(11.325, -13.1 - i * 0.11, 'teror')).toBe(true);
  });
  it('encuadra las tres enseñas y el producto de cada mesa en sus dos vistas', () => {
    for (const id of MESAS) {
      const d = parada(id).detalle!;
      for (const a of [0.373, 0.53, 1, 1.82, 2.411]) {
        const cam = new PerspectiveCamera(37, a, 0.5, 175);
        for (const giro of [0, d.segunda]) {
          mirarDetalle(cam, d, giro, 16);
          cam.updateMatrixWorld();
          const u = PUESTOS[id].muestra;
          const puntos =
            giro === 0
              ? [aqui(id, 0, 3.019, 1.46), aqui(id, 0, 0.19, 1.288), aqui(id, 0, 1.561, 0.154)]
              : [aqui(id, u, 1.287, 0.878), aqui(id, u - 0.445, 1.1, 0.834), aqui(id, u + 0.445, 1.047, 0.836)];
          for (const punto of puntos) {
            punto.project(cam);
            expect(Math.max(Math.abs(punto.x), Math.abs(punto.y), Math.abs(punto.z))).toBeLessThan(0.943);
          }
        }
      }
    }
  });
  it('resuelve el toque en la enseña, el género y el vendedor desde el pasillo', () => {
    const { plaza, hitos } = preparar();
    const ray = new Raycaster();
    for (const id of MESAS) {
      const m = hitos.find(h => h.nombre === TEROR[id].nombre)!;
      for (const [u, y, v] of [
        [0, 2.574, 1.46],
        [PUESTOS[id].muestra, 1.032, 0.85],
        [0, 1.542, 0.137],
      ]) {
        const inicio = aqui(id, 0, 1.75, 4.62);
        ray.set(inicio, aqui(id, u, y, v).sub(inicio).normalize());
        const golpe = ray.intersectObjects(
          hitos.flatMap(h => h.superficies),
          false,
        )[0];
        expect(golpe).toBeDefined();
        expect(m.superficies.includes(golpe.object as (typeof m.superficies)[number])).toBe(true);
      }
    }
    desmontarPiezas(plaza);
  });
  it('las telas y los gestos cambian sin mover las mesas y quedan quietos con movimiento reducido', () => {
    const { plaza, hitos, mercado, pos } = preparar();
    const estado = () => {
      plaza.updateMatrixWorld(true);
      return hitos.map(h => h.superficies.map(m => m.matrixWorld.toArray()));
    };
    const antes = estado();
    mercado.actualizar(0.033, 2.41, pos, false);
    const despues = estado();
    for (let i = 0; i < 3; i++) {
      expect(antes[i][0]).toEqual(despues[i][0]);
      expect(antes[i][1]).not.toEqual(despues[i][1]);
      expect(antes[i].slice(2)).not.toEqual(despues[i].slice(2));
    }
    mercado.actualizar(0.033, 2.89, pos, true);
    const pausa = estado();
    mercado.actualizar(0.033, 5.51, pos, true, parada('huerta').detalle, true);
    expect(estado()).toEqual(pausa);
    desmontarPiezas(plaza);
    expect(plaza.children).toHaveLength(0);
  });
});

import { describe, it, expect } from 'vitest';
import { Box3, Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { mirarDetalle } from '../src/puerto/encuadre';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';
import { MURETE, MIRAR_BARRANCO, RECORRIDO } from '../src/puerto/sitios/julan-plano';
import { vueloDeCernicalo } from '../src/puerto/julan/barranco';

const id = 'el-julan',
  origen = new Vector3(MURETE.x, MURETE.y, MURETE.z);
const cerca = new Vector3(MIRAR_BARRANCO.x, 0, MIRAR_BARRANCO.z);
const visita = () => ({ ...MIRAR_BARRANCO.detalle!, vuelo: { pose: 0, lento: false, pausa: false } });

describe('El cernícalo de El Julan', () => {
  it('permite llegar a la derecha de los coches sin pisar el murete', () => {
    expect(PUEBLOS[id].rincones).toContain(MIRAR_BARRANCO);
    expect(transitable(MURETE.x, MURETE.z, id)).toBe(false);
    expect(transitable(cerca.x, cerca.z, id)).toBe(true);
    for (const a of [inicio(id), ...RECORRIDO]) {
      expect(rutaPuerto(a, MIRAR_BARRANCO, id).at(-1)).toEqual(MIRAR_BARRANCO);
      expect(rutaPuerto(MIRAR_BARRANCO, a, id).at(-1)).toEqual(a);
    }
  });
  it('espera junto al muro, recoge las patas y se sostiene en el aire con la cola abierta', () => {
    for (const hz of [20, 30, 60, 120]) {
      const { actualizar, ave } = vueloDeCernicalo();
      const d = visita();
      for (let i = 0; i < hz * 25; i++) actualizar(1 / hz, cerca, false, RECORRIDO[4].detalle);
      actualizar(1 / hz, cerca, false, d);
      expect(ave.raiz.position).toEqual(origen);
      const enAire = (n: number) => {
        for (let i = 0; i < hz * n; i++) actualizar(1 / hz, cerca, false, d, 0, true);
      };
      enAire(5);
      const v = ave.raiz.position.clone();
      expect(v.distanceTo(origen)).toBeGreaterThan(15);
      expect(d.vuelo.pose).toBe(0);
      expect(ave.tarso.rotation.x).toBeGreaterThan(1.45);
      expect(ave.plumas).toHaveLength(12);
      expect(ave.plumas[0].rotation.y).toBeGreaterThan(0.8);
      enAire(2);
      expect(ave.raiz.position.distanceTo(v)).toBeLessThan(0.21);
      enAire(2);
      expect(ave.raiz.position.distanceTo(v)).toBeGreaterThan(4);
      expect(d.vuelo.pose).toBe(1);
      enAire(5);
      expect(ave.raiz.position).toEqual(origen);
      expect(ave.tarso.rotation.x).toBe(0);
      expect(d.vuelo.pose).toBe(4);
    }
  });
  it('conserva el vuelo espontáneo al mirarlo y al soltar la pausa fuera de la vista', () => {
    const { actualizar, ave } = vueloDeCernicalo(),
      d = visita();
    for (let i = 0; i < 80; i++) actualizar(0.05, cerca, false);
    const p = ave.raiz.position.clone();
    expect(p.distanceTo(origen)).toBeGreaterThan(8);
    actualizar(0.05, cerca, false, d);
    expect(p.distanceTo(ave.raiz.position)).toBeLessThan(0.78);
    d.vuelo.lento = true;
    actualizar(0.05, cerca, false, d, 0, true);
    const q = ave.raiz.position.clone();
    const giro = ave.alas[1].brazo.rotation.z;
    d.vuelo.pausa = true;
    for (let i = 0; i < 100; i++) actualizar(0.05, cerca, false, d, 0, true);
    expect(ave.raiz.position).toEqual(q);
    expect(ave.alas[1].brazo.rotation.z).toEqual(giro);
    for (let i = 0; i < 210; i++) actualizar(0.05, cerca, false, undefined, 1);
    expect(ave.raiz.position).toEqual(origen);
  });
  it('muestra cuatro posturas sin cámara automática y conserva un solo reclamo', () => {
    let oido = 0;
    const { actualizar, ave } = vueloDeCernicalo(() => {
      oido++;
      return undefined;
    });
    const d = visita();
    for (let i = 0; i < 66; i++) actualizar(0.05, cerca, true, d);
    expect(ave.raiz.position).toEqual(origen);
    expect(oido).toBe(1);
    const poses = new Set<string>();
    for (let i = 0; i < 4; i++) {
      d.vuelo.pose = i;
      actualizar(0.05, cerca, true, d, 0, true);
      const v = ave.raiz.position.clone();
      const ala = ave.alas[1].brazo.rotation.z;
      for (let j = 0; j < 90; j++) actualizar(0.05, cerca, true, d, 0, true);
      expect(ave.raiz.position).toEqual(v);
      expect(ave.alas[1].brazo.rotation.z).toBe(ala);
      poses.add(v.toArray().join(','));
    }
    expect(poses.size).toBe(4);
    expect(oido).toBe(1);
  });
  it('encuadra todas las plumas durante la salida, el cernido y el aterrizaje', () => {
    const { actualizar, ave } = vueloDeCernicalo(),
      d = visita();
    const camara = new PerspectiveCamera(37, 1, 0.5, 175);
    const caja = new Box3(),
      m = new Matrix4(),
      p = new Vector3();
    let extremo = 0;
    for (let i = 0; i < 300; i++) {
      actualizar(0.05, cerca, false, d, 0, true);
      ave.raiz.updateMatrixWorld(true);
      caja.setFromObject(ave.raiz, true);
      for (const a of [0.49, 1.9]) {
        camara.aspect = a;
        camara.updateProjectionMatrix();
        for (let j = 0; j < 8; j++) {
          mirarDetalle(camara, d, (j * Math.PI) / 4, 16);
          camara.updateMatrixWorld();
          m.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse);
          for (const x of [caja.min.x, caja.max.x])
            for (const y of [caja.min.y, caja.max.y])
              for (const z of [caja.min.z, caja.max.z]) {
                p.set(x, y, z).applyMatrix4(m);
                extremo = Math.max(extremo, Math.abs(p.x), Math.abs(p.y), -p.z);
              }
        }
      }
    }
    expect(extremo).toBeLessThan(1);
  });
});

import { describe, it, expect } from 'vitest';
import { Box3, Vector3, Matrix4, PerspectiveCamera } from 'three';
import { ESPIGON, GRAJA } from '../src/data/dialogos';
import { rutaPuerto } from '../src/puerto/paseo';
import { mirarDetalle } from '../src/puerto/encuadre';
import { GRAJA_DEL_ROQUE, PERCHA, MIRADORES, siguienteMirador } from '../src/puerto/sitios/espigon-plano';
import { vueloDeGraja } from '../src/puerto/sitios/grajas';

const visita = () => ({ ...GRAJA_DEL_ROQUE.detalle! });
const origen = new Vector3(PERCHA.x, PERCHA.y, PERCHA.z);
const viajero = new Vector3(-17.128, -0.83, 18.954);
describe('La graja del Espigón', () => {
  it('permite apartarse al final de la ruta y volver a la cumbre sin repetir el primer mirador', () => {
    let destino = ESPIGON.cumbre;
    for (const p of MIRADORES) {
      destino = siguienteMirador(destino);
      expect(destino).toBe(p.nombre);
    }
    expect(siguienteMirador(destino)).toBe(ESPIGON.cumbre);
    expect(siguienteMirador(GRAJA.nombre)).toBe(ESPIGON.cumbre);
    expect(rutaPuerto(MIRADORES[3], GRAJA_DEL_ROQUE, 'roque-de-los-muchachos').at(-1)).toEqual(GRAJA_DEL_ROQUE);
  });
  it('se apoya con los dedos, frena con la cola y vuelve aunque se cierre el relato en picado', () => {
    for (const fps of [20, 30, 60, 120]) {
      const { ave, actualizar } = vueloDeGraja();
      const detalle = visita();
      const pies = () => {
        ave.raiz.updateMatrixWorld(true);
        return new Box3().setFromObject(ave.pies, true).min.y;
      };
      expect(pies()).toBeCloseTo(PERCHA.y, 5);
      let paso = 0,
        giro = 0,
        altura = 0,
        fondo = 0,
        frenada = 0;
      const previo = ave.raiz.position.clone(),
        q = ave.raiz.quaternion.clone();
      for (let i = 0; i < 11 * fps; i++) {
        actualizar(1 / fps, viajero, false, i / fps > 4.3 ? undefined : detalle, 0, true);
        const { position: p, quaternion: r } = ave.raiz;
        paso = Math.max(paso, previo.distanceTo(p));
        giro = Math.max(giro, q.angleTo(r));
        altura = Math.max(altura, p.y);
        fondo = Math.min(fondo, p.y);
        frenada = Math.max(frenada, ave.cola.scale.x);
        previo.copy(p);
        q.copy(r);
      }
      expect(paso * fps).toBeLessThan(19);
      expect(giro * fps).toBeLessThan(9);
      expect(altura).toBeGreaterThan(3.5);
      expect(fondo).toBeLessThan(-5.96);
      expect(frenada).toBeGreaterThan(1.47);
      expect(ave.raiz.position).toEqual(origen);
      expect(pies()).toBeCloseTo(PERCHA.y, 5);
    }
  });
  it('mantiene dentro de cámara las primarias al girar y ampliar en vertical', () => {
    const { actualizar, ave } = vueloDeGraja(),
      d = visita(),
      v = new Vector3(),
      m = new Matrix4();
    const camara = new PerspectiveCamera(37, 320 / 740, 0.5, 175);
    let limite = 0;
    for (let i = 0; i < 200; i++) {
      actualizar(0.05, viajero, false, d, 0, true);
      ave.raiz.updateMatrixWorld(true);
      for (const giro of [3.827, 2.631, 0.523]) {
        mirarDetalle(camara, d, giro, 16);
        camara.updateMatrixWorld(true);
        for (const ala of ave.alas)
          for (const o of [ala.brazo, ala.mano]) {
            const caja = new Box3().setFromObject(o);
            m.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse);
            for (const x of [caja.min.x, caja.max.x])
              for (const y of [caja.min.y, caja.max.y])
                for (const z of [caja.min.z, caja.max.z]) {
                  v.set(x, y, z).applyMatrix4(m);
                  limite = Math.max(limite, Math.abs(v.x), Math.abs(v.y), -v.z);
                }
          }
      }
    }
    expect(limite).toBeLessThan(1);
  });
  it('sigue una salida espontánea sin devolver el ave al posadero ni cortar su curva', () => {
    const p = visita(),
      { ave, actualizar } = vueloDeGraja();
    const cerca = new Vector3(-18.05, -0.83, 19.37);
    for (let i = 0; i < 86; i++) actualizar(0.05, cerca, false);
    const v = ave.raiz.position.clone();
    expect(v.distanceTo(origen)).toBeGreaterThan(15);
    actualizar(0.05, cerca, false, p);
    expect(v.distanceTo(ave.raiz.position)).toBeLessThan(0.78);
    expect([p.x, p.y, p.z]).toEqual(ave.raiz.position.toArray());
    for (let i = 0; i < 200; i++) actualizar(0.05, cerca, false, p, 0, true);
    expect(ave.raiz.position.distanceTo(origen)).toBeGreaterThan(5);
    for (let i = 0; i < 240; i++) actualizar(0.05, cerca, false, p, 0, true);
    expect(ave.raiz.position).toEqual(origen);
  });
  it('con movimiento reducido conserva las dos poses y permite oír la respuesta sin mover la cámara', () => {
    let n = 0;
    const { actualizar, ave, callar } = vueloDeGraja(() => {
      n++;
      return undefined;
    });
    const p = visita();
    for (let i = 0; i < 68; i++) actualizar(0.05, viajero, true, p);
    expect(ave.raiz.position).toEqual(origen);
    actualizar(0.05, viajero, true, p, 0, true);
    const alta = ave.raiz.position.clone();
    for (let i = 0; i < 120; i++) actualizar(0.05, viajero, true, p, 0, true);
    expect(n).toBe(3);
    expect(alta.distanceTo(origen)).toBeGreaterThan(5);
    expect(ave.raiz.position).toEqual(alta);
    expect(ave.alas[1].brazo.scale.x).toBe(1);
    actualizar(0.05, viajero, true);
    expect(ave.raiz.position).toEqual(origen);
    callar();
  });
});

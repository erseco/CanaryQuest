import { describe, expect, it } from 'vitest';
import { Box3, Vector3, PerspectiveCamera, Matrix4 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { mirarDetalle } from '../src/puerto/encuadre';
import { alegria } from '../src/puerto/sitios/alegria';

const visita = () => ({ ...PUEBLOS.betancuria.rincones.find(r => r.detalle?.tema === 'herrerillo')!.detalle! });
const puente = new Vector3(14.806, 0.23, 15.341);

describe('La alegría del barranco', () => {
  it('levanta el vuelo al acercarse y se le puede seguir sin reiniciar la trayectoria', () => {
    const { ave, actualizar } = alegria();
    const p = visita();
    const poste = new Vector3(15, 1.4305, 13.528);
    expect(ave.raiz.position).toEqual(poste);
    ave.raiz.updateMatrixWorld(true);
    const pies = new Box3().setFromObject(ave.pies, true);
    expect(pies.min.y).toBeCloseTo(poste.y, 3);
    const cerca = new Vector3(15, 0.248, 14);
    for (let i = 0; i < 32; i++) actualizar(0.05, cerca, false);
    const previo = ave.raiz.position.clone();
    expect(previo.y).toBeGreaterThan(2);
    actualizar(0.05, cerca, false, p);
    expect(ave.raiz.position.distanceTo(previo)).toBeLessThan(0.229);
    expect([p.x, p.y, p.z]).toEqual(ave.raiz.position.toArray());
    for (let i = 0; i < 29; i++) actualizar(0.05, cerca, false, p);
    expect(ave.raiz.position).toEqual(new Vector3(12.803, 1.065, 10.187));
    ave.raiz.updateMatrixWorld(true);
    expect(new Box3().setFromObject(ave.pies, true).min.y).toBeCloseTo(1.065, 3);
  });

  it('sale de un salto sin cambiar de altura de golpe y vuelve aunque se cierre el texto en vuelo', () => {
    for (const fps of [20, 30, 60, 120]) {
      const { ave, actualizar } = alegria();
      const p = visita();
      const origen = ave.raiz.position.clone();
      for (let i = 0; i < Math.round(2.468 * fps); i++) actualizar(1 / fps, puente, false, p);
      expect(ave.raiz.position.y).toBeGreaterThan(origen.y + 0.07);
      const anterior = ave.raiz.position.clone(),
        giro = ave.raiz.quaternion.clone();
      let salto = 0,
        velocidad = 0;
      for (let i = 0; i < 4 * fps; i++) {
        actualizar(1 / fps, puente, false, p, i < 2 * fps || i >= 2.1 * fps);
        salto = Math.max(salto, anterior.distanceTo(ave.raiz.position));
        velocidad = Math.max(velocidad, giro.angleTo(ave.raiz.quaternion));
        anterior.copy(ave.raiz.position);
        giro.copy(ave.raiz.quaternion);
      }
      expect(velocidad * fps).toBeLessThan(12);
      expect(salto * fps).toBeLessThan(4.5);
      expect(ave.raiz.position.distanceTo(origen)).toBeLessThan(0.001);
      actualizar(0.05, puente, false, p, false);
      for (let i = 0; i < 5; i++) actualizar(0.05, puente, false, p, true);
      for (let i = 0; i < 30; i++) actualizar(0.05, puente, false);
      expect(ave.raiz.position.x).toBe(12.803);
    }
  });

  it('mantiene las remeras en cuadro en vertical, también al girar y ampliar en la frenada', () => {
    const { ave, actualizar } = alegria(),
      p = visita();
    const camara = new PerspectiveCamera(37, 320 / 740, 0.5, 175);
    const m = new Matrix4(),
      v = new Vector3();
    let limite = 0,
      fondo = 1;
    for (let i = 0; i < 43; i++) {
      actualizar(0.04, puente, false, p, true);
      ave.raiz.updateMatrixWorld(true);
      for (const giro of [0.19, 2.391, -1.21]) {
        mirarDetalle(camara, p, giro, 16);
        camara.updateMatrixWorld(true);
        for (const ala of ave.superficies) {
          const a = ala.geometry.attributes.position;
          m.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse).multiply(ala.matrixWorld);
          for (let k = 0; k < a.count; k += 5) {
            v.fromBufferAttribute(a, k).applyMatrix4(m);
            limite = Math.max(limite, Math.abs(v.x), Math.abs(v.y));
            fondo = Math.min(fondo, v.z);
          }
        }
      }
    }
    expect(fondo).toBeGreaterThan(-1);
    expect(limite).toBeLessThan(0.98);
  });

  it('con movimiento reducido cambia de apoyo por corte y canta una vez por visita, también sin audio', () => {
    let n = 0;
    const { ave, actualizar, callar } = alegria(() => {
      n++;
      return undefined;
    });
    const p = visita(),
      inicio = ave.raiz.position.clone();
    for (let k = 0; k < 110; k++) actualizar(0.05, puente, true, p);
    expect(n).toBe(1);
    expect(ave.raiz.position).toEqual(inicio);
    const mando = ave.mandibula.quaternion.clone();
    actualizar(0.05, puente, true, p, true);
    expect(ave.raiz.position).toEqual(new Vector3(12.803, 1.065, 10.187));
    expect(ave.mandibula.quaternion.angleTo(mando)).toBeCloseTo(0);
    actualizar(0.05, puente, true);
    expect(ave.raiz.position).toEqual(inicio);
    for (let k = 0; k < 16; k++) actualizar(0.05, puente, false, p);
    expect(n).toBe(2);
    expect(ave.mandibula.rotation.x).toBeGreaterThan(0);
    callar();
  });
});

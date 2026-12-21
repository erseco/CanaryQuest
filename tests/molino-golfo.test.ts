import { describe, it, expect } from 'vitest';
import { Group, InstancedMesh, Matrix4, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { GOLFO } from '../src/data/dialogos';
import { SALINERO } from '../src/puerto/sitios/frontera-plano';
import { rutaPuerto, alturaPaseo, transitable } from '../src/puerto/paseo';
import { mirarDetalle, encajarEnPantalla } from '../src/puerto/encuadre';
import { fabricarMolino } from '../src/puerto/timijiraque/maqueta/molinillo';
import { desmontarPiezas } from '../src/puerto/piezas';

const paradas = PUEBLOS.frontera.rincones;
const sal = paradas.find(r => r.nombre === GOLFO.molino.nombre)!;
function armar() {
  const m = new Group();
  m.position.set(SALINERO.x, SALINERO.y, SALINERO.z);
  m.rotation.y = SALINERO.giro;
  m.scale.setScalar(SALINERO.escala);
  const motor = fabricarMolino(m);
  return { m, motor };
}
describe('Un molino en el camino de Las Puntas', () => {
  it('se visita a pie desde cada lado del paseo y se regresa al mismo lugar', () => {
    expect(alturaPaseo(sal.x, sal.z, 'frontera')).toBeCloseTo(0.4);
    expect(transitable(SALINERO.x, SALINERO.z, 'frontera')).toBe(false);
    for (const r of paradas) {
      if (r === sal) continue;
      for (const [a, b] of [
        [r, sal],
        [sal, r],
      ]) {
        const camino = rutaPuerto(a, b, 'frontera');
        expect(camino.at(-1)).toEqual(b);
        expect(camino.every(p => transitable(p.x, p.z, 'frontera'))).toBe(true);
      }
    }
  });
  it('hace girar el eje con la brisa, bombea al soplar y se detiene entre pulsaciones con movimiento reducido', () => {
    const { m, motor } = armar();
    try {
      const estado = () => {
        m.updateMatrixWorld(true);
        return m.children.flatMap(n => n.matrixWorld.toArray());
      };
      const gotas = m.children.find(g => g instanceof InstancedMesh) as InstancedMesh;
      const inicio = estado();
      motor.avanzar(0.5, false, 0.52);
      motor.mover();
      expect(estado()).not.toEqual(inicio);
      expect(gotas.count).toBe(0);
      motor.soplar(false);
      motor.avanzar(0.08, false);
      motor.mover();
      expect(gotas.count).toBeGreaterThan(0);
      for (let i = 0; i < 200; i++) motor.avanzar(0.05, false, 0.4);
      motor.mover();
      expect(gotas.count).toBe(0);
      expect(motor.enMarcha()).toBe(false);
      const antes = estado();
      motor.soplar(true);
      motor.mover();
      const paso = estado();
      expect(paso).not.toEqual(antes);
      motor.avanzar(1, true, 0.56);
      motor.mover();
      expect(estado()).toEqual(paso);
    } finally {
      desmontarPiezas(m);
    }
  });
  it('mantiene peana y aspas detrás de la baranda y a la vista entre los mandos al girar', () => {
    const { m, motor } = armar(),
      p = sal.detalle!;
    const v = new Vector3(),
      punto = new Vector3(),
      vista = new Matrix4();
    try {
      for (const [w, h, top, bot] of [
        [260, 573, 72, 254],
        [480, 320, 49, 134],
        [1280, 720, 70, 491],
      ]) {
        const c = new PerspectiveCamera(37, w / h, 0.5, 175);
        const margen = Math.min(h * 0.38, w * 0.384);
        let espacio = Infinity,
          frente = -Infinity;
        for (let i = 0; i <= 12; i++) {
          motor.avanzar(0.061, false, 0.6);
          motor.mover();
          m.updateMatrixWorld(true);
          mirarDetalle(c, p, sal.vista! + ((p.segunda - sal.vista!) * i) / 12, 16);
          encajarEnPantalla(c, w, h, top, bot, h / 2 - margen, h / 2 + margen);
          c.updateMatrixWorld(true);
          vista.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
          m.traverse(o => {
            if (!(o instanceof Mesh) || o instanceof InstancedMesh) return;
            const puntos = o.geometry.attributes.position;
            for (let k = 0; k < puntos.count; k++) {
              v.fromBufferAttribute(puntos, k).applyMatrix4(o.matrixWorld);
              frente = Math.max(frente, v.z);
              punto.copy(v).applyMatrix4(vista);
              const x = (w * (1 + punto.x)) / 2,
                y = (h * (1 - punto.y)) / 2;
              espacio = Math.min(espacio, x, y - top, w - x, bot - y);
            }
          });
        }
        expect(frente).toBeLessThan(17.14);
        expect(espacio).toBeGreaterThan(4);
      }
    } finally {
      desmontarPiezas(m);
    }
  });
});

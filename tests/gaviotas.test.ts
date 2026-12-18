import { describe, expect, it } from 'vitest';
import { Group, type Material, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { crearFauna } from '../src/puerto/fauna';

function simular(hz: number) {
  const puerto = new Group();
  const fauna = crearFauna(puerto, 'mogan');
  const aves = puerto.children.filter(o => o.name === 'Gaviota patiamarilla');
  const cerca = new Vector3(-5, 0, 2.8);
  let t = 0;
  function avanzar(segundos: number, reducir = false) {
    for (let i = 0; i < Math.round(segundos * hz); i++) fauna.actualizar(1 / hz, t += 1 / hz, cerca, reducir);
  }
  return { aves, avanzar, cerca };
}

describe('Gaviotas del puerto', () => {
  it('el viajero hace despegar a la del muelle y vuelve al mismo noray', () => {
    const { aves, avanzar, cerca } = simular(60);
    avanzar(1);
    const origen = aves[0].position.clone();
    expect(origen.toArray()).toEqual([-4.4, 0.84, 3.96]);
    avanzar(2);
    expect(aves[0].position.y).toBeGreaterThan(1.7);
    expect(aves[1].position.toArray()).toEqual([24.12, 0.63, 5.4]);
    cerca.set(0, 0, 0);
    avanzar(8);
    expect(aves[0].position.distanceTo(origen)).toBeLessThan(0.001);
  });

  it('mantiene el ritmo con fotogramas de distinta duración', () => {
    const a = simular(30), b = simular(120);
    a.avanzar(5);
    b.avanzar(5);
    for (const [i, ave] of a.aves.entries()) {
      expect(ave.position.distanceTo(b.aves[i].position)).toBeLessThan(0.3);
    }
  });

  it('respeta el movimiento reducido sin dejar pájaros suspendidos', () => {
    const { aves, avanzar } = simular(30);
    avanzar(1, true);
    const posiciones = aves.map(o => o.position.clone());
    avanzar(21, true);
    expect(aves.filter(o => o.visible)).toHaveLength(2);
    expect(aves.map(o => o.position)).toEqual(posiciones);
  });

  it('funde solo el ave que roza la cámara y mantiene su trayectoria', () => {
    const puerto = new Group();
    const fauna = crearFauna(puerto, 'la-caleta');
    const vista = new PerspectiveCamera(37, 1.6);
    const pos = new Vector3(5.6, 0.1, 15.6);
    const [primera, segunda] = puerto.children;
    const material = (i: number) => (puerto.children[i].children[0] as Mesh).material as Material;
    fauna.actualizar(0, 0, pos, false);
    vista.position.copy(primera.position);
    fauna.actualizar(0, 0, pos, false, vista);
    expect(primera.visible).toBe(false);
    expect(segunda.visible).toBe(true);
    expect(material(1).opacity).toBe(1);
    expect(material(0)).not.toBe(material(1));
    vista.position.z += 8;
    fauna.actualizar(0, 0, pos, false, vista);
    expect(material(0).opacity).toBeGreaterThan(0);
    expect(material(0).opacity).toBeLessThan(1);
    expect(material(0).depthWrite).toBe(false);
    vista.aspect = 0.5;
    fauna.actualizar(0, 0, pos, false, vista);
    expect(primera.visible).toBe(false);
    const inicio = primera.position.clone();
    for (let i = 1; i <= 160; i++) fauna.actualizar(0.05, i * 0.05, pos, false, vista);
    expect(primera.position.distanceTo(inicio)).toBeGreaterThan(15);
    expect(primera.visible).toBe(true);
    expect(material(0).opacity).toBe(1);
    expect(material(0).depthWrite).toBe(true);
  });

  it('sale de la caseta al subir al mirador sin asustar a la gaviota de la curva', () => {
    const costa = new Group();
    const fauna = crearFauna(costa, 'la-caleta');
    const [, primera, segunda] = costa.children.filter(o => o.name === 'Gaviota patiamarilla');
    const pos = new Vector3(11.6, 1.95, 4);
    fauna.actualizar(0, 0, pos, false);
    const azotea = primera.position.clone(), baranda = segunda.position.clone();
    for (let k = 1; k <= 80; k++) fauna.actualizar(0.05, k / 20, pos, false);
    expect(primera.position.distanceTo(azotea)).toBeGreaterThan(3);
    expect(segunda.position.distanceTo(baranda)).toBe(0);
    fauna.actualizar(0, 3, pos, true);
    expect(primera.position.distanceTo(azotea)).toBe(0);
  });

  it('reutiliza las mallas del modelo y evita crear gaviotas en Garajonay', () => {
    const { aves } = simular(30);
    const mallas: Mesh[] = [];
    for (const ave of aves) ave.traverse(o => { if (o instanceof Mesh) mallas.push(o); });
    expect(mallas.length).toBeLessThanOrEqual(21);
    expect(new Set(mallas.map(m => m.geometry)).size).toBe(5);
    const bosque = new Group();
    crearFauna(bosque, 'garajonay');
    expect(bosque.children).toHaveLength(0);
  });
});

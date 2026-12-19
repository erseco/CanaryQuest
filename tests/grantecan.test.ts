import { describe, expect, it } from 'vitest';
import { Group, Matrix4, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { grantecan } from '../src/puerto/sitios/grantecan';
import { GTC, RINCON_GTC } from '../src/puerto/sitios/gtc-plano';
import { mirarDetalle, seguirPaseo } from '../src/puerto/encuadre';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('Una noche en el Gran Telescopio Canarias', () => {
  it('la luz del cielo alcanza el espejo solo cuando se retiran las dos hojas', () => {
    const base = new Group();
    const g = grantecan(base);
    const atravesar = (grados: number, x = 0) => {
      base.updateMatrixWorld(true);
      const a = (grados * Math.PI) / 180;
      const origen = g.cupula.localToWorld(new Vector3(x, 9 * Math.sin(a), 9 * Math.cos(a)));
      const d = new Vector3(0, -Math.sin(a), -Math.cos(a)).transformDirection(g.cupula.matrixWorld);
      const r = new Raycaster(origen, d, 0, 6);
      return r.intersectObjects(g.hito.superficies)[0]?.object;
    };
    g.actualizar(0.05, 0, false);
    expect(atravesar(13)?.parent).toBe(g.abajo);
    expect(atravesar(67)?.parent).toBe(g.arriba);
    const antes = new Matrix4(),
      despues = new Matrix4();
    expect(g.aletas.count).toBe(16);
    g.aletas.getMatrixAt(3, antes);
    for (let k = 0; k < 76; k++) g.actualizar(0.05, 1, false);
    expect(atravesar(67)).toBeUndefined();
    expect(atravesar(67, GTC.semiancho + 0.672)).toBeDefined();
    expect(atravesar(21)?.parent).toBe(g.instrumento);
    g.aletas.getMatrixAt(3, despues);
    expect(despues.equals(antes)).toBe(false);
    expect(g.cupula.rotation.y).toBeCloseTo(GTC.azimut);
    for (let k = 0; k < 76; k++) g.actualizar(0.05, 0, false);
    expect(atravesar(13)?.parent).toBe(g.abajo);
    expect(atravesar(67)?.parent).toBe(g.arriba);
    g.aletas.getMatrixAt(3, despues);
    expect(despues.equals(antes)).toBe(true);
    desmontarPiezas(base);
  });
  it('invierte la maniobra sin saltar y ofrece las dos posiciones con movimiento reducido', () => {
    const base = new Group();
    const g = grantecan(base);
    g.actualizar(0.02, 0, false);
    for (let k = 0; k < 37; k++) g.actualizar(0.04, 1, false);
    const a = g.arriba.rotation.x,
      b = g.abajo.rotation.x;
    expect(a).toBeLessThan(-0.25);
    expect(b).toBeGreaterThan(0.1);
    g.actualizar(0.04, 0, false);
    expect(g.arriba.rotation.x - a).toBeGreaterThan(0);
    expect(g.arriba.rotation.x - a).toBeLessThan(0.044);
    expect(g.abajo.rotation.x).toBeLessThan(b);
    g.actualizar(0.05, 1, true);
    expect(g.arriba.rotation.x).toBeCloseTo((-80 * Math.PI) / 180);
    expect(g.abajo.rotation.x).toBeCloseTo((21 * Math.PI) / 180);
    g.actualizar(0.05, 0, true);
    expect(g.arriba.rotation.x).toBeCloseTo(0);
    expect(g.abajo.rotation.x).toBeCloseTo(0);
    desmontarPiezas(base);
  });
  it('mantiene visibles la puerta y la cúpula en la explanada, y el secundario al cambiar de vista', () => {
    const id = 'roque-de-los-muchachos';
    const { plano, rincones } = PUEBLOS[id];
    expect(rincones).toContain(RINCON_GTC);
    const p = new Vector3(RINCON_GTC.x, GTC.base, RINCON_GTC.z);
    for (const [w, h] of [
      [320, 568],
      [568, 320],
      [1440, 900],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      seguirPaseo(c, p.clone(), p, plano, -1.538, 21.3, h, 0.05);
      c.updateMatrixWorld();
      for (const punto of [p.clone(), new Vector3(11.822, 0.817, -38), new Vector3(19.5, 12.19, -38)]) {
        punto.project(c);
        expect(Math.abs(punto.x)).toBeLessThan(0.98);
        expect(Math.abs(punto.y)).toBeLessThan(0.98);
      }
      mirarDetalle(c, RINCON_GTC.detalle!, GTC.azimut, 25.5);
      c.updateMatrixWorld();
      const ojo = new Vector3(GTC.x, GTC.base + GTC.centro, GTC.z).project(c);
      expect(Math.abs(ojo.x)).toBeLessThan(0.01);
      expect(Math.abs(ojo.y)).toBeLessThan(0.14);
    }
  });
});

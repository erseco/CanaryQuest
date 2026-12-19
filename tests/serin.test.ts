import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { serin } from '../src/puerto/serin';
import { pareja } from '../src/puerto/sitios/canarios';
import { PLAZA } from '../src/puerto/sitios/pinar-plano';
import { garganta } from '../src/puerto/sitios/trino';

const observar = () => ({ ...PUEBLOS['el-pinar'].rincones.find(r => r.detalle?.tema === 'serin')!.detalle! });
const pos = new Vector3(0.39,PLAZA,10.1);

describe('Los serines del Mentidero', () => {
  it('mantiene los dedos en el pretil al agachar la cabeza y recoge las alas', () => {
    const ave = serin(), caja = new Box3();
    const ancho = () => caja.setFromObject(ave.raiz,true).getSize(new Vector3()).x;
    const plegada = ancho();
    for (let i=0;i<20;i++) {
      ave.postura(i*0.046,0,i/19,0,0,0);
      caja.setFromObject(ave.raiz,true);
      expect(Math.abs(caja.min.y)).toBeLessThan(0.001);
    }
    ave.postura(0,1,0,0,0,0);
    expect(ancho()).toBeGreaterThan(plegada*3);
  });

  it('deja libre la acera cuando se acerca el viajero y no aterriza encima', () => {
    const { vecino, actualizar } = pareja();
    const aqui = vecino.raiz.position.clone();
    for (let i=0;i<1600;i++) {
      actualizar(0.04,aqui,false);
      const q = vecino.raiz.position;
      if (i>13 && Math.hypot(q.x-aqui.x,q.z-aqui.z)<1.1) expect(q.y-PLAZA).toBeGreaterThan(2);
    }
    expect(vecino.raiz.position.distanceTo(aqui)).toBeGreaterThan(2);
  });

  it('sigue el vuelo a la caseta sin saltarse la llegada y regresa al cerrar', () => {
    for (const fps of [20,30,60,120]) {
      const { cantor, actualizar } = pareja();
      const p = observar(), origen = cantor.raiz.position.clone();
      const anterior = origen.clone();
      let salto = 0;
      for (let k=0;k<3*fps;k++) {
        actualizar(1/fps,pos,false,p,true);
        const q = cantor.raiz.position;
        salto = Math.max(salto,q.distanceTo(anterior));
        anterior.copy(q);
      }
      expect(salto*fps).toBeLessThan(3.21);
      expect(p.x).toBeLessThan(-3);
      expect(p.y).toBeGreaterThan(PLAZA+2.55);
      for (let k=0;k<8*fps;k++) actualizar(1/fps,pos,false);
      expect(cantor.raiz.position.distanceTo(origen)).toBeLessThan(0.001);
    }
  });

  it('con movimiento reducido cambia de posadero por corte, incluso a mitad del regreso', () => {
    const { cantor, vecino, actualizar } = pareja();
    const p = observar();
    actualizar(0.05,pos,true,p);
    const espera = cantor.raiz.position.clone();
    actualizar(0.05,pos,true,p,true);
    const libros = cantor.raiz.position.clone();
    expect(libros.distanceTo(espera)).toBeGreaterThan(3);
    const techo = vecino.raiz.position.clone();
    for (let k=0;k<190;k++) actualizar(0.05,pos,true,p,true);
    expect(cantor.raiz.position).toEqual(libros);
    expect(vecino.raiz.position).toEqual(techo);
    for (let k=0;k<122;k++) actualizar(0.05,pos,false);
    expect(cantor.raiz.position.y).toBeGreaterThan(libros.y);
    actualizar(0.05,pos,true);
    expect(cantor.raiz.position).toEqual(espera);
  });

  it('se puede cerrar durante el trino, sin sonido disponible ni una segunda reproducción', () => {
    let n=0;
    const { actualizar } = pareja(() => { n++; return undefined; });
    const p = observar();
    for (let k=0;k<75;k++) actualizar(0.05,pos,false,p);
    expect(n).toBe(1);
    expect(garganta(0)).toBe(0);
    expect(garganta(0.07)).toBe(1);
    expect(garganta(1.13)).toBe(0);
    actualizar(0.05,pos,false);
    for (let k=0;k<30;k++) actualizar(0.05,pos,false,p);
    expect(n).toBe(2);
  });
});

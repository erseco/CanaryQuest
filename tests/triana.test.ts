import { describe, expect, it, vi } from 'vitest';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { TRIANA } from '../src/data/dialogos';
import { alturaPaseo, camino, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';
import { mirarDetalle, seguirPaseo, DISTANCIA_INICIAL } from '../src/puerto/encuadre';
import { ESQUINA, PARADAS, PORTALES, ROSA, TEATRO, VALLAS } from '../src/puerto/sitios/triana-plano';
import { peatones } from '../src/puerto/triana/peatones';
import { cieloTriana } from '../src/puerto/triana/cielo';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('De Triana a Vegueta', () => {
  it('dibuja las nubes con radios positivos para que el navegador pueda abrir el paseo', () => {
    const ellipse = vi.fn();
    const contexto = {
      createLinearGradient: () => ({ addColorStop() {} }),
      fillRect() {}, beginPath() {}, moveTo() {}, fill() {}, ellipse,
    };
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => contexto }) });
    try {
      cieloTriana().dispose();
      expect(ellipse).toHaveBeenCalled();
      for (const [, , rx, ry] of ellipse.mock.calls) expect(Math.min(rx, ry)).toBeGreaterThan(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('conecta la salida, los comercios, la rosa y el teatro sin atravesar el mobiliario', () => {
    for (const sitio of ['triana', 'las-palmas'] as const) {
      const pueblo = PUEBLOS[sitio],
        destino = sitio === 'triana' ? 'las-palmas' : 'triana';
      expect(pueblo.salidas.tierra).toBe(destino);
      const acceso = camino(sitio, destino);
      expect(acceso).toEqual(pueblo.carretera);
      const paradas = [...pueblo.rincones, inicio(sitio)];
      for (const punto of paradas) {
        expect(rutaPuerto(acceso, punto, sitio).at(-1)).toEqual(punto);
        expect(rutaPuerto(punto, acceso, sitio).at(-1)).toEqual(acceso);
      }
    }
    const paso = [inicio('triana'), ...PARADAS, ROSA, { x: 14.363, z: 9.035 }, camino('triana')];
    for (const [i, p] of paso.entries()) {
      expect(alturaPaseo(p.x, p.z, 'triana')).toBe(0);
      if (!i) continue;
      let a = paso[i - 1];
      const ruta = rutaPuerto(a, p, 'triana');
      expect(ruta.at(-1)).toEqual(p);
      for (const b of ruta) {
        const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 5);
        for (let s = 1; s <= n; s++)
          expect(transitable(a.x + ((b.x - a.x) * s) / n, a.z + ((b.z - a.z) * s) / n, 'triana')).toBe(true);
        a = b;
      }
    }
    for (const [x, z, u, v] of VALLAS) expect(transitable((x + u) / 2, (z + v) / 2, 'triana')).toBe(false);
    expect(transitable(TEATRO.x, TEATRO.z - 1, 'triana')).toBe(false);
  });

  it('mantiene los pares juntos desde Munguía y encuadra sus remates en móvil y escritorio', () => {
    let borde = ESQUINA;
    for (const [i, p] of PORTALES.entries()) {
      expect(p.z + p.ancho / 2).toBeCloseTo(borde, 4);
      borde = p.z - p.ancho / 2;
      expect(p.numero).toBe(76 + 2 * i);
      const r = PARADAS.find(q => q.nombre === p.nombre)!;
      expect(r.reverso).toBe(TRIANA.portales[i].reverso);
      for (const a of [0.4, 390 / 844, 1, 16 / 9, 844 / 390]) {
        const cam = new PerspectiveCamera(37, a, 0.5, 175);
        mirarDetalle(cam, r.detalle!, r.vista!, DISTANCIA_INICIAL);
        cam.updateMatrixWorld(true);
        for (const [h, dz] of [
          [p.alto + 0.934, 0],
          [3.18, p.ancho / 2],
          [3.18, -p.ancho / 2],
        ]) {
          const q = new Vector3(p.x - 0.139, h, p.z + dz).project(cam);
          expect(Math.abs(q.x)).toBeLessThan(0.89);
          expect(Math.abs(q.y)).toBeLessThan(0.94);
          expect(Math.abs(q.z)).toBeLessThan(1);
        }
      }
    }
    expect(ROSA.z).toBeLessThan(borde);
  });

  it('deja la cámara fuera de las tiendas y del teatro incluso al girar en los dos cruces', () => {
    for (const a of [390 / 844, 16 / 9]) {
      const cam = new PerspectiveCamera(37, a, 0.5, 175);
      for (const [x, z] of [
        [-4.19, -14.01],
        [4.19, 7.88],
        [14.78, 9.95],
        [16.358, 23.53],
        [28.47, 23.982],
      ]) {
        const p = new Vector3(x, 0, z);
        for (let i = 0; i < 18; i++) {
          seguirPaseo(cam, p.clone(), p, PUEBLOS.triana.plano, (i * Math.PI) / 9, 16, 540, 0.05);
          cam.updateMatrixWorld(true);
          const f = p.clone().project(cam);
          expect(Math.max(Math.abs(f.x), Math.abs(f.y))).toBeLessThan(0.914);
          const ojo = cam.position;
          if (z < 0) expect(Math.abs(ojo.x)).toBeLessThan(4.05);
          else if (x > 12 && z < 11) expect(ojo.z).toBeLessThan(10.604);
          else if (x > 14) expect(ojo.z).toBeGreaterThan(23.61);
        }
      }
    }
  });

  it('los vecinos ceden el paso y al reducir movimiento se detienen', () => {
    const calle = new Group(),
      mover = peatones(calle),
      pos = new Vector3();
    const anterior = calle.children.map(o => o.position.clone());
    for (let i = 0; i < 900; i++) {
      const t = i * 0.05;
      pos.set(-1.285, 0, 22 * Math.sin(t * 0.21));
      for (const andar of mover) andar(0.05, t, pos, false, false);
      for (const o of calle.children) {
        expect(o.position.distanceTo(pos)).toBeGreaterThan(0.67);
        expect(transitable(o.position.x, o.position.z, 'triana')).toBe(true);
      }
    }
    expect(calle.children.some((o, i) => o.position.distanceTo(anterior[i]) > 2)).toBe(true);
    pos.set(0, 0, -34);
    for (const f of mover) f(0.05, 46, pos, true, false);
    const puntos = calle.children.map(o => o.position.z);
    for (const f of mover) f(0.05, 47, pos, true, false);
    expect(calle.children.map(o => o.position.z)).toEqual(puntos);
    desmontarPiezas(calle);
  });
});

const pisa = (x: number, z: number) => transitable(x, z, 'triana');

describe('Triana', () => {
  it('se pasea por la calle Mayor y no se entra en el teatro', () => {
    expect(pisa(0, 0)).toBe(true); // calle Mayor de Triana
    expect(pisa(3.5, 8)).toBe(true); // aceras
    // La calle sigue hasta San Telmo. El teatro se trasladó a Stagno.
    expect(pisa(0, -9.2)).toBe(true);
    expect(pisa(0, -12)).toBe(true);
    expect(pisa(TEATRO.x, TEATRO.z + 1.261)).toBe(true);
    expect(pisa(TEATRO.x, TEATRO.z - 1.539)).toBe(false);
  });

  it('desde la calle se llega andando a cada rincón', () => {
    for (const r of PUEBLOS.triana.rincones) {
      expect(rutaPuerto(inicio('triana'), r, 'triana').at(-1)).toEqual(r);
    }
  });
});

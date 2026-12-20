import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { CUPULA } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { inicio, umbral, rutaPuerto, transitable, sueloInterior, enPuertaInterior } from '../src/puerto/paseo';
import { montarGtc, posicionesGtc } from '../src/puerto/gtc/interior';
import { segmentos, PRIMARIO, SECUNDARIO } from '../src/puerto/gtc/optica';
import { rutaGtc, VISTAS_GTC, ACCESO_GTC, sueloGtc } from '../src/puerto/gtc/pasarela';
import { desmontarPiezas } from '../src/puerto/piezas';

const id = 'roque-de-los-muchachos';
const puerta = PUEBLOS[id].casas.find(c => c.interior === 'gtc')!;
const entrada = { x: 0, z: 2.25 };
describe('Dentro del Gran Telescopio Canarias', () => {
  it('permite entregar la lente por la puerta y volver a la explanada', () => {
    expect(umbral(puerta)).toEqual(ACCESO_GTC);
    expect(transitable(ACCESO_GTC.x, ACCESO_GTC.z, id)).toBe(true);
    expect(puerta.llegar).toBe(id);
    for (const a of [inicio(id), ...PUEBLOS[id].rincones]) {
      expect(rutaPuerto(a, ACCESO_GTC, id).at(-1)).toEqual(ACCESO_GTC);
      expect(rutaPuerto(ACCESO_GTC, a, id).at(-1)).toEqual(a);
    }
  });
  it('rodea los pupitres y no lleva al viajero al otro lado de la barandilla', () => {
    expect(CUPULA.piezas.length).toBe(VISTAS_GTC.length);
    expect(enPuertaInterior(0, 2.665)).toBe(true);
    const puntos = [entrada, { x: 0, z: 2.665 }, ...VISTAS_GTC, { x: -6.89, z: 2.113 }, { x: 6.882, z: 0.426 }];
    for (const a of puntos)
      for (const b of puntos) {
        const ruta = rutaGtc(a, b);
        expect(ruta.at(-1)).toEqual(b);
        let p = a;
        for (const q of ruta) {
          for (let i = 0; i <= 22; i++) {
            const x = p.x + ((q.x - p.x) * i) / 22,
              z = p.z + ((q.z - p.z) * i) / 22;
            if (!sueloInterior(x, z, puerta)) throw new Error(JSON.stringify({ a, b, x, z }));
          }
          p = q;
        }
      }
    for (const x of [-6.9, -4.73, 0, 5.25, 6.9]) expect(rutaGtc(entrada, { x, z: -2.1 })).toEqual([]);
    expect(sueloGtc(5.77, -0.889)).toBe(false);
  });
  it('reparte los 36 segmentos en tres coronas concéntricas con hueco central', () => {
    const centros = segmentos();
    expect(centros).toHaveLength(36);
    const coronas = [0, 0, 0, 0];
    for (const [x, y, z] of centros) {
      const j = Math.round((2 * y) / Math.sqrt(3) / 1.644),
        i = Math.round(x / 1.644 - j * 0.5);
      coronas[Math.max(Math.abs(j), Math.abs(i), Math.abs(i + j))]++;
      expect(z).toBeGreaterThan(PRIMARIO);
      expect(z).toBeLessThan(PRIMARIO + 0.4);
    }
    expect(coronas).toEqual([0, 6, 12, 18]);
    expect(SECUNDARIO - PRIMARIO).toBeCloseTo(14.7);
  });
  it('mantiene horizontales las plataformas mientras sube el tubo y detiene el giro al pausar', () => {
    const sala = new Group(),
      g = montarGtc(sala);
    const tubo = sala.getObjectByName(CUPULA.piezas[1].nombre)!.parent!;
    const plataforma = tubo.parent!;
    expect(-tubo.rotation.x).toBeCloseTo(posicionesGtc(0).elevacion);
    g.cambiar();
    const apertura = g.encender(0.89, 0.89, false);
    expect(apertura).toBeGreaterThan(0);
    expect(apertura).toBeLessThan(1);
    const y = plataforma.rotation.y;
    g.encender(0, 10, false);
    expect(plataforma.rotation.y).toBe(y);
    g.cambiar();
    for (let i = 0; i < 122; i++) g.encender(0.05, i / 20, false);
    expect(plataforma.rotation.y).toBeCloseTo(posicionesGtc(2).azimut);
    expect(-tubo.rotation.x).toBeCloseTo(posicionesGtc(2).elevacion);
    sala.updateMatrixWorld(true);
    expect(new Vector3(0, 1, 0).transformDirection(plataforma.matrixWorld).y).toBeCloseTo(1);
    expect(g.luz()).toBe(2);
    g.cambiar();
    expect(g.encender(0.01, 7, true)).toBe(0);
    expect(-tubo.rotation.x).toBeCloseTo(posicionesGtc(0).elevacion);
    desmontarPiezas(sala);
  });
  it('distingue el suelo del anillo situado debajo y permite tocar el teclado de la galería', () => {
    const sala = new Group(),
      g = montarGtc(sala);
    const c = new PerspectiveCamera(37, 320 / 568, 0.5, 175);
    g.marco(58, 292);
    g.mirar(c, new Vector3(0, 0, 2.25), 0, 28.5, -1, false, 320, 568);
    sala.updateMatrixWorld(true);
    const tocar = (x: number, y: number, z: number) =>
      g.elegir(new Raycaster(c.position, new Vector3(x, y, z).sub(c.position).normalize(), 0.5, 175));
    expect(tocar(0.91, 0, -1.34)).toBe(-1);
    expect(tocar(-2.41, 0, -1.689)).toBe(-1);
    expect(tocar(0.124, 0, 2.603)).toBe(-1);
    expect(tocar(5.542, 1.076, -0.464)).toBe(5);
    expect(tocar(-5.668, 1.148, -0.578)).toBe(2);
    desmontarPiezas(sala);
  });
  it('conserva el primario, el secundario y la pantalla entre la cabecera y el texto al girar', () => {
    const sala = new Group(),
      g = montarGtc(sala);
    const tubo = sala.getObjectByName(CUPULA.piezas[1].nombre)!.parent!;
    const pos = new Vector3(0, 0, 2.25);
    const puntos = new Vector3();
    for (let k = 0; k < 3; k++) {
      g.encender(0.05, 1, true);
      sala.updateMatrixWorld(true);
      for (const [w, h, a, b] of [
        [320, 568, 58, 292],
        [480, 320, 49, 134],
        [1280, 720, 75, 463],
      ]) {
        const c = new PerspectiveCamera(37, w / h, 0.5, 175);
        g.marco(a, b);
        for (const [i, r, x, y, z] of [
          [1, 0, 5.411, 0, -5.052],
          [1, 0, 0, 5.471, -5.052],
          [2, 0, 3.98, 3.98, 9.465],
          [2, 1, 0, 0, SECUNDARIO],
          [5, 1, 4.817, 1.292, -0.891],
        ]) {
          for (const ang of [-0.38, 0, 0.38]) {
            g.mirar(c, pos, ang, 18, i, !!r, w, h);
            c.updateMatrixWorld(true);
            puntos.set(x, y, z);
            if (i !== 5) puntos.applyMatrix4(tubo.matrixWorld);
            puntos.project(c);
            const py = (1 - puntos.y) * h * 0.5;
            expect(py).toBeGreaterThan(a);
            expect(py).toBeLessThan(b);
            expect(Math.abs(puntos.x)).toBeLessThan(0.99);
            expect(Math.abs(puntos.z)).toBeLessThan(1);
          }
        }
      }
      g.cambiar();
    }
    desmontarPiezas(sala);
  });
});

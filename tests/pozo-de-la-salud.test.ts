import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { POZO, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { ISLAS } from '../src/data/islas';
import { PANORAMAS } from '../src/data/panoramas';
import { inicio, camino, alturaPaseo, rutaPuerto, transitable, puebloDeTerminal } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, mirarPanorama, encajarEnPantalla } from '../src/puerto/encuadre';
import { CALLE, ANDEN, BROCAL, ESCALON, PUNTA, PARADAS, siguientePozo } from '../src/puerto/sitios/pozo-plano';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'pozo-de-la-salud';
describe('Pozo de la Salud', () => {
  it('permite llegar desde la isla y por la calle de Charco Azul sin perder la salida a Las Puntas', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.x).toBeLessThan(SITIOS['charco-azul'].carta.x);
    expect(PUEBLOS[id].salidas.tierra).toBe('charco-azul');
    expect(PUEBLOS['charco-azul'].salidas.desvio?.destino).toBe(id);
    const salida = inicio('charco-azul');
    for (const pueblo of ['frontera', id] as const) {
      const llegada = camino('charco-azul', pueblo);
      expect(rutaPuerto(salida, llegada, 'charco-azul').at(-1)).toMatchObject(llegada);
      expect(rutaPuerto(llegada, salida, 'charco-azul').at(-1)).toMatchObject(salida);
    }
    expect(camino('charco-azul', id).x).toBeLessThan(camino('charco-azul', 'frontera').x);
  });
  it('rodea la isleta y el asiento anular y baja al brocal por las tres escaleras', () => {
    for (const [x, z] of [
      [-8.51, 15.37],
      [-3.49, -4.68],
      [10.74, -2.08],
      [-11.31, -11.194],
      [2.28, -2.976],
    ])
      expect(transitable(x, z, id)).toBe(false);
    expect(alturaPaseo(-11, 18, id)).toBe(CALLE);
    expect(alturaPaseo(-11, -9, id)).toBe(ANDEN);
    expect(alturaPaseo(11, -5.7, id)).toBe(ESCALON);
    expect(alturaPaseo(8.35, -1.34, id)).toBe(BROCAL);
    expect(alturaPaseo(42.29, -3.88, id)).toBe(PUNTA);
    expect(alturaPaseo(4.26, -5.4, id)).toBeCloseTo((ESCALON + ANDEN) / 2);
    const paradas = [inicio(id), camino(id), ...PARADAS];
    for (const a of paradas)
      for (const b of paradas) {
        if (a === b) continue;
        expect(transitable(b.x, b.z, id)).toBe(true);
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toMatchObject({ x: b.x, z: b.z });
        let anterior = a;
        for (const fin of ruta) {
          const n = Math.ceil(Math.hypot(fin.x - anterior.x, fin.z - anterior.z) / 0.095);
          let y = alturaPaseo(anterior.x, anterior.z, id);
          for (let j = 1; j <= n; j++) {
            const x = anterior.x + (j * (fin.x - anterior.x)) / n,
              z = anterior.z + (j * (fin.z - anterior.z)) / n;
            const h = alturaPaseo(x, z, id);
            if (!transitable(x, z, id) || Math.abs(h - y) > 0.043) throw Error(JSON.stringify({ x, z, h, y }));
            y = h;
          }
          anterior = fin;
        }
      }
  });

  it('mantiene el sentido de la visita al cerrar una vista o cambiar de parada', () => {
    let siguiente = siguientePozo(inicio(id).x, inicio(id).z);
    expect(siguientePozo(camino(id).x, camino(id).z)).toBe(siguiente);
    for (const r of PARADAS) {
      expect(r.nombre).toBe(siguiente.nombre);
      siguiente = siguientePozo(r.x, r.z, r.nombre);
      expect(siguientePozo(r.x, r.z)).toBe(siguiente);
    }
    expect(siguiente).toBe(POZO.hotel);
  });
  it('mantiene el brocal, la polea y los extremos del lavadero por encima del diálogo', () => {
    const panorama = PANORAMAS.find(p => p.pueblo === id)!;
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [3840, 2160, 106, 1870],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      const m = Math.min(0.38 * h, 0.384 * w);
      encajarEnPantalla(c, w, h, cab, pie, h / 2 - m, h / 2 + m);
      for (const [motivo, pagina, x, y, z] of [
        ['brocal', 0, 10.74, 2.043, -2.082],
        ['brocal', 0, 10.735, 4.842, -2.087],
        ['brocal', 1, 10.74, 4.257, -2.082],
        ['pocetas', 0, 20.251, 6.488, 3.366],
        ['pocetas', 0, 24.443, 6.468, 3.366],
        ['arco', 0, 25.351, 8.857, 10.939],
        ['rosa', 0, 4.49, 9.481, 13.43],
        ['rosa', 0, 4.49, 9.481, 16.314],
      ] as const) {
        const d = PARADAS.find(r => r.detalle?.motivo === motivo)!.detalle!;
        mirarDetalle(c, d, pagina * d.segunda, DISTANCIA_INICIAL);
        c.updateMatrixWorld(true);
        const p = new Vector3(x, y, z).project(c),
          py = ((1 - p.y) * h) / 2;
        expect(py, motivo).toBeGreaterThan(cab);
        expect(py, motivo).toBeLessThan(pie);
        expect(Math.abs(p.x), motivo).toBeLessThan(0.963);
        expect(Math.abs(p.z)).toBeLessThan(1);
      }
      c.clearViewOffset();
      for (let i = 0; i < 60; i++) {
        mirarPanorama(c, new Vector3(), panorama, i);
        expect(c.position.y).toBeGreaterThan(ESCALON + 0.56);
      }
    }
  });

  it('conserva la postal del pozo al volver a Charco Azul en una partida anterior', () => {
    const p = SaveManager.nueva();
    descubrir(p, 'charco-azul');
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, 'charco-azul');
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});

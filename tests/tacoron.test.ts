import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { TACORON, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { ISLAS } from '../src/data/islas';
import { PANORAMAS } from '../src/data/panoramas';
import { inicio, camino, alturaPaseo, rutaPuerto, transitable, puebloDeTerminal } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, mirarPanorama, encajarEnPantalla } from '../src/puerto/encuadre';
import { COTA, BAJADAS, PARADAS, siguienteTacoron } from '../src/puerto/sitios/tacoron-plano';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'tacoron';
describe('Cala de Tacorón', () => {
  it('conserva el mar sin colocar las tres barcas del puerto en las veredas', () => {
    for (const lugar of [id, 'pozo-de-la-salud', 'charco-azul', 'pedro-barba'] as const) {
      expect(PUEBLOS[lugar].plano.sinMar).toBeFalsy();
      expect(PUEBLOS[lugar].plano.sinBarcos).toBe(true);
    }
    expect(PUEBLOS['la-restinga'].plano.sinBarcos).toBeFalsy();
  });

  it('permite llegar desde la isla y por la senda de La Restinga sin perder la salida a El Pinar', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.x).toBeLessThan(SITIOS['la-restinga'].carta.x);
    expect(PUEBLOS[id].salidas.tierra).toBe('la-restinga');
    expect(PUEBLOS['la-restinga'].salidas.desvio?.destino).toBe(id);
    const salida = inicio('la-restinga');
    for (const pueblo of ['el-pinar', id] as const) {
      const llegada = camino('la-restinga', pueblo);
      expect(rutaPuerto(salida, llegada, 'la-restinga').at(-1)).toMatchObject(llegada);
      expect(rutaPuerto(llegada, salida, 'la-restinga').at(-1)).toMatchObject(salida);
    }
    expect(camino('la-restinga', id).x).toBeLessThan(camino('la-restinga', 'el-pinar').x);
  });
  it('desciende por tres veredas continuas y deja las dos plataformas separadas por agua', () => {
    const { mirador, terraza, ramal, oeste, este } = COTA;
    expect(alturaPaseo(10, -34, id)).toBe(mirador);
    expect(alturaPaseo(1, -15, id)).toBe(terraza);
    expect(alturaPaseo(0, 0, id)).toBe(ramal);
    expect(alturaPaseo(-12, 18, id)).toBe(oeste);
    expect(alturaPaseo(8, 18, id)).toBe(este);
    for (const [x, z] of [
      [4, 18],
      [-7, 19],
      [0, 9],
      [-0.619, -16],
      [-3.72, 2.4],
      [2.22, 3.8],
      [5.3, -17.5],
      [1, -28],
    ])
      expect(transitable(x, z, id)).toBe(false);
    for (const b of BAJADAS) {
      for (let i = 0; i < 101; i++) {
        const t = i / 100,
          x = b.medio(t),
          z = b.desde + (b.hasta - b.desde) * t;
        expect(transitable(x, z, id)).toBe(true);
        expect(alturaPaseo(x, z, id)).toBeCloseTo(b.y + t * (b.fin - b.y), 2);
      }
    }
    const cruce = rutaPuerto(PARADAS[6], PARADAS[8], id);
    expect(cruce.some(p => p.z < 0)).toBe(true);
  });
  it('mantiene todos los trayectos dentro de las losas sin saltos de altura', () => {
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
    let siguiente = siguienteTacoron(inicio(id).x, inicio(id).z);
    expect(siguienteTacoron(camino(id).x, camino(id).z)).toBe(siguiente);
    for (const r of PARADAS) {
      expect(r.nombre).toBe(siguiente.nombre);
      siguiente = siguienteTacoron(r.x, r.z, r.nombre);
      expect(siguienteTacoron(r.x, r.z)).toBe(siguiente);
    }
    expect(siguiente).toBe(TACORON.mirador);
  });
  it('mantiene el aro, el pasamanos y el banco de gueldes por encima del diálogo', () => {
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
        ['mirador', 0, 6.127, 14.23, -29.54],
        ['mirador', 0, 9.999, 12.393, -29.32],
        ['quiosco', 0, -5.631, 7.77, -16.677],
        ['cuerda', 0, -12.554, 3.319, 2.62],
        ['sombra', 0, -3.747, 4.23, 1.05],
        ['calmas', 0, -14.88, 2.218, 16.33],
        ['paso', 0, -7.56, 1.256, 18.55],
        ['banco', 0, 5.477, -0.735, 17.714],
        ['banco', 0, 2.872, -1.249, 18.62],
        ['banco', 1, 4.113, -1.234, 17.92],
        ['lapillas', 1, 23.172, 0.306, 11.548],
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
        expect(c.position.y).toBeGreaterThan(COTA.terraza + 0.56);
      }
    }
  });

  it('conserva la postal de la cala al volver a La Restinga en una partida anterior', () => {
    const p = SaveManager.nueva();
    descubrir(p, 'la-restinga');
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, 'la-restinga');
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});

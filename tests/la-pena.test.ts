import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { PENA, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { ISLAS } from '../src/data/islas';
import { PANORAMAS } from '../src/data/panoramas';
import { inicio, camino, alturaPaseo, rutaPuerto, transitable, puebloDeTerminal } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, mirarPanorama, encajarEnPantalla } from '../src/puerto/encuadre';
import { BANCO, CASA, CURVA, PARADAS, ROJO, TERRAZA, siguientePena } from '../src/puerto/sitios/pena-plano';
import { cota } from '../src/puerto/pena/andenes';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'la-pena';
describe('Mirador de La Peña', () => {
  it('sube desde Puntagrande y vuelve a la parada sin cerrar las otras dos salidas', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.y).toBeLessThan(SITIOS.frontera.carta.y);
    expect(PUEBLOS[id].salidas.tierra).toBe('frontera');
    expect(PUEBLOS.frontera.salidas.guagua?.destino).toBe(id);
    const salidas = [
      inicio('frontera'),
      camino('frontera', 'guinea'),
      camino('frontera', 'charco-azul'),
      camino('frontera', id),
    ];
    expect(salidas[1].x).toBeLessThan(salidas[0].x);
    expect(salidas[2].x).toBeLessThan(salidas[1].x);
    expect(salidas[3].x).toBeGreaterThan(salidas[0].x);
    for (const a of salidas.slice(1)) {
      expect(rutaPuerto(salidas[0], a, 'frontera').at(-1)).toMatchObject(a);
      expect(rutaPuerto(a, salidas[0], 'frontera').at(-1)).toMatchObject(salidas[0]);
    }
  });
  it('rodea el jardín por ambos lados y baja sin saltos al pie de la cristalera', () => {
    expect(transitable(28, 10.6, id)).toBe(false);
    expect(transitable(0, 0, id)).toBe(false);
    expect(transitable(-8.2, -19.2, id)).toBe(false);
    expect(alturaPaseo(37, 13, id)).toBe(ROJO);
    expect(alturaPaseo(26, -11, id)).toBe(BANCO);
    expect(alturaPaseo(12, 0.21, id)).toBe(CASA);
    expect(alturaPaseo(-24, -8, id)).toBe(CURVA);
    expect(alturaPaseo(-7, -17, id)).toBe(TERRAZA);
    const paradas = [inicio(id), camino(id), ...PARADAS];
    for (const a of paradas)
      for (const b of paradas) {
        if (a === b) continue;
        expect(transitable(b.x, b.z, id)).toBe(true);
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toMatchObject({ x: b.x, z: b.z });
        let anterior = a;
        for (const fin of ruta) {
          const n = Math.ceil(Math.hypot(fin.x - anterior.x, fin.z - anterior.z) / 0.15);
          let y = alturaPaseo(anterior.x, anterior.z, id);
          for (let j = 1; j <= n; j++) {
            const x = anterior.x + (j * (fin.x - anterior.x)) / n,
              z = anterior.z + (j * (fin.z - anterior.z)) / n;
            const h = alturaPaseo(x, z, id);
            if (!transitable(x, z, id) || Math.abs(h - y) > 0.041 || Math.abs(cota(x, z) - h) > 0.003)
              throw Error(JSON.stringify({ x, z, h, y }));
            y = h;
          }
          anterior = fin;
        }
      }
  });

  it('mantiene el sentido de la visita al cerrar una vista o cambiar de parada', () => {
    let siguiente = siguientePena(inicio(id).x, inicio(id).z);
    expect(siguientePena(camino(id).x, camino(id).z)).toBe(siguiente);
    for (const r of PARADAS) {
      expect(r.nombre).toBe(siguiente.nombre);
      siguiente = siguientePena(r.x, r.z, r.nombre);
      expect(siguientePena(r.x, r.z)).toBe(siguiente);
    }
    expect(siguiente).toBe(PENA.palmas);
  });
  it('mantiene ambos roques y la entrada del hotel por encima del diálogo', () => {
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
        ['roques', 0, 67.334, -21.5, -33.936],
        ['roques', 0, 61.472, -23.011, -40.658],
        ['roques', 1, 69.335, -22.49, -33.98],
        ['roques', 1, 60.43, -24.18, -41.131],
        ['entrada', 0, 10.496, 4.47, 0],
        ['entrada', 0, 9.091, 8.937, 0],
        ['drago', 0, -10.13, 4.471, 4.58],
        ['puntas', 1, -23.32, -22.119, -63.326],
        ['puntas', 1, -23.32, -24.43, -61.748],
        ['maceta', 0, -24.183, -23.774, -61.03],
        ['maceta', 0, -32.32, -23.806, -77.887],
        ['maceta', 1, -31.93, -23.7, -81.03],
        ['maceta', 1, -36.714, -23.689, -83.428],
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
        expect(c.position.y).toBeGreaterThan(cota(c.position.x, c.position.z) + 1.4);
      }
    }
  });

  it('conserva la postal del mirador al volver al hotel en una partida anterior', () => {
    const p = SaveManager.nueva();
    descubrir(p, 'frontera');
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, 'frontera');
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});

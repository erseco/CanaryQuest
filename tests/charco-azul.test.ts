import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { AZUL, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { ISLAS, proyectarLugar } from '../src/data/islas';
import geografia from '../src/data/geografia.json';
import { PANORAMAS } from '../src/data/panoramas';
import { inicio, camino, alturaPaseo, rutaPuerto, transitable, puebloDeTerminal } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, mirarPanorama } from '../src/puerto/encuadre';
import { ALTO, CODO, ORILLA, PARADAS, siguienteAzul, TRAMOS } from '../src/puerto/sitios/azul-plano';
import { aguaEnCaleta } from '../src/puerto/oleaje';
import { ola } from '../src/puerto/azul/eco';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'charco-azul';
describe('Del paseo alto de La Maceta al Charco Azul', () => {
  it('sitúa la salida junto a las piscinas y mantiene el camino a Guinea', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.x).toBeLessThan(proyectarLugar(geografia['el-hierro']['la-maceta']).x);
    expect(PUEBLOS.frontera.salidas.desvio?.destino).toBe(id);
    expect(PUEBLOS[id].salidas.tierra).toBe('frontera');
    const salida = camino('frontera', id);
    expect(salida.x).toBeLessThan(-80);
    expect(alturaPaseo(salida.x, salida.z, 'frontera')).toBeCloseTo(2.58);
    for (const a of [inicio('frontera'), camino('frontera', 'guinea'), { x: -80, z: 3 }]) {
      expect(rutaPuerto(a, salida, 'frontera').at(-1)).toEqual(salida);
      expect(rutaPuerto(salida, a, 'frontera').at(-1)).toEqual(a);
    }
  });
  it('conecta los descansos en ambos sentidos sin cruzar los dos charcos', () => {
    const paradas = [inicio(id), camino(id), ...PARADAS];
    expect(transitable(-20.3, -1.02, id)).toBe(false);
    expect(transitable(-6, -2.45, id)).toBe(false);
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
            if (!transitable(x, z, id) || Math.abs(h - y) > 0.084) throw Error(JSON.stringify({ x, z, h, y }));
            y = h;
          }
          anterior = fin;
        }
      }
  });

  it('enlaza las pendientes con los rellanos y las tarimas sin saltos', () => {
    expect(alturaPaseo(25, 27, id)).toBe(ALTO);
    expect(alturaPaseo(5, 0, id)).toBe(ORILLA);
    for (const [i, t] of TRAMOS.entries()) {
      const [x0, z0, x1, z1] = t.r;
      const a = CODO[i],
        b = CODO[i + 1];
      expect(alturaPaseo((x0 + x1) / 2, (z0 + z1) / 2, id)).toBeCloseTo((a[1] + b[1]) / 2);
      for (const punto of [a, b]) expect(alturaPaseo(punto[0], punto[2], id)).toBeCloseTo(punto[1]);
      expect(b[1]).toBeLessThan(a[1]);
    }
  });
  it('el atajo encadena las siete vistas y regresa al panel', () => {
    let destino = siguienteAzul(inicio(id).x, inicio(id).z);
    for (const r of PARADAS) {
      expect(destino.nombre).toBe(r.nombre);
      destino = siguienteAzul(r.x, r.z, r.nombre);
      expect(siguienteAzul(r.x, r.z)).toBe(destino);
    }
    expect(destino).toBe(AZUL.polar);
    expect(siguienteAzul(12, 13)).toBe(AZUL.roque);
    expect(siguienteAzul(-12.15, 3.8)).toBe(AZUL.varas);
  });
  it('conserva en plano la Polar, las tarimas y el ventanal de lava en ambas orientaciones', () => {
    const panorama = PANORAMAS.find(p => p.pueblo === id)!;
    for (const aspecto of [0.37, 0.44, 0.562, 0.75, 1, 1.77, 2.1]) {
      const c = new PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const [motivo, pagina, x, y, z] of [
        ['polar', 0, 25.9, 17.1, 20.28],
        ['polar', 1, 22.37, 41.762, -27.5],
        ['vuelta', 0, 3, 10.72, 24],
        ['vuelta', 0, 5.3, 0.787, 1.3],
        ['vuelta', 1, 1.595, 12.493, 24],
        ['tablas', 0, 5.08, 1.492, -1.85],
        ['mimbres', 1, -12.913, 1.245, -3.5],
        ['arco', 0, -20.87, 4, -2.61],
        ['arco', 1, -20.987, -0.79, -2.4],
      ] as const) {
        const d = PARADAS.find(r => r.detalle?.motivo === motivo)!.detalle!;
        mirarDetalle(c, d, pagina * d.segunda, DISTANCIA_INICIAL);
        c.updateMatrixWorld(true);
        const p = new Vector3(x, y, z).project(c);
        expect(Math.max(Math.abs(p.x), Math.abs(p.y)), motivo).toBeLessThan(0.91);
        expect(Math.abs(p.z)).toBeLessThan(1);
      }
      for (let i = 0; i < 60; i++) {
        mirarPanorama(c, new Vector3(), panorama, i);
        expect(c.position.z).toBeLessThan(7.5);
      }
    }
  });
  it('agrupa más vértices en la rompiente y abarca también el fondo marino', () => {
    const g = aguaEnCaleta(),
      p = g.getAttribute('position');
    const dist = (i: number) => p.getX(i + 1) - p.getX(i);
    expect(dist(43)).toBeLessThan(1);
    expect(dist(0)).toBeGreaterThan(dist(43) * 4);
    expect(g.boundingSphere?.radius).toBeGreaterThan(240);
    g.dispose();
  });
  it('la segunda onda devuelve los graves de la cueva y empieza y termina en silencio', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const datos = new Float32Array(n);
        return { getChannelData: () => datos };
      },
    } as unknown as AudioContext;
    const a = ola(c, false).getChannelData(0),
      b = ola(c, true).getChannelData(0);
    let diferencia = 0;
    for (const [i, v] of b.entries()) diferencia += Math.abs(v - a[i]);
    expect(diferencia).toBeGreaterThan(1);
    for (const datos of [a, b]) {
      expect(datos[0]).toBe(0);
      expect(Math.abs(datos[datos.length - 1])).toBeLessThan(0.0001);
      expect(datos.every(v => Number.isFinite(v) && Math.abs(v) < 0.5)).toBe(true);
    }
  });
  it('conserva la postal del arco al volver a Las Puntas en una partida anterior', () => {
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

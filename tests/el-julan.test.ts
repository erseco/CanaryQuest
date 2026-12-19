import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, camino, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';
import { ATRIL, BANCOS, COCHES, PILARES, RAMAL, RELLANO, proximoJulan } from '../src/puerto/sitios/julan-plano';

describe('El Julan, del pinar al Mar de las Calmas', () => {
  const id = 'el-julan',
    travesia = 'el-pinar';
  const { rincones } = PUEBLOS[id];
  it('separa en El Pinar el desvío de la carretera de La Restinga', () => {
    expect(PUEBLOS[id].salidas.tierra).toBe(travesia);
    expect(PUEBLOS[travesia].salidas.desvio?.destino).toBe(id);
    const a = camino(travesia, id),
      b = camino(travesia, 'la-restinga');
    expect(a).not.toEqual(b);
    expect(b).toEqual(camino(travesia));
    for (const punto of [a, b]) {
      expect(transitable(punto.x, punto.z, travesia)).toBe(true);
      expect(rutaPuerto(inicio(travesia), punto, travesia).at(-1)).toEqual(punto);
    }
    expect(rutaPuerto(a, b, travesia).at(-1)).toEqual(b);
  });
  it('enlaza el mapa y la carretera con cinco paradas y sus segundas vistas', () => {
    const paradas = rincones.filter(r => r.detalle?.tema === 'julan');
    expect(paradas).toHaveLength(5);
    for (const [i, r] of paradas.entries()) {
      expect(typeof r.detalle?.segunda).toBe('number');
      expect(proximoJulan(r.nombre)).toEqual(paradas[(i + 1) % paradas.length]);
      expect(transitable(r.x, r.z, id)).toBe(true);
      for (const p of [inicio(id), camino(id), ...rincones]) if (r !== p) expect(rutaPuerto(p, r, id).at(-1)).toEqual(r);
    }
  });
  it('sube por la curva, llega al rellano por la escalera y baja por la rampa', () => {
    const [x, z, , fin] = RAMAL.r;
    expect(alturaPaseo(x + 1, z, id)).toBeCloseTo(RAMAL.y!);
    expect(alturaPaseo(x + 1, (z + fin) / 2, id)).toBeCloseTo(RAMAL.y! * 0.5);
    expect(alturaPaseo(x + 1, fin, id)).toBeCloseTo(0);
    for (const [x, y] of [
      [0.98, 0],
      [2.347, RELLANO * 0.5],
      [5, RELLANO],
      [9.121, RELLANO * 0.5],
      [11.79, 0],
    ]) {
      expect(alturaPaseo(x, 5.291, id)).toBeCloseTo(y);
      expect(transitable(x, 5.291, id)).toBe(true);
      expect(transitable(x, 6.391, id)).toBe(false);
    }
    expect(transitable(5, 7.127, id)).toBe(true);
    expect(alturaPaseo(5, 7.127, id)).toBe(0);
  });
  it('deja libre el paso entre las dos hileras de pilares, hasta la barandilla', () => {
    for (const z of PILARES) {
      expect(transitable(-16.069, z, id)).toBe(false);
      expect(transitable(-12.929, z, id)).toBe(false);
      expect(transitable(-14.372, z, id)).toBe(true);
    }
    expect(rutaPuerto(rincones[1], rincones[2], id)).toEqual([rincones[2]]);
    expect(transitable(-14.309, -7.3, id)).toBe(false);
    for (const z of BANCOS) expect(transitable(-18.5, z, id)).toBe(false);
    for (const x of COCHES) expect(transitable(x, -1.23, id)).toBe(false);
    expect(transitable(ATRIL.x, ATRIL.z, id)).toBe(false);
  });
});

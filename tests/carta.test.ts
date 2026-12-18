import { describe, expect, it } from 'vitest';
import { SITIOS } from '../src/atlas/carta';
import planoHierro from '../public/assets/maps/islas/el-hierro.tmj?raw';
import { caminosDeIsla } from '../src/sistemas/RutaIsla';
import type { Punto } from '../src/data/islas';
import { escalaDeIsla, ESCALAS, islaEnCarta, nombreCarta, posicionCarta, proporcionCarta } from '../src/atlas/destinos';
import { PUEBLOS } from '../src/data/pueblos';
import { GOLFO } from '../src/data/dialogos';

describe('Carta de Canarias', () => {
  const todas = ESCALAS.flatMap(g => g.lugares);

  it('ofrece una sola entrada por pueblo, terminal o escala sin perder las visitas del mapa 2D', () => {
    const principales = todas.filter(d => !d.escala);
    expect(principales.map(d => d.pueblo).sort()).toEqual(Object.keys(PUEBLOS).sort());
    expect(new Set(todas.map(d => d.pueblo + '/' + (d.escala ?? ''))).size).toBe(todas.length);
    for (const [id, sitio] of Object.entries(SITIOS)) {
      const visita = principales.find(d => d.pueblo === id)!;
      expect(PUEBLOS[visita.pueblo].isla).toBe(sitio.isla);
      expect(visita.punto).toEqual(sitio.carta);
    }
  });

  it('distingue la escala de las piscinas del acceso al hotel y conserva el POI de regreso', () => {
    const entradas = todas.filter(d => d.pueblo === 'frontera');
    const hotel = entradas.find(d => !d.escala)!, piscina = entradas.find(d => d.escala === 'la-maceta')!;
    expect(hotel.nombre).toBe(GOLFO.hotel);
    expect(piscina.nombre).toBe(GOLFO.maceta);
    expect(piscina.punto.x).toBeLessThan(hotel.punto.x);
    expect(piscina.punto.y).toBeGreaterThan(hotel.punto.y);
    expect(PUEBLOS[piscina.pueblo].poi).toBe('frontera');
  });

  it('la marca de La Maceta tiene su propio camino de ida y vuelta sin crear otro pueblo', () => {
    const { layers } = JSON.parse(planoHierro) as {
      layers: { name: string; objects: (Punto & { name: string; type: string; polygon: Punto[] })[] }[];
    };
    const capa = (id: string) => layers.find(l => l.name === id)!.objects;
    const camino = caminosDeIsla(capa('colisiones')[0].polygon);
    const pois = capa('pois');
    const p = pois.find(o => o.name === 'la-maceta')!;
    expect(p.type).toBe('entrada');
    expect(escalaDeIsla('el-hierro', p.name)).toMatchObject({
      pueblo: 'frontera', escala: 'la-maceta', nombre: GOLFO.maceta,
    });
    expect(escalaDeIsla('el-hierro', 'frontera')).toBeUndefined();
    expect(escalaDeIsla('la-palma', p.name)).toBeUndefined();
    for (const q of pois) {
      if (p === q) continue;
      expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(96);
      expect(camino(q, p).at(-1)).toEqual(p);
      expect(camino(p, q).at(-1)).toEqual(q);
    }
  });

  it('islas, rótulos y alfileres son seleccionables también en el estrecho de la Bocaina', () => {
    for (const ancho of [256, 284, 304, 355, 460, 585, 710, 900, 1200]) {
      for (const { isla, lugares } of ESCALAS) {
        const centro = posicionCarta(isla.mapaMundo, ancho), texto = nombreCarta(isla.id, ancho);
        const puntos = lugares.map(d => posicionCarta(d.punto, ancho));
        for (const { x, y } of [centro, texto, ...puntos]) {
          expect(x > 0 && x < ancho && y > 0 && y < ancho * proporcionCarta).toBe(true);
          expect(islaEnCarta(x, y, ancho)).toBe(isla.id);
        }
      }
      expect(islaEnCarta(0, 0, ancho)).toBeUndefined();
    }
  });
});

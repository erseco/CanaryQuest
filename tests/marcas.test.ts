import { describe, expect, it } from 'vitest';
import { emplazar } from '../src/atlas/marcas';
import { CARTA } from '../src/data/dialogos';
import { buscarTerminal, ISLAS, type Punto } from '../src/data/islas';

const mapas = import.meta.glob<string>('../public/assets/maps/islas/*.tmj', {
  eager: true, query: '?raw', import: 'default',
});

describe('Rótulos del mapa', () => {
  for (const isla of Object.values(ISLAS)) {
    it('separan los destinos y dejan ver al viajero en ' + isla.nombre, () => {
      const datos = JSON.parse(mapas['../public/assets/maps/islas/' + isla.id + '.tmj']) as {
        layers: { name: string; objects: (Punto & { name: string; type: string })[] }[];
      };
      const marcas = datos.layers.find(l => l.name === 'pois')!.objects
        .filter(p => p.type !== 'spawn')
        .map(p => ({ nombre: p.name, tipo: p.type, x: p.x, y: p.y }));
      const nombres = marcas.map(({ nombre }) => CARTA.abreviados[nombre]
        ?? buscarTerminal(nombre)?.terminal.nombre.replace(/^Puerto de |^Aeropuerto de /, '')
        ?? isla.zonas?.find(z => z.mapa === nombre)?.etiqueta
        ?? CARTA.lugares[nombre] ?? nombre);
      for (const anchoLetra of [7, 9.5, 11]) {
        const anchos = nombres.map(n => n.length * anchoLetra);
        const posiciones = emplazar(marcas, anchos, 1920);
        const zonas = posiciones.map(({ x, y, lado }, i) => ({
          x: x + lado * anchos[i] / 2, y, ancho: anchos[i] + 38,
        }));
        zonas.forEach((a, i) => {
          expect(a.x - a.ancho / 2).toBeGreaterThan(0);
          expect(a.x + a.ancho / 2).toBeLessThan(1920);
          for (const b of zonas.slice(0, i))
            expect(Math.abs(a.y - b.y) >= 38 || 2 * Math.abs(a.x - b.x) > a.ancho + b.ancho).toBe(true);
          for (const p of marcas)
            expect(Math.abs(a.y - p.y + 27) > 48 || 2 * Math.abs(a.x - p.x) > a.ancho + 30).toBe(true);
        });
      }
    });
  }
});

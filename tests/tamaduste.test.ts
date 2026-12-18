import { describe, expect, it } from 'vitest';
import { SITIOS } from '../src/atlas/carta';
import { ISLAS } from '../src/data/islas';
import { TAMADUSTE, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, camino, inicio, puebloDeTerminal, rutaPuerto, transitable, umbral, sueloInterior, juntoALaMesa } from '../src/puerto/paseo';
import { CALLE, ESCALERAS, RIO, SALIDA, TARIMA, ribera } from '../src/puerto/sitios/tamaduste-plano';

const id = 'el-tamaduste';
const piso = (x: number, z: number) => transitable(x, z, id);
const altura = (x: number, z: number) => alturaPaseo(x, z, id);

describe('El Tamaduste', () => {
  it('conserva el mismo punto de visita en la isla y en la carta', () => {
    const { poi, isla } = PUEBLOS[id];
    expect(puebloDeTerminal(poi)).toBe(id);
    expect(ISLAS[isla].zonas?.find(z => z.mapa === poi)?.etiqueta).toBe(TAMADUSTE.nombre);
    expect(SITIOS[id].isla).toBe(isla);
    expect(VISITAS[id].nombre).toBe(TAMADUSTE.nombre);
    expect(SITIOS[id].carta.y).toBeLessThan(SITIOS['la-caleta'].carta.y);
  });

  it('la tarima sigue la orilla y el trampolín permite asomarse entre los dos arcos', () => {
    for (let x = TARIMA[0][0]; x <= TARIMA.at(-1)![0]; x += 0.175) {
      const z = ribera(x) - 1.57;
      if (!piso(x, z) || altura(x, z) !== RIO) throw new Error('Tarima interrumpida en ' + x);
    }
    expect(piso(0, 7.3)).toBe(true);
    for (const [x, z] of [[0, 7.86], [1.32, 5.3], [-3.6, 4], [16.4, 5.7], [-11.2, 23.441]])
      expect(piso(x, z)).toBe(false);
  });

  it('los pasamanos, las jardineras, la cesta y el puesto quedan fuera del recorrido', () => {
    for (const [x, z] of [[8.23, -12], [11.81, -12], [-6.25, -11.65], [28.2, -4.6]])
      expect(piso(x, z)).toBe(false);
    for (const { x, z0, z1 } of ESCALERAS) {
      for (let i = 0; i <= 21; i++) {
        const z = z0 + (z1 - z0) * i / 21;
        expect(piso(x, z)).toBe(true);
        expect(altura(x, z)).toBeCloseTo(CALLE + (RIO - CALLE) * i / 21);
        for (const lado of [-1, 1]) expect(piso(x + lado * 1.373, z)).toBe(false);
      }
    }
  });

  it('la casa de las mudadas tiene puerta propia, paso entre los muebles y salida hacia la cesta', () => {
    const casa = PUEBLOS[id].casas.find(c => c.interior === 'mudada')!;
    const puerta = umbral(casa);
    const cesta = PUEBLOS[id].rincones.find(r => r.nombre === TAMADUSTE.verano.nombre)!;
    expect(altura(puerta.x, puerta.z)).toBeCloseTo(CALLE);
    expect(piso(puerta.x, puerta.z)).toBe(true);
    for (const origen of [inicio(id), camino(id), cesta])
      expect(rutaPuerto(origen, puerta, id).at(-1)).toEqual(puerta);
    expect(sueloInterior(2.29, 0.38, casa)).toBe(false);
    expect(sueloInterior(-2.39, -0.15, casa)).toBe(false);
    for (let z = 2.7; z >= 0.1; z -= 0.1) expect(sueloInterior(0, z, casa)).toBe(true);
    expect(sueloInterior(0.67, 0.38, casa)).toBe(true);
    expect(juntoALaMesa(0.67, 0.38, casa)).toBe(true);
  });

  it('permite llegar a todos los rincones desde el trampolín y el camino de La Caleta', () => {
    const salida = camino(id);
    for (const desde of [inicio(id), salida]) {
      for (const r of PUEBLOS[id].rincones) {
        expect(piso(r.x, r.z)).toBe(true);
        expect(rutaPuerto(desde, r, id).at(-1)).toEqual(r);
      }
    }
    expect(altura(salida.x, salida.z)).toBeCloseTo(SALIDA.y);
    expect(altura(SALIDA.x + SALIDA.ancho / 2, SALIDA.z)).toBeCloseTo((SALIDA.y + RIO) / 2);
    expect(altura(SALIDA.x + SALIDA.ancho, SALIDA.z)).toBeCloseTo(RIO);
    const caleta = 'la-caleta';
    expect(PUEBLOS[id].salidas.tierra).toBe(caleta);
    expect(PUEBLOS[caleta].salidas.tierra).toBe(id);
    const vuelta = camino(caleta);
    expect(rutaPuerto(vuelta, inicio(caleta), caleta).at(-1)).toEqual(inicio(caleta));
    expect(rutaPuerto(inicio(caleta), vuelta, caleta).at(-1)).toEqual(vuelta);
  });
});

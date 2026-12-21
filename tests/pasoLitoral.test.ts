import { describe, expect, it } from 'vitest';
import { GOLFO } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { rutaPuerto } from '../src/puerto/paseo';
import { ACCESO_MACETA } from '../src/puerto/sitios/frontera-plano';
import { MIRADORES, PARADAS } from '../src/puerto/sitios/sendero-plano';
import { continuarPaseo, nombrePaso, recordarPaseo } from '../src/sistemas/PasoLitoral';
import { SaveManager, type Partida } from '../src/sistemas/SaveManager';

function salir(escala?: string): Partida {
  return { ...SaveManager.nueva(), pueblo: 'frontera', islaActual: 'el-hierro', escala };
}
const hotel = PUEBLOS.frontera.rincones.find(r => r.nombre === GOLFO.hotel)!;
const piscinas = PUEBLOS.frontera.rincones.find(r => r.acceso === ACCESO_MACETA)!;
describe('Continuar en el sendero de Las Puntas', () => {
  it('recuerda la plataforma desde la que se estaba mirando en ambos sentidos', () => {
    for (const escala of [undefined, ACCESO_MACETA]) {
      const p = salir(escala);
      for (const { x, z, nombre } of PARADAS) {
        expect(recordarPaseo(p, { x, z }, undefined, true)).toBe(true);
        const pos = continuarPaseo(p)!;
        expect(pos).toEqual({ x, z });
        expect(nombrePaso(pos)).toBe(nombre);
        expect(p.escala).toBe(escala);
        for (const lugar of [hotel, piscinas])
          expect(rutaPuerto(pos, lugar, 'frontera').length).toBeGreaterThan(0);
      }
    }
  });
  it('espacia los guardados andando y conserva el último paso al parar', () => {
    const p = salir(),
      lugar = { x: 18, z: 2.12 };
    let escrituras = 0;
    for (let i = 0; i < 164; i++) {
      lugar.x = 18 + i * 0.1;
      if (recordarPaseo(p, lugar, GOLFO.maceta, false)) escrituras++;
    }
    expect(escrituras).toBe(2);
    expect(recordarPaseo(p, lugar, GOLFO.maceta, true)).toBe(true);
    for (let i = 0; i < 100; i++) expect(recordarPaseo(p, lugar, GOLFO.maceta, true)).toBe(false);
    expect(continuarPaseo(p)).toEqual({ ...lugar, destino: 'maceta' });
    expect(recordarPaseo(p, lugar, GOLFO.hotel, true)).toBe(true);
    expect(continuarPaseo(p)?.destino).toBe('hotel');
    expect(recordarPaseo(p, lugar, undefined, true)).toBe(true);
    expect(continuarPaseo(p)).toEqual(lugar);
  });
  it('acaba el trayecto al superar cada rampa, sin recuperar un desvío por las pérgolas', () => {
    const p = salir();
    recordarPaseo(p, { x: -66, z: 6.04 }, GOLFO.maceta, false);
    expect(continuarPaseo(p)?.destino).toBe('maceta');
    expect(recordarPaseo(p, { x: -67.85, z: 6.04 }, GOLFO.maceta, false)).toBe(true);
    expect(p.escala).toBe(ACCESO_MACETA);
    expect(p.pasoLitoral).toBeUndefined();
    expect(recordarPaseo(p, { x: -64.64, z: 11.61 }, undefined, true)).toBe(false);
    expect(p.pasoLitoral).toBeUndefined();
    recordarPaseo(p, MIRADORES[2].parada, GOLFO.hotel, true);
    expect(continuarPaseo(p)?.destino).toBe('hotel');
    expect(recordarPaseo(p, { x: 74.6, z: 18.614 }, GOLFO.hotel, false)).toBe(true);
    expect(p.pasoLitoral).toBeUndefined();
    expect(p.escala).toBeUndefined();
    expect(recordarPaseo(p, hotel, undefined, true)).toBe(false);
  });
  it('no traslada el paseo hasta otra visita o isla ni inventa llegada si la marca no se puede pisar', () => {
    const p = salir(ACCESO_MACETA);
    recordarPaseo(p, MIRADORES[0].parada, GOLFO.hotel, true);
    expect(continuarPaseo({ ...p, pueblo: 'mogan' })).toBeUndefined();
    expect(continuarPaseo({ ...p, islaActual: 'tenerife' })).toBeUndefined();
    expect(continuarPaseo({ ...p, escala: 'puerto' })).toBeUndefined();
    for (const pos of [
      { x: 50, z: 2.8 },
      { x: 0, z: -14 },
      hotel,
      piscinas,
      { x: NaN, z: 1 },
      { x: 10, z: Infinity },
    ]) {
      expect(continuarPaseo({ ...p, pasoLitoral: pos })).toBeUndefined();
    }
  });
});

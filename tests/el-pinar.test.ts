import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { PINAR } from '../src/data/dialogos';
import { ATRIO, CURVA, ESCALA, PLAZA, TORRE } from '../src/puerto/sitios/pinar-plano';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

describe('El Pinar de El Hierro', () => {
  const pueblo = 'el-pinar';
  const zona = PUEBLOS[pueblo];
  const bajoArco = { x: TORRE.x, z: TORRE.z + 4.43 };

  it('conecta la plaza y los dos bares por la Travesía del Pino', () => {
    for (const rincon of PUEBLOS[pueblo].rincones)
      expect(rutaPuerto(inicio(pueblo), rincon, pueblo).at(-1)).toEqual(rincon);
    expect(transitable(-4.8, -6, pueblo)).toBe(false);
    expect(transitable(11, -2.5, pueblo)).toBe(false);
  });

  it('permite atravesar el campanario de frente, sin subir a la escalera ni cruzar los machones', () => {
    const entrada = zona.rincones.find(r => r.nombre === PINAR.torre.nombre)!;
    expect(rutaPuerto(entrada,bajoArco,pueblo)).toEqual([bajoArco]);
    for (let z = entrada.z; z <= bajoArco.z; z += 0.1) {
      expect(transitable(TORRE.x,z,pueblo)).toBe(true);
      expect(alturaPaseo(TORRE.x,z,pueblo)).toBe(ATRIO);
    }
    for (const x of [7.28,10.48,11.44]) expect(transitable(x,TORRE.z,pueblo)).toBe(false);
  });

  it('baja por La Paz o por El Chamorro y vuelve por la curva del mirador', () => {
    for (const [x0,x1] of [[12.46,12.46],[-9,-3]]) {
      expect(alturaPaseo(x0,3.98,pueblo)).toBeCloseTo(PLAZA);
      expect(alturaPaseo(x0,10.86,pueblo)).toBeCloseTo((PLAZA + ESCALA) / 2);
      expect(alturaPaseo(x0,19.5,pueblo)).toBeCloseTo(ESCALA);
      expect(alturaPaseo(x1,27.99,pueblo)).toBeCloseTo((ESCALA + ATRIO) / 2);
      expect(alturaPaseo(x1,34.66,pueblo)).toBeCloseTo(ATRIO);
    }
    expect(alturaPaseo(-8.62,37,pueblo)).toBeCloseTo((ATRIO + CURVA) / 2);
    expect(alturaPaseo(-20,18.49,pueblo)).toBeCloseTo((CURVA + PLAZA) / 2);
  });

  it('comunica ambas cabeceras de la carretera con cada parada de su pueblo', () => {
    for (const [id,otro] of [[pueblo,'la-restinga'],['la-restinga',pueblo]] as const) {
      const datos = PUEBLOS[id], parada = datos.carretera!;
      expect(datos.salidas?.tierra).toBe(otro);
      expect(transitable(parada.x,parada.z,id)).toBe(true);
      for (const p of [inicio(id),...datos.rincones]) {
        expect(rutaPuerto(p,parada,id).at(-1)).toEqual(parada);
        expect(rutaPuerto(parada,p,id).at(-1)).toEqual(p);
      }
    }
  });

  it('no corta camino a través del muro de la plaza, las casetas ni el pie de la pérgola', () => {
    for (const [x,z] of [[-3.73,11.411],[0,11.992],[4.51,4.872],[-15.553,37.483],[16.16,43.12]])
      expect(transitable(x,z,pueblo)).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { CUADERNO, OFICIOS } from '../src/data/dialogos';
import { crearInterior } from '../src/puerto/interior';
import { juntoALaMesa, plantaInterior, sueloInterior } from '../src/puerto/paseo';

describe('habitaciones del puerto', () => {
  const todas = Object.values(PUEBLOS).flatMap(p => p.casas);
  const casas = PUEBLOS.mogan.casas.slice(0, 7);

  it('las siete casas del primer barrio tienen una tarea o un recuerdo que se puede releer', () => {
    expect(new Set(casas.map(c => c.interior)).size).toBe(7);
    for (const c of casas) {
      if (c.oficio) expect(OFICIOS[c.oficio].consejo).toBeTruthy();
      else expect(CUADERNO.recuerdos[c.objeto!]).toBeTruthy();
    }
  });

  it('los muebles dejan pasar hasta la puerta y permiten trabajar sin atravesar la mesa', () => {
    for (const c of todas) {
      const m = plantaInterior(c);
      const borde = m.x - m.ancho / 2;
      expect(sueloInterior(m.x, m.z, c), c.nombre).toBe(false);
      expect(sueloInterior(borde - 0.1, m.z, c), c.nombre).toBe(false);
      expect(sueloInterior(m.lado - 0.1, -1.6, c), c.nombre).toBe(false);
      expect(juntoALaMesa(0, 2.25, c), c.nombre).toBe(false);
      expect(juntoALaMesa(borde - 0.46, m.z, c), c.nombre).toBe(true);
      for (let i = 0; i <= 20; i++) {
        expect(sueloInterior(0, 2.7 + (m.z - 2.7) * i / 20, c), c.nombre).toBe(true);
        expect(sueloInterior((borde - 0.46) * i / 20, m.z, c), c.nombre).toBe(true);
      }
    }
  });

  it('al recoger conserva la estancia y al mudarse libera las mallas compartidas una sola vez', () => {
    const interior = crearInterior();
    let liberadas = 0;
    const registradas = new Set<T.BufferGeometry>();
    for (const c of casas) {
      interior.decorar(c, true);
      expect(liberadas).toBe(registradas.size);
      const m = plantaInterior(c);
      const mesa = new T.Box3().setFromObject(interior.mesa);
      expect(mesa.containsPoint(new T.Vector3(m.x, 0.83, m.z))).toBe(true);
      expect(interior.vecino.children.length).toBe(c.oficio ? 1 : 0);
      interior.grupo.traverse(o => {
        if (o instanceof T.Mesh && !registradas.has(o.geometry)) {
          registradas.add(o.geometry);
          o.geometry.addEventListener('dispose', () => liberadas++);
        }
      });
      const n = liberadas;
      interior.decorar(c, false);
      expect(interior.objeto.visible).toBe(false);
      expect(liberadas).toBe(n);
    }
  });
});

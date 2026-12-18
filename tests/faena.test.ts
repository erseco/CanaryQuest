import * as T from 'three';
import { expect, it } from 'vitest';
import { prepararFaena } from '../src/puerto/faena';
import { persona } from '../src/puerto/persona';
import { PUEBLOS } from '../src/data/pueblos';

function salida() {
  const exterior = new T.Group(), lancha = new T.Group();
  lancha.position.set(-5.25, -1.03, 5.5);
  const origen = PUEBLOS.mogan.personaje!;
  const tomas = persona(origen.x, origen.z, true, 'pescador');
  exterior.add(lancha, tomas);
  const faena = prepararFaena(exterior, lancha, tomas);
  const bote = exterior.getObjectByName('Pesquero de Tomás')!;
  return { lancha, tomas, bote, ...faena };
}

it('Tomás espera, camina, embarca y se aleja sin llevarse la lancha a Agaete', () => {
  const f = salida();
  const amarre = f.lancha.position.clone(), espera = f.tomas.position.clone(), z = f.bote.position.z;
  f.actualizar(0.05, 0.05);
  expect(f.tomas.position.equals(espera)).toBe(true);
  f.zarpar(false);
  for (let i = 1; i <= 350; i++) {
    f.actualizar(0.05, i * 0.05);
    if (i === 24) {
      expect(f.tomas.position.z).toBeGreaterThan(espera.z);
      expect(f.bote.position.z).toBe(z);
    }
    if (i === 90) {
      expect(f.bote.position.z).toBeGreaterThan(z + 1);
      expect(f.tomas.position.distanceTo(f.bote.position)).toBeLessThan(1.7);
      f.zarpar(false);
    }
  }
  expect(f.tomas.visible || f.bote.visible).toBe(false);
  expect(f.lancha.visible && f.lancha.position.equals(amarre)).toBe(true);
});

it('con movimiento reducido la despedida termina sin esperar', () => {
  const f = salida();
  f.zarpar(true);
  f.actualizar(0.05, 1);
  expect(f.tomas.visible || f.bote.visible).toBe(false);
  expect(f.lancha.visible).toBe(true);
});

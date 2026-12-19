import { expect, it } from 'vitest';
import { seguirHuellas } from '../src/sistemas/Chispa';
import { PUEBLOS } from '../src/data/pueblos';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';
import { SaveManager } from '../src/sistemas/SaveManager';
import { recuperarViajero } from '../src/sistemas/Viajero';

it('Chispa toma las esquinas en orden y no corre al quedarse quieto el viajero', () => {
  const r = seguirHuellas(1);
  r.empezar(0, 0);
  expect(r.seguir(1, 0)).toEqual({ x: 0, z: 0 });
  expect(r.seguir(1, 0.5)).toEqual({ x: 0.5, z: 0 });
  expect(r.seguir(1, 1)).toEqual({ x: 1, z: 0 });
  expect(r.seguir(1, 1.5)).toEqual({ x: 1, z: 0.5 });
  for (let i = 0; i < 80; i++) expect(r.seguir(1, 1.5)).toEqual({ x: 1, z: 0.5 });
  expect(r.seguir(58, 11)).toEqual({ x: 58, z: 11 });
});

it('se llega al perrito desde el inicio y descansa si así se guarda la partida', () => {
  const playa = PUEBLOS.mogan.rincones.find(r => r.chispa)!;
  expect(rutaPuerto(inicio('mogan'), playa, 'mogan').at(-1)).toEqual(playa);
  expect(transitable(playa.x + 0.92, playa.z + 0.34, 'mogan')).toBe(true);
  const p = SaveManager.nueva();
  p.chispa = true;
  recuperarViajero(p);
  expect(p.chispa).toBeUndefined();
  p.visitas = ['mogan'];
  p.chispa = false;
  recuperarViajero(p);
  expect(p.chispa).toBe(false);
});

import { expect, it } from 'vitest';
import { SaveManager } from '../src/sistemas/SaveManager';
import { atuendo, descubrir, paraPasear, postalActiva, recuperarViajero, resolverSubida } from '../src/sistemas/Viajero';
import { PUEBLOS } from '../src/data/pueblos';

it('cada lugar tiene una postal que solo se gana al descubrirlo', () => {
  const fotos = import.meta.glob('../public/assets/postales/*.webp', { query: '?url' });
  for (const id of Object.keys(PUEBLOS)) expect(fotos).toHaveProperty([`../public/assets/postales/${id}.webp`]);
  const p = SaveManager.nueva();
  expect(postalActiva(p)).toBeUndefined();
  descubrir(p, 'mogan');
  p.postal = 'teror';
  recuperarViajero(p);
  expect(postalActiva(p)).toBe('mogan');
  descubrir(p, 'agaete');
  expect(postalActiva(p)).toBe('agaete');
  p.postal = 'mogan';
  descubrir(p, 'teror');
  recuperarViajero(p);
  expect(postalActiva(p)).toBe('mogan');
  p.postal = 'mapa';
  recuperarViajero(p);
  expect(postalActiva(p)).toBeUndefined();
});

it('abre el vestuario a partidas anteriores sin contar dos veces el mismo paseo', () => {
  const p = SaveManager.nueva();
  expect(atuendo(p)).toEqual({ camisa: 'mar', gafas: false, sombrero: false });
  expect(descubrir(p, 'mogan')).toBe(true);
  expect(descubrir(p, 'mogan')).toBe(false);
  p.atuendo = { camisa: 'coral', gafas: true, sombrero: true };
  expect(atuendo(p)).toEqual({ camisa: 'coral', gafas: false, sombrero: false });
  descubrir(p, 'agaete');
  expect(atuendo(p)).toEqual({ camisa: 'coral', gafas: true, sombrero: false });
  descubrir(p, 'teror');
  expect(atuendo(p)).toEqual(p.atuendo);
});

it('valida colores, lugares y premios guardados sin tocar las misiones', () => {
  const p = SaveManager.nueva();
  p.inventario.push('recuerdo');
  Object.assign(p, { visitas: ['teror', 'teror', null, 'constructor', ['teide']], atuendo: { camisa: '__proto__', gafas: true } });
  recuperarViajero(p);
  expect(p.visitas).toEqual(['teror']);
  expect(p.atuendo).toEqual({ camisa: 'mar', gafas: false, sombrero: false });
  expect(p.inventario).toEqual(['recuerdo']);
});

it('el mapa del teleférico exige acertar ambos retos en orden y respeta el atuendo de costa', () => {
  const p = SaveManager.nueva();
  p.visitas = ['mogan', 'agaete', 'teror'];
  p.atuendo = { camisa: 'pino', sombrero: true, gafas: true };
  expect(resolverSubida(p, '8')).toBe(false);
  expect(p.mapaTeide).toBeUndefined();
  expect(resolverSubida(p, 'tenerife')).toBe(true);
  expect(resolverSubida(p, 'tenerife')).toBe(false);
  expect(resolverSubida(p, '16')).toBe(false);
  expect(p.mapaTeide).toBe(1);
  expect(resolverSubida(p, '8')).toBe(true);
  expect(resolverSubida(p, '8')).toBe(false);
  p.pueblo = 'teide';
  expect(paraPasear(p)).toEqual({ camisa: 'pino', sombrero: false, gafas: true, gorro: true, abrigo: true });
  p.pueblo = 'mogan';
  expect(paraPasear(p)).toEqual({ camisa: 'pino', sombrero: true, gafas: true });
});

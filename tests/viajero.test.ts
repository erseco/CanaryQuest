import { expect, it } from 'vitest';
import { SaveManager } from '../src/sistemas/SaveManager';
import { atuendo, descubrir, recuperarViajero } from '../src/sistemas/Viajero';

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

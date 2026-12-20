import { afterEach, expect, it, vi } from 'vitest';
import { PAUSA } from '../src/data/dialogos';
import { menuPaseo } from '../src/puerto/menuPaseo';

afterEach(() => { vi.unstubAllGlobals(); });

it.each(['mapa', 'detalle'] as const)('comparte el menú del paseo y conserva las acciones de partida en %s', origen => {
  vi.stubGlobal('document', {
    fullscreenEnabled: true,
    createElement: () => ({ setAttribute: vi.fn(), querySelector: () => null }),
  });
  const paseo = menuPaseo().innerHTML;
  const pausa = menuPaseo(undefined, origen).innerHTML;
  for (const accion of ['lugares', 'viajero', 'inventario', 'misiones', 'postales', 'pantalla', 'cerrar-menu']) {
    const boton = `data-accion="${accion}"`;
    expect(paseo).toContain(boton);
    expect(pausa).toContain(boton);
  }
  for (const accion of ['guardar', 'salir', 'reiniciar']) {
    expect(pausa).toContain(`data-accion="${accion}"`);
    expect(paseo).not.toContain(`data-accion="${accion}"`);
  }
  expect(pausa).toContain(PAUSA[origen]);
  expect(pausa).not.toContain('data-accion="luz"');
  expect(paseo).toContain('data-accion="luz"');
});

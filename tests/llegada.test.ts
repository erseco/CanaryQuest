import { afterEach, describe, expect, it, vi } from 'vitest';
import { esperarLlegada } from '../src/atlas/llegada';
import { GOLFO } from '../src/data/dialogos';

function trayecto() {
  let abrir = () => {};
  const leer = vi.fn(() => { throw new Error('Imagen no disponible'); });
  const aLaIsla = vi.fn();
  const titulo = { append: vi.fn() };
  const subtitulo = { textContent: '' };
  const boton = { onclick: vi.fn() };
  const dibujo = { remove: vi.fn() };
  const panel = {
    showModal: vi.fn(), close: vi.fn(), remove: vi.fn(), setAttribute: vi.fn(),
    oncancel: vi.fn(),
    querySelector(nombre: string) {
      return { h1: titulo, p: subtitulo, button: boton, div: dibujo }[nombre];
    },
  };
  vi.stubGlobal('document', { createElement: () => panel, body: { append: vi.fn() } });
  vi.stubGlobal('window', {
    setTimeout: (callback: () => void) => { abrir = callback; return 8; },
    clearTimeout: vi.fn(),
  });
  const quitar = esperarLlegada(GOLFO.maceta, 'La Frontera', 'El Hierro', leer, aLaIsla);
  return { quitar, abrir, leer, aLaIsla, titulo, subtitulo, boton, panel, dibujo };
}

describe('Llegada a un lugar en 3D', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('un lugar ya en memoria no llega a pedir el dibujo ni deja un diálogo tardío', () => {
    const { quitar, abrir, leer, panel } = trayecto();
    quitar();
    abrir();
    expect(leer).not.toHaveBeenCalled();
    expect(panel.showModal).not.toHaveBeenCalled();
  });

  it('al terminar la carga se retiran los mandos de la espera', () => {
    const { abrir, quitar, boton, panel, aLaIsla } = trayecto();
    abrir();
    quitar();
    boton.onclick();
    expect(aLaIsla).not.toHaveBeenCalled();
    expect(panel.remove).toHaveBeenCalledOnce();
  });

  it.each(['tecla', 'botón'])('permite volver una sola vez con %s incluso si falla la imagen', accion => {
    const { abrir, quitar, titulo, subtitulo, boton, panel, dibujo, aLaIsla } = trayecto();
    abrir();
    expect(panel.showModal).toHaveBeenCalledOnce();
    expect(titulo.append).toHaveBeenCalledWith(GOLFO.maceta);
    expect(subtitulo.textContent).toBe('La Frontera · El Hierro');
    expect(dibujo.remove).toHaveBeenCalledOnce();
    if (accion === 'tecla') panel.oncancel(new Event('cancel'));
    else boton.onclick();
    expect(aLaIsla).toHaveBeenCalledOnce();
    quitar();
    boton.onclick();
    expect(aLaIsla).toHaveBeenCalledOnce();
    expect(panel.close).toHaveBeenCalledOnce();
    expect(panel.remove).toHaveBeenCalledOnce();
  });
});

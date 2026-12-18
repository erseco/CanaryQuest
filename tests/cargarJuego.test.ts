import { afterEach, describe, expect, it, vi } from 'vitest';
import { cargarJuego } from '../src/puerto/cargarJuego';
import { CARGA_JUEGO } from '../src/data/dialogos';

function preparar() {
  const reintentar = { hidden: true, focus: vi.fn(), onclick: vi.fn() };
  const volver = { focus: vi.fn(), onclick: vi.fn() };
  const estado = { textContent: '' };
  const atributos = new Map<string, string>();
  const dialogo = {
    open: false, remove: vi.fn(),
    showModal() { this.open = true; },
    close() { this.open = false; },
    querySelectorAll: () => [reintentar, volver],
    querySelector: () => estado,
    setAttribute: atributos.set.bind(atributos),
    getAttribute: atributos.get.bind(atributos),
  };
  vi.stubGlobal('HTMLElement', class {});
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', { createElement: () => dialogo, body: { append: vi.fn() } });
  return { dialogo, reintentar, volver, estado };
}

describe('carga de un minijuego durante el paseo', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it.each(['viajar', 'volver'])('descarta el resultado si se elige %s antes de recibirlo', async accion => {
    const { dialogo, volver } = preparar();
    const viaje = new AbortController();
    const abrir = vi.fn();
    cargarJuego(viaje.signal, () => Promise.resolve(7), abrir);
    expect(dialogo.open).toBe(true);
    if (accion === 'viajar') viaje.abort();
    else volver.onclick();
    await Promise.resolve();
    expect(abrir).not.toHaveBeenCalled();
    expect(dialogo.open).toBe(false);
    expect(dialogo.remove).toHaveBeenCalledTimes(1);
  });

  it('conserva el paseo tras un fallo y solo abre una vez al reintentar', async () => {
    const { dialogo, reintentar, estado } = preparar();
    const cargar = vi.fn<() => Promise<number>>().mockRejectedValueOnce(Error()).mockResolvedValue(3);
    const abrir = vi.fn();
    cargarJuego(new AbortController().signal, cargar, abrir);
    await Promise.resolve();
    expect(dialogo.open).toBe(true);
    expect(estado.textContent).toBe(CARGA_JUEGO.error);
    expect(reintentar.hidden).toBe(false);
    expect(reintentar.focus).toHaveBeenCalledOnce();
    reintentar.onclick();
    reintentar.onclick();
    await Promise.resolve();
    expect(cargar).toHaveBeenCalledTimes(2);
    expect(abrir).toHaveBeenCalledExactlyOnceWith(3);
    expect(dialogo.open).toBe(false);
  });
});

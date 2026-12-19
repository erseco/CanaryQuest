import { expect, it, vi } from 'vitest';
import { EXTREMOS } from '../src/sistemas/Cabinas';
import { vientoCumbre } from '../src/puerto/teide/viento';
import type { SalidaSilbo } from '../src/puerto/vozSilbo';

it('el viento sigue una única cabina, se atenúa al bajar y se detiene al silenciar o salir', () => {
  const nivel = vi.fn();
  const ganancia = { gain: { setTargetAtTime: nivel }, connect: vi.fn(), disconnect: vi.fn() };
  const fuente = { connect: () => ganancia, start: vi.fn(), stop: vi.fn(), disconnect: vi.fn() };
  const salida = { context: {
    sampleRate: 8000, currentTime: 0,
    createBuffer: () => ({ getChannelData: () => new Float32Array(512) }),
    createGain: () => ganancia, createBufferSource: () => fuente,
  } } as unknown as SalidaSilbo;
  let activo = false;
  const viento = vientoCumbre(() => activo ? salida : undefined);
  viento.soplar(0);
  expect(fuente.start).not.toHaveBeenCalled();
  activo = true;
  viento.soplar(1);
  viento.soplar(2, EXTREMOS.at(-1));
  expect(fuente.start).toHaveBeenCalledTimes(1);
  expect(nivel.mock.calls[1][0]).toBeLessThan(nivel.mock.calls[0][0]);
  activo = false;
  viento.soplar(3);
  expect(fuente.stop).toHaveBeenCalledOnce();
  activo = true;
  viento.soplar(4);
  viento.callar();
  viento.callar();
  expect(fuente.stop).toHaveBeenCalledTimes(2);
  expect(ganancia.disconnect).toHaveBeenCalledTimes(2);
});

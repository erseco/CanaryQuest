import { describe, expect, it, vi } from 'vitest';
import * as T from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { crearMaqueta, trazados } from '../src/puerto/maqueta';
import { cargarRecursos } from '../src/puerto/recursos';

describe('escenarios por destino', () => {
  it('resuelve el trazado de cada entrada del mapa', async () => {
    for (const { plano } of Object.values(PUEBLOS)) {
      if (plano.sitio) expect(await trazados[plano.sitio]()).toBeTypeOf('function');
    }
  });

  it('monta Valverde sin pedir ni colocar ningún barco', async () => {
    const texturas = vi.spyOn(T.TextureLoader.prototype, 'loadAsync').mockImplementation(async () => new T.Texture());
    try {
      const { plano } = PUEBLOS.valverde;
      const recursos = await cargarRecursos(undefined, !plano.sinMar);
      expect(recursos.barcos).toEqual([]);
      const escena = new T.Group();
      const { barcos, jugador } = crearMaqueta(escena, recursos, 'valverde', await trazados.valverde());
      expect(barcos).toEqual([]);
      expect(escena.children).toContain(jugador);
    } finally {
      texturas.mockRestore();
    }
  });
});

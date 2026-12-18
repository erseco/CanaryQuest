import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { ESCALAS } from '../src/atlas/destinos';
import { PANORAMAS } from '../src/data/panoramas';
import { PUEBLOS } from '../src/data/pueblos';
import { marcoPanorama, mirarPanorama } from '../src/puerto/encuadre';

describe('paisajes de la portada', () => {
  it('ofrece cada visita una sola vez y con la misma entrada que la carta', () => {
    const vistos = new Set<string>();
    for (const { pueblo, escala } of PANORAMAS) {
      const lugar = PUEBLOS[pueblo];
      const opciones = ESCALAS.find(g => g.isla.id === lugar.isla)!.lugares;
      const visita = opciones.filter(v => v.pueblo === pueblo && v.escala === escala);
      expect(visita).toHaveLength(1);
      const nombre = escala ? lugar.rincones.find(r => r.acceso === escala)?.nombre : lugar.nombre;
      expect(visita[0].nombre).toBe(nombre);
      vistos.add(pueblo + '/' + (escala ?? ''));
    }
    expect(vistos.size).toBe(PANORAMAS.length);
    expect(vistos.has('frontera/')).toBe(true);
    expect(vistos.has('frontera/la-maceta')).toBe(true);
  });

  it('conserva el motivo en el espacio del menú al girar y al cambiar de orientación', () => {
    const camara = new T.PerspectiveCamera(37, 1, 0.5, 175);
    const centro = new T.Vector3();
    const pantallas = [[320, 568], [568, 320], [390, 844], [579, 500], [580, 500], [960, 540], [1430, 800]];
    for (const vista of PANORAMAS) {
      for (const [w, h] of pantallas) {
        const horizontal = w / h >= 29 / 25;
        marcoPanorama(camara, w, h);
        for (const t of [0, 6, 12, 24, 36, 48]) {
          mirarPanorama(camara, centro, vista, t);
          camara.updateMatrixWorld();
          const p = new T.Vector3(...vista.foco).project(camara);
          expect((p.x + 1) / 2).toBeCloseTo(horizontal ? 0.694 : 0.5, 5);
          expect((1 - p.y) / 2).toBeCloseTo(horizontal ? 0.445 : h >= 760 ? 0.417 : 0.377, 5);
          expect(Math.abs(p.z)).toBeLessThan(1);
        }
      }
    }
  });
});

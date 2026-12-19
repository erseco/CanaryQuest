import { afterEach, describe, it, expect } from 'vitest';
import { Sombras } from '../src/sistemas/Sombras';
import { POZAS, FICHA, recuperarHuella, type Sitio } from '../src/sistemas/Grietas';
import { SaveManager } from '../src/sistemas/SaveManager';
const avanzar = (j: Sombras, n = 160, dt = 0.05) => {
  for (let i = 0; i < n && !j.llegado; i++) j.actualizar(dt);
};
const ir = (j: Sombras, p: Sitio) => {
  j.tocar(p.x, p.z);
  avanzar(j);
};
const fisica = (j: Sombras) => {
  const { x, z } = j.pos;
  return j.rocas.every(r => Math.hypot(x - r.x, z - r.z) > r.r - 1e-6);
};
function ordenes(xs: number[]): number[][] {
  if (!xs.length) return [[]];
  return xs.flatMap(a => ordenes(xs.filter(x => a !== x)).map(resto => [a, ...resto]));
}
describe('A la sombra del lago', () => {
  afterEach(() => SaveManager.borrar());
  it('en calma se puede comer en cualquier orden y volver a cada grieta', () => {
    for (const [poza, m] of POZAS.entries()) {
      for (const orden of ordenes(m.comida.map((_, i) => i))) {
        const j = new Sombras({ poza, comidas: [] }, true);
        for (const i of orden) ir(j, m.comida[i]);
        expect(j.meta).toBe(true);
        ir(j, m.salida);
        expect(j.llegado).toBe(true);
        expect(j.fin).toBe(poza === 2);
      }
    }
  });
  it('hace el recorrido guiado sin reloj ni precisión, también a cuatro fotogramas por segundo', () => {
    for (const [poza, m] of POZAS.entries()) {
      const j = new Sombras({ poza, comidas: [] });
      j.sugerencia();
      expect(j.calmada).toBe(true);
      const luces = structuredClone(j.luces);
      for (let i = 0; i <= m.comida.length; i++) {
        expect(j.trazado.length).toBeGreaterThan(0);
        j.accion();
        for (let n = 0; n < 36; n++) {
          j.actualizar(0.25);
          expect(fisica(j)).toBe(true);
          expect(j.aviso).toBe(0);
        }
        expect(j.comidas).toHaveLength(Math.min(i + 1, m.comida.length));
      }
      expect(j.luces).toEqual(luces);
      expect(j.llegado).toBe(true);
    }
  });
  it('la luz te devuelve a la última sombra sin borrar comida ni perder corazones', () => {
    const j = new Sombras({ poza: 0, comidas: [0] });
    Object.assign(j.pos, { x: -0.604, z: 0.484 });
    avanzar(j, 17);
    expect(j.retrocede).toBe(true);
    expect(j.pos).toEqual(j.mapa.comida[0]);
    expect(j.guardado.comidas).toEqual([0]);
    expect(j.aviso).toBe(0);
  });
  it('el impulso no atraviesa la piedra ni se repite antes de descansar', () => {
    const j = new Sombras();
    j.andar(0.62, -2.16);
    j.accion();
    expect(j.rapido).toBe(true);
    avanzar(j, 2, 0.25);
    j.accion();
    expect(j.rapido).toBe(false);
    expect(fisica(j)).toBe(true);
    avanzar(j, 8, 0.124);
    expect(j.impulsoListo).toBe(true);
    j.pausa();
    const antes = { ...j.pos },
      reloj = j.tiempo;
    j.accion();
    ir(j, j.mapa.salida);
    expect(j.pos).toEqual(antes);
    expect(j.tiempo).toBe(reloj);
    j.pausa();
    avanzar(j, 2);
    expect(j.pos).toEqual(antes);
  });
  it('en calma puede conservar el último fotograma solo hasta la siguiente orden', () => {
    const j = new Sombras();
    expect(j.enReposo).toBe(false);
    j.calma(true);
    expect(j.enReposo).toBe(true);
    j.andar(1, 0);
    expect(j.enReposo).toBe(false);
    j.andar(0, 0);
    j.accion();
    expect(j.enReposo).toBe(false);
    avanzar(j);
    j.sugerencia();
    expect(j.enReposo).toBe(true);
    j.accion();
    expect(j.enReposo).toBe(false);
    avanzar(j);
    expect(j.comidas).toHaveLength(1);
    expect(j.enReposo).toBe(true);
    j.tocar(j.mapa.inicio.x, j.mapa.inicio.z);
    expect(j.enReposo).toBe(false);
    avanzar(j);
    expect(j.enReposo).toBe(true);
  });
  it('al recuperar, aparece en la última mancha comida o en la grieta siguiente', () => {
    const j = new Sombras(undefined, true);
    ir(j, j.mapa.comida[1]);
    const p = SaveManager.nueva();
    p.jameito = j.guardado;
    SaveManager.guardar(p);
    const copia = new Sombras(SaveManager.cargar()!.jameito, true);
    expect(copia.pos).toEqual(j.mapa.comida[1]);
    ir(copia, j.mapa.comida[0]);
    ir(copia, j.mapa.salida);
    expect(copia.guardado).toEqual({ poza: 1, comidas: [] });
    p.inventario.push(FICHA);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.jameito).toBeUndefined();
  });
  it('descarta posiciones inventadas y bocados repetidos sin perder la partida', () => {
    for (const h of [
      null,
      undefined,
      [],
      { poza: 3, comidas: [] },
      { poza: 0, comidas: [2] },
      { poza: 2, comidas: [3, 3] },
      { poza: 0.5, comidas: [] },
      { poza: 2, comidas: '1' },
    ])
      expect(recuperarHuella(h)).toBeUndefined();
    const p = SaveManager.nueva();
    p.jameito = { poza: -1, comidas: [0] };
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.jameito).toBeUndefined();
    expect(SaveManager.cargar()?.corazones).toBe(3);
  });
});

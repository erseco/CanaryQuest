import { describe, it, expect } from 'vitest';
import {
  GALERIAS,
  SOL,
  ANCHO,
  FONDO,
  cabeSol,
  casillaSol,
  dSol,
  metaSol,
  pistaSol,
  puntoSol,
  recuperarSol,
  rutaSol,
  type HuellaSol,
} from '../src/sistemas/Galerias';
import { SolDeMadera } from '../src/sistemas/SolDeMadera';
import { SaveManager } from '../src/sistemas/SaveManager';

const entrada = (sala: number) => ({ sala, luces: 0, celda: casillaSol(GALERIAS[sala].entrada) });
function esperar(j: SolDeMadera, dt = 0.05) {
  for (let n = 0; n < 100 && (j.disco || j.camino.length); n++) j.actualizar(dt);
}

describe('El sol de madera', () => {
  it('desde cada orilla se puede seguir y la ayuda no propone cruzar un hueco', () => {
    let casos = 0,
      fallos = 0;
    GALERIAS.forEach((s, i) => {
      for (let luces = 0; luces <= metaSol(i); luces++)
        for (let n = 0; n < ANCHO * FONDO; n++) {
          const p = puntoSol(n);
          if (!cabeSol(i, luces, p.x, p.z) || dSol(rutaSol(i, luces, s.entrada, p).at(-1)!, p) > 0.001) continue;
          casos++;
          const ayuda = pistaSol(i, luces, p);
          if (!ayuda) {
            fallos++;
            continue;
          }
          let desde = p;
          for (const hasta of ayuda.camino) {
            for (let k = 0; k <= 50; k++) {
              const t = k / 50;
              if (!cabeSol(i, luces, desde.x + t * (hasta.x - desde.x), desde.z + t * (hasta.z - desde.z))) fallos++;
            }
            desde = hasta;
          }
          if (dSol(desde, ayuda.punto) > 0.001) fallos++;
        }
    });
    expect(casos).toBeGreaterThan(500);
    expect(fallos).toBe(0);
  });
  it('se puede correr al lanzar y el disco vuelve a la mano, también con pocos fotogramas', () => {
    const j = new SolDeMadera();
    j.accion();
    j.mover(-1, 0);
    for (let i = 0; i < 6; i++) j.actualizar(0.25);
    expect(j.luces).toBe(1);
    expect(j.disco).toBeUndefined();
    expect(j.pos.x).toBeLessThan(1);
    expect(cabeSol(j.sala, j.luces, j.pos.x, j.pos.z)).toBe(true);
    expect(j.sonidos.filter(s => s === 'luz')).toHaveLength(1);
  });
  it('la campana azul necesita el regreso y se puede llamar al disco antes de tiempo', () => {
    const j = new SolDeMadera(entrada(1));
    j.accion();
    j.actualizar(0.16);
    j.accion();
    expect(j.disco?.vuelve).toBe(true);
    esperar(j);
    expect(j.luces).toBe(0);
    j.accion();
    j.actualizar(0.21);
    j.actualizar(0.22);
    expect(j.disco?.vuelve).toBe(false);
    expect(j.luces).toBe(0);
    expect(j.aviso).toBe('eco');
    esperar(j);
    expect(j.luces).toBe(1);
  });
  it('no basta con acertar a una campana roja, el disco pasa primero por el fuego', () => {
    const j = new SolDeMadera(entrada(2), true);
    const c = j.datos.campanas[0];
    j.lanzar(c);
    esperar(j);
    expect(j.luces).toBe(0);
    expect(j.aviso).toBe('llama');
    j.ir({ x: 3, z: 4 });
    esperar(j);
    j.lanzar(c);
    esperar(j);
    expect(j.luces).toBe(1);
    expect(j.sonidos.indexOf('brasa')).toBeLessThan(j.sonidos.indexOf('luz'));
  });
  it('tras un empujón se retoma la ruta hasta el brasero y al parar no avanza el tiempo', () => {
    const j = new SolDeMadera(entrada(2));
    j.ir({ x: 3, z: 4 });
    j.actualizar(0.26);
    j.detener();
    const t = j.t;
    j.actualizar(0.254);
    expect(j.t).toBe(t);
    j.detener();
    j.ir({ x: 3, z: 4 });
    esperar(j);
    expect(j.sonidos).toContain('susto');
    expect(j.pos.x).toBeCloseTo(3);
    expect(j.pos.z).toBeCloseTo(4);
    expect(cabeSol(j.sala, j.luces, j.pos.x, j.pos.z)).toBe(true);
  });
  it('los tres escenarios se resuelven sin agilidad y se puede continuar en la sala siguiente', () => {
    for (const dt of [0.05, 0.25]) {
      let h: HuellaSol | undefined;
      for (let i = 0; i < 3; i++) {
        const j = new SolDeMadera(h, true);
        for (let k = 0; k < 16 && !j.salida; k++) {
          j.accion();
          esperar(j, dt);
        }
        expect(j.cantidad).toBe(3);
        expect(j.salida).toBe(true);
        expect(j.fin).toBe(i === 2);
        h = j.guardado;
        if (i < 2) expect(h).toEqual(entrada(i + 1));
      }
    }
  });
  it('rechaza una sala inexistente, vuelve de una losa aislada y respeta el premio', () => {
    for (const h of [
      null,
      {},
      [],
      { sala: 3, luces: 1 },
      { sala: 1.55, luces: 6 },
      { sala: 1, luces: 8 },
      { sala: 1, luces: -1 },
    ])
      expect(recuperarSol(h)).toBeUndefined();
    expect(recuperarSol({ sala: 0, luces: 0, celda: casillaSol(GALERIAS[0].salida) })).toEqual(entrada(0));
    const p = SaveManager.nueva();
    p.disco = { sala: 1, luces: 1, celda: casillaSol({ x: 9, z: 3 }) };
    SaveManager.guardar(p);
    expect(new SolDeMadera(SaveManager.cargar()?.disco).guardado).toEqual(p.disco);
    p.inventario.push(SOL);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.disco).toBeUndefined();
  });
});

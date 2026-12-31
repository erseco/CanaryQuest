import { expect, it } from 'vitest';
import { ARMADURA, Mazmorra, PUERTA, RX, RZ, VIDA } from '../src/sistemas/Mazmorra';

function partida() {
  const j = new Mazmorra();
  j.empezar();
  return j;
}

it('no inicia el combate antes de tiempo y congela los ataques en pausa', () => {
  const j = new Mazmorra();
  j.actualizar(20, 1, 0, true);
  expect(j.tiempo).toBe(0);
  j.empezar();
  j.actualizar(1.48);
  expect(j.enemigos.some(e => e.ataque === 'disparo')).toBe(true);
  j.pausar();
  const antes = JSON.stringify(j);
  j.actualizar(30, 0, 1, true);
  expect(JSON.stringify(j)).toBe(antes);
  j.empezar();
  j.actualizar(35);
  expect(j.estado).toBe('derrota');
  expect(j.heroe.vida).toBe(0);
  j.empezar();
  expect(j.estado).toBe('derrota');
});

it('limita el desplazamiento diagonal y la esquiva, incluso junto al borde', () => {
  const j = partida();
  j.rodar(1, -1);
  j.actualizar(.22);
  const recarga = j.recarga;
  j.rodar(-1, 0);
  expect(j.recarga).toBe(recarga);
  j.actualizar(2, 1, -1);
  expect(j.heroe.x).toBeGreaterThan(0);
  expect(Math.hypot(j.heroe.x / RX, j.heroe.z / RZ)).toBeLessThan(1);
});

it.each(['hoja', 'pica', 'honda'] as const)('resuelve el área real del arma y respeta su recarga al cambiar de %s', arma => {
  const j = partida();
  j.elegir(arma);
  for (const [i, e] of j.enemigos.entries()) {
    e.x = i === 1 ? 1.53 : 0;
    e.z = j.heroe.z - [1.12, .91, 2.75][i];
    e.espera = 4;
  }
  j.actualizar(.01, 0, 0, true);
  const impactos = () => j.enemigos.map(e => e.vida < ARMADURA[e.tipo].vida);
  if (arma === 'hoja') expect(impactos()).toEqual([true, true, false]);
  if (arma === 'pica') expect(impactos()).toEqual([true, false, true]);
  if (arma === 'honda') {
    expect(impactos()).toEqual([false, false, false]);
    expect(j.proyectiles).toHaveLength(1);
    j.actualizar(.1);
    expect(impactos()).toEqual([true, false, false]);
  }
  const vida = j.enemigos.map(e => e.vida);
  j.elegir(arma === 'hoja' ? 'honda' : 'hoja');
  j.actualizar(.12, 0, 0, true);
  expect(j.enemigos.map(e => e.vida)).toEqual(vida);
  expect(j.proyectiles).toHaveLength(0);
});

it('permite fijar un blanco y cancelar la persecución al tocar otro lugar', () => {
  const j = partida();
  j.fijar(j.enemigos[0]);
  j.actualizar(.2);
  expect(j.heroe.x).toBeLessThan(0);
  j.ir({ x: 2, z: 2 });
  j.actualizar(.4);
  expect(j.heroe.x).toBeGreaterThan(0);
  expect(j.objetivo).toBeUndefined();
  j.ir(PUERTA);
  j.actualizar(2);
  expect(j.camara).toBe(0);
});

it('los avisos dan tiempo a esquivar el mordisco', () => {
  const j = partida();
  const e = j.enemigos[0];
  e.x = 0;
  e.z = j.heroe.z - 1;
  e.espera = 0;
  j.actualizar(.5);
  expect(e.ataque).toBe('mordisco');
  expect(j.heroe.vida).toBe(VIDA);
  j.rodar(1, 0);
  j.actualizar(.3);
  expect(j.heroe.vida).toBe(VIDA);
});

it('recorre las tres cámaras, cruza el portal y derrota las dos fases del guardián', () => {
  const j = partida();
  const tipos = new Set<string>(), ataques = new Set<string>();
  let furia = false;
  j.elegir('honda');
  for (let i = 0; i < 1600 && j.estado === 'juego'; i++) {
    for (const e of j.enemigos) {
      tipos.add(e.tipo);
      if (e.ataque) ataques.add(e.ataque);
    }
    furia ||= j.furia;
    if (j.despejada) {
      expect(j.proyectiles).toHaveLength(0);
      j.ir(PUERTA);
      j.actualizar(.05);
    } else j.actualizar(.05, Math.cos(j.tiempo), -Math.sin(j.tiempo), true);
  }
  expect(tipos).toEqual(new Set(Object.keys(ARMADURA)));
  expect(ataques).toContain('carga');
  expect(ataques).toContain('estallido');
  expect(furia).toBe(true);
  expect(j.camara).toBe(2);
  expect(j.estado).toBe('victoria');
  expect(j.enemigos).toHaveLength(0);
});

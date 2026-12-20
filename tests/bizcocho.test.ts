import { describe, expect, it } from 'vitest';
import { Group } from 'three';
import { crearBizcocho, crearChispa } from '../src/puerto/chispa';
import { crearGatito } from '../src/puerto/sitios/gatito';
import { desmontarPiezas } from '../src/puerto/piezas';
import { SaveManager } from '../src/sistemas/SaveManager';
import { avanzarGato, caminoGato, CESTA, esperarAlGato, REFUGIOS, ULTIMO } from '../src/sistemas/Bizcocho';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const id = 'risco-san-nicolas';

describe('El camino de Bizcocho', () => {
  it('el gatito del Risco pasa de la cesta al camino sin duplicarse', () => {
    const partida = SaveManager.nueva(), viajero = new Group();
    const modelo = crearGatito();
    modelo.gato.position.set(CESTA.x, 0.235, CESTA.z);
    const companero = crearBizcocho(id, partida, modelo);
    companero.actualizar(viajero, undefined, 0, 0.05, false);
    expect(companero.grupo).toBe(modelo.gato);
    expect(companero.grupo.position.x).toBe(CESTA.x);
    partida.bizcocho = true;
    viajero.position.set(5, 5, 40);
    companero.actualizar(viajero, undefined, 1, 0.05, true);
    expect(companero.grupo.position.distanceTo(viajero.position)).toBeLessThan(1.1);
    desmontarPiezas(companero.grupo);
  });

  it('en otros pueblos sigue a Chispa o al viajero y pueden descansar por separado', () => {
    const p = SaveManager.nueva(), viajero = new Group();
    p.chispa = p.bizcocho = true;
    const perro = crearChispa('frontera', p), gato = crearBizcocho('frontera', p);
    function andar(i: number) {
      const a = 7.25 - 0.105 * i;
      viajero.position.set(a, alturaPaseo(a, 0.64, 'frontera'), 0.64);
      perro.actualizar(viajero, undefined, i / 30, 1 / 30, false);
      gato.actualizar(viajero, undefined, i / 30, 1 / 30, false, perro.grupo);
      const { x, z } = gato.grupo.position;
      expect(transitable(x, z, 'frontera')).toBe(true);
      expect(gato.grupo.position.y).toBeCloseTo(alturaPaseo(x, z, 'frontera'));
    }
    for (let i = 0; i <= 23; i++) andar(i);
    expect(gato.grupo.position.distanceTo(perro.grupo.position)).toBeGreaterThan(0.6);
    expect(gato.grupo.position.x).toBeGreaterThan(perro.grupo.position.x);
    p.chispa = false;
    andar(24);
    expect(perro.grupo.visible).toBe(false);
    expect(gato.grupo.visible).toBe(true);
    expect(gato.grupo.position.distanceTo(viajero.position)).toBeLessThan(1.2);
    p.bizcocho = false;
    p.chispa = true;
    andar(25);
    expect(gato.grupo.visible).toBe(false);
    expect(perro.grupo.visible).toBe(true);
    desmontarPiezas(perro.grupo);
    desmontarPiezas(gato.grupo);
  });

  it('solo se acerca cuando le das tiempo y puedes volver a intentarlo sin reiniciar', () => {
    for (const hz of [20, 60, 120]) {
      let confianza = 0;
      for (let i = 0; i < hz; i++) confianza = esperarAlGato(confianza, 1, 3.8 / hz, 1 / hz);
      expect(confianza).toBe(0);
      for (let i = 0; i < hz / 2; i++) confianza = esperarAlGato(confianza, 1, 0, 1 / hz);
      expect(confianza).toBeCloseTo(0.54);
      expect(esperarAlGato(confianza, 2.5, 0, 1 / hz)).toBe(0);
      for (let i = 0; i < hz; i++) confianza = esperarAlGato(confianza, 1.4, 0, 1 / hz);
      expect(confianza).toBe(1);
    }
  });

  it('pasa por los rellanos sin recortar por fachadas ni perder distancia en las esquinas', () => {
    let n = 0;
    for (let i = 0; i <= ULTIMO; i++) {
      const cola = caminoGato(i);
      if (i === ULTIMO) expect(cola.pop()).toEqual(CESTA); // El salto final entra en la cesta.
      const { x, z } = REFUGIOS[i];
      const pos = { x, z };
      const destino = cola.at(-1)!;
      let desvio = 0;
      while (cola.length && n < 8000) {
        const { recorrido, giro } = avanzarGato(pos, cola, 0.037);
        if (!transitable(pos.x, pos.z, id)) throw Error(JSON.stringify(pos));
        if (!Number.isFinite(giro)) throw Error('Giro sin rumbo');
        if (cola.length) desvio = Math.max(desvio, Math.abs(recorrido - 0.037));
        n++;
      }
      expect(cola).toHaveLength(0);
      expect(desvio).toBeLessThan(1e-8);
      expect(pos).toMatchObject({ x: destino.x, z: destino.z });
    }
    expect(n).toBeGreaterThan(3000);
  });

  it('al retomar una partida se alcanza cada lugar de espera desde la avenida', () => {
    let anterior = inicio(id);
    for (const { espera, x, z } of [...REFUGIOS, CESTA]) {
      expect(Math.hypot(x - espera.x, z - espera.z)).toBeLessThan(1.94);
      expect(rutaPuerto(inicio(id), espera, id).at(-1)).toEqual(espera);
      expect(rutaPuerto(anterior, espera, id).at(-1)).toEqual(espera);
      anterior = espera;
    }
    expect(transitable(CESTA.x, CESTA.z, id)).toBe(false);
  });
});

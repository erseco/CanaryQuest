import { describe, expect, it } from 'vitest';
import { PartidaDomino, MESAS, avanceDomino, restaurarDomino, izquierda, derecha, puntos } from '../src/sistemas/Domino';
import { PUEBLOS } from '../src/data/pueblos';
import { PINAR } from '../src/data/dialogos';
import { alturaPaseo, rutaPuerto, inicio, umbral, transitable, juntoALaMesa, sueloInterior } from '../src/puerto/paseo';
import { PLAZA } from '../src/puerto/sitios/pinar-plano';

describe('El dominó del Mentidero', () => {
  it('permite jugar la blanca doble, rechaza un pase ilegal y no juega fichas de Tino', () => {
    const j = new PartidaDomino(2);
    expect(j.jugar()).toEqual([]);
    expect(j.jugar({ id: 26, lado: 1 })).toEqual([]);
    expect(j.jugar({ id: 0, lado: -1 })).toEqual([]);
    expect(j.jugadas).toEqual([]);
    expect(j.jugar({ id: 6, lado: -1 })[0].ficha).toEqual({ id: 6, a: 0, b: 6 });
    expect(j.opciones()).toContainEqual({ id: 0, lado: -1 });
    expect(j.jugar({ id: 0, lado: -1 })[0].ficha?.id).toBe(0);
    expect(j.jugadas).toEqual([-7, -1]);
    expect(restaurarDomino(j.guardar())).toEqual(j);
  });
  it('descarta datos inválidos y conserva lo que sí se puede reproducir', () => {
    for (const d of [null, 1, [1], { mesa: -1 }, { mesa: MESAS.length }, { mesa: 1.5 }]) expect(avanceDomino(d)).toBeUndefined();
    for (const n of [67, NaN, '2', -47.4, undefined, -47])
      expect(avanceDomino({ mesa: 0, jugadas: [-47, n, 26] })).toEqual({ mesa: 0, jugadas: [-47] });
    expect(avanceDomino({ mesa: 1, jugadas: {} })).toEqual({ mesa: 1, jugadas: [] });
  });
  it('ofrece una salida ganadora en cada mano sin cambiar la mesa al pedir la pista', () => {
    for (let n = 0; n < MESAS.length; n++) {
      const j = new PartidaDomino(n);
      for (let k = 0; k < 12 && !j.resultado; k++) {
        const s = j.guardar(),
          a = j.pista();
        expect(j.guardar()).toEqual(s);
        expect(j.jugar(a).length).toBeGreaterThan(0);
        expect(restaurarDomino(j.guardar())).toEqual(j);
      }
      expect(j.resultado).toBe('viajero');
      expect(j.jugar()).toEqual([]);
      expect(j.opciones('tino')).toEqual([]);
    }
  });
  it('todos los caminos conservan las 13 fichas y cierran por puntos solo si nadie puede seguir', () => {
    let tablas = 0,
      pases = 0;
    for (let n = 0; n < MESAS.length; n++) {
      const resultados = new Set<string>();
      const visitar = (j: PartidaDomino) => {
        if (j.jugadas.length > 12) throw new Error('Partida sin término');
        const ids = [...j.viajero, ...j.tino, ...j.cadena.map(f => f.id)];
        if (new Set(ids).size !== 13 || ids.length !== 13) throw new Error('Ficha duplicada o extraviada');
        for (const id of ids) if (izquierda(id) > derecha(id) || derecha(id) > 6) throw new Error('Puntos imposibles');
        for (let i = 1; i < j.cadena.length; i++) if (j.cadena[i - 1].b !== j.cadena[i].a) throw new Error('Puntas distintas');
        if (j.resultado) {
          resultados.add(j.resultado);
          if (j.cierre) {
            for (const id of [...j.viajero, ...j.tino])
              if ([izquierda(id), derecha(id)].some(p => p === j.inicio || p === j.fin)) throw new Error('Cierre prematuro');
            const d = puntos(j.viajero) - puntos(j.tino);
            expect(j.resultado).toBe(d === 0 ? 'tablas' : d > 0 ? 'tino' : 'viajero');
            if (!d) tablas++;
          } else expect(j.resultado).toBe(j.tino.length ? 'viajero' : 'tino');
          return;
        }
        const opciones = j.opciones();
        if (!opciones.length) {
          pases++;
          expect(j.jugar()[0].ficha).toBeUndefined();
          visitar(j);
          return;
        }
        for (const op of opciones) {
          const copia = restaurarDomino(j.guardar());
          if (!copia.jugar(op).length) throw new Error('Jugada legal rechazada');
          visitar(copia);
        }
      };
      visitar(new PartidaDomino(n));
      expect(resultados.has('viajero') && resultados.has('tino')).toBe(true);
    }
    expect(tablas).toBeGreaterThan(0);
    expect(pases).toBeGreaterThan(0);
  });
  it('se llega desde la plaza, hay paso entre Tino y las fichas y se sale a la misma cota', () => {
    const p = 'el-pinar';
    const bar = PUEBLOS[p].casas.find(c => c.nombre === PINAR.bar.nombre)!;
    const puerta = umbral(bar);
    expect(rutaPuerto(inicio(p), puerta, p).at(-1)).toEqual(puerta);
    expect(transitable(puerta.x, puerta.z, p)).toBe(true);
    expect(alturaPaseo(puerta.x, puerta.z, p)).toBe(PLAZA);
    expect(sueloInterior(-2.39, -0.15, bar)).toBe(false);
    expect(sueloInterior(2.276, 0.33, bar)).toBe(false);
    expect(sueloInterior(0.74, 0.33, bar) && juntoALaMesa(0.74, 0.33, bar)).toBe(true);
    for (let z = -2; z < 2.8; z += 0.125) expect(sueloInterior(0, z, bar)).toBe(true);
  });
});

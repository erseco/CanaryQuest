import { describe, expect, it } from 'vitest';
import { Vector3, Group } from 'three';
import {
  ABRIR,
  PAGINAS,
  PaseoDePapel,
  avanzar,
  comienzo,
  guardarLectura,
  lecturaValida,
  pasear,
  pasos,
  pista,
  recogida,
  resolver,
  rueda,
  tendido,
  type Lectura,
  type Resultado,
} from '../src/sistemas/Libro';
import { BORDE, NORMAL, VERTICAL, caminos, punto } from '../src/puerto/libro/caminos';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('El libro de las cuestas', () => {
  it('solo camina por pasos tendidos y deja decidir cuándo girar', () => {
    const j = comienzo();
    expect(pasear(j, 4)).toEqual([9, 5, 4]);
    expect(pasear(j, 3)).toBeUndefined();
    expect(avanzar(j, 0)).toBe(j);
    expect(avanzar(j, ABRIR)).toBe(j);
    const sol = avanzar(j, 9);
    expect(pasos(sol)).toEqual([8, 5]);
    const cambio = avanzar(sol, ABRIR);
    expect(pasos(cambio)).toEqual([8, 10]);
    expect(avanzar(cambio, ABRIR)).toEqual(sol);
    const bajoElArco = pasear(cambio, 3)!.reduce(avanzar, cambio);
    expect(recogida(bajoElArco)).toBe(false);
    expect(pasos(bajoElArco)).toEqual([7]);
  });

  it('ofrece una salida desde cada estado alcanzable, incluso tras volver al principio con la pluma', () => {
    let n = 0;
    for (let pagina = 0; pagina < PAGINAS.length; pagina++) {
      const cola = [comienzo(pagina)],
        vistos = new Set<string>();
      while (cola.length) {
        const j = cola.shift()!;
        const clave = JSON.stringify(j);
        if (vistos.has(clave) || recogida(j)) continue;
        vistos.add(clave);
        expect(lecturaValida(j)).toEqual(j);
        const opciones = pasos(j);
        if (rueda(j)) opciones.push(ABRIR);
        for (const destino of opciones) cola.push(avanzar(j, destino));
        let estado = j;
        for (let k = 0; k < 30 && !recogida(estado); k++) {
          const indicacion = pista(estado);
          expect(indicacion.length).toBeGreaterThan(0);
          if (indicacion[0] === ABRIR) expect(indicacion).toHaveLength(1);
          else expect(pasear(estado, indicacion[indicacion.length - 1])).toEqual(indicacion);
          estado = indicacion.reduce(avanzar, estado);
        }
        expect(recogida(estado)).toBe(true);
        expect(guardarLectura(estado)).toEqual(pagina === 2 ? undefined : comienzo(pagina + 1));
      }
      n += vistos.size;
    }
    expect(n).toBe(116);
  });

  it('confirma cada paso al apoyar la pieza y permite cortar el paseo', () => {
    const j = new PaseoDePapel(),
      pasos: number[] = [];
    const confirmar = (e: Lectura) => pasos.push(e.lugar);
    expect(j.ir(4)).toBe(true);
    j.andar(0.405, false, confirmar);
    expect(j.j).toEqual(comienzo());
    expect(j.ir(9)).toBe(false);
    expect(j.girar()).toBe(false);
    j.andar(0.43, false, confirmar);
    expect(pasos).toEqual([9, 5]);
    const reabierto = new PaseoDePapel(guardarLectura(j.j));
    expect(reabierto.moviendo).toBe(false);
    expect(reabierto.j).toEqual({ ...comienzo(), lugar: 5 });
    j.reiniciar();
    j.andar(2, false, confirmar);
    expect(j.j).toEqual(comienzo());
    expect(pasos).toEqual([9, 5]);
  });

  it('entrega tres plumas y pasa de página a distintos ritmos o con movimiento reducido', () => {
    for (const hz of [0, 20, 60, 144]) {
      const juego = new PaseoDePapel(),
        entregas: Resultado[] = [];
      const confirmar = (_: Lectura, r: Resultado) => {
        if (!['giro', 'paso'].includes(r)) entregas.push(r);
      };
      for (let pagina = 0; pagina < 3; pagina++) {
        expect(juego.pasar()).toBe(false);
        for (const d of resolver(juego.j)) {
          expect(d === ABRIR ? juego.girar() : juego.ir(d)).toBe(true);
          for (let i = 0; i <= hz && juego.moviendo; i++) juego.andar(hz ? 1 / hz : 0, !hz, confirmar);
          expect(juego.moviendo).toBe(false);
        }
        expect(recogida(juego.j)).toBe(true);
        expect(juego.ir(PAGINAS[pagina].comienzo)).toBe(false);
        expect(juego.pasar()).toBe(pagina < 2);
      }
      expect(entregas).toEqual(['pluma', 'pagina', 'pluma', 'pagina', 'pluma', 'fin']);
    }
  });

  it('encaja ambos bordes cuando la lógica permite el paso, también en pendiente', () => {
    for (const separacion of [NORMAL, VERTICAL])
      for (let k = 0; k < PAGINAS.length; k++) {
        const calles = caminos(k, separacion);
        const ejes = calles.grupo.children.filter(o => o instanceof Group && o.children[0] instanceof Group);
        const juego = new PaseoDePapel(comienzo(k));
        for (let v = 0; v < 4; v++) {
          juego.j.vueltas = v;
          calles.actualizar(juego);
          calles.grupo.updateMatrixWorld(true);
          PAGINAS[k].caminos.forEach((c, i) => {
            const a = punto(k, c[0], separacion),
              b = punto(k, c[1], separacion);
            const u = Math.hypot(Math.hypot(b.x - a.x, b.z - a.z) - BORDE * 2, b.y - a.y) / 2;
            const punta = (n: number) => {
              const ala = ejes[2 * i + n].children[0];
              const extra = ala.children.find(o => o instanceof Group);
              return (extra ?? ala).localToWorld(new Vector3(0, 0, extra ? u / 2 : u));
            };
            const distancia = punta(0).distanceTo(punta(1));
            if (tendido(c, v)) expect(distancia).toBeLessThan(1e-8);
            else expect(distancia).toBeGreaterThan(0.3);
          });
        }
        desmontarPiezas(calles.grupo);
      }
  });
});

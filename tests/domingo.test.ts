import { describe, it, expect, vi } from 'vitest';
import { Domingo } from '../src/sistemas/Domingo';
import { CAJA_SARO, DOMINGOS, PASEO, posicion, RONDAS, marcaDomingo } from '../src/sistemas/TablasDomingo';
import { SaveManager } from '../src/sistemas/SaveManager';
import { teatroDeSaro } from '../src/puerto/teror/caja/maqueta';

function avanzar(j: Domingo, segundos: number) {
  for (let i = 0; i < Math.round(60 * segundos); i++) j.actualizar(1 / 60);
}

function saltar(j: Domingo, x: number, espera = 0) {
  avanzar(j, espera);
  j.ir(x);
  j.accion();
  for (let i = 0; i < 120; i++) {
    j.actualizar(1 / 60);
    if (j.apoyo >= 0) return;
  }
  throw Error('Dos segundos sin tocar suelo');
}

describe('Domingo de cuerda', () => {
  it('atraviesa la caja al subir, aterriza y salta más alto en un toldo', () => {
    const j = new Domingo();
    j.ir(-3.25);
    j.accion();
    avanzar(j, 0.35);
    expect(j.y).toBeGreaterThan(j.datos.tablas[1].y);
    expect(j.apoyo).toBe(-1);
    expect(j.sonidos).not.toContain('tierra');
    avanzar(j, 0.34);
    expect(j.apoyo).toBe(1);
    expect(j.y).toBe(j.datos.tablas[1].y);
    expect(j.guardado).toEqual({ ronda: 0, piezas: 1 });
    saltar(j, -0.59);
    expect(j.resorte).toBe(true);
    expect(j.cantidad).toBe(2);
    j.accion();
    avanzar(j, 0.56);
    expect(j.sonidos).toContain('lona');
    expect(j.y).toBeGreaterThan(5);
    expect(j.salto).toBeCloseTo(0.5, 1);
  });

  it('acepta un salto justo después del borde y rechaza el salto en el vacío', () => {
    for (const tarde of [false, true]) {
      const j = new Domingo();
      saltar(j, -3.25);
      j.mover(1);
      avanzar(j, tarde ? 0.35 : 0.23);
      j.mover(0);
      expect(j.apoyo).toBe(-1);
      const antes = j.y;
      j.accion();
      avanzar(j, 0.05);
      expect(j.y > antes).toBe(!tarde);
    }
  });

  it('reserva un salto antes de pisar y descarta los pulsos demasiado anticipados', () => {
    for (const pronto of [false, true]) {
      const j = new Domingo();
      j.accion();
      avanzar(j, pronto ? 0.2 : 0.7);
      j.accion();
      avanzar(j, pronto ? 0.69 : 0.19);
      expect(j.sonidos.filter(x => x === 'salto')).toHaveLength(pronto ? 1 : 2);
      expect(j.apoyo).toBe(pronto ? 0 : -1);
    }
  });

  it('se desplaza con la tabla, se queda quieto en pausa y conserva el pan al volver al suelo', () => {
    const j = new Domingo({ ronda: 1, piezas: 0 });
    saltar(j, 4.19);
    expect(j.apoyo).toBe(1);
    const relativo = () => j.x - posicion(j.datos.tablas[1], j.t);
    const x = relativo(),
      antes = j.x;
    avanzar(j, 2);
    expect(j.x).not.toBeCloseTo(antes);
    expect(relativo()).toBeCloseTo(x, 7);
    j.pausar();
    const t = j.t;
    j.mover(1);
    j.accion();
    j.volver();
    avanzar(j, 5);
    expect(j.t).toBe(t);
    expect(j.apoyo).toBe(1);
    j.pausar();
    j.volver();
    expect(j.apoyo).toBe(0);
    expect(j.x).toBe(j.datos.inicio);
    expect(j.guardado).toEqual({ ronda: 1, piezas: 1 });
    expect(j.sonidos).toHaveLength(0);
  });

  it('las cuatro escenas se superan a mano, incluida la feria nocturna', () => {
    const rutas: [number, number?][][] = [
      [[-3.25], [-0.59], [4.32, 0.19]],
      [[4.19], [-0.1, 1.94], [0.11, 0.29], [-4.04, 0.21]],
      [[1.86], [4.222], [3.887, 0.2], [0.79, 0.156], [-4.84, 1.24]],
      [[3.22], [2.874, 0.244], [-2.187, 0.456], [-4.35], [-4.54, 0.21]],
    ];
    for (const [ronda, ruta] of rutas.entries()) {
      const j = new Domingo({ ronda, piezas: 0 }, ronda === RONDAS);
      for (const [x, t] of ruta) if (!j.salida) saltar(j, x, t);
      avanzar(j, 0.57);
      expect(j.salida).toBe(true);
      expect(j.fin).toBe(ronda >= RONDAS - 1);
      expect(j.guardado).toEqual(j.fin ? undefined : { ronda: ronda + 1, piezas: 0 });
      expect(j.sonidos.filter(x => x === 'fiesta')).toHaveLength(1);
      expect(j.sonidos.filter(x => ['primer', 'segundo', 'ultimo'].includes(x))).toEqual(['primer', 'segundo', 'ultimo']);
    }
  });

  it('permite continuar por pasos con cualquier combinación de piezas y a distintas velocidades de pantalla', () => {
    for (const fps of [10, 30, 60, 144]) {
      for (let ronda = 0; ronda < DOMINGOS.length; ronda++) {
        for (let piezas = 0; piezas < (ronda === RONDAS ? 1 : 7); piezas++) {
          const j = new Domingo({ ronda, piezas }, ronda === RONDAS, true);
          for (let k = 0; k < j.datos.ruta.length && !j.salida; k++) {
            avanzar(j, (piezas + 0.47 * k) / 3);
            j.accion();
            for (let i = 0; i < fps * 8 && j.paso; i++) j.actualizar(1 / fps);
            expect(j.paso).toBeUndefined();
            expect(Math.abs(j.x)).toBeLessThanOrEqual(PASEO);
            expect(j.piezas & piezas).toBe(piezas);
          }
          expect(j.salida).toBe(true);
        }
      }
    }
  });

  it('una pausa a mitad del paso permite reanudarlo o retomar el control manual', () => {
    const j = new Domingo(undefined, false, true);
    j.accion();
    avanzar(j, 0.15);
    j.pausar();
    const y = j.y;
    avanzar(j, 1);
    expect(j.y).toBe(y);
    j.pausar();
    avanzar(j, 1);
    expect(j.apoyo).toBe(1);
    j.accion();
    avanzar(j, 0.2);
    j.ayudar();
    expect(j.paso).toBeUndefined();
    j.mover(-1);
    avanzar(j, 2);
    expect(j.x).toBe(-PASEO);
    expect(j.apoyo).toBe(0);
    j.ayudar();
    expect(j.cantidad).toBe(1);
    expect(j.pista).toEqual(j.datos.ruta[0]);
  });

  it('no acepta rondas extra, fracciones, máscaras completas ni números extraños', () => {
    for (const dato of [
      null,
      {},
      '3',
      { ronda: -1, piezas: 6 },
      { ronda: 3, piezas: 1 },
      { ronda: 1, piezas: 7 },
      { ronda: 0, piezas: -1 },
      { ronda: 1, piezas: 1.75 },
      { ronda: NaN, piezas: 3 },
    ])
      expect(marcaDomingo(dato)).toBeUndefined();
    const j = new Domingo();
    j.ir(Infinity);
    j.actualizar(NaN);
    j.actualizar(-2);
    expect(j.t).toBe(0);
    expect(j.x).toBe(j.datos.inicio);
  });

  it('admite partidas antiguas, carga las piezas y retira la marca al entregar la caja', () => {
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.domingo).toBeUndefined();
      p.domingo = { ronda: 2, piezas: 7 };
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.domingo).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).not.toContain(CAJA_SARO);
      p.domingo = { ronda: 2, piezas: 5 };
      SaveManager.guardar(p);
      const j = new Domingo(SaveManager.cargar()?.domingo);
      expect(j.cantidad).toBe(2);
      expect(j.tiene(1)).toBe(false);
      p.inventario.push(CAJA_SARO);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.domingo).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toContain(CAJA_SARO);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reproyecta las tres naranjas después de girar la pantalla y libera la maqueta', () => {
    const j = new Domingo(),
      m = teatroDeSaro(j);
    for (const [i, [w, h, ancho, alto, espera]] of [
      [320, 568, 294, 310, 0.73],
      [844, 390, 578, 366, 0.8],
      [1000, 700, 932, 470, 1.35],
    ].entries()) {
      const marco = { x: ancho / 2 + 12, y: alto / 2 + 10, w: ancho, h: alto };
      m.presentar(0, w, h, marco, true);
      const pos = m.escena
        .getObjectByName('encargo-' + i)!
        .position.clone()
        .project(m.camara);
      const u = Math.round(((1 + pos.x) * w) / 2),
        v = Math.round(((1 - pos.y) * h) / 2);
      expect(Math.abs(u - marco.x)).toBeLessThan(ancho / 2);
      expect(Math.abs(v - marco.y)).toBeLessThan(alto / 2);
      m.tocar(u, v);
      avanzar(j, espera);
      expect(j.cantidad).toBe(i + 1);
    }
    m.destruir();
    expect(m.escena.children).toHaveLength(0);
  });
});

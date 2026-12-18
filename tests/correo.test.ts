import { describe, expect, it } from 'vitest';
import { Correo, FONDEADERO, muesca, ORDENES, ordenesCumplidas, PASO_MANDO, VUELTAS } from '../src/sistemas/Correo';

describe('El correíllo frente a Las Puntas', () => {
  it('resuelve las siete muescas y deja libre el centro del dial', () => {
    for (let i = -3; i <= 3; i++) {
      const a = i * PASO_MANDO;
      for (const r of [0.43, 0.79, 1.24])
        expect(muesca(r * Math.sin(a), -r * Math.cos(a))).toBe(i);
    }
    for (const [x, y] of [[0, 0], [1.32, 0.4], [0, -4], [NaN, 0]]) expect(muesca(x, y)).toBeUndefined();
  });

  it('pasar por debajo del eje no selecciona toda máquina, pero admite el borde de la esfera', () => {
    for (const x of [0, -0.01, 0.01, -0.16, 0.16])
      for (let fila = 0; fila < 40; fila++) expect(muesca(x, fila / 100)).toBeUndefined();
    for (const lado of [-1, 1]) {
      expect(muesca(lado * 0.42, 0.1)).toBe(lado * 3);
      expect(muesca(lado * 0.42, 0.13)).toBeUndefined();
      expect(muesca(lado, 0.23)).toBe(lado * 3);
    }
  });

  it('mover la palanca no da la orden hasta responder y no guarda un tramo a medias', () => {
    const j = new Correo(0);
    j.seleccionar(3);
    j.avanzar(1);
    expect(j.s).toBe(0);
    j.accion();
    for (let i = 0; i < 22; i++) j.avanzar(0.1);
    expect(j.s).toBeGreaterThan(0);
    expect(j.cumplidas).toBe(0);
    expect(j.pidiendo).toBe(true);
    expect(j.orden).toBe(2);
    j.accion();
    expect(j.coincide).toBe(true);
    j.accion();
    j.tranquilo = true;
    const s = j.s;
    for (let i = 0; i < 16; i++) j.avanzar(0.1);
    expect(j.cumplidas).toBe(1);
    expect(j.s).toBeGreaterThan(s);
    expect(j.fase).toBe('marcha');
    expect(j.seguidas).toBe(1);
    for (let i = 0; i < 38; i++) j.avanzar(0.1);
    expect(j.fase).toBe('orden');
    expect(j.orden).toBe(1);
    expect(j.cumplidas).toBe(2);
  });

  it('al perder el foco conserva el anticipo, la palanca, los tiempos y la posición', () => {
    const j = new Correo(2);
    j.seleccionar(1);
    j.accion();
    for (let i = 0; i < 22; i++) j.avanzar(0.1);
    j.girar(-1);
    j.pausa();
    const antes = JSON.stringify(j);
    j.seleccionar(3);
    j.avanzar(0.1);
    j.girar(-1);
    expect(JSON.stringify(j)).toBe(antes);
    j.accion();
    expect(j.palanca).toBe(0);
    expect(j.orden).toBe(-1);
    expect(j.pidiendo).toBe(true);
    j.tranquilo = true;
    j.avanzar(0.1);
    expect(j.orden).toBe(-1);
  });

  it('al meter atrás primero frena por inercia y luego retrocede', () => {
    const j = new Correo(3, true);
    const s = j.s;
    j.seleccionar(-1);
    j.accion();
    j.avanzar(0.1);
    expect(j.velocidad).toBeGreaterThan(0);
    expect(j.s).toBeGreaterThan(s);
    for (let i = 0; i < 23; i++) j.avanzar(0.1);
    expect(j.velocidad).toBeLessThan(0);
    const antes = j.s;
    j.avanzar(0.1);
    expect(j.s).toBeLessThan(antes);
  });

  it('se puede acertar en marcha o esperar sin límite y seguir con una sola tecla', () => {
    for (const fps of [20, 60, 120]) for (const rapido of [false, true]) {
      const j = new Correo(0);
      let intentos = 0;
      while (j.fase !== 'ancla' && intentos++ < 37 * fps) {
        if (j.pidiendo && (rapido || j.fase === 'orden')) j.accion();
        const s = j.s;
        j.avanzar(1 / fps);
        if (Math.abs(j.s - s) > 5 / fps) throw new Error('Salto de posición entre tramos');
      }
      expect(j.cumplidas).toBe(5);
      expect(j.seguidas).toBe(rapido ? 4 : 0);
      expect(j.s).toBeCloseTo(FONDEADERO);
      expect(j.llegada).toBe(0);
      for (let i = 0; i < VUELTAS + 2; i++) j.accion();
      expect(j.vueltas).toBe(VUELTAS);
      for (let i = 0; i < fps * 2; i++) j.avanzar(1 / fps);
      expect(j.fase).toBe('encuentro');
      expect(j.llegada).toBeLessThan(1);
      for (let i = 0; i < fps * 4; i++) j.avanzar(1 / fps);
      expect(j.fase).toBe('fin');
    }
  });

  it('con movimiento reducido deja decidir cada orden y termina cada paso sin esperas', () => {
    for (let i = 0; i <= ORDENES.length; i++) {
      const j = new Correo(i, true);
      for (let n = 0; n < 28 && j.fase !== 'fin'; n++) {
        j.accion();
        j.avanzar(0, true);
      }
      expect(j.fase).toBe('fin');
      expect(j.cumplidas).toBe(ORDENES.length);
      expect(j.cadena).toBe(VUELTAS);
    }
  });

  it('descarta partidas incompletas o incompatibles sin aceptar un fotograma inválido', () => {
    for (const n of [undefined, '5', 1.5, 6, -1, NaN, {}]) expect(ordenesCumplidas(n)).toBe(0);
    const j = new Correo(1);
    j.seleccionar(NaN);
    j.seleccionar(0.11);
    j.avanzar(NaN);
    expect(j).toEqual(new Correo(1));
  });
});

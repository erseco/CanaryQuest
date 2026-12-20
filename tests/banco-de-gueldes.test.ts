import { describe, it, expect } from 'vitest';
import { Vector3 } from 'three';
import { BancoDeGueldes, ANCHO_AGUA, bocas, BAJONES, JUNTO, ABIERTO } from '../src/sistemas/BancoDeGueldes';
import { MOVIL_CALMAS, tramoGueldes } from '../src/sistemas/EscamaTacoron';
import { SaveManager } from '../src/sistemas/SaveManager';
import { seguirBanco } from '../src/puerto/tacoron/banco/camara';
import { agua, VIDRIOS } from '../src/puerto/tacoron/banco/sonido';
import { movil } from '../src/puerto/tacoron/banco/movil';

function nadar(j: BancoDeGueldes, s = 4) {
  for (let i = 0; i < Math.round(30 * s); i++) j.actualizar(1 / 30);
}
describe('Dos cintas de plata en Tacorón', () => {
  it('espera antes del bajón y deja corregir la dirección y la formación por separado', () => {
    const j = new BancoDeGueldes(0, false);
    j.accion();
    j.accion();
    j.apuntar(j.siguiente.x);
    nadar(j);
    expect(j.orden).toBe('juntar');
    expect(j.hueco).toBeCloseTo(ABIERTO);
    expect(j.espera).toBe(true);
    expect(j.distancia).toBeGreaterThan(1.56);
    const s = j.s;
    j.apuntar(3);
    nadar(j, 1);
    j.accion();
    nadar(j);
    expect(j.s).toBe(s);
    expect(j.hueco).toBeCloseTo(JUNTO);
    expect(j.orden).toBe('izquierda');
    expect(j.olas.filter(x => x === 'susto')).toHaveLength(1);
    j.apuntar(j.siguiente.x);
    nadar(j, 1.58);
    expect(j.cruzando).toBe(true);
    j.accion();
    expect(j.abrir).toBe(false);
    nadar(j, 1);
    expect(j.paso).toBe(1);
    expect(j.s - j.canales[0].s).toBeGreaterThan(1.54);
    expect(j.orden).toBe('abrir');
  });
  it('encadena las tres corrientes a distintos ritmos con timón y con toques', () => {
    for (const fps of [16, 30, 60, 144]) {
      for (const conToque of [false, true]) {
        const j = new BancoDeGueldes(undefined, false);
        let n = 0,
          avisos = 0,
          orilla = 0,
          mal = 0;
        for (let f = 0; f < fps * 80 && !j.final; f++) {
          if (!j.nadando) j.accion();
          const c = j.siguiente;
          if (!j.cruzando) {
            if (j.abrir !== (c.tipo !== 'grieta')) j.accion();
            const dx = c.x - j.x;
            if (conToque) j.apuntar(c.x + 0.125);
            else j.rumbo(Math.abs(dx) > 0.17 ? Math.sign(dx) : 0, 1);
          }
          j.actualizar(1 / fps);
          if (j.cruzando && (j.orden !== 'bien' || j.abrir !== (c.tipo !== 'grieta'))) mal++;
          orilla = Math.max(orilla, Math.abs(j.x) + j.hueco);
          for (const ola of j.olas.splice(0)) {
            if (ola === 'sumar') n++;
            if (ola === 'aviso') avisos++;
          }
        }
        expect(j.final).toBe(true);
        expect(j.tramos).toBe(3);
        expect(orilla).toBeLessThan(ANCHO_AGUA - 0.8);
        expect(mal).toBe(0);
        expect(n).toBe(15);
        expect(avisos).toBe(3);
        expect(j.t).toBeGreaterThan(30);
      }
    }
  });
  it('con movimiento reducido aguarda una confirmación por paso aunque se repita la formación', () => {
    const j = new BancoDeGueldes(2, true);
    j.accion();
    for (const [i, c] of BAJONES[2].entries()) {
      nadar(j);
      expect(j.espera).toBe(true);
      expect(j.paso).toBe(i);
      expect(j.x).toBeCloseTo(c.x, 3);
      j.accion();
      j.accion();
      expect(j.abrir).toBe(c.tipo !== 'grieta');
      nadar(j, 2);
      expect(j.paso).toBe(i + 1);
    }
    expect(j.olas).not.toContain('susto');
    expect(j.olas.at(-1)).toBe('movil');
    expect(j.final).toBe(true);
  });
  it('pausa la deriva, descarta el impulso y repite solo el tramo en curso', () => {
    const j = new BancoDeGueldes(1, false);
    j.accion();
    j.rumbo(-1, 1);
    nadar(j, 0.583);
    const antes = [j.x, j.s, j.t];
    j.pausar();
    j.repetir();
    j.accion();
    j.apuntar(77);
    nadar(j, 12);
    expect([j.x, j.s, j.t]).toEqual(antes);
    j.pausar();
    j.reducir(true);
    nadar(j);
    j.accion();
    nadar(j, 3);
    expect(j.paso).toBe(1);
    j.repetir();
    expect([j.tramo, j.paso, j.s, j.x, j.guia]).toEqual([1, 0, 0, 0, true]);
    j.ayudar(false);
    j.rumbo(1);
    nadar(j, 5);
    expect(j.espera).toBe(true);
    expect(j.x + j.hueco).toBeLessThan(ANCHO_AGUA - 0.8);
  });
  it('mantiene cada aro y las cinco notas dentro del espacio que dejan los mandos', () => {
    const mira = seguirBanco(),
      campanas = movil();
    for (const [w, h, x, y, an, al] of [
      [320, 568, 160, 242, 306, 330],
      [390, 844, 195, 366, 376, 621],
      [534, 301, 172, 148, 315, 285],
      [844, 390, 306, 193, 592, 376],
      [1280, 720, 640, 309, 1251, 434],
    ]) {
      const rect = { x, y, w: an, h: al };
      const px = (v: Vector3) => [(w * (v.x + 1)) / 2, (h * (1 - v.y)) / 2];
      for (const tramo of BAJONES)
        for (const c of tramo) {
          const s = c.s - 4.81;
          mira.colocar(s, w, h, rect);
          for (const gx of bocas(c)) {
            const [a, b] = px(new Vector3(gx, 0.176, -c.s).project(mira.camara));
            expect(Math.abs(a - x)).toBeLessThan(an * 0.5 - 12);
            expect(Math.abs(b - y)).toBeLessThan(al * 0.5 - 12);
            const leido = mira.leer(a, b);
            expect(leido.x).toBeCloseTo(gx, 4);
            expect(leido.s).toBeCloseTo(4.81, 4);
          }
        }
      campanas.presentar(2.35, false, w, h, rect);
      for (let i = 0; i < 5; i++) {
        const [a, b] = px(new Vector3((i - 2) * 0.889, -0.52, 0).project(campanas.camara));
        expect(Math.abs(b - y)).toBeLessThan(al * 0.5 - 15);
        expect(campanas.tocar(a - 11)).toBe(i);
        expect(campanas.tocar(a + 11)).toBe(i);
      }
    }
    campanas.cerrar();
  });
  it('recupera solo descansos válidos y quita el punto de reanudación tras ganar el carrillón', () => {
    for (const marca of [0, -5, 1.8, 3, 7, NaN, null, '1', []]) expect(tramoGueldes(marca)).toBeUndefined();
    const p = SaveManager.nueva();
    try {
      for (const marca of [undefined, 1, 2, 7]) {
        p.gueldes = marca;
        SaveManager.guardar(p);
        expect(SaveManager.cargar()?.gueldes).toBe(tramoGueldes(marca));
      }
      p.gueldes = 1;
      p.inventario.push(MOVIL_CALMAS);
      SaveManager.guardar(p);
      const leido = SaveManager.cargar();
      expect(leido?.gueldes).toBeUndefined();
      expect(leido?.inventario).toEqual([MOVIL_CALMAS]);
    } finally {
      SaveManager.borrar();
    }
  });
  it('distingue al oído las cinco notas, la corriente y el cambio de formación', () => {
    // Contar los cruces ascendentes de los primeros 200 ms permite detectar
    // una nota duplicada aunque cambie la envolvente.
    const frecuencias: number[] = [];
    let separar = 0,
      juntar = 0;
    for (const orden of [...VIDRIOS, 'corriente', 'movil', 'abrir', 'juntar'] as const) {
      let d = new Float32Array();
      const c = {
        sampleRate: 24000,
        createBuffer(_canales: number, n: number) {
          d = new Float32Array(n);
          return { getChannelData: () => d };
        },
      } as unknown as AudioContext;
      agua(c, orden);
      const pico = d.reduce((v, x) => Math.max(v, Math.abs(x)), 0);
      expect(pico).toBeGreaterThan(0.048);
      expect(pico).toBeLessThan(0.56);
      expect(Math.abs(d[0])).toBe(0);
      expect(Math.abs(d.at(-1)!)).toBeLessThan(0.001);
      const n = orden === 'abrir' || orden === 'juntar' ? 1440 : 4800;
      let cruces = 0;
      for (let i = 1; i <= n; i++) if (d[i - 1] <= 0 && d[i] > 0) cruces++;
      const hz = (cruces * c.sampleRate) / n;
      if (orden === 'abrir') separar = hz;
      else if (orden === 'juntar') juntar = hz;
      else if (orden !== 'movil' && orden !== 'corriente') frecuencias.push(hz);
    }
    expect(separar).toBeLessThan(juntar);
    for (const [i, hz] of [587, 659, 740, 880, 988].entries()) expect(Math.abs(frecuencias[i] - hz)).toBeLessThan(9);
  });
});

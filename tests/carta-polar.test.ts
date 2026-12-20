import { describe, it, expect, vi } from 'vitest';
import {
  ASTROS,
  DIA_SIDEREO,
  MERAK,
  DUBHE,
  ALKAID,
  POLAR,
  HORIZONTE,
  LATITUD,
  distanciaAngular,
  proyectar,
  prolongar,
  type PuntoCielo,
} from '../src/sistemas/CartaPolar';
import {
  CANDIDATAS,
  CARTA_POLAR,
  FIN_NORTE,
  HORA_CARRO,
  TRANSCURSO,
  RumboNorte,
  recuperarRumbo,
  puntaAguja,
  divisionAguja,
  divisionRegla,
  baliza,
  divisionMar,
} from '../src/sistemas/RumboNorte';
import { SaveManager } from '../src/sistemas/SaveManager';
import { orientar } from '../src/puerto/azul/norte/manos';
import { encajar } from '../src/puerto/azul/norte/planetario';

describe('El cielo de Charco Azul', () => {
  it('muestra el Carro completo a la hora del calco y vuelve al mismo sitio en un día sidéreo', () => {
    expect((Math.atan(HORIZONTE) * 180) / Math.PI).toBeCloseTo(LATITUD, 8);
    expect(DIA_SIDEREO).toBeCloseTo(23.934, 3);
    for (let n = MERAK; n <= ALKAID; n++) expect(proyectar(n, HORA_CARRO).y).toBeLessThan(HORIZONTE);
    for (const [i, s] of ASTROS.entries()) {
      const p = proyectar(i, 0),
        q = proyectar(i, DIA_SIDEREO);
      expect(Math.hypot(p.x, p.y)).toBeCloseTo(s.radio, 9);
      expect(q.x).toBeCloseTo(p.x, 9);
      expect(q.y).toBeCloseTo(p.y, 9);
    }
    expect(ASTROS[POLAR].radio).toBeLessThan(HORIZONTE);
    expect(proyectar(MERAK, 0).x).toBeGreaterThan(0);
    expect(proyectar(MERAK, 6).x).toBeLessThan(0);
  });
  it('extiende cinco veces la distancia angular de las guías, sin confundir el extremo con la Polar', () => {
    for (const t of [0, HORA_CARRO, 9, 13, 16, 19, 23.91]) {
      const u = proyectar(MERAK, t),
        d = proyectar(DUBHE, t);
      expect(prolongar(-1, t).x).toBeCloseTo(u.x, 10);
      expect(prolongar(0, t).y).toBeCloseTo(d.y, 10);
      const paso = distanciaAngular(u, d);
      expect(paso).toBeCloseTo(5.374, 3);
      for (let i = 1; i <= 7; i++) expect(distanciaAngular(prolongar(i - 1, t), prolongar(i, t))).toBeCloseTo(paso, 8);
      expect(distanciaAngular(prolongar(5, t), proyectar(POLAR, t))).toBeCloseTo(2.616, 3);
    }
  });
  it('la Polar apenas deja traza frente a las otras estrellas con tres horas de giro', () => {
    const r = CANDIDATAS.map(n => distanciaAngular(proyectar(n, HORA_CARRO), proyectar(n, HORA_CARRO + TRANSCURSO)));
    expect(r[0]).toBeCloseTo(0.565, 3);
    expect(Math.min(...r.slice(1))).toBeGreaterThan(6);
  });
  it('convierte los gestos de aguja, regla y plomada en sus marcas, incluso al cruzar el cero', () => {
    const j = new RumboNorte(1, true);
    for (let n = 0; n < 24; n++) {
      j.ajustar(divisionAguja(puntaAguja(n)));
      expect(j.valor).toBe(n);
    }
    j.mover(1);
    expect(j.valor).toBe(0);
    j.mover(-1);
    expect(j.valor).toBe(23);
    for (let n = 0; n <= 7; n++) expect(divisionRegla(prolongar(n, HORA_CARRO))).toBe(n);
    for (let n = 0; n <= 20; n++) expect(divisionMar(baliza(n))).toBeCloseTo(n, 8);
  });
});

describe('La noche de las dos osas', () => {
  it('exige observar, medir y confirmar cada paso y deja la carta libre al final', () => {
    const j = new RumboNorte();
    for (const [i, n] of [17, 11, 5, 0, 10].entries()) {
      expect(j.fase).toBe(i);
      expect(j.confirmar()).toBe(false);
      expect(j.aviso).toBeGreaterThan(0);
      j.ajustar(n);
      expect(j.aviso).toBe(0);
      expect(j.confirmar()).toBe(true);
      expect(j.confirmar()).toBe(false);
      j.actualizar(0.46);
    }
    expect(j.fin).toBe(true);
    expect(j.sonidos.at(-1)).toBe('norte');
    j.ajustar(95, true);
    j.mover(1);
    expect(j.giro).toBe(1);
    j.actualizar(1);
    expect(j.horas).toBe(0);
    j.ayuda();
    expect(j.figuras).toBe(false);
    expect(j.confirmar()).toBe(false);
    j.reiniciar();
    expect(j.fase).toBe(0);
    expect(j.figuras).toBe(true);
  });
  it('detiene el reloj y la entrada al pausar, y conserva la fase al repetirla', () => {
    const j = new RumboNorte(3);
    j.actualizar(1.5);
    expect(j.horas).toBeCloseTo(HORA_CARRO + 1);
    const v = j.valor;
    j.pausar();
    j.actualizar(17);
    j.ajustar(0);
    j.ayuda();
    j.reiniciar();
    expect(j.horas).toBeCloseTo(HORA_CARRO + 1);
    expect(j.valor).toBe(v);
    expect(j.guiar).toBe(false);
    expect(j.confirmar()).toBe(false);
    j.pausar();
    j.actualizar(20);
    expect(j.horas).toBeCloseTo(HORA_CARRO + TRANSCURSO);
    j.reiniciar();
    expect(j.fase).toBe(3);
    expect(j.horas).toBeCloseTo(HORA_CARRO);
  });
  it('con movimiento reducido la ayuda centra la pieza y espera cada confirmación', () => {
    const j = new RumboNorte(undefined, true);
    j.ayuda();
    j.mover(1);
    expect(j.confirmar()).toBe(false);
    for (let i = 0; i < FIN_NORTE; i++) {
      j.actualizar(16);
      expect(j.fase).toBe(i);
      expect(j.movimiento).toBe(j.meta);
      if (i === 3) expect(j.horas).toBeCloseTo(HORA_CARRO + TRANSCURSO);
      expect(j.confirmar()).toBe(true);
    }
    expect(j.fin).toBe(true);
    expect(j.tiempo).toBe(0);
  });
  it('carga partidas anteriores y solo abre la carta libre con el premio', () => {
    for (const n of [undefined, 0, -1, '3', null, 2.1, NaN, Infinity, true, FIN_NORTE, 23])
      expect(recuperarRumbo(n)).toBe(0);
    const datos = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => datos.set(k, v),
      getItem: (k: string) => datos.get(k) ?? null,
      removeItem: (k: string) => datos.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.norte).toBeUndefined();
      p.norte = FIN_NORTE;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.norte).toBeUndefined();
      for (let i = 1; i < FIN_NORTE; i++) {
        p.norte = i;
        SaveManager.guardar(p);
        expect(new RumboNorte(SaveManager.cargar()?.norte).fase).toBe(i);
      }
      p.inventario.push(CARTA_POLAR);
      SaveManager.guardar(p);
      const q = SaveManager.cargar()!;
      expect(q.norte).toBeUndefined();
      expect(new RumboNorte(q.norte, true, q.inventario.includes(CARTA_POLAR)).fin).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Las manos en la carta', () => {
  it('solo deja pasar un clic de Intro o espacio al mantener la tecla sobre un botón', () => {
    class Boton extends EventTarget {}
    const foco = new Boton();
    vi.stubGlobal('HTMLButtonElement', Boton);
    vi.stubGlobal('window', foco);
    const control = new AbortController();
    const no = () => undefined;
    const boton = () => ({}) as HTMLButtonElement;
    const v = { escala: () => 100, alCielo: (x: number, y: number) => ({ x, y }) };
    const j = new RumboNorte(0, true);
    const confirmar = () => j.confirmar();
    try {
      orientar(
        { open: true } as HTMLDialogElement,
        {} as HTMLElement,
        control.signal,
        boton(),
        boton(),
        v,
        j,
        confirmar,
        no,
        no,
        no,
        no,
        no,
      );
      for (const code of ['Enter', 'NumpadEnter', 'Space']) {
        if (!j.guiar) j.ayuda();
        const antes = j.fase;
        for (let i = 0; i < 30; i++) {
          const ev = Object.assign(new Event('keydown', { cancelable: true }), { code, repeat: i > 0 });
          if (foco.dispatchEvent(ev)) confirmar();
        }
        expect(j.fase).toBe(antes + 1);
      }
    } finally {
      control.abort();
      vi.unstubAllGlobals();
    }
  });
  it('gira desde la corona, admite un arrastre horizontal con deriva y fija la estrella al tocarla', () => {
    vi.stubGlobal('window', new EventTarget());
    const control = new AbortController();
    const no = () => undefined;
    const campo = { setPointerCapture: no } as unknown as HTMLElement;
    const boton = () => ({}) as HTMLButtonElement;
    const j = new RumboNorte();
    const marco = { w: 288, h: 331, x: 144, y: 165.5 };
    let m = encajar(0, marco);
    const v = { escala: () => m.k, alCielo: (x: number, y: number) => ({ x: (x - m.x) / m.k, y: (y - m.y) / m.k }) };
    const dedo = (p: PuntoCielo, id = 7) =>
      ({
        button: 0,
        pointerId: id,
        clientX: Math.round(m.x + m.k * p.x),
        clientY: Math.round(m.y + m.k * p.y),
        preventDefault: no,
      }) as unknown as PointerEvent;
    try {
      orientar({ open: true } as HTMLDialogElement, campo, control.signal, boton(), boton(), v, j, no, no, no, no, no, no);
      for (const y of [0.48, 0, -0.48]) {
        j.ajustar(8, true);
        const trazo = (n: number) => dedo({ x: 0.19 - (0.38 * n) / 30, y });
        campo.onpointerdown!.call(campo, trazo(0));
        for (let i = 1; i < 30; i++) campo.onpointermove!.call(campo, trazo(i));
        campo.onpointerup!.call(campo, trazo(30));
        expect(j.coincide).toBe(true);
      }
      for (const reloj of [false, true]) {
        j.reiniciar();
        const posicion = (n: number) => (reloj ? proyectar(ALKAID, n / 4) : { x: 0.5 - n / 22, y: -0.564 + n / m.k });
        campo.onpointerdown!.call(campo, dedo(posicion(0)));
        for (let i = 1; i <= 17; i++) {
          campo.onpointermove!.call(campo, dedo(posicion(i), 3));
          campo.onpointermove!.call(campo, dedo(posicion(i)));
        }
        campo.onpointerup!.call(campo, dedo(posicion(17)));
        expect(j.coincide).toBe(true);
      }
      for (let i = 0; i < 3; i++) {
        j.ajustar(j.meta);
        j.confirmar();
        j.actualizar(0.4);
      }
      m = encajar(3, marco);
      const p = proyectar(CANDIDATAS[3], j.horas);
      campo.onpointerdown!.call(campo, dedo(p));
      j.actualizar(5);
      campo.onpointerup!.call(campo, dedo(p));
      expect(j.indice).toBe(CANDIDATAS[3]);
      for (let i = 3; i < 5; i++) {
        j.ajustar(j.meta);
        j.confirmar();
        j.actualizar(0.4);
      }
      m = encajar(5, marco);
      const origen = j.valor;
      const aro = (i: number) => dedo({ x: 0.99 * Math.cos((i * Math.PI) / 48), y: -0.99 * Math.sin((i * Math.PI) / 48) });
      campo.onpointerdown!.call(campo, aro(0));
      for (let n = 1; n < 96; n++) campo.onpointermove!.call(campo, aro(n));
      campo.onpointerup!.call(campo, aro(96));
      expect(j.figuras).toBe(true);
      expect(j.valor).toBe(origen);
    } finally {
      control.abort();
      vi.unstubAllGlobals();
    }
  });
  it('mantiene las marcas y estrellas al alcance al girar el móvil', () => {
    for (const [w, h] of [
      [288, 331],
      [341, 708],
      [312, 300],
      [601, 350],
      [602, 411],
      [1213, 744],
      [285, 124],
    ]) {
      const dentro = (fase: number, p: PuntoCielo) => {
        const m = encajar(fase, { w, h, x: w / 2, y: h / 2 });
        const x = m.x + m.k * p.x,
          y = m.y + m.k * p.y;
        expect(Math.min(x, y, w - x, h - y)).toBeGreaterThan(0);
      };
      for (let n = MERAK; n <= ALKAID; n++) dentro(0, proyectar(n, HORA_CARRO));
      for (let n = 0; n < 24; n++) dentro(1, puntaAguja(n));
      for (let n = -1; n <= 7; n++) dentro(2, prolongar(n, HORA_CARRO));
      for (const n of CANDIDATAS) for (const dt of [0, 1.5, TRANSCURSO]) dentro(3, proyectar(n, HORA_CARRO + dt));
      for (let n = 0; n <= 20; n++) dentro(4, { x: baliza(n), y: HORIZONTE });
    }
  });
});

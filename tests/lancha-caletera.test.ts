import { describe, it, expect } from 'vitest';
import { Group, Vector3 } from 'three';
import { LanchaCaletera, BAJAS, despeje, PALADA, ANCHO_CANAL } from '../src/sistemas/LanchaCaletera';
import { CORREILLO, ESCALAS, escalaDelFlete } from '../src/sistemas/Flete';
import { SaveManager } from '../src/sistemas/SaveManager';
import { seguirLancha } from '../src/puerto/estaca/remos/camara';
import { remero } from '../src/puerto/estaca/remos/tripulacion';
import { tallerSalon } from '../src/puerto/pena/madera';
import { piston, miniatura } from '../src/puerto/estaca/remos/miniatura';
import { muestraDeBordo } from '../src/puerto/estaca/remos/sonido';

function pasar(j: LanchaCaletera, s: number) {
  for (let i = 0; i < Math.round(s * 60); i++) j.actualizar(1 / 60);
}

describe('A remo al correíllo, en La Estaca', () => {
  it('lleva dos cajas al vapor, con dirección continua, con el dedo o palada a palada', () => {
    for (const tipo of ['teclas', 'dedo', 'ayuda'])
      for (const fps of [8, 30, 60, 144]) {
        const j = new LanchaCaletera(undefined, tipo === 'ayuda');
        let minimo = 10,
          ancho = 0,
          pulso = -1;
        for (let f = 0; f < fps * 65 && !j.final; f++) {
          if (j.fase === 'muelle' || j.fase === 'descanso') j.accion();
          if (j.fase === 'remar' && j.t - pulso > 0.314) {
            if (tipo === 'ayuda') j.accion();
            else if (tipo === 'dedo') j.apuntar(j.aconsejado + 0.176);
            else {
              const dx = j.aconsejado - j.x - j.vx * 0.305;
              j.navegar(Math.abs(dx) > 0.378 ? Math.sign(dx) : 0, true, false);
            }
            pulso = j.t;
          }
          if (j.fase === 'apuntar' && j.centrado) j.accion();
          j.actualizar(1 / fps);
          ancho = Math.max(ancho, Math.abs(j.x));
          for (const b of BAJAS) minimo = Math.min(minimo, despeje(j.x, j.s, b));
        }
        expect(j.final).toBe(true);
        expect(j.entregas).toBe(3);
        expect(minimo).toBeGreaterThanOrEqual(0);
        expect(ancho).toBeLessThanOrEqual(ANCHO_CANAL);
        expect(j.sonidos.filter(x => x === 'rodillo')).toHaveLength(3);
        expect(j.sonidos.filter(x => x === 'carga')).toHaveLength(2);
        expect(j.sonidos.filter(x => x === 'sirena')).toHaveLength(1);
        expect(j.t).toBeGreaterThan(24);
      }
  });
  it('recuerda la dirección de un toque al recuperar la pala, pero no al cancelar o frenar', () => {
    for (const modo of ['pulsar', 'cancelar', 'frenar', 'tecla']) {
      const j = new LanchaCaletera(undefined);
      j.apuntar(1);
      j.soltar(true);
      pasar(j, PALADA * 0.78);
      if (modo === 'tecla') {
        j.navegar(-1, false, false);
        j.navegar(0, false, false);
      } else {
        j.apuntar(-2);
        j.soltar(modo !== 'cancelar');
      }
      if (modo === 'frenar') j.navegar(0, false, true);
      pasar(j, 0.47);
      if (modo === 'pulsar' || modo === 'tecla') {
        expect(j.sonidos).toEqual(['remo', 'remo']);
        expect(j.giro).toBeLessThan(-0.8);
      } else {
        expect(j.sonidos).toEqual(['remo']);
        expect(j.palada).toBe(1);
      }
    }
  });
  it('deja volver al último muelle, fallar el amarre y parar en mitad del vuelo', () => {
    const j = new LanchaCaletera(1);
    j.apuntar(4.6);
    pasar(j, 1.3);
    j.repetir();
    expect(j.x).toBe(ESCALAS[0].x);
    expect(j.s).toBe(ESCALAS[0].s);
    j.ayudar();
    for (let i = 0; i < 18 && j.fase !== 'apuntar'; i++) {
      j.accion();
      pasar(j, 1.3);
    }
    expect(j.fase).toBe('apuntar');
    pasar(j, 9);
    expect(j.brazo).toBe(0);
    j.ayudar();
    for (let k = 0; k < 60 && j.centrado; k++) j.actualizar(1 / 60);
    j.accion();
    pasar(j, 0.31);
    j.pausar();
    const arco = j.arco;
    pasar(j, 3);
    j.repetir();
    j.accion();
    j.apuntar(5);
    expect(j.arco).toBe(arco);
    expect(j.fase).toBe('lanzar');
    j.pausar();
    pasar(j, 0.49);
    expect(j.fase).toBe('apuntar');
    expect(j.sonidos).toContain('fallo');
    expect(j.entregas).toBe(1);
    j.ayudar();
    j.accion();
    pasar(j, 1);
    expect(j.fase).toBe('izar');
    expect(j.entregas).toBe(1);
    pasar(j, 2.1);
    expect(j.fase).toBe('descanso');
    expect(j.entregas).toBe(2);
  });
  it('una baja salpica sin encallar la lancha ni impedir la ayuda en mitad de la travesía', () => {
    const j = new LanchaCaletera(undefined);
    j.apuntar(BAJAS[0].x);
    pasar(j, 2.74);
    expect(j.sonidos).toContain('espuma');
    j.reducir(true);
    expect(j.guia).toBe(true);
    for (let i = 0; i < 18 && j.fase !== 'apuntar'; i++) {
      j.accion();
      pasar(j, PALADA * 1.1);
    }
    expect(j.fase).toBe('apuntar');
    pasar(j, 2);
    expect(j.x).toBeCloseTo(j.escala.x, 3);
  });
  it('el timonel rodea la baja por fuera y deja de golpearla aunque se suelten los remos', () => {
    for (const [tramo, lado] of [-1, 1, -1].entries())
      for (const espera of [0, 20]) {
        const j = new LanchaCaletera(tramo);
        j.navegar(lado, false, false);
        pasar(j, 2.5);
        j.navegar(0, false, false);
        j.ayudar();
        j.sonidos.length = 0;
        pasar(j, espera);
        expect(j.sonidos).not.toContain('espuma');
        let paladas = 0,
          minimo = 10;
        for (let f = 0; f < 60 * 10 && j.fase !== 'apuntar'; f++) {
          if (f % 75 === 0) {
            j.accion();
            paladas++;
          }
          j.actualizar(1 / 60);
          for (const b of BAJAS) minimo = Math.min(minimo, despeje(j.x, j.s, b));
        }
        expect(j.fase).toBe('apuntar');
        expect(paladas).toBeLessThanOrEqual(7);
        expect(minimo).toBeGreaterThan(0.1);
        expect(j.sonidos).not.toContain('espuma');
      }
  });
  it('encuadra los dos remos y la gaza y convierte el toque con la misma cámara', () => {
    const ojo = seguirLancha();
    for (const [w, h, x, y, an, al] of [
      [320, 568, 160, 262, 298, 296],
      [480, 320, 135, 150, 219, 264],
      [850, 388, 303, 192, 581, 357],
      [2560, 1080, 1280, 505, 2320, 788],
    ]) {
      for (const [n, p] of ESCALAS.entries()) {
        const j = new LanchaCaletera(n);
        for (const reducido of [false, true]) {
          j.reducir(reducido);
          j.fase = 'apuntar';
          j.s = p.s;
          j.x = p.x;
          ojo.mirar(j, w, h, { x, y, w: an, h: al });
          for (const d of [-1, 1]) {
            for (const [a, b, c] of [
              [p.x + 1.918 * d, 0.102, p.s],
              [p.cabo + 1.455 * d, 1.21, p.s + p.poste],
              [p.x, 0.171, p.s + 1.764 * d],
            ]) {
              const v = new Vector3(a, b, -c).project(ojo.camara);
              const px = (1 + v.x) * w * 0.5,
                py = (1 - v.y) * h * 0.5;
              expect(Math.abs(px - x)).toBeLessThan(an * 0.5);
              expect(Math.abs(py - y)).toBeLessThan(al * 0.5);
              expect(ojo.leer(px)).toBeCloseTo(a, 5);
            }
          }
        }
      }
    }
  });

  it('mantiene cada mano sobre su remo al hundir la pala, girar y recogerla', () => {
    const o = tallerSalon(false),
      g = new Group(),
      r = remero(o, g),
      v = new Vector3();
    o.cerrar();
    const j = new LanchaCaletera(undefined);
    let bajo = 0,
      alto = 0,
      desvio = 0;
    for (const giro of [-1, 0, 1])
      for (let i = 0; i < 61; i++) {
        j.palada = i / 60;
        j.giro = giro;
        r.mover(j, 1 + i / 60);
        g.updateMatrixWorld(true);
        if (!giro && r.brazos.every(a => a.extremo.y < 0)) bajo++;
        if (!giro && r.brazos.every(a => a.extremo.y > 0.18)) alto++;
        for (const b of r.brazos) {
          const puño = b.tolete.localToWorld(v.set(0, -0.441, 0));
          desvio = Math.max(desvio, puño.distanceTo(b.mano.position), Math.abs(b.puno.scale.y - 0.281));
        }
      }
    expect(desvio).toBeLessThan(1e-5);
    expect(bajo).toBeGreaterThan(18);
    expect(alto).toBeGreaterThan(18);
  });
  it('mueve la biela sin estirarla y permite avanzar la maqueta paso a paso', () => {
    let min = 3,
      max = 0,
      error = 0;
    for (let i = 0; i < 721; i++) {
      const p = piston((i * Math.PI) / 180);
      min = Math.min(min, p.centro);
      max = Math.max(max, p.centro);
      error = Math.max(error, Math.abs((p.centro - p.y) ** 2 + p.z ** 2 - 1.027 ** 2));
    }
    expect(error).toBeLessThan(1e-8);
    expect(max - min).toBeCloseTo(0.642, 5);
    const m = miniatura();
    m.acercar();
    expect(m.cerca()).toBe(true);
    m.cuerda(true);
    expect(m.enMarcha()).toBe(false);
    m.cuerda(false);
    expect(m.enMarcha()).toBe(true);
    let sonido = 0;
    for (let i = 0; i < 400; i++) if (m.avanzar(1 / 60, false)) sonido++;
    expect(sonido).toBeGreaterThan(10);
    expect(m.enMarcha()).toBe(false);
    m.cuerda(false);
    m.girar(-0.51);
    expect(m.enMarcha()).toBe(false);
    m.cerrar();
  });
  it('recupera las escalas sin alterar los fletes de otras islas y retira la marca al ganar el barco', () => {
    for (const n of [-1, 0, 1.5, NaN, null, 3, 7, '1', []]) expect(escalaDelFlete(n)).toBeUndefined();
    const p = SaveManager.nueva();
    try {
      p.fletes = 1;
      for (const n of [undefined, 1, 2, -1, 3]) {
        p.escalaEstaca = n;
        SaveManager.guardar(p);
        const guardada = SaveManager.cargar();
        expect(guardada?.escalaEstaca).toBe(escalaDelFlete(n));
        expect(guardada?.fletes).toBe(1);
      }
      p.escalaEstaca = 1;
      p.inventario.push(CORREILLO);
      SaveManager.guardar(p);
      const leida = SaveManager.cargar();
      expect(leida?.escalaEstaca).toBeUndefined();
      expect(leida?.inventario).toEqual([CORREILLO]);
    } finally {
      SaveManager.borrar();
    }
  });
  it('evita cortes de muestra y saturación del remo, la polea y la sirena', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const d = new Float32Array(n);
        return { getChannelData: () => d };
      },
    } as unknown as AudioContext;
    for (const efecto of [
      'remo',
      'espuma',
      'acercar',
      'cabo',
      'fallo',
      'rodillo',
      'carga',
      'sirena',
      'maquina',
    ] as const) {
      const datos = muestraDeBordo(c, efecto).getChannelData(0);
      const pico = datos.reduce((v, n) => Math.max(v, Math.abs(n)), 0);
      expect(pico).toBeGreaterThan(0.048);
      expect(pico).toBeLessThan(0.56);
      expect(Math.abs(datos[0])).toBe(0);
      expect(Math.abs(datos.at(-1)!)).toBeLessThan(0.001);
    }
  });
});

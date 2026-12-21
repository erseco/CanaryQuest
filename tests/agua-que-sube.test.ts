import { describe, it, expect } from 'vitest';
import { Vector3 } from 'three';
import { SaveManager } from '../src/sistemas/SaveManager';
import { MOLINO, leerSalinas, type Salinas } from '../src/sistemas/Salinas';
import { AguaQueSube } from '../src/sistemas/AguaQueSube';
import {
  TAJOS,
  EJES,
  GIRO,
  ZANJA,
  NORTE,
  SUR,
  RAMPA,
  PISOS,
  PERIODOS,
  cuenca,
  entreTajos,
  distancia,
} from '../src/sistemas/PasosDeSal';
import { mirarSalinas } from '../src/puerto/timijiraque/maqueta/camara';
import { sobreLaMesa } from '../src/puerto/timijiraque/maqueta/mandos';
import { eco } from '../src/puerto/timijiraque/maqueta/sonido';
import { piston } from '../src/puerto/timijiraque/maqueta/molinillo';
import { palanca } from '../src/puerto/timijiraque/maqueta/bombas';

function pasar(j: AguaQueSube, n: number) {
  for (let k = 0; k < n; k++) j.avanzar(0.05);
}
const estado = (cruce = 2, golpes = 0): Salinas => ({ cruce, golpes, secos: 0, cestos: 0, llaves: [0, 0] });
function esperar(j: AguaQueSube, condicion: () => boolean) {
  for (let k = 0; k < 200 && !condicion(); k++) j.avanzar(0.05);
  expect(condicion()).toBe(true);
}
describe('El agua que sube en Timijiraque', () => {
  it('exige que asome la boya y que acabe el trasvase antes de guardar el bombeo', () => {
    const j = new AguaQueSube();
    j.mover(0, -1);
    pasar(j, 24);
    j.mover(0, 0);
    expect(j.z).toBe(0);
    expect(j.aTiempo).toBe(false);
    j.accion();
    expect(j.sonidos).toContain('fuera');
    expect(j.recuerdo).toBeUndefined();
    esperar(j, () => j.aTiempo);
    const a = palanca(j, 0),
      h = j.nivel(0);
    j.accion();
    pasar(j, 9);
    expect(palanca(j, 0).altura).toBeLessThan(a.altura);
    expect(palanca(j, 1)).toEqual(a);
    expect(j.nivel(0)).toBeGreaterThan(h);
    expect(j.recuerdo).toBeUndefined();
    j.accion();
    pasar(j, 11);
    expect(j.recuerdo).toEqual(estado(0, 1));
    expect(palanca(j, 0)).toEqual(a);
    expect(new AguaQueSube(j.recuerdo).nivel(0)).toBeCloseTo(j.nivel(0));
  });
  it('salta en las dos direcciones y conserva la orilla si se sale a mitad de salto', () => {
    const j = new AguaQueSube(estado(0, 2));
    j.mover(1, 0);
    pasar(j, 5);
    expect(j.fase).toBe('salto');
    expect(j.y).toBeGreaterThan(1);
    expect(new AguaQueSube(j.recuerdo).indice).toBe(0);
    pasar(j, 7);
    expect(j.indice).toBe(1);
    j.mover(-1, 0);
    pasar(j, 12);
    expect(j.indice).toBe(0);
    j.accion();
    pasar(j, 12);
    esperar(j, () => !j.conectado);
    j.accion();
    expect(j.indice).toBe(1);
    expect(j.fase).toBe('libre');
    esperar(j, () => j.conectado);
    j.accion();
    pasar(j, 12);
    expect(j.z).toBeCloseTo(j.plataforma(2).z);
    j.repetir();
    expect(j.indice).toBe(0);
    expect(j.golpes).toBe(2);
  });
  it('tolera un pequeño desplazamiento del dedo y descarta arrastres o toques que salen del tablero', () => {
    const rect = { left: 8, top: 69, width: 296, height: 243 };
    const fin = (clientX: number, clientY: number, pointerType = 'touch') => ({ clientX, clientY, pointerType });
    expect(sobreLaMesa(85, 92, fin(89, 101), rect)).toBe(true);
    expect(sobreLaMesa(85, 92, fin(89, 101, 'mouse'), rect)).toBe(false);
    expect(sobreLaMesa(85, 92, fin(141, 82), rect)).toBe(false);
    expect(sobreLaMesa(180, 71, fin(181, 67), rect)).toBe(false);
    expect(sobreLaMesa(300, 293, fin(305, 292), rect)).toBe(false);
  });
  it('vuelve por ambos corchos sin reloj, con tecla o toque incluso en movimiento reducido', () => {
    for (const cruce of [0, 1])
      for (const modo of ['libre', 'pasos', 'toque']) {
        const j = new AguaQueSube(estado(cruce, 2), modo !== 'pasos');
        j.alternar();
        for (const lado of [1, 1, -1, -1, 1, 1, 1]) {
          const previo = j.indice;
          if (modo === 'toque') j.tocar(j.plataforma(previo + lado));
          else j.mover(lado, 0);
          if (modo === 'pasos') esperar(j, () => j.libre);
          expect(j.indice).toBe(previo + lado);
          expect(j.z).toBeCloseTo(j.plataforma(j.indice).z);
        }
        expect(j.cruce).toBe(cruce + 1);
        expect(j.sonidos).not.toContain('fuera');
      }
  });
  it('controla ambos cruces con las flechas y la palanca, incluida la pausa durante el salto', () => {
    const j = new AguaQueSube();
    j.accion();
    pasar(j, 24);
    for (let cruce = 0; cruce < 2; cruce++) {
      for (let g = 0; g < 2; g++) {
        esperar(j, () => j.aTiempo);
        j.accion();
        pasar(j, 20);
        expect(j.golpes).toBe(g + 1);
      }
      for (let s = 1; s <= 3; s++) {
        esperar(j, () => j.conectado);
        j.mover(1, 0);
        pasar(j, 4);
        j.pausar();
        const foto = JSON.stringify(j);
        j.accion();
        j.mover(-1, 0);
        pasar(j, 180);
        expect(JSON.stringify(j)).toBe(foto);
        j.pausar();
        pasar(j, 8);
        expect(j.indice).toBe(cruce * 3 + s);
        expect(j.y).toBeCloseTo(j.plataforma(j.indice).y);
      }
      expect(j.recuerdo).toEqual(estado(cruce + 1));
    }
  });
  it('al activar Pasos después de muchas olas, la balsa no vuelve a recorrerlas', () => {
    const j = new AguaQueSube(estado(1, 2));
    j.accion();
    pasar(j, 13);
    j.avanzar(0.11);
    pasar(j, Math.round((45 * PERIODOS[1]) / 0.05));
    expect(j.indice).toBe(4);
    j.alternar();
    for (let k = 0; k < 23; k++) {
      const z = j.z;
      pasar(j, 1);
      expect(Math.abs(j.z - z)).toBeLessThan(0.2);
      expect(j.z).toBeGreaterThanOrEqual(z - 1e-6);
    }
    expect(j.viaje).toBeUndefined();
    expect(j.z).toBeCloseTo(0);
    expect(j.conectado).toBe(true);
  });
  it('adopta los pasos al aterrizar aunque el primer fotograma ya sea el último', () => {
    for (const hz of [30, 40, 60, 90, 120]) {
      const j = new AguaQueSube(estado(0, 2));
      j.accion();
      pasar(j, 3);
      j.pausar();
      j.reducir(true);
      j.pausar();
      j.avanzar(1 / hz);
      expect(j.guia).toBe(true);
      expect(j.indice).toBe(1);
      j.tocar({ x: 0, z: 0 });
      expect(j.indice).toBe(2);
    }
  });
  it('conserva el tajo tocado al cambiar la preferencia durante una pausa', () => {
    const j = new AguaQueSube({ ...estado(), secos: 9 });
    j.tocar(TAJOS[3]);
    pasar(j, 2);
    expect(j.anda).toBe(true);
    j.pausar();
    j.reducir(true);
    pasar(j, 10);
    expect(j.cestos).toBe(0);
    j.pausar();
    j.avanzar(1 / 120);
    expect(j.cestos).toBe(8);
    expect(j.anda).toBe(false);
  });
  it('admite reducir el movimiento en vuelo y termina una sola vez sin reloj', () => {
    const j = new AguaQueSube(estado(0, 2));
    j.accion();
    pasar(j, 3);
    j.pausar();
    j.reducir(true);
    pasar(j, 60);
    expect(j.fase).toBe('salto');
    j.pausar();
    pasar(j, 2);
    expect(j.guia).toBe(true);
    expect(j.indice).toBe(1);
    for (let k = 0; k < 34; k++) j.accion();
    expect(j.recogidos).toBe(4);
    expect(j.final).toBe(true);
    expect(j.recuerdo).toBeUndefined();
    j.repetir();
    j.accion();
    j.alternar();
    pasar(j, 120);
    expect(j.sonidos.filter(s => s === 'salina')).toHaveLength(1);
  });
  it('una ráfaga acelera la evaporación del tajo al que llega el agua', () => {
    const normal = new AguaQueSube(estado()),
      rapida = new AguaQueSube(estado());
    rapida.tocar(TAJOS[0]);
    expect(rapida.hayBrisa).toBe(true);
    pasar(normal, 44);
    pasar(rapida, 44);
    expect(normal.secos).toBe(0);
    expect(rapida.secos).toBe(1);
    expect(rapida.hayBrisa).toBe(false);
    expect(rapida.cosecha.slice(1)).toEqual([0, 0, 0]);
    rapida.tocar(TAJOS[0]);
    pasar(rapida, 5);
    rapida.pausar();
    pasar(rapida, 50);
    rapida.pausar();
    pasar(rapida, 79);
    expect(rapida.cestos).toBe(1);
    rapida.tocar(TAJOS[0]);
    pasar(rapida, 28);
    expect(rapida.recogidos).toBe(1);
    rapida.repetir();
    expect(rapida.recogidos).toBe(1);
  });
  it('permite regar en otro orden, cerrar la corriente y recoger con el dedo', () => {
    const j = new AguaQueSube(estado());
    const rueda = (n: number) => {
      j.tocar({ x: EJES[n] + GIRO, z: -ZANJA });
      pasar(j, 46);
    };
    rueda(0);
    expect(j.cuece).toBe(2);
    rueda(1);
    expect(j.cuece).toBe(3);
    pasar(j, 72);
    expect(j.listo(3)).toBe(true);
    j.tocar(TAJOS[3]);
    pasar(j, 43);
    expect(j.cestos).toBe(8);
    rueda(0);
    expect(j.cuece).toBe(1);
    pasar(j, 72);
    j.tocar(TAJOS[1]);
    pasar(j, 42);
    expect(j.cestos).toBe(10);
    expect(new AguaQueSube(j.recuerdo).llaves).toEqual([2, 1]);
  });
  it('al cambiar de pasillo evita las ruedas, incluso desde el borde de un cruce', () => {
    for (const x of [RAMPA, ...EJES])
      for (const dx of [-0.38, 0, 0.38])
        for (const z of [NORTE, -0.34, 0, 0.34, SUR]) {
          const inicio = { x: x + dx, z };
          if (!cuenca(inicio.x, z)) continue;
          for (const objetivo of [...TAJOS, ...EJES.map(x => ({ x: x + 0.37, z: 0 }))]) {
            let a = inicio;
            for (const b of entreTajos(a, objetivo)) {
              const pasos = Math.ceil(distancia(a, b) * 12);
              for (let i = 0; i <= pasos; i++) {
                const p = a.x + ((b.x - a.x) * i) / pasos,
                  q = a.z + ((b.z - a.z) * i) / pasos;
                if (!cuenca(p, q)) throw Error(JSON.stringify({ inicio, objetivo, p, q }));
              }
              a = b;
            }
            expect(cuenca(a.x, a.z)).toBe(true);
          }
        }
  });
  it('encuentra los cestos que faltan desde cualquier reparto y posición de las compuertas', () => {
    let casos = 0;
    for (let secos = 0; secos < 16; secos++)
      for (let cestos = 0; cestos < 15; cestos++) {
        if ((cestos & secos) !== cestos) continue;
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 2; b++) {
            const s: Salinas = { ...estado(), secos, cestos, llaves: [a, b] };
            const j = new AguaQueSube(s, true);
            for (let n = 0; n < 19 && !j.final; n++) j.accion();
            expect(j.final).toBe(true);
            expect(j.cestos).toBe(15);
            casos++;
          }
      }
    expect(casos).toBe(480);
  });
  it('toca el centro o la flecha de cada tajo y cada rueda en vertical y apaisado', () => {
    for (const [w, h, a, b, c, d] of [
      [260, 573, 9, 68, 242, 306],
      [568, 320, 9, 9, 373, 302],
      [1120, 630, 9, 68, 1102, 379],
      [1920, 1080, 17, 93, 1886, 807],
    ]) {
      const ojo = mirarSalinas(),
        m = { x: a + c / 2, y: b + d / 2, w: c, h: d };
      const tocar = (j: AguaQueSube, x: number, y: number, z: number) => {
        ojo.mirar(j, w, h, m);
        const q = new Vector3(x, y, z).project(ojo.camara);
        const px = Math.round(((q.x + 1) * w) / 2),
          py = Math.round(((1 - q.y) * h) / 2);
        expect(px > a && px < a + c && py > b && py < b + d).toBe(true);
        return ojo.leer(px, py, j);
      };
      for (const q of TAJOS) {
        const j = new AguaQueSube({ ...estado(), secos: 1 << q.id, llaves: [q.id < 2 ? q.id * 2 : 1, q.id % 2] });
        expect(tocar(j, q.x, PISOS[2] - 0.222, q.z)).toEqual(q);
        expect(tocar(j, q.x, PISOS[2] + 0.648, q.z - 0.757)).toEqual(q);
      }
      for (const [i, x] of EJES.entries()) {
        const j = new AguaQueSube({ ...estado(), secos: 1 << (i * 2), cestos: 1 << (i * 2), llaves: [i, 0] });
        expect(tocar(j, x + GIRO, PISOS[2] + 0.483, -ZANJA)).toEqual({ x: x + GIRO, z: -ZANJA });
        expect(tocar(j, x + GIRO, PISOS[2] + 1.255, -ZANJA - 0.46)).toEqual({ x: x + GIRO, z: -ZANJA });
      }
    }
  });
  it('valida bombeos, desvíos y subconjuntos de sal seca y no duplica el recuerdo', () => {
    for (const valor of [
      undefined,
      null,
      0,
      {},
      estado(0, 0),
      estado(0, 3),
      estado(2, 1),
      estado(2.5),
      { ...estado(), secos: 16 },
      { ...estado(), llaves: [0] },
      { ...estado(), llaves: [2, 2] },
      { ...estado(1), secos: 4 },
      { ...estado(), secos: 5, cestos: 6 },
      { ...estado(), secos: 15, cestos: 15 },
    ])
      expect(leerSalinas(valor)).toBeUndefined();
    const p = SaveManager.nueva();
    p.nieblaGaroe = 1;
    try {
      for (const dato of [estado(0, 1), estado(1, 2), { ...estado(), secos: 5, cestos: 1 }]) {
        p.salinas = dato;
        SaveManager.guardar(p);
        const leida = SaveManager.cargar();
        expect(leida?.salinas).toEqual(dato);
        expect(leida?.nieblaGaroe).toBe(1);
      }
      p.salinas = estado(3);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.salinas).toBeUndefined();
      p.salinas = estado();
      p.inventario.push(MOLINO);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.salinas).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toEqual([MOLINO]);
    } finally {
      SaveManager.borrar();
    }
  });
  it('mantiene la longitud de la biela del molino y mueve el pistón en los dos sentidos', () => {
    const alturas = [];
    for (let n = 0; n < 360; n++) {
      const { x, h, y, alfa } = piston((n * Math.PI) / 180);
      expect(Math.hypot(x, 2.861 + h - y)).toBeCloseTo(1.233, 6);
      expect(-Math.sin(alfa) * 1.233).toBeCloseTo(x, 6);
      alturas.push(y);
    }
    expect(Math.max(...alturas) - Math.min(...alturas)).toBeCloseTo(0.622, 6);
  });
  it('sintetiza los once efectos de la salina sin recortes al inicio o al acabar', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const d = new Float32Array(n);
        return { getChannelData: () => d };
      },
    } as unknown as AudioContext;
    for (const s of [
      'tabla',
      'impulso',
      'cobre',
      'fuera',
      'agua',
      'roce',
      'cristal',
      'cesto',
      'salina',
      'aspas',
      'brisa',
    ] as const) {
      const d = eco(c, s).getChannelData(0);
      expect(d.every(a => Number.isFinite(a) && Math.abs(a) < 0.557)).toBe(true);
      expect(d.some(a => Math.abs(a) > 0.041)).toBe(true);
      expect(Math.abs(d[0]) + Math.abs(d.at(-1)!)).toBeLessThan(0.001);
    }
  });
});

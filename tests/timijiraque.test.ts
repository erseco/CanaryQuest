import { describe, it, expect } from 'vitest';
import { Group, Matrix4, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { TIMIJIRAQUE, VISITAS } from '../src/data/dialogos';
import { SITIOS } from '../src/atlas/carta';
import { ISLAS, proyectarLugar } from '../src/data/islas';
import geografia from '../src/data/geografia.json';
import { PANORAMAS } from '../src/data/panoramas';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';
import { SaveManager } from '../src/sistemas/SaveManager';
import {
  inicio,
  camino,
  muelle,
  alturaPaseo,
  transitable,
  rutaPuerto,
  tocarPaseo,
  puebloDeTerminal,
} from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, encajarEnPantalla, seguirPaseo } from '../src/puerto/encuadre';
import {
  CALLE,
  MEDIO,
  PIE,
  PLAZA,
  MESA,
  SOMBRA,
  PALMAS,
  PARADAS,
  SUELOS,
  cota,
  rompiente,
  arena,
  siguienteTimijiraque,
} from '../src/puerto/sitios/timijiraque-plano';
import { relojAnimal } from '../src/puerto/observar-animal';
import type { Obras } from '../src/puerto/sitios/pinar-taller';
import { bando, vuelo, VUELTA as AIRE, POSICIONES as AVE } from '../src/puerto/timijiraque/vencejos';
import { lagarto, paso, VUELTA as MURO, POSICIONES as LAGARTO } from '../src/puerto/timijiraque/lagarto';
import { resaca, CICLO } from '../src/puerto/timijiraque/olas';
import { muestra } from '../src/puerto/timijiraque/sonido';

const id = 'timijiraque',
  puerto = 'la-estaca';
describe('Timijiraque, entre el túnel de La Estaca y la Plaza del Pozo', () => {
  it('coloca la cala al sur y al oeste del puerto y reserva su salida por el paseo del Varadero', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    const p = proyectarLugar(geografia['el-hierro']['eh-la-estaca']);
    expect(SITIOS[id].carta.x).toBeLessThan(p.x);
    expect(SITIOS[id].carta.y).toBeGreaterThan(p.y);
    expect(PUEBLOS[id].salidas.tierra).toBe(puerto);
    expect(PUEBLOS[puerto].salidas.guagua?.destino).toBe(id);
    const enlace = camino(puerto, id);
    expect(enlace.z).toBeGreaterThan(26);
    for (const a of [
      inicio(puerto),
      muelle(puerto),
      camino(puerto),
      camino(puerto, 'la-caleta'),
      ...PUEBLOS[puerto].rincones,
    ]) {
      expect(rutaPuerto(a, enlace, puerto).at(-1)).toMatchObject(enlace);
      expect(rutaPuerto(enlace, a, puerto).at(-1)).toMatchObject({ x: a.x, z: a.z });
    }
  });
  it('distingue las dos rampas, las dos escaleras y la rampa de la plaza', () => {
    for (const [a, b, u, v, y, h] of [
      [2, -9.285, 2, 3.8, CALLE, MEDIO],
      [5, -4.371, 5, 6.544, PIE, MEDIO],
      [3.8, 14.18, 6.71, 14.18, MEDIO, PIE],
      [0, 25.61, 3.271, 25.61, CALLE, MEDIO],
      [-10.171, 11.551, -12.128, 11.551, CALLE, PLAZA],
    ]) {
      expect(alturaPaseo(a, b, id)).toBeCloseTo(y);
      expect(alturaPaseo(u, v, id)).toBeCloseTo(h);
      expect(alturaPaseo((a + u) / 2, (b + v) / 2, id)).toBeCloseTo((y + h) / 2, 1);
    }
    for (const z of PALMAS) expect(transitable(SOMBRA, z, id)).toBe(false);
    expect(transitable(MESA.x, MESA.z, id)).toBe(false);
    expect(transitable(-7, 6, id)).toBe(false);
    expect(transitable(-7, 12, id)).toBe(true);
    expect(transitable(3.77, 3, id)).toBe(false);
  });
  it('conecta las doce paradas, el túnel y la acera sin atravesar pretiles ni saltar de cota', () => {
    const puntos = [inicio(id), camino(id), ...PARADAS];
    for (const a of puntos) {
      const h = alturaPaseo(a.x, a.z, id);
      const vertical = tocarPaseo({ x: a.x, y: 17, z: a.z }, { x: 0, y: -1, z: 0 }, id, 34);
      expect(vertical?.distancia).toBeCloseTo(17 - h, 4);
      for (const b of puntos) {
        if (a === b) continue;
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toMatchObject({ x: b.x, z: b.z });
        let ultimo = a,
          altura = h;
        for (const fin of ruta) {
          const n = Math.ceil(Math.hypot(fin.x - ultimo.x, fin.z - ultimo.z) / 0.123);
          for (let i = 1; i <= n; i++) {
            const x = ultimo.x + ((fin.x - ultimo.x) * i) / n,
              z = ultimo.z + ((fin.z - ultimo.z) * i) / n,
              y = alturaPaseo(x, z, id);
            if (!transitable(x, z, id) || Math.abs(y - altura) > 0.071 || Math.abs(cota(x, z) - y) > 0.006)
              throw Error(JSON.stringify({ x, z, y, altura }));
            altura = y;
          }
          ultimo = fin;
        }
      }
    }
  });
  it('T propone la misma parada al hablar, al cerrar y al regresar del puerto', () => {
    let siguiente = siguienteTimijiraque(camino(id).x, camino(id).z);
    expect(siguiente).toBe(TIMIJIRAQUE.tunel);
    expect(siguienteTimijiraque(inicio(id).x, inicio(id).z)).toBe(siguiente);
    for (const r of PARADAS) {
      expect(r.nombre).toBe(siguiente.nombre);
      siguiente = siguienteTimijiraque(r.x, r.z, r.nombre);
      expect(siguienteTimijiraque(r.x, r.z)).toBe(siguiente);
    }
    expect(siguiente).toBe(TIMIJIRAQUE.tunel);
  });

  it('respeta el margen de la interfaz al mostrar los dos lados de cada rincón', () => {
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [3840, 2160, 106, 1870],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      const m = Math.min(0.38 * h, 0.384 * w);
      encajarEnPantalla(c, w, h, cab, pie, h / 2 - m, h / 2 + m);
      for (const [motivo, pagina, x, y, z] of [
        ['tunel', 0, -4, 9.464, -19.927],
        ['tunel', 0, 0.224, 3.54, -16.568],
        ['tunel', 1, -2.433, 9.083, -20.221],
        ['figura', 0, 1.746, 5.427, -13.503],
        ['figura', 0, 1.861, 4.031, -13.531],
        ['colada', 0, 14.116, 4.433, -19.899],
        ['ola', 0, 16.182, -0.719, 7.194],
        ['bahia', 0, -14.53, 6.392, 18.212],
        ['salina', 0, -16.231, 4.761, 7.984],
        ['salina', 0, -13.961, 4.719, 8.688],
        ['figura', 1, 1.746, 5.427, -13.503],
        ['figura', 1, 1.861, 4.031, -13.531],
        ['colada', 1, 14.116, 4.433, -19.899],
        ['ola', 1, 16.182, -0.719, 7.194],
        ['bahia', 1, -14.53, 6.392, 18.212],
        ['salina', 1, -16.231, 4.761, 7.984],
        ['salina', 1, -13.961, 4.719, 8.688],
        ['pozo', 0, -18.767, 6.463, 10.631],
        ['pozo', 1, -16.871, 4.952, 7.916],
        ['sombra', 0, 8.706, 2.833, -2.36],
        ['sombra', 0, 8.706, -0.248, -2.36],
        ['parque', 0, 8.453, 3.391, 24.872],
        ['parque', 1, 15.542, 4.312, 31.617],
        ['banco', 0, -0.927, 3.809, 27.28],
        ['banco', 1, -14.14, 5.786, 9.731],
      ] as const) {
        const d = PARADAS.find(r => r.detalle?.motivo === motivo)!.detalle!;
        mirarDetalle(c, d, pagina * d.segunda, DISTANCIA_INICIAL);
        c.updateMatrixWorld(true);
        const p = new Vector3(x, y, z).project(c),
          py = (1 - p.y) * h * 0.5;
        expect(py, motivo).toBeGreaterThan(cab);
        expect(py, motivo).toBeLessThan(pie);
        expect(Math.abs(p.x), motivo).toBeLessThan(0.963);
        expect(Math.abs(p.z)).toBeLessThan(1);
      }
      c.clearViewOffset();
      for (const { x, z } of PARADAS) {
        const p = new Vector3(x, cota(x, z), z);
        for (let j = 0; j < 20; j++) {
          seguirPaseo(c, p.clone(), p, PUEBLOS[id].plano, (2 * Math.PI * j) / 20, 17.391, h, 0.05);
          c.updateMatrixWorld(true);
          expect(Math.abs(p.clone().project(c).y)).toBeLessThan(0.94);
        }
      }
    }
  });
  it('inclina las alas y mueve la cola sin saltos al repetir la vuelta ni al pausar', () => {
    for (const [posturas, animar, ciclo] of [
      [AVE, vuelo, AIRE],
      [LAGARTO, paso, MURO],
    ] as const) {
      expect(posturas.map(t => animar(t).pose)).toEqual([0, 1, 2, 3]);
      expect(animar(ciclo)).toEqual(animar(0));
      const reloj = relojAnimal(posturas);
      const m = { pose: 1, pausa: false, lento: true };
      const lento = reloj(1, false, m);
      expect(lento).toBeGreaterThan(0);
      expect(lento).toBeLessThan(0.33);
      m.pausa = true;
      expect(reloj(0.5, false, m)).toBe(lento);
      expect(reloj(3, true, m)).toBe(posturas[1]);
      let v = animar(0);
      for (let j = 1; j <= 600; j++) {
        const a = animar((j * ciclo) / 600);
        if (Math.hypot(a.x - v.x, a.y - v.y, a.z - v.z) > 0.073) throw Error('Salto de posición en ' + j);
        v = a;
      }
    }
    expect(vuelo(AVE[1]).brazo).toBeGreaterThan(0.6);
    expect(vuelo(AVE[2]).brazo).toBeLessThan(-0.2);
    expect(vuelo(AVE[3]).alabeo).toBeGreaterThan(0.821);
    expect(paso(LAGARTO[1]).lengua).toBe(1);
  });
  it('la espuma avanza por la pendiente y retrocede sin alcanzar la zona de paso', () => {
    const bajo = rompiente(7);
    expect(arena(bajo, 7)).toBeCloseTo(-0.84);
    let entrada = Infinity,
      salida = -Infinity;
    for (let i = 0; i < 96; i++) {
      const x = resaca((CICLO * i) / 96, 7).x;
      entrada = Math.min(entrada, x);
      salida = Math.max(salida, x);
      expect(transitable(x, 7, id)).toBe(false);
    }
    expect(salida - entrada).toBeGreaterThan(0.94);
    expect(arena(entrada, 7)).toBeGreaterThan(arena(salida, 7));
  });
  it('conserva ambos bordes de cada franja, incluida la parte invisible del velo de agua', () => {
    const franjas = SUELOS.filter(s => s.r[0] === 7.497);
    expect(franjas).toHaveLength(30);
    let holgura = Infinity;
    for (const {
      r: [, a, x, b],
    } of franjas) {
      for (let i = 0; i <= 28; i++) {
        const z = a - 0.01 + (i * (b - a + 0.02)) / 28;
        const { borde } = resaca(0.931, z);
        holgura = Math.min(holgura, borde - x - 0.01);
        for (let j = 0; j < 90; j++) if (resaca(j * 0.179, z).x < borde) throw Error('Frente fuera del velo');
      }
    }
    expect(holgura).toBeGreaterThan(0.035);
    expect(transitable(17.38, -4, id)).toBe(true);
    expect(resaca(0.931, -4).borde).toBeGreaterThan(17.38);
  });
  it('encuadra la cola y ambas alas al volver de la curva con la máxima ampliación', () => {
    for (const [motivo, crear, ciclo] of [
      ['vencejo', bando, AIRE],
      ['lagarto', lagarto, MURO],
    ] as const) {
      const escena = new Group();
      const animar = crear({ t: { escena }, marcar: () => {}, tocar: () => new Mesh() } as unknown as Obras);
      const detalle = PARADAS.find(r => r.detalle?.motivo === motivo)!.detalle!;
      const sujeto = escena.children[0];
      const v = new Vector3(),
        vp = new Matrix4(),
        mvp = new Matrix4();
      for (const [w, h, cab, pie] of [
        [390, 844, 66, 409],
        [1280, 720, 75, 463],
        [480, 320, 49, 134],
      ]) {
        const c = new PerspectiveCamera(37, w / h, 0.5, 175),
          m = Math.min(0.38 * h, 0.384 * w);
        encajarEnPantalla(c, w, h, cab, pie, h / 2 - m, h / 2 + m);
        let limite = 0;
        for (const pagina of [0, 1])
          for (let i = 0; i < 60; i++) {
            const { x, y, z } = animar(ciclo / 60, false, undefined);
            mirarDetalle(c, { ...detalle, x, y, z }, pagina * detalle.segunda, 16);
            c.updateMatrixWorld(true);
            sujeto.updateWorldMatrix(true, true);
            vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
            sujeto.traverseVisible(q => {
              if (!(q instanceof Mesh)) return;
              const p = q.geometry.attributes.position;
              mvp.multiplyMatrices(vp, q.matrixWorld);
              for (let n = 0; n < p.count; n += 4) {
                v.fromBufferAttribute(p, n).applyMatrix4(mvp);
                limite = Math.max(limite, Math.abs(v.x), Math.abs((1 - v.y) * h - cab - pie) / (pie - cab));
              }
            });
          }
        expect(limite, motivo).toBeGreaterThan(0.28);
        expect(limite, motivo).toBeLessThan(0.98);
      }
    }
  });
  it('el reclamo y el oleaje arrancan y terminan sin chasquidos', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const datos = new Float32Array(n);
        return { getChannelData: () => datos };
      },
    } as unknown as AudioContext;
    for (const voz of ['mar', 'vencejos'] as const) {
      const a = muestra(c, voz).getChannelData(0);
      expect(a.every(v => Number.isFinite(v) && Math.abs(v) < 0.5)).toBe(true);
      expect(a.some(v => Math.abs(v) > 0.016)).toBe(true);
      expect(Math.abs(a[0]) + Math.abs(a[a.length - 1])).toBeLessThan(0.0001);
    }
  });
  it('la postal permanece al volver al ferry y cargar el viaje', () => {
    expect(PANORAMAS.some(p => p.pueblo === id)).toBe(true);
    const p = SaveManager.nueva();
    descubrir(p, puerto);
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, puerto);
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});

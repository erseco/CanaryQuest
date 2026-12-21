import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { GAROE, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { ISLAS, proyectarLugar } from '../src/data/islas';
import geografia from '../src/data/geografia.json';
import { PANORAMAS } from '../src/data/panoramas';
import {
  inicio,
  camino,
  alturaPaseo,
  rutaPuerto,
  tocarPaseo,
  transitable,
  puebloDeTerminal,
} from '../src/puerto/paseo';
import {
  DISTANCIA_INICIAL,
  mirarDetalle,
  mirarPanorama,
  encajarEnPantalla,
  seguirPaseo,
} from '../src/puerto/encuadre';
import {
  PARADAS,
  PATIO,
  CURVA,
  PIE,
  TARIMA,
  TIL,
  cota,
  siguienteGaroe,
  SUELOS,
  BARANDAS_ALBERCAS,
  DISTANCIA_GAROE,
  MINIMA_GAROE,
  BARANDAS_ESCALERA,
} from '../src/puerto/sitios/garoe-plano';
import { suelo, PILAS } from '../src/puerto/garoe/monte';
import { goteo } from '../src/puerto/garoe/lluvia';
import { relojAnimal } from '../src/puerto/observar-animal';
import { vuelo, POSTURAS as AVE, PERIODO as CICLO_AVE } from '../src/puerto/garoe/herrerillo';
import { salto, POSTURAS as RANA, PERIODO as CICLO_RANA } from '../src/puerto/garoe/ranita';
import { muestra } from '../src/puerto/garoe/sonido';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'garoe';
describe('Del patio del Garoé al fondo del barranco', () => {
  it('sitúa el árbol al oeste de Valverde y enlaza su calle alta en las dos direcciones', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.x).toBeLessThan(proyectarLugar(geografia['el-hierro'].valverde).x);
    expect(PUEBLOS.valverde.salidas.desvio?.destino).toBe(id);
    expect(PUEBLOS[id].salidas.tierra).toBe('valverde');
    const s = camino('valverde', id);
    expect(transitable(s.x, s.z, 'valverde')).toBe(true);
    for (const a of [inicio('valverde'), camino('valverde'), ...PUEBLOS.valverde.rincones]) {
      expect(rutaPuerto(a, s, 'valverde').at(-1)).toMatchObject(s);
      expect(rutaPuerto(s, a, 'valverde').at(-1)).toMatchObject({ x: a.x, z: a.z });
    }
  });
  it('cruza el recodo, los escalones y las tablas sin meterse en las albercas ni pisar las raíces', () => {
    expect(alturaPaseo(-25.08, 3.456, id)).toBe(PATIO);
    expect(alturaPaseo(1.05, -11.023, id)).toBe(CURVA);
    expect(alturaPaseo(11.04, -1.613, id)).toBeCloseTo(PIE);
    expect(alturaPaseo(12.3, 5.386, id)).toBeCloseTo(TARIMA);
    for (const { x, z } of [TIL, ...PILAS]) expect(transitable(x, z, id)).toBe(false);
    const todas = [inicio(id), camino(id), ...PARADAS];
    for (const a of todas) {
      const h = alturaPaseo(a.x, a.z, id);
      const vertical = tocarPaseo({ x: a.x, y: 17, z: a.z }, { x: 0, y: -1, z: 0 }, id, 34);
      expect(vertical?.distancia).toBeCloseTo(17 - h, 4);
      for (const b of todas) {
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
            if (
              !transitable(x, z, id) ||
              Math.abs(y - altura) > 0.055 ||
              Math.abs(cota(x, z) - y) > 0.001 ||
              suelo(x, z) > y + 0.012
            )
              throw Error(JSON.stringify({ x, z, y, altura }));
            altura = y;
          }
          ultimo = fin;
        }
      }
    }
  });
  it('reserva espacio para los hombros en los seis pasamanos, incluso al doblar la esquina', () => {
    for (const [a, b, c, d] of [...BARANDAS_ESCALERA, ...BARANDAS_ALBERCAS]) {
      expect(a === c || b === d).toBe(true);
      for (const {
        r: [x, z, X, Z],
      } of SUELOS) {
        const dx = Math.max(0, Math.min(a, c) - X, x - Math.max(a, c)),
          dz = Math.max(0, Math.min(b, d) - Z, z - Math.max(b, d));
        expect(Math.hypot(dx, dz)).toBeGreaterThan(0.337);
      }
    }
  });
  it('encadena las nueve miradas desde la pista y elige igual al cerrar el texto', () => {
    let siguiente = siguienteGaroe(camino(id).x, camino(id).z);
    expect(siguiente).toBe(GAROE.centro);
    expect(siguienteGaroe(inicio(id).x, inicio(id).z)).toBe(siguiente);
    for (const r of PARADAS) {
      expect(r.nombre).toBe(siguiente.nombre);
      siguiente = siguienteGaroe(r.x, r.z, r.nombre);
      expect(siguienteGaroe(r.x, r.z)).toBe(siguiente);
    }
    expect(siguiente).toBe(GAROE.centro);
  });

  it('ofrece dos pasos de zoom y mantiene al viajero visible al girar junto al talud', () => {
    expect(DISTANCIA_GAROE - MINIMA_GAROE).toBeCloseTo(6);
    const c = new PerspectiveCamera(37, 1.53, 0.5, 175);
    for (const d of [MINIMA_GAROE, DISTANCIA_GAROE, 19, 42, 58])
      for (const { x, z } of PARADAS) {
        const p = new Vector3(x, cota(x, z), z);
        for (let i = 0; i < 32; i++) {
          seguirPaseo(c, p.clone(), p, PUEBLOS[id].plano, (Math.PI * i) / 16, d, 0, 0.05);
          let libre = Infinity;
          for (let j = 1; j <= 51; j++) {
            const q = p.clone();
            q.y += 0.894;
            q.lerp(c.position, j / 51);
            libre = Math.min(libre, q.y - suelo(q.x, q.z));
          }
          expect(libre).toBeGreaterThan(0.1);
        }
      }
  });
  it('deja la copa, el pie, las gotas y los animales entre la cabecera y el texto', () => {
    const panorama = PANORAMAS.find(p => p.pueblo === id)!;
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
        ['arbol', 0, 12.36, 2.7, 8.35],
        ['arbol', 0, 12.94, 10.44, 8.27],
        ['arbol', 0, 9.33, 7.58, 7.992],
        ['arbol', 0, 16.56, 6.615, 7.287],
        ['arbol', 1, 12.351, 2.797, 8.35],
        ['arbol', 1, 13.053, 5.476, 8.191],
        ['hoja', 0, 10.371, 5.168, 7.426],
        ['hoja', 0, 10.916, 5.51, 7.56],
        ['hoja', 1, 10.363, 5.286, 7.428],
        ['hoja', 1, 10.371, 5.168, 7.426],
        ['herrerillo', 1, 0.567, 5.39, -13.21],
        ['herrerillo', 1, 0.649, 5.697, -13.209],
        ['rana', 1, 24.273, 1.14, -6.217],
        ['rana', 1, 24.383, 1.348, -6.113],
        ['centro', 0, -22.883, 8.385, 3.187],
        ['centro', 1, -26.883, 9.312, 5.111],
        ['agua', 1, 20.56, 2.219, -3.246],
        ['agua', 1, 20.56, 0.992, -3.246],
        ['bocas', 0, 14.267, 1.82, -0.419],
        ['bocas', 0, 15.596, 1.561, -0.741],
        ['vuelta', 0, 10.516, 1.78, -3.146],
      ] as const) {
        const d = PARADAS.find(r => r.detalle?.motivo === motivo)!.detalle!;
        mirarDetalle(c, d, pagina * d.segunda, DISTANCIA_INICIAL);
        c.updateMatrixWorld(true);
        const p = new Vector3(x, y, z).project(c),
          py = ((1 - p.y) * h) / 2;
        expect(py, motivo).toBeGreaterThan(cab);
        expect(py, motivo).toBeLessThan(pie);
        expect(Math.abs(p.x), motivo).toBeLessThan(0.963);
        expect(Math.abs(p.z)).toBeLessThan(1);
      }
      c.clearViewOffset();
      for (let i = 0; i < 60; i++) {
        mirarPanorama(c, new Vector3(), panorama, i);
        expect(c.position.y).toBeGreaterThan(suelo(c.position.x, c.position.z) + 1.4);
      }
    }
  });

  it('sigue las cuatro posturas de cada animal y regresa al mismo apoyo sin trasladar la pausa a la otra especie', () => {
    for (const [posturas, animar, ciclo] of [
      [AVE, vuelo, CICLO_AVE],
      [RANA, salto, CICLO_RANA],
    ] as const) {
      expect(posturas.map(t => animar(t).pose)).toEqual([0, 1, 2, 3]);
      expect(animar(ciclo)).toEqual(animar(0));
      const reloj = relojAnimal(posturas);
      const m = { pose: 2, pausa: false, lento: true };
      expect(reloj(1, false, m)).toBeCloseTo(0.226);
      m.pausa = true;
      expect(reloj(1, false, m)).toBeCloseTo(0.226);
      expect(reloj(1, true, m)).toBe(posturas[2]);
      m.pose = 3;
      expect(reloj(1, true, m)).toBe(posturas[3]);
      expect(reloj(1, false, undefined)).toBeCloseTo(1.226);
      let ultimo = animar(0);
      for (let j = 1; j <= 600; j++) {
        const p = animar((ciclo * j) / 600);
        if (Math.hypot(p.x - ultimo.x, p.y - ultimo.y, p.z - ultimo.z) > 0.072)
          throw Error('Salto discontinuo en ' + j);
        ultimo = p;
      }
    }
    expect(vuelo(AVE[2]).abierto).toBe(1);
    expect(salto(2.121).altura).toBeLessThan(salto(2.055).altura);
    expect(salto(2.121).y).toBeCloseTo(salto(2.121).altura);
  });
  it('la punta de la hoja cede y se suelta la gota antes de tocar la tarima', () => {
    const a = goteo(2.983),
      b = goteo(3.084),
      c = goteo(3.184);
    expect(a.peso).toBe(1);
    expect(a.x).toBeCloseTo(c.x, 3);
    expect(b.y - c.y).toBeCloseTo(4.905 * (0.2 ** 2 - 0.1 ** 2), 4);
    expect(goteo(3.733).y).toBeLessThan(TARIMA);
    // La brisa no se reinicia al soltar una gota. La nueva empieza
    // sin peso y el nervio central conserva el ángulo de la brisa.
    const nueva = goteo(3.786);
    expect(nueva.peso).toBe(0);
    expect(nueva.caida).toBe(0);
    expect(nueva.y).toBeGreaterThan(5.15);
    expect(Math.abs(nueva.movimiento - goteo(3.785).movimiento)).toBeLessThan(0.002);
  });
  it('sintetiza los cuatro sonidos sin cortes en los extremos', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const datos = new Float32Array(n);
        return { getChannelData: () => datos };
      },
    } as unknown as AudioContext;
    for (const sonido of ['viento', 'ave', 'agua', 'ranita'] as const) {
      const a = muestra(c, sonido).getChannelData(0);
      expect(a.every(v => Number.isFinite(v) && Math.abs(v) < 0.5)).toBe(true);
      expect(a.some(v => Math.abs(v) > 0.016)).toBe(true);
      expect(Math.abs(a[0]) + Math.abs(a[a.length - 1])).toBeLessThan(0.0001);
    }
  });
  it('conserva la postal del Garoé al salir por la pista', () => {
    const p = SaveManager.nueva();
    descubrir(p, 'valverde');
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, 'valverde');
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});

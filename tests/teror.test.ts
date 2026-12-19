import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { DISTANCIA_INICIAL, mirarDetalle, seguirPaseo } from '../src/puerto/encuadre';
import { paredRecortada } from '../src/puerto/visibilidad';
import { PARADAS } from '../src/puerto/sitios/teror-plano';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'teror');
const rincon = (nombre: string) => PUEBLOS.teror.rincones.find(r => r.nombre === nombre)!;

describe('Teror', () => {
  it('se pisan la plaza, las calles y los bordes, no los edificios', () => {
    expect(pisa(0, 7.5)).toBe(true); // plaza del Pino
    expect(pisa(27, 11.25)).toBe(true); // calle Real de la Plaza
    expect(pisa(-38, 10)).toBe(true); // explanada de la Fuente Agria
    expect(pisa(0, -40)).toBe(true); // paseo central del jardín de Osorio
    expect(pisa(0, -43)).toBe(true); // ante la casona de Osorio
    expect(pisa(0, -10)).toBe(false); // la basílica
    expect(pisa(8.3, -1.7)).toBe(false); // la Torre Amarilla
    expect(pisa(30, 6)).toBe(false); // casas de la calle Real
    expect(pisa(51, 0)).toBe(false); // fábrica de Donuts
    expect(pisa(-52, 8)).toBe(false); // planta embotelladora
    expect(pisa(-4, -38)).toBe(false); // parterre del jardín
  });

  it('la fuente queda abajo, en el barranco, y la finca arriba', () => {
    expect(alturaPaseo(-38, 10, 'teror')).toBe(-3);
    expect(alturaPaseo(0, -40, 'teror')).toBe(2.5);
    expect(alturaPaseo(0, 7, 'teror')).toBe(0);
  });

  it('desde la plaza se llega andando a la Fuente Agria, a Osorio y a la fábrica de Donuts', () => {
    for (const nombre of ['Fuente Agria', 'Finca de Osorio', 'Laurisilva de Osorio', 'Fábrica de Donuts']) {
      const destino = rincon(nombre);
      expect(rutaPuerto(inicio('teror'), destino, 'teror').at(-1)).toEqual(destino);
    }
  });

  it('los textos de los rincones son breves', () => {
    for (const r of PUEBLOS.teror.rincones) expect(r.texto.length).toBeLessThanOrEqual(140);
  });
});

describe('Las dos aceras de la calle Real', () => {
  it('conserva el eje de paso e incorpora el portal por Herrería', () => {
    for (let n = 0; n <= 128; n++) {
      const x = 12 + n * 0.25;
      for (const z of [9.5, 11.25, 13]) expect(pisa(x, z)).toBe(true);
    }
    expect(pisa(20.37, 5.86)).toBe(true);
    for (const [x, z] of [
      [17.1, 5.86],
      [23.87, 14.4],
      [32.18, 13.69],
      [31.26, 7.53],
      [9.69, 4.07],
      [11.52, 13.39],
      [51.889, 11.5],
    ])
      expect(pisa(x, z)).toBe(false);
  });

  it('admite la ida y vuelta por ambas aceras, el barranco y la finca', () => {
    for (const r of PARADAS) {
      expect(pisa(r.x, r.z), r.nombre).toBe(true);
      expect(rutaPuerto(inicio('teror'), r, 'teror').at(-1)).toEqual(r);
      expect(rutaPuerto(r, inicio('teror'), 'teror').at(-1)).toEqual(inicio('teror'));
      if (r.detalle) {
        expect(r.reverso?.length).toBeGreaterThan(0);
        expect(r.reverso!.length).toBeLessThanOrEqual(140);
      }
    }
  });

  it('recorta el faldón que tapa al viajero y deja intacto el balcón de enfrente', () => {
    const c = new PerspectiveCamera(37, 1.66, 0.5, 175);
    const v = new Vector3(31, 0, 11.18);
    seguirPaseo(c, v.clone(), v, PUEBLOS.teror.plano, 0, 18.86, 640, 1 / 60);
    c.updateMatrixWorld();
    const frente = new Vector3(31, 5.366, 9.21);
    expect(paredRecortada(c, v, frente, 10)).toBe(true);
    expect(paredRecortada(c, v, frente, 10, true)).toBe(false);
    expect(paredRecortada(c, v, new Vector3(31, 3.567, 13.51), 10, true)).toBe(true);
    expect(paredRecortada(c, v, new Vector3(31, 0.071, 13.51), 10, true)).toBe(false);
  });

  it('al entrar caben la Torre Amarilla, la cruz y el viajero en el mismo plano', () => {
    for (const aspecto of [0.389, 0.562, 1, 1.8, 2.1]) {
      const c = new PerspectiveCamera(37, aspecto, 0.5, 175);
      const v = new Vector3(0, 0, 12);
      seguirPaseo(c, v.clone(), v, PUEBLOS.teror.plano, -0.063, 18.86, 620, 1 / 60);
      c.updateMatrixWorld();
      for (const p of [v, new Vector3(8.3, 16.9, -1.7), new Vector3(0, 12.85, 0.5)]) {
        const q = p.clone().project(c);
        expect(Math.max(Math.abs(q.x), Math.abs(q.y))).toBeLessThan(0.94);
        expect(Math.abs(q.z)).toBeLessThan(1);
      }
    }
  });

  it('muestra la tribuna, los escudos, la forja y el escaparate indicados en cada página', () => {
    const referencias = [
      [
        'patronos',
        0,
        [
          [11.425, 3.271, 3.564],
          [11.414, 5.23, 8.429],
        ],
      ],
      [
        'patronos',
        1,
        [
          [19.064, 3.393, 4.954],
          [19.085, 3.406, 7.004],
        ],
      ],
      [
        'calle',
        1,
        [
          [24.485, 3.476, 13.027],
          [28.33, 4.254, 13.019],
        ],
      ],
      [
        'henriquez',
        0,
        [
          [28.238, 5.139, 9.16],
          [33.901, 3.057, 9.162],
        ],
      ],
      [
        'telegrafo',
        1,
        [
          [26.091, 5.238, 13.566],
          [26.722, 4.746, 13.562],
        ],
      ],
      [
        'barberia',
        1,
        [
          [30.125, 1.938, 13.312],
          [30.327, 1.291, 13.312],
        ],
      ],
      [
        'chorizo',
        0,
        [
          [35.099, 0.973, 8.833],
          [36.794, 1.872, 8.842],
        ],
      ],
    ] as const;
    for (const aspecto of [0.389, 0.562, 1, 1.8, 2.11]) {
      const c = new PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const [clave, pagina, puntos] of referencias) {
        const d = PARADAS.find(r => r.detalle?.motivo === clave)!.detalle!;
        mirarDetalle(c, d, pagina * d.segunda, DISTANCIA_INICIAL);
        c.updateMatrixWorld();
        for (const [x, y, z] of puntos) {
          const q = new Vector3(x, y, z).project(c);
          expect(Math.max(Math.abs(q.x), Math.abs(q.y)), clave).toBeLessThan(0.93);
          expect(Math.abs(q.z)).toBeLessThan(1);
        }
      }
    }
  });
});

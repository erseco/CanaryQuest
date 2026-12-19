import type { Sitio, Taller } from '../maqueta';
import { armarGolfo } from './escarpe';
import { laMaceta } from './maceta';
import { rocaCurva } from './abanico';
import { PLAZAS } from './frontera-plano';
import { baranda, puntagrande } from './puntagrande';
import { tendedero } from '../colada/tendedero';
import { sanJuan } from './san-juan';
import { GOLFO } from '../../data/dialogos';
import { senderoLitoral } from './sendero';
import { losa } from './terreno';

/** La Frontera. La costa se recorre sin corte de cámara ni cambio de escena. */
export function trazarFrontera(t: Taller): Sitio {
  const { pieza, superficie, casa, maceta } = t;
  const { caja, poste } = t.formas;
  const { altura, lava } = armarGolfo(t);
  const { muro, entrada, hitos, falua } = puntagrande(t);
  const piscinas = laMaceta(t, muro);
  const patio = tendedero(t);

  for (const s of PLAZAS) losa(t, s, s.r[0] >= 43.8 ? '#938887' : '#b4aa9c', 0.33);
  const paradas = senderoLitoral(t, muro, altura);
  baranda(t, 20, -1.26, 33.44, -1.26);
  baranda(t, 38.56, -1.26, 43.55, -1.26);
  baranda(t, 43.55, -1.26, 43.55, -2.22);
  baranda(t, 43.55, -2.22, 60, -2.22);
  baranda(t, 67, 17.14, 74.4, 17.14);
  baranda(t, 67.25, 6.46, 67.25, 17.13);
  baranda(t, 60.25, 6.46, 67.25, 6.46);

  // --- Las Puntas: casas encaladas en la ladera, tierra adentro, y la parada ---
  /** Casa blanca de azotea apoyada en la pendiente: zócalo de piedra que salva el desnivel. */
  const apoyo = (x: number, z: number, w: number, d: number) =>
    Math.min(...[-0.5, 0.5].flatMap((i) => [-0.5, 0.5].map((j) => altura(x + i * w, z + j * d))), altura(x, z));
  const casaLadera = (x: number, w: number, h: number, d: number, tinte: string) => {
    const base = apoyo(x, 7.8, w, d);
    pieza(caja, '#7d7770', x, base - 0.9, 7.8, w + 0.1, 2, d + 0.1);
    casa(x, 7.8, w, h, d, tinte, base);
  };
  for (const [x, w, h, d, tinte] of [
    [18, 4.2, 2.6, 2.6, '#2f6f9f'],
    [24, 4.2, 2.6, 2.6, '#3c8d7a'],
    [30, 4.2, 2.6, 2.6, '#b8863b'],
    [36, 4.2, 2.6, 2.6, '#2f6f9f'],
  ] as const)
    casaLadera(x, w, h, d, tinte);
  // Supermercado con su rótulo, al este de la plaza.
  casaLadera(42.4, 5, 2.8, 3.4, '#34677b');
  pieza(caja, '#d8453b', 42.4, apoyo(42.4, 7.8, 5, 3.4) + 1.55, 9.51, 4.4, 0.7, 0.08);
  pieza(caja, '#f7f2e6', 42.4, apoyo(42.4, 7.8, 5, 3.4) + 1.55, 9.55, 3.8, 0.5, 0.04);
  // La marquesina se puede tocar. Los listones y el tablón de la parada
  // descansan en los pilares, al fondo de la zona reservada al banco.
  const ermita = sanJuan(t, altura);
  const techo = superficie(caja, ermita.acero, 26.3, 2.67, 0.62, 3.04, 0.11, 1.53, 2, 0.12);
  for (const x of [25, 27.6]) {
    pieza(poste, '#3f545c', x, 1.54, 0.23, 0.089, 2.3, 0.089);
    pieza(caja, '#3f545c', x, 2.6, 0.61, 0.09, 0.14, 1.47, 0.12);
    pieza(caja, '#364e4b', x, 0.64, 0.64, 0.1, 0.49, 0.51);
  }
  pieza(caja, '#317069', 26.3, 2.57, 1.37, 3.1, 0.25, 0.1);
  pieza(caja, '#facc62', 26.3, 2.52, 1.43, 2.93, 0.05, 0.02);
  pieza(caja, '#2b6b66', 25.71, 1.74, 0.24, 1.13, 0.81, 0.094);
  pieza(caja, '#e8e4cf', 25.71, 1.74, 0.3, 0.99, 0.68, 0.05);
  for (let i = 0; i < 4; i++) {
    pieza(caja, i % 2 ? '#307977' : '#c06447', 25.71, 1.94 - i * 0.13, 0.33, 0.81, 0.051, 0.024);
    pieza(caja, '#bc8050', 26.3, 0.9, 0.44 + i * 0.134, 2.78, 0.071, 0.111);
    pieza(caja, '#a26543', 26.3, 1.02 + i * 0.127, 0.32, 2.7, 0.11, 0.088);
  }
  for (const x of [22, 33, 40]) maceta(x, 5.6);
  for (const z of [-0.56, 1.83, 4.4])
    pieza(caja, '#cfc2ac', 32, 0.4, z, 23.63, 0.019, 0.17);
  for (let i = 0; i < 9; i++)
    pieza(caja, '#ddd1b9', 21.53 + 2.64 * i, 0.398, 2, 0.14, 0.018, 5.91);

  return {
    falua, corchos: piscinas.corchos, tender: patio.mostrar, fachadas: [entrada.puerta],
    hitos: [
      ...hitos, ...piscinas.hitos, ...paradas, patio.hito, ermita.hito,
      { nombre: GOLFO.abanico.nombre, superficies: [rocaCurva(t, lava)] },
      { nombre: GOLFO.plaza.nombre, superficies: [techo] },
    ],
    actualizar(...args) {
      piscinas.actualizar(...args);
      patio.actualizar(...args);
      ermita.actualizar(...args);
      entrada.actualizar(...args);
    },
    recortables: [muro, entrada.fondo, ermita.hormigon, ermita.acero, lava, piscinas.solarium, piscinas.madera],
    amarres: [[1, 51, -29], [0, -40, -24], [2, -95, -19]],
    enSeco: [],
  };
}

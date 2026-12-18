import type { Sitio, Taller } from '../maqueta';
import { armarGolfo } from './escarpe';
import { laMaceta } from './maceta';
import { PLAZAS } from './frontera-plano';
import { baranda, puntagrande } from './puntagrande';
import { senderoLitoral } from './sendero';
import { losa } from './terreno';

/** La Frontera. La costa se recorre sin corte de cámara ni cambio de escena. */
export function trazarFrontera(t: Taller): Sitio {
  const { pieza, superficie, casa, ventanas, maceta } = t;
  const { caja, poste } = t.formas;
  const { altura, lava } = armarGolfo(t);
  const { muro, hitos, falua } = puntagrande(t);
  const piscinas = laMaceta(t, muro);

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
  // Parada de la guagua: marquesina y banco, junto a la carretera.
  for (const x of [25, 27.6]) pieza(poste, '#3f4648', x, 1.05, 0.1, 0.08, 2.1, 0.08);
  pieza(caja, '#2f5f6f', 26.3, 2.16, 0.1, 2.8, 0.08, 1.6, 0.1);
  pieza(caja, '#594632', 26.3, 0.42, 0.9, 1.8, 0.12, 0.45);
  for (const x of [22, 33, 40]) maceta(x, 5.6);

  // --- Ermita de San Juan Bautista: triángulo blanco y austero, con su cruz ---
  const ex = 50,
    ez = 2.8,
    ey = 0.4;
  const cal = t.materiales.cal.clone();
  cal.color.set('#f6f2e8');
  superficie(caja, cal, ex, ey + 1.7, ez, 6, 3.4, 3.4, 2.2);
  for (const lado of [-1, 1])
    superficie(caja, cal, ex, ey + 3.55, ez + lado * 0.85, 6.2, 0.12, 1.9, 2, -lado * 0.28);
  pieza(caja, '#4a3b30', ex, ey + 1.55, ez + 1.76, 0.8, 2.1, 0.06);
  ventanas.push([ex, ey + 1.7, ez + 1.82, 0.5, 1.6, 0.05]);
  pieza(caja, '#4a3b30', ex, ey + 3.1, ez + 1.73, 0.35, 0.06, 0.06); // la cruz de la fachada
  pieza(caja, '#4a3b30', ex, ey + 3.3, ez + 1.73, 0.06, 0.4, 0.06);

  return {
    falua,
    hitos: [...hitos, ...piscinas.hitos, ...paradas],
    actualizar: piscinas.actualizar,
    recortables: [muro, cal, lava, piscinas.solarium],
    amarres: [[1, 51, -29], [0, -40, -24], [2, -95, -19]],
    enSeco: [],
  };
}

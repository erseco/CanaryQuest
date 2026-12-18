import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { armarGolfo } from './escarpe';
import { SUELOS } from './frontera-plano';
import { baranda, puntagrande } from './puntagrande';
import { losa } from './terreno';

/** La Frontera. La costa se recorre sin corte de cámara ni cambio de escena. */
export function trazarFrontera(t: Taller): Sitio {
  const { pieza, superficie, casa, ventanas, blanco, maceta } = t;
  const { caja, poste } = t.formas;
  const { altura, lava } = armarGolfo(t);
  const { muro, hitos } = puntagrande(t);

  for (const s of SUELOS) losa(t, s, s.r[0] >= 43.8 ? '#938887' : '#b4aa9c', 0.33);
  for (let x = -84; x <= 54; x += 6) baranda(t, x, -1.26, x + 5.95, -1.26);
  baranda(t, 67, 17.14, 74.4, 17.14);
  baranda(t, 67.25, 6.46, 67.25, 17.13);
  baranda(t, 60.25, 6.46, 67.25, 6.46);

  // --- La Maceta: los charcos de marea sobre la lava, con su pretil y el kiosko ---
  const vasos: [number, number, number, number][] = [
    [-85, 5.5, -77, 8.2],
    [-74, 4.5, -66, 7.7],
  ];
  const agua = new T.MeshStandardMaterial({ color: '#2fbfd0', roughness: 0.2, emissive: '#0b5a63', emissiveIntensity: 0.2 });
  for (const [x0, z0, x1, z1] of vasos) {
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2;
    for (const lado of [-1, 1]) {
      pieza(caja, '#9a958e', x + lado * (x1 - x0) / 2, 0.38, z, 0.36, 0.33, z1 - z0 + 0.35);
      pieza(caja, '#9a958e', x, 0.38, z + lado * (z1 - z0) / 2, x1 - x0, 0.33, 0.36);
    }
    const lamina = superficie(caja, agua, x, 0.42, z, x1 - x0 - 0.32, 0.05, z1 - z0 - 0.32, 1);
    lamina.receiveShadow = true;
    for (const lado of [-1, 1]) {
      const px = x + lado * (x1 - x0) * 0.42; // escalas de baño
      pieza(poste, '#cfd6d8', px, 0.8, z + (z1 - z0) * 0.32, 0.05, 1.1, 0.05);
      pieza(poste, '#cfd6d8', px, 1.15, z + (z1 - z0) * 0.2, 0.05, 0.4, 0.05, 0, 0, 0.5);
    }
  }
  for (let x = -85; x <= -66; x += 1.4) pieza(caja, '#8a857e', x, 0.5, 8.35, 1.1, 0.5, 0.3); // pretil contra el mar
  pieza(caja, '#f0eadf', -80, 1.15, -0.4, 3.4, 2.3, 3); // kiosko de La Maceta
  pieza(caja, '#a5583b', -80, 2.26, -0.4, 3.7, 0.14, 3.3);
  for (const dx of [-1, 1]) pieza(caja, '#3f6f8f', -80 + dx * 1.3, 1.1, 1.16, 0.9, 1.4, 0.08);
  ventanas.push([-80, 1.35, 1.18, 1.6, 0.9, 0.05]);
  for (let i = 0; i < 7; i++)
    pieza(caja, i % 2 ? '#f4e2b5' : '#2f8f8f', -80 - 1.6 + i * 0.53, 2.32, 0.2, 0.53, 0.07, 1.4, 0.16);

  // --- Mirador Punta del Pozo: el saliente de lava con su barandilla ---
  pieza(caja, '#7d7873', -58, 0.44, 5, 8, 0.1, 5);
  for (let x = -61; x <= -55; x += 0.9) pieza(caja, blanco, x, 0.72, 7.3, 0.1, 0.8, 0.1);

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
    hitos,
    recortables: [muro, cal, lava],
    amarres: [[1, 30, -26], [0, -40, -24]],
    enSeco: [],
  };
}

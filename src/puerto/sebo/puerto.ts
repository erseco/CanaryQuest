import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { PASARELA, TABLAS, RINCONES } from '../sitios/sebo-plano';
import type { Sitio } from '../maqueta';

/** Desde el muelle de pasaje se puede bordear el dique de levante.
 * En el brazo de poniente queda el varadero y se baja al pantalán. */
export function puerto(o: Obras) {
  const { t, bloque, barra, tocar } = o;
  const { caja, poste, esfera } = t.formas;
  const blanco = '#fff6d8',
    tinta = '#38464c',
    viga = '#327784',
    amarillo = '#edad3d';
  function muelle(x: number, z: number, a: number, b: number) {
    bloque('#806d61', (x + a) / 2, -0.704, (z + b) / 2, a - x, 1.278, b - z);
    bloque('#d6bea0', (x + a) / 2, -0.082, (z + b) / 2, a - x + 0.023, 0.164, b - z + 0.022);
  }
  muelle(-24.025, 0.004, -19.995, 15.621);
  muelle(-1.888, 0.003, 11.02, 2.669);
  muelle(11.02, 0.007, 22.731, 13.686);
  muelle(19.241, 13.686, 22.731, 21.072);
  muelle(10.006, 21.072, 22.731, 24.226);
  for (const x of [10.991, 19.227, 22.678]) {
    const z = x === 10.991 ? 8.21 : x === 19.227 ? 17.357 : 12.203;
    const d = x === 10.991 ? 10.925 : x === 19.227 ? 7.432 : 24.126;
    bloque(blanco, x, -0.101, z, 0.102, 0.221, d);
    for (let i = 0; i < d / 2.1; i++) bloque('#38434b', x - 0.065, -0.486, z - d / 2 + 0.931 + 2.1 * i, 0.171, 0.893, 0.42);
  }
  for (let i = 0; i < 16; i++) {
    bloque(i % 2 ? tinta : amarillo, 11.275, 0.012, 3.151 + 0.638 * i, 0.204, 0.016, 0.638);
  }
  // Atalayas de escollera. Los dos morros señalan la bocana hacia el sur.
  function escollera(x: number, z: number, a: number, b: number, ancho: number, alto: number) {
    const largo = Math.hypot(a - x, b - z),
      angulo = Math.atan2(a - x, b - z);
    t.pieza(caja, '#66504b', (x + a) / 2, -0.628, (z + b) / 2, ancho, 1.07, largo, 0, angulo);
    for (let i = 0; i < 3.42 * largo; i++) {
      const u = i / (3.42 * largo);
      const lado = (t.azar() - 0.5) * ancho;
      const r = 0.616 + t.azar() * 0.664;
      t.pieza(
        esfera,
        ['#7d6159', '#745e59', '#534543', '#70605c', '#84695a'][i % 5],
        x + u * (a - x) + lado * Math.cos(angulo),
        -0.243 + alto * (0.51 - 2.67 * (lado / ancho) ** 2) + t.azar() * 0.381,
        z + u * (b - z) - lado * Math.sin(angulo),
        r,
        0.91 * r,
        1.156 * r,
        t.azar(),
        angulo + 0.619,
        t.azar(),
      );
    }
  }
  escollera(24.86, 0.064, 24.86, 23.98, 2.234, 0.59);
  escollera(25.189, 25.441, 10.06, 26.923, 2.253, 0.68);
  escollera(-25.982, 4, -25.782, 14.61, 2.914, 0.513);
  escollera(-25.381, 15.793, -16.11, 26.776, 3.731, 1.226);
  escollera(-16.13, 26.77, -1.191, 28.882, 3.771, 1.319);
  for (const [x, z, verde] of [
    [10.385, 22.028, 1],
    [-1.126, 28.61, 0],
  ]) {
    const tinte = verde ? '#16836a' : '#d54531';
    t.pieza(poste, blanco, x, 0.572, z, 1.019, 1.141, 1.019);
    t.pieza(poste, tinte, x, 1.581, z, 0.748, 1.872, 0.748);
    t.pieza(poste, blanco, x, 1.684, z, 0.761, 0.583, 0.761);
    t.pieza(poste, tinte, x, 2.517, z, 1.018, 0.17, 1.018);
    t.pieza(poste, '#253f4c', x, 2.719, z, 0.49, 0.374, 0.49);
    const cristal = new T.MeshStandardMaterial({ color: verde ? '#bcffc1' : '#ffd9a1', emissive: tinte });
    const luz = t.superficie(poste, cristal, x, 3.008, z, 0.385, 0.331, 0.385, 1);
    t.pieza(poste, tinte, x, 3.189, z, 0.52, 0.109, 0.52);
    if (verde) {
      o.marcar(RINCONES[1].nombre, luz);
      tocar(RINCONES[1].nombre, tinte, x, 2.118, z, 0.747, 0.308, 0.747, poste);
    }
  }
  // Dos escalas de mano y bolardos de hierro.
  for (const [x, z] of [
    [10.956, 4.173],
    [10.956, 11.648],
    [2.174, 2.538],
    [19.25, 15.05],
    [19.25, 20.31],
    [16.313, 21.125],
    [3.942, 2.543],
    [-19.956, 5.041],
  ]) {
    t.pieza(poste, tinta, x, 0.132, z, 0.259, 0.337, 0.259);
    t.pieza(poste, amarillo, x, 0.306, z, 0.443, 0.113, 0.443);
  }
  for (const x of [1.124, 13.77]) {
    const z = x > 2 ? 21.18 : 2.73;
    for (const s of [-1, 1]) barra(amarillo, [x + s * 0.289, -0.842, z], [x + s * 0.289, 0.335, z], 0.05);
    for (let i = 0; i < 5; i++) bloque(amarillo, x, 0.343 - 0.236 * i, z, 0.59, 0.056, 0.073);
  }
  // Pórtico del varadero. El travesaño alto sostiene las eslingas.
  for (const x of [-23.528, -22.18])
    for (const z of [7.433, 10.763]) {
      t.pieza(poste, '#433c39', x, 0.326, z, 0.655, 0.346, 0.655, 0, 0, Math.PI / 2);
      bloque(viga, x, 2, z, 0.2, 3.57, 0.263);
      bloque(amarillo, x, 0.973, z, 0.216, 0.584, 0.287);
      bloque(viga, x, 3.681, 9.098, 0.214, 0.359, 3.769);
    }
  for (const z of [7.446, 10.732]) {
    bloque(viga, -22.85, 3.699, z, 1.861, 0.37, 0.242);
    for (const s of [-1, 1]) barra(amarillo, [-22.85 + 0.589 * s, 3.566, z], [-22.85, 0.827, z], 0.079);
  }
  // Pasarela con listones hasta la plataforma sobre los flotadores.
  const [inicio, , fin] = PASARELA.r,
    altura = TABLAS.y!;
  const rampa = Math.atan2(altura, fin - inicio);
  t.pieza(
    caja,
    '#c7ab82',
    (inicio + fin) / 2 - 0.007,
    altura / 2 - 0.078,
    13,
    Math.hypot(altura, fin - inicio) + 0.061,
    0.156,
    1.893,
    0,
    0,
    rampa,
  );
  for (const z of [12.072, 13.928]) {
    barra('#609493', [inicio, 0, z], [fin, altura, z], 0.14);
    barra('#95b8ae', [inicio, 0.736, z], [fin, 0.736 + altura, z], 0.059);
    for (let i = 0; i <= 3; i++)
      bloque(tinta, inicio + ((fin - inicio) * i) / 3, 0.38 + (altura * i) / 3, z, 0.058, 0.761, 0.064);
  }
  const finP = TABLAS.r[2] + 0.428;
  bloque('#664d40', (fin + finP) / 2, altura - 0.113, 13, finP - fin, 0.173, 1.971);
  const n = 38;
  for (let i = 0; i < n; i++) {
    const x = fin + ((i + 0.5) * (finP - fin)) / n;
    bloque(['#c58a51', '#d59758', '#e5b171', '#e9ba88'][i % 4], x, altura - 0.046, 13, (finP - fin) / n - 0.017, 0.092, 2.017);
    if (i % 8 === 1) bloque(tinta, x, altura - 0.376, 13, 1.13, 0.492, 1.888);
  }
  for (const [x, z, y] of [
    [-5.719, 12.284, 0.374],
    [-10.373, 14.089, 0.232],
    [-16.116, 11.912, 0.299],
  ]) {
    t.pieza(poste, '#715345', x, (y - 1.128) / 2, z, 0.358, y + 1.128, 0.358);
    t.pieza(poste, '#d7c397', x, y - 0.191, z, 0.372, 0.139, 0.372);
    t.pieza(poste, blanco, x, y - 0.048, z, 0.342, 0.095, 0.342);
  }
  for (let i = 0; i < 2; i++) {
    const x = -13.746 + i * 5.675;
    bloque('#986848', x, -0.564, 19.367, 0.808, 0.341, 10.787);
    for (let k = 0; k < 4; k++) bloque('#edbc83', x, -0.474, 15.77 + k * 2.569, 0.762, 0.126, 2.49);
  }
}

export const AMARRES: Sitio['amarres'] = [
  [0, 0.5, 5.189, 1.653],
  [2, 4.237, 4.681, 0.262],
  [1, -10.761, 19.542, -0.122],
  [2, -15.082, 9.879, -0.472],
  [0, -12.541, 8.981, 0.588],
  [0, -7.092, 9.319, -0.137],
  [2, -2.116, 8.71, 0.982],
  [1, -16.829, 17.776, 0.064],
  [1, -5.572, 18.271, 0.107],
  [2, 2.481, 10.451, -1.15],
  [0, 16.613, 17.963, -0.113],
  [2, 14.617, 15.643, -0.898],
  [1, -10.779, 24.671, -0.144],
];

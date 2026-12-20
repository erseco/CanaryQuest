/** Cielo didáctico del mirador de Charco Azul. Coordenadas ecuatoriales
 * J2000 (ascensión recta y declinación en grados), magnitud visual aproximada.
 * El reloj cuenta horas desde el inicio de la escena, no la hora civil. */
const { PI, tan, sin, cos, acos, hypot } = Math;
const GRADO = PI / 180;
export const LATITUD = 27.761325;
export const HORIZONTE = tan(LATITUD * GRADO);
export const DIA_SIDEREO = 23 + 56 / 60 + 4 / 3600;
export const GIRO = (2 * PI) / DIA_SIDEREO;
export const POLAR = 0,
  MERAK = 7,
  DUBHE = 8,
  ALKAID = 13;
export const FIGURAS = [
  [POLAR, 1, 2, 3, 4, 5, 6, 3],
  [MERAK, DUBHE, 9, 10, MERAK],
  [9, 11, 12, ALKAID],
  [14, 15, 16, 17, 18],
];
const catalogo = [
  [37.954561, 89.264109, 1.97], // Polar
  [263.054126, 86.586462, 4.35], // Yildun
  [251.4917, 82.03694, 4.23], // ε UMi
  [236.0125, 77.79417, 4.32], // ζ UMi
  [244.375, 75.75528, 4.95], // η UMi
  [230.18215, 71.834017, 3], // Pherkad
  [222.676357, 74.155504, 2.07], // Kochab
  [165.460319, 56.382426, 2.34], // Merak
  [165.931965, 61.751035, 1.81], // Dubhe
  [183.856503, 57.032615, 3.32], // Megrez
  [178.457679, 53.694758, 2.41], // Phecda
  [193.50729, 55.959823, 1.76], // Alioth
  [200.981429, 54.925362, 2.23], // Mizar
  [206.885157, 49.313267, 1.85], // Alkaid
  [2.294522, 59.149781, 2.28], // Caph
  [10.126838, 56.537331, 2.24], // Schedar
  [14.175, 60.716667, 2.47], // γ Cas
  [21.453964, 60.235284, 2.66], // Ruchbah
  [28.598857, 63.670101, 3.35], // Segin
];
export const ASTROS = catalogo.map(([ra, dec, magnitud]) => ({
  h: (87 - ra) * GRADO,
  radio: 1 / tan(dec * GRADO),
  magnitud,
}));
export interface PuntoCielo {
  x: number;
  y: number;
}

/** Proyección gnomónica sobre el plano tangente al polo norte.
 * Al mirar al norte el este está a la derecha, el mar abajo.
 * El horizonte de la carta es y = tan(latitud). */
export function proyectar(i: number, horas: number): PuntoCielo {
  const e = ASTROS[i],
    a = e.h + horas * GIRO;
  return { x: -e.radio * sin(a), y: -e.radio * cos(a) };
}

function unidad(i: number) {
  const { x, y } = proyectar(i, 0),
    d = hypot(x, y, 1);
  return [x / d, y / d, 1 / d];
}
const m = unidad(MERAK),
  d = unidad(DUBHE);
const c = m[0] * d[0] + m[1] * d[1] + m[2] * d[2];
export const SEPARACION = acos(c);
const avance = d.map((v, i) => (c * v - m[i]) / sin(SEPARACION));

/** Avance sobre el círculo máximo Merak → Dubhe, en múltiplos de
 * la separación angular. Las divisiones se acortan hacia el polo.
 * El quinto paso solo señala la zona en la que buscar la Polar. */
export function prolongar(pasos: number, horas: number): PuntoCielo {
  const u = cos(pasos * SEPARACION),
    v = sin(pasos * SEPARACION);
  const x = d[0] * u + avance[0] * v,
    y = d[1] * u + avance[1] * v,
    z = d[2] * u + avance[2] * v;
  const a = horas * GIRO;
  return { x: (x * cos(a) + y * sin(a)) / z, y: (y * cos(a) - x * sin(a)) / z };
}

export function distanciaAngular(a: PuntoCielo, b: PuntoCielo) {
  const producto = (1 + a.x * b.x + a.y * b.y) / (hypot(1, a.x, a.y) * hypot(1, b.x, b.y));
  return acos(Math.max(-1, Math.min(1, producto))) / GRADO;
}

/** La caja de Saro. Cada piso es una plataforma de un solo sentido.
 * Las coordenadas de las piezas y las huellas son locales a su soporte. */
export interface Tabla {
  x: number;
  y: number;
  ancho: number;
  tipo: 'piso' | 'caja' | 'toldo' | 'balcon' | 'carro';
  viaje?: number;
  periodo?: number;
  fase?: number;
}
export interface Huella {
  tabla: number;
  centro: number;
}
export interface Escenario {
  inicio: number;
  tablas: Tabla[];
  piezas: (Huella & { alto: number })[];
  ruta: Huella[];
}
export const CAJA_SARO = 'caja-de-saro';
export const PASEO = 5.86;
const piso: Tabla = { x: 0, y: 0, ancho: 12.21, tipo: 'piso' };
export const DOMINGOS: Escenario[] = [
  {
    inicio: -5.34,
    tablas: [
      piso,
      { tipo: 'caja', x: -3.254, y: 0.966, ancho: 1.689 },
      { tipo: 'toldo', x: -0.806, y: 2.039, ancho: 2.398 },
      { tipo: 'balcon', x: 3.638, y: 3.882, ancho: 3.944 },
    ],
    piezas: [
      { tabla: 1, centro: -0.032, alto: 0.673 },
      { tabla: 2, centro: 0.175, alto: 0.744 },
      { tabla: 3, centro: 0.478, alto: 0.729 },
    ],
    ruta: [
      { tabla: 1, centro: 0 },
      { tabla: 2, centro: 0.379 },
      { tabla: 3, centro: 0.478 },
    ],
  },
  {
    inicio: 5.288,
    tablas: [
      piso,
      { tipo: 'carro', x: 3.35, y: 1.017, ancho: 2.324, viaje: 1.118, periodo: 4.7 },
      { tipo: 'toldo', x: -0.179, y: 2.106, ancho: 2.271 },
      { tipo: 'carro', x: -3.964, y: 3.814, ancho: 2.843, viaje: 0.792, periodo: 5.05, fase: 1.93 },
    ],
    piezas: [
      { tabla: 1, centro: 0.056, alto: 0.721 },
      { tabla: 2, centro: 0.208, alto: 2.656 },
      { tabla: 3, centro: -0.156, alto: 0.696 },
    ],
    ruta: [
      { tabla: 1, centro: 0.043 },
      { tabla: 2, centro: 0.228 },
      { tabla: 2, centro: 0.128 },
      { tabla: 3, centro: -0.156 },
    ],
  },
  {
    inicio: -0.51,
    tablas: [
      piso,
      { tipo: 'caja', x: 1.741, y: 0.953, ancho: 1.421 },
      { tipo: 'toldo', x: 4.329, y: 2.048, ancho: 2.541 },
      { tipo: 'carro', x: 0.662, y: 3.797, ancho: 2.624, viaje: 1.345, periodo: 5.732, fase: -0.75 },
      { tipo: 'balcon', x: -4.334, y: 3.944, ancho: 2.838 },
    ],
    piezas: [
      { tabla: 2, centro: 0.083, alto: 2.679 },
      { tabla: 3, centro: 0.13, alto: 0.712 },
      { tabla: 4, centro: -0.415, alto: 0.643 },
    ],
    ruta: [
      { tabla: 1, centro: 0.169 },
      { tabla: 2, centro: 0.049 },
      { tabla: 2, centro: -0.412 },
      { tabla: 3, centro: 0.081 },
      { tabla: 4, centro: -0.415 },
    ],
  },
  {
    inicio: 5.371,
    tablas: [
      piso,
      { tipo: 'toldo', x: 3.046, y: 1.131, ancho: 2.053 },
      { tipo: 'carro', x: -0.788, y: 3.243, ancho: 2.191, viaje: 1.597, periodo: 5.133, fase: 0.715 },
      { tipo: 'toldo', x: -4.509, y: 2.162, ancho: 2.485 },
      { tipo: 'caja', x: -1.748, y: 0.956, ancho: 1.52 },
    ],
    piezas: [
      { tabla: 1, centro: 0.027, alto: 2.919 },
      { tabla: 2, centro: 0.064, alto: 0.798 },
      { tabla: 3, centro: -0.093, alto: 2.881 },
    ],
    ruta: [
      { tabla: 1, centro: 0.117 },
      { tabla: 1, centro: -0.232 },
      { tabla: 2, centro: -0.321 },
      { tabla: 3, centro: -0.087 },
      { tabla: 3, centro: 0 },
    ],
  },
];

export function posicion(tabla: Tabla, t: number) {
  return tabla.viaje ? tabla.x + tabla.viaje * Math.sin((2 * Math.PI * t) / tabla.periodo! + (tabla.fase ?? 0)) : tabla.x;
}

/** Tres rondas en la Alameda. La cuarta solo se abre desde la mochila. */
export const RONDAS = 3;
export interface MarcaDomingo {
  ronda: number;
  piezas: number;
}

export function marcaDomingo(dato: unknown): MarcaDomingo | undefined {
  if (!dato || typeof dato !== 'object') return;
  const { ronda, piezas } = dato as Partial<MarcaDomingo>;
  if (typeof ronda !== 'number' || !Number.isInteger(ronda) || ronda < 0 || ronda >= RONDAS) return;
  if (typeof piezas !== 'number' || !Number.isInteger(piezas) || piezas < 0 || piezas >= 7) return;
  return { ronda, piezas };
}

import * as T from 'three';
import { altoLaja, baja, CALLAOS, LAJAS, PASO_LAJA, SALIDA, xLaja, zLaja } from '../../sistemas/Bajamar';
import { tallerDePiezas } from '../piezas';

const { cos, sin, PI } = Math;
const tau = PI * 2;
const gris = ['#6b6465', '#61565b', '#574f57', '#796c68'];
const ocre = ['#b2a581', '#bfb498', '#928974', '#c4b393'];

/** Columnas de lava, balanos y charcos en las juntas. La tapa es plana
 * hasta el bisel y se usa también como blanco para saltar con un toque. */
export function lajial(escena: T.Scene) {
  const suelo = new T.Group();
  escena.add(suelo);
  const { pieza, reunir, bola } = tallerDePiezas();
  const bisel = new T.CylinderGeometry(0.448, 0.507, 1, 8);
  const fuste = new T.CylinderGeometry(0.468, 0.524, 1, 8);
  const lapas = new T.ConeGeometry(0.5, 1, 7);
  const pilar = (x: number, y: number, z: number, w: number, d: number, a: number, color: string) => {
    pieza('#31303d', x, (y - 1.94) / 2, z, w, y + 1.61, d, fuste, 0, a);
    pieza('#51474c', x, y - 0.162, z, w * 0.995, 0.107, d, fuste, 0, a);
    pieza(color, x, y - 0.061, z, w, 0.122, d, bisel, 0, a);
  };
  for (const i of LAJAS) {
    if (CALLAOS.some(c => c.puente === i)) continue;
    const x = xLaja(i), y = altoLaja(i), z = zLaja(i);
    const a = i * 5.29;
    const meta = CALLAOS.some(c => c.roca === i);
    pilar(x, y, z, 1.473 + 0.063 * cos(a), 1.442, a, baja(i) ? '#89aaa5' : gris[i % 4]);
    for (let j = 0; j < 5; j++) {
      const r = a + j * tau / 5;
      const lx = x + sin(r) * 0.654, lz = z + cos(r) * 0.654;
      const alto = 0.421 + 0.434 * sin(i + j);
      pieza(j % 2 ? '#373243' : '#564d53', lx, y - 0.519, lz, 0.272, 0.45 + alto, 0.258, bola, 0, r);
      if (j === 0 || j === 3) {
        const col = baja(i) ? '#5d8a84' : '#968378';
        pieza(col, x + sin(r) * 0.466, y + 0.004, z + cos(r) * 0.463,
          0.131, 0.013, 0.296, bola, 0, r + 1.616);
      }
    }
    if (baja(i)) {
      // Dos líneas de resaca para leer el paso bajo incluso en escala de grises.
      for (const lado of [-1, 1]) for (let k = -1; k < 2; k++) {
        pieza('#c6fff1', x + 0.175 * k, y + 0.007, z + lado * 0.144 + Math.abs(k) * 0.037,
          0.196, 0.014, 0.041, undefined, 0, k * -0.371);
      }
    } else {
      for (let j = 0; j < (meta ? 3 : 6); j++) {
        const r = 0.497 + 0.058 * cos(5.83 * j), giro = a + j * 0.135;
        const w = 0.072 + 0.043 * cos(i + j * 0.93);
        pieza(ocre[(i + j) % 4], x + r * cos(giro), y + w * 0.184, z + r * sin(giro),
          w, w * 0.51, w, lapas);
      }
    }
    if (i === SALIDA) {
      // Tres dedos de ave en la losa de regreso.
      for (const lado of [-1, 0, 1])
        pieza('#ffd96a', x + lado * 0.105, y + 0.012, z - 0.039, 0.093, 0.017,
          lado ? 0.361 : 0.463, undefined, 0, -lado * 0.655);
      const anillo = new T.TorusGeometry(0.469, 0.029, 4, 24);
      pieza('#ffdc77', x, y + 0.012, z, 1, 1, 1, anillo, Math.PI / 2);
      anillo.dispose();
    }
  }


  // La barandilla blanca y la esquina del solárium a la espalda del jugador.
  const dx = -5.896;
  pieza('#54494b', dx, 0.036, 3.072, 2.91, 1.98, 9.131);
  pieza('#b0a290', dx, 1.09, 3.072, 2.93, 0.28, 9.131);
  for (let k = 0; k < 10; k++) {
    pieza('#e8dbc4', dx, 1.235, -1.32 + k * 0.915, 2.92, 0.015, 0.029);
    pieza('#fffae7', dx + 1.282, 1.603, -1.32 + k * 0.915, 0.088, 0.822, 0.086);
  }
  for (const y of [2.019, 1.701, 1.326])
    pieza('#fffae7', dx + 1.282, y, 2.803, 0.064, 0.075, 8.332);
  for (let i = 0; i < 9; i++)
    pieza(i % 2 ? '#f3a544' : '#f7ddb3', dx - 0.24, 1.272, 0.216 + i * 0.196, 0.914, 0.031, 0.203);
  // Bajo el solárium queda a la vista la mampostería de la pared.
  for (let fila = 0; fila < 4; fila++) {
    for (let j = 0; j < 11; j++) {
      const px = dx + 1.438, pz = -1.059 + j * 0.841 + 0.317 * (fila % 2);
      const h = -0.296 + fila * 0.341;
      pieza(gris[(7 * j + 5 * fila + j * fila) % 4], px, h, pz, 0.224 + 0.072 * cos(j + fila),
        0.343, 0.834 + 0.023 * cos(j), undefined, 0.038 * sin(j * 7), 0.04);
    }
  }
  for (let i = 0; i < 19; i++)
    pieza(gris[i % 4], dx + 1.531, -0.298, -1.348 + 0.443 * i, 0.547, 0.824 + 0.37 * cos(i * 2.45), 0.83, bola, 0, i, 0.32);
  for (const z of [1.32, 1.918]) {
    pieza('#bad4d7', dx + 1.639, 0.65, z, 0.055, 2.159, 0.061);
    pieza('#e2e8eb', dx + 1.428, 1.72, z, 0.462, 0.047, 0.054);
  }
  for (let i = 0; i < 6; i++)
    pieza('#b3c5c7', dx + 1.64, -0.189 + i * 0.281, 1.623, 0.091, 0.036, 0.619);
  // La misma veta emerge por levante en un arco con cantiles muy bajos.
  for (let i = 0; i <= 14; i++) {
    const a = i * 0.54;
    const x = 5.493 + 0.52 * cos(a), z = 4.25 - 0.698 * i, y = 0.81 + 0.63 * cos(a * 2.34);
    if (i < 9 || i > 11) pilar(x, y, z, 1.69, 1.21, a, gris[i % 4]);
    pilar(x + 1.82, y * 0.517, z + 0.271, 2.23, 1.935, -a, gris[(i + 2) % 4]);
  }
  for (let i = 0; i <= 12; i++) {
    const a = i * PI / 12;
    pieza(gris[i % 4], 5.46, 0.283 + sin(a) * 1.294, -2.613 + cos(a) * 1.358,
      1.672 + 0.11 * sin(i), 1.031, 1.271, bola, a, -0.216, 0.113);
  }
  for (let k = 0; k < 39; k++) {
    const a = k * 2.119;
    const r = 6.332 + 0.975 * cos(k * 3.18);
    const x = sin(a) * r, z = cos(a) * r;
    if (Math.abs(x) > 4.251 && z >= -2) continue;
    const w = 0.46 + 0.409 * cos(k);
    pieza(gris[k % 4], x, -0.472, z, 1.51 * w, w + 0.52, w, bola, 0, a);
  }
  reunir(suelo);
  bisel.dispose();
  fuste.dispose();
  lapas.dispose();
}

/** Un canto claro con una veta rota y manchas oscuras de salitre. */
export function callao() {
  const piedra = new T.Group();
  const { pieza, reunir, bola } = tallerDePiezas();
  const n = new T.IcosahedronGeometry(0.5, 1);
  pieza('#c7844b', 0, 0, 0, 0.643, 0.324, 0.549, n, 0.037, 0.281, -0.076);
  pieza('#ffdda3', 0.073, 0.012, 0, 0.073, 0.341, 0.579, n, -0.046, -0.312, -0.11);
  for (let i = 0; i < 6; i++) {
    const a = i * 2.14;
    pieza(i % 2 ? '#f3bd82' : '#8e5435', 0.132 * cos(a), 0.137 - 0.011 * cos(a),
      0.103 * sin(a), 0.043, 0.017, 0.052, bola, -0.32 * sin(a), 0, -0.13 * cos(a));
  }
  reunir(piedra);
  n.dispose();
  return piedra;
}

/** Al caer la piedra se descubre el siguiente escalón de lava. */
export function escalon() {
  const grupo = new T.Group();
  const { pieza, reunir, bola } = tallerDePiezas();
  const basalto = new T.CylinderGeometry(0.612, 0.723, 1.161, 7);
  const arista = new T.CylinderGeometry(0.581, 0.647, 0.097, 7);
  pieza('#343142', 0, -0.626, 0, 1, 1, 1, basalto);
  pieza('#a6835e', 0, -0.137, 0, 1, 1, 1.024, arista);
  pieza('#877568', 0, -0.049, 0, 1, 1, 1, arista);
  for (let i = 0; i < 7; i++) {
    const a = i * 2 * PI / 7;
    pieza('#ffd887', 0.497 * sin(a), 0.004, 0.497 * cos(a), 0.071, 0.023, 0.133, bola, 0, a);
  }
  reunir(grupo);
  basalto.dispose();
  arista.dispose();
  return grupo;
}

/** Origen y destino del callao. El ave se queda en el borde próximo
 * de su laja para meter el pico por debajo. */
export function posicionCallao(i: number, fase: number) {
  const { roca, puente } = CALLAOS[i];
  const largo = PASO_LAJA;
  const u = (xLaja(puente) - xLaja(roca)) / largo;
  const v = (zLaja(puente) - zLaja(roca)) / largo;
  const giro = Math.atan2(u, v);
  const x = xLaja(roca), z = zLaja(roca);
  const avance = 0.242 + fase * (largo - 0.242);
  const y = altoLaja(roca) + 0.164;
  const fin = -0.82;
  return { x: x + avance * u, z: z + avance * v,
    y: y * (1 - fase) + fin * fase + 0.767 * 4 * fase * (1 - fase), giro };
}

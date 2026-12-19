import * as T from 'three';
import { PIEZAS, type PiezaNaval } from '../../sistemas/Postal';
import { tallerDePiezas } from '../piezas';
import { barquito } from '../brazadas/flota';
import { instrumento } from './instrumentos';

const { sin, cos, PI } = Math;
const bronce = '#c67835', oro = '#f9ba57', madera = '#87482f', nogal = '#522d26';
const hierro = '#21313f', cal = '#ffeac1', mar = '#238e98', rojo = '#ce4432';

/** Sala imaginada a partir de la colección de Puntagrande. La pared de
 * matrículas, las lámparas y el pasamanos enmarcan las tres piezas. */
export function salaNaval(sala: T.Group, mesa: T.Group, vitrinas: T.Group, campana: T.Group, vapor: T.Group) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const aro = new T.TorusGeometry(0.448, 0.052, 6, 28);
  const vidrio = new T.IcosahedronGeometry(0.5, 1);
  const mitad = PI / 2;
  pieza(nogal, 0, -0.216, 0, 8, 0.397, 6.43);
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 0.468;
    pieza(['#b9693f', '#b25c37', '#c27348'][i % 3], x, -0.038, 0, 0.459, 0.076, 6.279);
    for (const z of [-2.808, 2.828]) pieza(nogal, x, 0.006, z, 0.039, 0.013, 0.04, poste);
  }
  pieza(nogal, 0, 1.592, -3.109, 8.04, 3.252, 0.242);
  for (let i = 0; i < 9; i++) {
    const n = i % 2 ? 10 : 9;
    for (let j = 0; j < n; j++) {
      const w = 7.986 / n;
      pieza(['#645453', '#715953', '#867063', '#755f53'][(j * 3 + i) % 4],
        (j - (n - 1) / 2) * w, 0.189 + i * 0.356, -2.972,
        w - 0.021, 0.343, 0.198 + 0.028 * cos(i + j * 2.56));
    }
  }
  pieza(nogal, 0, 3.233, -2.989, 8.241, 0.219, 0.477);
  for (const l of [-1, 1]) {
    pieza(madera, l * 3.931, 1.599, -2.851, 0.197, 3.203, 0.433);
    pieza('#693224', l * 1.047, 1.588, -2.801, 0.143, 3.161, 0.206);
    pieza(oro, l * 3.91, 2.938, -2.85, 0.255, 0.129, 0.488);
    // Escotilla recuperada como ventana, con dos planos de agua.
    const x = l * 0.492;
    pieza(hierro, x, 1.976, -2.831, 0.922, 0.168, 0.922, poste, mitad);
    pieza('#bce9e8', x, 1.976, -2.735, 0.789, 0.043, 0.789, poste, mitad);
    pieza(mar, x, 1.836, -2.705, 0.74, 0.22, 0.031);
    pieza('#74cfc7', x, 1.751, -2.678, 0.544, 0.097, 0.032);
    pieza(oro, x, 1.976, -2.702, 0.924, 0.924, 1.059, aro);
    for (let j = 0; j < 8; j++) {
      const a = j * PI / 4;
      pieza('#804121', x + sin(a) * 0.409, 1.976 + 0.409 * cos(a), -2.645, 0.041, 0.041, 0.052, bola);
    }
    // Apliques de pesquero.
    const a = l * 1.398;
    pieza(hierro, a, 2.959, -2.213, 0.053, 0.426, 0.059);
    pieza(hierro, a, 3.162, -2.574, 0.082, 0.082, 0.894);
    pieza(bronce, a, 2.772, -2.217, 0.611, 0.19, 0.599, poste);
    pieza('#ffe99c', a, 2.521, -2.217, 0.44, 0.561, 0.455, vidrio);
    pieza(bronce, a, 2.279, -2.217, 0.415, 0.092, 0.405, poste);
    for (let j = 0; j < 6; j++)
      pieza('#835330', a + sin(j * PI / 3) * 0.206, 2.5, -2.217 + cos(j * PI / 3) * 0.211, 0.027, 0.395, 0.027);
  }
  // Cuadernas de la escalera con balaustres de madera torneada.
  for (let i = 0; i < 7; i++) {
    const z = -2.575 + 0.439 * i, y = 1.245 - 0.172 * i;
    pieza(nogal, -3.589, y / 2, z, 0.774, y, 0.458);
    pieza('#c78752', -3.559, y, z, 0.879, 0.092, 0.459);
    pieza('#c17944', -3.934, y + 0.458, z, 0.104, 0.921, 0.113, poste);
    pieza('#af5f37', -3.934, y + 0.438, z, 0.185, 0.383, 0.182, vidrio);
    pieza(bronce, -3.934, y + 0.681, z, 0.17, 0.063, 0.17, poste);
    pieza(nogal, -3.934, y + 0.913, z, 0.153, 0.118, 0.5, undefined, 0.374);
  }
  // Matrículas estilizadas sin copiar las inscripciones de la colección.
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
    const x = 1.835 + j * 0.74, y = 0.875 + 0.42 * i;
    const c = (i + j) % 2 ? '#eea748' : '#c1cbce';
    pieza(nogal, x, y, -2.808, 0.708, 0.355, 0.121);
    pieza(c, x, y, -2.741, 0.649, 0.306, 0.044, i % 3 ? undefined : vidrio);
    for (const l of [-1, 1]) {
      pieza(nogal, x, y + 0.045 * l, -2.713, 0.321 + l * 0.075, 0.03, 0.032);
      pieza(bronce, x + l * 0.27, y, -2.711, 0.042, 0.044, 0.03, bola);
    }
  }
  // Raíces de dos formas y tamaños, una suspendida y otra sobre la pared.
  function raiz(puntos: number[][], r: number, tono: string) {
    const curva = new T.CatmullRomCurve3(puntos.map(([x, y, z]) => new T.Vector3(x, y, z)));
    const tubo = new T.TubeGeometry(curva, 18, r, 6);
    pieza(tono, 0, 0, 0, 1, 1, 1, tubo);
    tubo.dispose();
  }
  raiz([[-3.61, 2.384, -2.59], [-2.94, 2.109, -2.576], [-2.394, 2.382, -2.627],
    [-2.052, 2.154, -2.717], [-1.832, 1.692, -2.74]], 0.134, madera);
  for (let k = -1; k <= 1; k++)
    raiz([[-2.81, 2.112, -2.59], [-2.716 + k * 0.209, 2.482, -2.593],
      [-2.633 + k * 0.467, 2.611 + 0.124 * k, -2.712], [-2.815 + k * 0.691, 2.987, -2.676]],
    0.054, '#bf8250');
  raiz([[-1.126, 2.877, -1.616], [-0.56, 2.718, -1.409], [0.163, 2.94, -1.507],
    [0.311, 3.085, -1.628], [1.052, 3.035, -1.616]], 0.096, '#9a532d');
  for (const l of [-1, 1]) {
    pieza(hierro, l * 0.817, 3.274, -2.177, 0.041, 0.053, 1.705);
    pieza(hierro, l * 0.817, 3.034 + l * 0.109, -1.536, 0.027, 0.583 - 0.2 * l, 0.029);
    raiz([[0.18, 2.907, -1.513], [0.49 * l, 2.684, -1.574],
      [0.728 * l, 2.787, -1.665], [1.134 * l, 2.62, -1.593]], 0.045, '#be733d');
  }
  pieza(mar, 0, 0.019, 1.396, 2.647, 0.035, 2.69);
  for (const lado of [-1, 1]) {
    for (const z of [1.396 + lado * 1.166, 1.396 + lado * 1.255])
      pieza(oro, 0, 0.041, z, 2.626, 0.015, 0.042);
    pieza(cal, lado * 0.129, 0.043, 2.33, 0.372, 0.022, 0.065, undefined, 0, lado * 0.586);
  }
  pieza(oro, 0, 0.041, 1.394, 1.306, 1.297, 0.139, aro, mitad);
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4;
    pieza(i % 2 ? cal : oro, 0.319 * sin(a), 0.051, 1.394 + 0.319 * cos(a),
      0.261, 0.06, i % 2 ? 0.614 : 1.143, bola, 0, a);
  }
  pieza(rojo, 0, 0.076, 1.396, 0.274, 0.033, 0.274, poste);

  // Vitrinas, en el mismo orden que las fichas del visor.
  for (const [i, id] of PIEZAS.entries()) {
    const { grupo } = instrumento(id);
    const [x, y, z, diametro, e, giro] = [
      [-2.521, 0.201, -0.652, 1.736, 1.069, 0.456],
      [2.43, 0.94, 1.006, 1.58, 0.705, 0],
      [3.07, 0.403, -1.144, 1.329, 1.024, -0.597],
    ][i];
    grupo.rotation.y = giro;
    grupo.position.set(x, y, z);
    grupo.scale.setScalar(e);
    grupo.name = id;
    vitrinas.add(grupo);
    pieza(nogal, x, y / 2, z, diametro * 0.817, y, diametro * 0.817, poste);
    pieza(madera, x, y - 0.076, z, diametro, 0.146, diametro, poste);
    pieza(oro, x, y - 0.134, z, diametro + 0.018, 0.034, diametro + 0.018, poste);
  }
  reunir(sala);

  // Estante de correo. Cada matasellos aparece también al volver a la sala.
  pieza(nogal, 0, 0.48, -2.594, 2.544, 0.977, 0.5);
  pieza(madera, 0, 1.012, -2.589, 2.732, 0.149, 0.603);
  pieza(cal, 0, 0.849, -2.308, 1.942, 0.713, 0.108);
  for (let i = 0; i < 3; i++)
    pieza('#c89160', (i - 1) * 0.607, 0.853, -2.238, 0.492, 0.478, 0.044);
  reunir(mesa);
  const sellos = PIEZAS.map((_, i) => {
    const m = new T.Group(), x = (i - 1) * 0.607;
    pieza([mar, rojo, nogal][i], x, 0.855, -2.204, 0.446, 0.446, 0.084, aro);
    pieza(oro, x, 0.855, -2.198, 0.326, 0.071, 0.326, poste, mitad);
    reunir(m);
    mesa.add(m);
    return m;
  });
  // Después de la maniobra, el recuerdo del juguete se posa en su soporte.
  const cuerpo = new T.CylinderGeometry(0.134, 0.258, 0.321, 16);
  pieza(nogal, -1.051, 1.361, -2.605, 0.073, 0.698, 0.075);
  pieza(bronce, -1.051, 1.685, -2.407, 0.072, 0.073, 0.511);
  pieza(oro, -1.051, 1.589, -2.186, 0.275, 0.206, 0.268, vidrio);
  pieza(oro, -1.051, 1.447, -2.186, 1, 1, 1, cuerpo);
  pieza('#ffca68', -1.051, 1.288, -2.186, 0.589, 0.068, 0.589, poste);
  pieza(hierro, -1.051, 1.23, -2.186, 0.121, 0.141, 0.119, vidrio);
  reunir(campana);
  // El vapor ganado en La Maceta tiene su propio estuche, bajo el
  // ojo de buey de estribor. Es la llave de la caja de música.
  pieza(nogal, 0.325, 1.131, -2.539, 1.511, 0.117, 0.563);
  pieza(oro, 0.325, 1.188, -2.539, 1.498, 0.039, 0.545);
  pieza(mar, 0.325, 1.225, -2.539, 1.436, 0.067, 0.516);
  for (const l of [-1, 1]) pieza(oro, 0.325 + l * 0.071, 1.157, -2.217, 0.147, 0.143, 0.391, aro);
  pieza(oro, 0.325, 1.157, -2.234, 0.052, 0.109, 0.051, poste, mitad);
  reunir(vapor);
  const barco = barquito(2);
  barco.scale.setScalar(1.48);
  barco.rotation.y = 1.443;
  barco.position.set(0.305, 1.325, -2.523);
  vapor.add(barco);
  cuerpo.dispose();
  poste.dispose();
  aro.dispose();
  vidrio.dispose();
  return (hechos: readonly PiezaNaval[]) => sellos.forEach((s, i) => { s.visible = hechos.includes(PIEZAS[i]); });
}

import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { camionDeLata, cesta, HUECOS } from './lata';

const { sin, cos, PI } = Math;
const coral = '#c43840', lino = '#ffefc3', mar = '#208389', oro = '#f9b72a', madera = '#643732';

export function casaDeVerano(sala: T.Group) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const suave = new T.IcosahedronGeometry(0.5, 1);

  // La maleta de cartón, con cantoneras y dos correas, aún sin deshacer.
  function maleta(x: number, y: number, color: string, w: number, z: number) {
    pieza(color, x, y, z, w, 0.494, 0.827);
    pieza(madera, x, y + 0.056, z, w + 0.012, 0.028, 0.846);
    pieza(madera, x, y + 0.029, z + 0.51, 0.447, 0.054, 0.055);
    for (const l of [-1, 1]) {
      pieza(madera, x + l * w * 0.284, y, z, 0.094, 0.506, 0.852);
      pieza(oro, x + l * w * 0.284, y + 0.042, z + 0.436, 0.133, 0.156, 0.047);
      pieza(madera, x + l * 0.191, y + 0.03, z + 0.462, 0.061, 0.075, 0.13);
      for (const k of [-1, 1]) pieza('#985531', x + l * (w / 2 - 0.065),
        y + 0.182 * k, z + 0.355, 0.157, 0.145, 0.157);
    }
  }
  maleta(-2.836, 0.247, '#99432c', 1.958, -1.728);
  maleta(-2.72, 0.754, '#d58c35', 1.608, -1.721);
  pieza(coral, -2.825, 1.18, -1.706, 0.359, 1.196, 0.372, tubo, 0, 0, PI / 2);
  for (const x of [-3.26, -2.39]) pieza(lino, x, 1.182, -1.706, 0.372, 0.067, 0.387, tubo, 0, 0, PI / 2);
  for (let i = 0; i < 7; i++) {
    const r = 0.613 + 0.025 * i;
    pieza(i % 2 ? '#f5bc57' : '#bd6731', -3.48, 0.048 + i * 0.093, -0.307, r, 0.096, r, tubo);
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 2.396, r = (i % 3) * 0.121;
    pieza(i % 3 ? '#c2bb45' : '#7b4759', -3.47 + r * cos(a), 0.753 - r * 0.257,
      -0.307 + r * sin(a), 0.212, 0.264, 0.217, suave, 0.17, a, 0.556);
  }

  // Una boya de corcho pintada a mano y dos bañadores colgados.
  const aro = new T.TorusGeometry(0.592, 0.143, 8, 24);
  pieza(lino, -0.312, 1.933, -2.772, 1, 1, 1, aro);
  for (let i = 0; i < 4; i++) {
    const banda = new T.TorusGeometry(0.592, 0.151, 8, 8, 0.694);
    pieza(coral, -0.312, 1.933, -2.772, 1, 1, 1, banda, 0, 0, i * PI / 2 - 0.354);
    banda.dispose();
  }
  aro.dispose();
  pieza(madera, 2.18, 2.56, -2.747, 2.96, 0.045, 0.046, undefined, 0, 0, -0.043);
  for (let i = 0; i < 2; i++) {
    const color = i ? mar : coral, x = 1.658 + i * 1.182, y = 2.58 - i * 0.058;
    for (let j = 0; j < 5; j++) pieza(j % 2 === 0 ? color : lino, x, y - 0.211 - 0.143 * j, -2.727, 0.77, 0.145, 0.093);
    for (const l of [-1, 1]) {
      pieza(color, x + 0.214 * l, y - 0.066, -2.736, 0.117, 0.203, 0.119);
      pieza('#d29344', x + l * 0.221, y, -2.653, 0.072, 0.216, 0.132, undefined, -0.12, 0, -0.161 * l);
      pieza(color, x + l * 0.204, y - 0.962, -2.72, 0.365, 0.231, 0.105);
    }
  }
  // Cesta del caldero y un receptor de válvulas sobre el aparador.
  pieza('#975738', 1.178, 0.41, -2.617, 4.93, 0.821, 0.547);
  pieza(madera, 1.184, 0.851, -2.613, 5.064, 0.097, 0.607);
  for (const x of [-0.676, 0.551, 1.79, 3.01]) {
    pieza('#c27d4b', x, 0.458, -2.332, 1.119, 0.577, 0.04);
    pieza(oro, x, 0.536, -2.286, 0.073, 0.074, 0.077, bola);
  }
  pieza('#783e2f', 1.456, 1.224, -2.585, 1.198, 0.65, 0.432);
  pieza('#e6aa58', 1.458, 1.215, -2.342, 1.091, 0.536, 0.08);
  for (let j = 0; j < 6; j++) pieza(madera, 1.148 + 0.108 * j, 1.276, -2.286, 0.056, 0.351, 0.045);
  pieza('#3e4444', 1.419, 1.048, -2.291, 0.62, 0.058, 0.051);
  for (const x of [1.01, 1.86]) pieza('#423235', x, 1.108, -2.248, 0.14, 0.108, 0.14, tubo, PI / 2);
  pieza(mar, 2.936, 1.12, -2.579, 0.494, 0.43, 0.49, tubo);
  pieza(lino, 2.936, 1.33, -2.579, 0.541, 0.089, 0.54, tubo);
  pieza(madera, 2.936, 1.407, -2.579, 0.13, 0.108, 0.127, tubo);
  for (const x of [2.67, 3.206]) pieza(madera, x, 1.244, -2.579, 0.184, 0.091, 0.101);
  reunir(sala);
  tubo.dispose();
  suave.dispose();
}

export function jugarEnLaMesa(mesa: T.Group, x: number, z: number) {
  const { pieza, reunir } = tallerDePiezas();
  pieza('#5a8e52', x, 0.912, z, 2.469, 0.041, 1.928);
  pieza('#dfa35e', x, 0.939, z, 2.459, 0.016, 1.255);
  for (const l of [-1, 1]) {
    pieza(lino, x, 0.951, z + l * 0.588, 2.446, 0.016, 0.051);
    for (let j = 0; j < 10; j++)
      pieza(j % 2 ? '#373143' : lino, x + l * 1.116, 0.953, z - 0.505 + 0.112 * j, 0.212, 0.016, 0.112);
  }
  reunir(mesa);
  const { carro, chasis } = camionDeLata();
  carro.position.set(x, 0.971, z);
  carro.scale.setScalar(0.711);
  carro.rotation.y = 1.894;
  mesa.add(carro);
  const bultos = HUECOS.map(([u, v], i) => {
    const b = cesta(i);
    b.position.set(u, 0.535, v);
    b.scale.setScalar(0.743);
    b.visible = false;
    chasis.add(b);
    return b;
  });
  return (n: number) => bultos.forEach((b, i) => { b.visible = i < n; });
}

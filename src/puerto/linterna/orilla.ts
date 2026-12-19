import * as T from 'three';
import { BOCANAS, DESTELLO, VUELTA, type Linterna } from '../../sistemas/Linterna';
import { tallerDePiezas } from '../piezas';
import { destello } from './oleaje';

const { PI, cos, sin } = Math;
const basaltos = ['#493f4a', '#52454d', '#67626a', '#3c3a47', '#675259'];

/** Las isletas de las tres bocanas tienen la misma huella que el
 * obstáculo del juego. Una franja de agua baja rodea los cantos. */
function bajos(padre: T.Group) {
  const piedra = new T.IcosahedronGeometry(0.5, 0);
  const arenas = BOCANAS.map(({ roques }, j) => {
    const grupo = new T.Group();
    const { pieza, reunir } = tallerDePiezas();
    for (const [k, { x, z, radio: r }] of roques.entries()) {
      const lado = k % 2 ? 1 : -1;
      pieza('#211f35', x, -0.164, z, 2.118*r, 0.944*r, 2.116*r, piedra, 0, k);
      pieza(basaltos[k], x, 0.022, z, 1.902*r, 1.172*r, 1.74*r, piedra, 0.267, j * 2.37, 0.146);
      pieza(basaltos[k + 1], x - lado*0.154*r, 0.427*r, z - 0.127,
        1.373*r, 1.244*r, 1.273*r, piedra, -0.173, k * 1.734, -0.292);
      for (let i = 0; i < 13; i++) {
        const a = i * 2.396 + j, d = (0.413 + 0.438 * i/12) * r;
        const w = r * (0.209 + 0.256 * (1 - i/12));
        pieza(basaltos[i % 5], x + d*sin(a), 0.091 + 0.24 * sin(a * 2.2), z + d*cos(a),
          w, w * 1.16, w * 1.372, piedra, a, i * 0.37);
      }
    }
    reunir(grupo);
    padre.add(grupo);
    return grupo;
  });
  return (tramo: number) => arenas.forEach((g, i) => { g.visible = i === tramo; });
}

/** Fachada al mar con la torre octogonal y sus dos galerías. */
export function costaDePrueba(padre: T.Group) {
  const colocar = bajos(padre);
  const { pieza, bola, reunir } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(1,1,1,12);
  for (let k = -22; k <= 22; k++) {
    const n = Math.abs(k);
    const x = 0.954 * k, z = -7.056 + 0.214 * sin(k * 8.19);
    pieza(basaltos[(n + 4) % 5], x, -0.11, z - 5.718, 5.742, 3.9 + 1.898 * sin(k), 7.72, bola, 0, k * 0.254);
    const d = 2.341 + 0.494 * sin(k * 4.65);
    pieza(basaltos[n % 5], x, -0.093, z, d, 1.641 + 0.327 * cos(k * 10.214), 2.521, bola, 0.071, 1.183 * k);
    pieza(basaltos[(n + 2) % 5], x, 0, z - 1.669, d * 1.63,
      3 + n * 0.126 + 1.86 * cos(k * 4.35), 4.512, bola, -0.014 * n, 0.315 * k);
    for (let j = 0; j < 5; j++) {
      const a = 1.6275 * k + j * 2.45;
      pieza(basaltos[(j + n) % 5], x + 0.698 * sin(a), 0.073, z + cos(a) * 0.93,
        0.782, 0.557 + 0.21 * sin(1.47 * k), 0.863, bola, 0.164, a);
    }
  }
  for (const s of [-1, 1]) for (let k = 0; k < 18; k++) {
    const x = s * (6.735 + 0.492 * sin(0.682 * k) + 0.311 * cos(k * 1.813)), z = k * 0.943 - 7;
    pieza(basaltos[k % 5], x, 0, z, 1.987, 1.895 + 1.073 * cos(k), 3.072, bola, 0, k * 1.18, 0.219);
    for (let j = 0; j < 6; j++) pieza(basaltos[(k+j)%5], x + s*(1.14 + 0.93*j),
      0.047, z, 2.51, 2.219 + 1.414 * sin(j * 3.218 + k), 2.636, bola, k*0.176, k*1.387);
  }
  const casa = '#faf0d5', chapa = '#183240', canteria = '#635659';
  pieza('#736366', 0, 0.157, -6.959, 3.302, 0.916, 1.624);
  pieza(casa, 0, 0.781, -7.031, 2.772, 0.481, 0.963);
  pieza('#aa917a', 0, 1.035, -7.031, 2.847, 0.086, 0.994);
  for (let i = -3; i <= 3; i++) if (i) {
    pieza(chapa, i*0.394, 0.789, -6.531, 0.207, 0.334, 0.063);
    pieza(i%2 ? '#f49c49' : '#ffec9e', i*0.394, 0.851, -6.49, 0.143, 0.177, 0.034);
  }
  const e = -6.42;
  pieza(canteria, 0, 0.859, e, 0.527, 0.571, 0.543);
  pieza('#b29a85', 0, 1.15, e, 0.581, 0.062, 0.56);
  pieza(canteria, 0, 1.597, e, 1, 1, 1, new T.CylinderGeometry(0.173,0.249,0.938,8));
  for (const h of [2.043, 2.193]) {
    pieza(chapa, 0, h, e, 0.263, 0.054, 0.263, cilindro);
    pieza('#c6aa75', 0, h + 0.032, e, 0.226, 0.015, 0.226, cilindro);
  }
  pieza(chapa, 0, 2.532, e, 1, 1, 1, new T.CylinderGeometry(0.079, 0.213, 0.158, 16));
  pieza('#ffbc4c', 0, 2.663, e, 0.032, 0.112, 0.032, cilindro);
  reunir(padre);
  const linterna = new T.Mesh(new T.CylinderGeometry(0.149, 0.149, 0.263, 16), new T.MeshBasicMaterial());
  linterna.position.set(0, 2.336, e);
  const rayos = new T.Group();
  rayos.position.copy(linterna.position);
  const haz = new T.CylinderGeometry(0.497, 0.082, 4.17, 12, 1, true);
  haz.translate(0, 2.16, 0);
  haz.rotateX(PI / 2);
  const material = new T.MeshBasicMaterial({ color: '#ffce6b', opacity: 0.168, transparent: true,
    blending: T.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const luz = new T.Mesh(haz, material);
    luz.rotation.y = i * PI / 2;
    luz.scale.y = 0.67;
    rayos.add(luz);
  }
  padre.add(linterna, rayos);
  return (j: Linterna) => {
    colocar(j.tramo);
    const brillo = destello(j.tiempo, DESTELLO, j.tranquilo);
    linterna.material.color.setRGB(1, 0.761 + brillo * 0.222, 0.169 + brillo * 0.8);
    rayos.rotation.y = j.tranquilo ? -0.38 : 2 * PI * j.tiempo / VUELTA;
  };
}

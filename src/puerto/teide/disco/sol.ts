import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
import type { Campana } from '../../../sistemas/Galerias';
const { PI, cos, sin } = Math;
const dorado = '#ffbd30',
  miel = '#d87124',
  bronce = '#863a2b',
  claro = '#fff499',
  azul = '#253750';

export function solDePinta() {
  const disco = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const moneda = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  p(bronce, 0, 0, 0, 0.662, 0.093, 0.662, moneda);
  p(dorado, 0, 0.054, 0, 0.74, 0.088, 0.74, moneda);
  p('#d35b1b', 0, 0.112, 0, 0.63, 0.039, 0.63, moneda);
  p(claro, 0, 0.144, 0, 0.261, 0.068, 0.261, moneda);
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    p('#ffcf35', 0.231 * sin(a), 0.139, 0.231 * cos(a), 0.099, 0.052, 0.132, undefined, 0, a);
  }
  reunir(disco, false);
  moneda.dispose();
  const filo = new T.Mesh(
    new T.TorusGeometry(0.343, 0.035, 6, 36).rotateX(-PI * 0.5),
    new T.MeshBasicMaterial({ color: '#fff681' }),
  );
  filo.position.y = 0.095;
  disco.add(filo);
  return { disco, filo };
}

export function campanario(c: Campana) {
  const base = new T.Group(),
    campana = new T.Group();
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const bloque = new T.CylinderGeometry(0.5, 0.5, 1, 8),
    aro = new T.CylinderGeometry(0.5, 0.5, 1, 18);
  const campanaAncha = new T.CylinderGeometry(0.274, 0.5, 1, 18);
  const bolaLisa = new T.IcosahedronGeometry(0.5, 1);
  base.position.set(c.x, 0, c.z);
  p('#422743', 0, -0.339, 0, 1.314, 0.77, 1.17, bloque);
  p(bronce, 0, -0.014, 0, 1.073, 0.226, 1.074, bloque);
  p(azul, 0, 0.135, 0, 0.984, 0.124, 0.984, aro);
  p(dorado, 0, 0.22, 0, 0.724, 0.063, 0.713, aro);
  // La campana cuelga de un arco abierto por delante.
  for (const l of [-1, 1]) {
    const x = l * 0.462;
    p('#853128', x, 0.715, -0.213, 0.154, 1.423, 0.168);
    p(dorado, x, 1.231, -0.217, 0.211, 0.162, 0.191);
    p(miel, x, 0.166, -0.226, 0.267, 0.319, 0.272);
  }
  p(azul, 0, 1.413, -0.144, 1.221, 0.184, 0.441);
  p('#e8983e', 0, 1.522, -0.147, 1.373, 0.088, 0.513);
  if (c.eco) {
    for (const l of [-1, 1]) {
      p('#79e5ed', l * 0.494, 1.697, -0.149, 0.509, 0.111, 0.267, undefined, 0, 0, l * 0.72);
      p('#bcfff7', l * 0.681, 1.866, -0.149, 0.199, 0.306, 0.23, bola);
    }
  } else if (c.llama) {
    for (const i of [-1, 0, 1]) p('#ff7622', i * 0.352, 1.679, -0.154, 0.255, 0.56, 0.27, bola, 0, 0.531, i * -0.176);
  }
  p(bronce, 0, 1.331, 0.012, 0.131, 0.291, 0.143, aro);
  reunir(base, false);
  const color = c.eco ? '#4fb8d5' : c.llama ? '#df4623' : '#fcaa24';
  const labio = c.eco ? '#9cf6f9' : '#ffe582';
  p(bronce, 0, -0.812, 0, 0.207, 0.315, 0.201, bolaLisa);
  p(color, 0, -0.272, 0, 0.568, 0.48, 0.534, bolaLisa);
  p(color, 0, -0.492, 0, 0.764, 0.46, 0.743, campanaAncha);
  p(labio, 0, -0.647, 0, 0.761, 0.092, 0.744, aro);
  p(bronce, 0, -0.743, 0, 0.811, 0.098, 0.786, aro);
  p(labio, 0, -0.411, 0.012, 0.592, 0.067, 0.577, aro);
  p(bronce, 0, -0.442, 0.347, 0.181, 0.177, 0.09, undefined, 0, 0, PI / 4);
  p(claro, 0, -0.442, 0.378, 0.113, 0.113, 0.072, undefined, 0, 0, PI / 4);
  reunir(campana, false);
  campana.position.set(0, 1.371, 0.053);
  base.add(campana);
  const foco = new T.Mesh(new T.OctahedronGeometry(0.186), new T.MeshBasicMaterial({ color: '#ffdc51' }));
  foco.position.set(0, 1.665, -0.166);
  base.add(foco);
  const borde = new T.Mesh(
    new T.TorusGeometry(0.648, 0.036, 6, 32).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#fff699' }),
  );
  borde.position.y = 0.16;
  base.add(borde);
  let ascuas: T.Group | undefined;
  if (c.llama) {
    p('#502939', 0, -0.17, 0, 0.385, 0.805, 0.385, bloque);
    p(dorado, 0, 0.231, 0, 0.422, 0.153, 0.42, aro);
    p(azul, 0, 0.417, 0, 0.753, 0.289, 0.747, campanaAncha, PI);
    p(dorado, 0, 0.561, 0, 0.794, 0.125, 0.79, aro);
    p('#42263a', 0, 0.631, 0, .701, .053, .701, aro);
    for(let i=0;i<6;i++) p(i%2?'#45435b':'#593038', .176*cos(i*1.047), .675, .157*sin(i*1.047), .211, .143, .223, bola, .336, i);
    const cazo = new T.Group();
    reunir(cazo, false);
    ascuas = new T.Group();
    for (let i = -1; i <= 1; i++) p('#ff6614', i * 0.187, 0.249, 0.022, 0.369, 0.664, 0.384, bola, 0, i, -i * 0.42);
    p('#ffbd24', 0, 0.345, 0, 0.338, 0.812, 0.392, bola, 0, 0, 0.305);
    p('#fff18c', 0.037, 0.275, 0.195, 0.339, 0.677, 0.267, bola, 0, 0, -0.265);
    reunir(ascuas, false);
    ascuas.position.y = 0.639;
    cazo.add(ascuas);
    cazo.position.set(c.llama.x - c.x, 0, c.llama.z - c.z);
    base.add(cazo);
  }
  for (const g of [bloque, aro, campanaAncha, bolaLisa]) g.dispose();
  return { base, campana, foco, borde, ascuas };
}

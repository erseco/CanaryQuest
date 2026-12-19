import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { ANCHO, EJE, RADIO, TABLAS, tablilla } from './cinta';

const { sin, cos, PI } = Math;
const pino = '#9b4828', veteado = '#ba6231', laton = '#ffc04e';
const barniz = '#632c28', verde = '#116568', marfil = '#fff1be';
const aro = new T.CylinderGeometry(0.5, 0.5, 1, 32);

function volante() {
  const { pieza, reunir } = tallerDePiezas();
  const g = new T.Group();
  function disco(x: number, y: number, z: number, d: number, grosor: number, color: string) {
    pieza(color, x, y, z, d, grosor, d, aro, PI / 2);
  }
  disco(0, 0, 0, 0.61, 0.084, barniz);
  disco(0, 0, 0.042, 0.576, 0.044, laton);
  disco(0, 0, 0.075, 0.519, 0.038, verde);
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6;
    disco(0.212 * cos(a), 0.212 * sin(a), 0.096, i % 3 ? 0.024 : 0.048, 0.014, marfil);
  }
  disco(0, 0, 0.105, 0.243, 0.039, barniz);
  disco(0, 0, 0.13, 0.21, 0.031, laton);
  pieza(laton, 0.117, 0, 0.147, 0.224, 0.078, 0.053);
  disco(0, 0, 0.174, 0.079, 0.03, barniz);
  disco(0.218, 0, 0.147, 0.104, 0.058, laton);
  disco(0.218, 0, 0.214, 0.059, 0.16, barniz);
  disco(0.218, 0, 0.291, 0.119, 0.151, '#db512d');
  disco(0.218, 0, 0.367, 0.102, 0.019, laton);
  reunir(g);
  return g;
}

/** Cinta continua sobre dos rodillos. El tramo alto se desplaza a la
 * velocidad de los pies apoyados, incluso si se retrocede con el pomo. */
export function manivela(raiz: T.Group) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const ruedas = [-1, 1].map(s => {
    const g = volante();
    g.position.set(-EJE, -RADIO, s * 0.756);
    if (s < 0) g.rotation.y = PI;
    raiz.add(g);
    return g;
  });
  for (const lado of [-1, 1]) {
    const z = 0.664 * lado;
    pieza(pino, 0, -0.307, z, 2.673, 0.426, 0.135);
    pieza(veteado, 0, -0.102, z, 2.59, 0.073, 0.152);
    pieza(verde, 0, -0.324, z, 2.515, 0.257, 0.149);
    for (const y of [-0.189, -0.46]) pieza(laton, 0, y, z, 2.547, 0.016, 0.154);
    for (let i = -4; i <= 4; i++) {
      const x = 0.218 * i;
      pieza(marfil, x, -0.325, z + lado * 0.073, 0.086, 0.086, 0.02, undefined, 0, 0, PI / 4);
      pieza(laton, x + 0.109, -0.325, z + lado * 0.084, 0.051, 0.051, 0.028, bola);
    }
    for (const s of [-1, 1]) {
      pieza(pino, s * EJE, -RADIO, z, 0.45, 0.14, 0.45, aro, PI / 2);
      pieza(barniz, s * 1.073, -0.545, z, 0.32, 0.202, 0.152);
      pieza(laton, s * 1.073, -0.594, z, 0.326, 0.023, 0.157);
    }
    pieza(laton, EJE, -RADIO, 0.742 * lado, 0.246, 0.051, 0.246, aro, PI / 2);
    pieza(barniz, EJE, -RADIO, 0.779 * lado, 0.155, 0.037, 0.155, aro, PI / 2);
    pieza(laton, EJE, -RADIO, 0.795 * lado, 0.09, 0.023, 0.09, aro, PI / 2);
    pieza(barniz, EJE * lado, -RADIO, 0, 0.475, 1.28, 0.475, aro, PI / 2);
  }
  pieza(barniz, 0, -0.678, 0, 2.754, 0.084, 1.774);
  pieza(pino, 0, -0.747, 0, 2.844, 0.106, 1.85);
  pieza(laton, 0, -0.792, 0, 2.847, 0.021, 1.864);
  pieza(barniz, 0, -0.831, 0, 2.913, 0.061, 1.912);
  reunir(raiz);
  const bandas = new T.InstancedMesh(
    new T.BoxGeometry(ANCHO * 0.933, 0.032, 1.154),
    new T.MeshStandardMaterial({ roughness: 0.87 }), TABLAS,
  );
  bandas.receiveShadow = true;
  bandas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  bandas.frustumCulled = false;
  const tabla = new T.Object3D();
  for (let k = 0; k < TABLAS; k++)
    bandas.setColorAt(k, new T.Color(['#e9ad5e', '#e7a65a', '#f4bd6f', '#dc9853'][k % 4]));
  raiz.add(bandas);
  return (d: number) => {
    ruedas[0].rotation.z = -d / RADIO;
    ruedas[1].rotation.z = d / RADIO;
    for (let i = 0; i < TABLAS; i++) {
      const p = tablilla(d, i);
      tabla.position.set(p.x + 0.016 * sin(p.giro), p.y - 0.016 * cos(p.giro), 0);
      tabla.rotation.z = p.giro;
      tabla.updateMatrix();
      bandas.setMatrixAt(i, tabla.matrix);
    }
    bandas.instanceMatrix.needsUpdate = true;
  };
}

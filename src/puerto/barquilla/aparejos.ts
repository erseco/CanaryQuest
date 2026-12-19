import * as T from 'three';
import { BOYAS, CESTOS, RADIO_BOYA } from '../../sistemas/Barquilla';
import { tallerDePiezas } from '../piezas';
import { NIVEL_MAR } from '../oleaje';

const { PI, sin, cos } = Math;
const crema = '#fff2bf',
  naranja = '#ff671c',
  azul = '#19364d',
  oro = '#ffbe30',
  cabo = '#ffd597';

/** Los aros negros y blancos pertenecen a los fondeos. La carga lleva
 * un banderín y de una a tres vueltas claras en el asta. */
export function aparejos(grupo: T.Group, bote: T.Group) {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 14),
    canasta = new T.CylinderGeometry(0.5, 0.398, 1, 16);
  const anillo = new T.TorusGeometry(0.459, 0.041, 6, 24);
  const esfera = new T.IcosahedronGeometry(0.5, 1);
  function aro(x: number, y: number, z: number, r: number, color: string, h = 1) {
    p(color, x, y, z, r, r, h, anillo, PI / 2);
  }
  const defensas = BOYAS.map(({ x, z }) => {
    const g = new T.Group();
    g.position.set(x, NIVEL_MAR, z);
    grupo.add(g);
    p(azul, 0, 0.026, 0, RADIO_BOYA * 2, 0.21, RADIO_BOYA * 2, poste);
    p('#df413a', 0, 0.22, 0, 0.755, 0.535, 0.755, esfera);
    aro(0, 0.132, 0, 0.836, crema, 1.1);
    p(azul, 0, 0.542, 0, 0.335, 0.639, 0.335, poste);
    p(crema, 0, 0.568, 0, 0.347, 0.154, 0.347, poste);
    p('#f14b31', 0, 0.84, 0, 0.486, 0.118, 0.486, poste);
    p(naranja, 0, 0.935, 0, 0.277, 0.137, 0.277, poste);
    reunir(g);
    return g;
  });
  const aBordo: T.Group[] = [];
  const blancos = CESTOS.map(({ x, z }, i) => {
    const g = new T.Group(),
      cesto = new T.Group();
    grupo.add(g);
    g.position.set(x, NIVEL_MAR, z);
    p('#984426', 0, 0.168, 0, 0.853, 0.517, 0.853, canasta);
    for (let n = 0; n < 6; n++) aro(0, -0.004 + n * 0.079, 0, 0.799 + n * 0.029, n % 2 ? '#e09541' : '#f1ba6d', 1.076);
    for (let n = 0; n < 12; n++) {
      const a = (n * PI) / 6;
      p('#82402b', 0.404 * cos(a), 0.184, 0.404 * sin(a), 0.052, 0.494, 0.062, cubo, 0, -a, -0.161);
    }
    aro(0, 0.424, 0, 0.966, '#ffe491', 1.415);
    // Una coca de cabo, una tablilla de cordel y una sarta de corchos.
    if (!i) {
      for (let j = 0; j < 4; j++) aro(-0.044, 0.457 + 0.055 * j, 0.028, 0.668 - 0.063 * j, cabo, 0.963);
      p('#b5492f', -0.285, 0.518, 0.028, 0.099, 0.206, 0.097, cubo, 0, 0, 0.34);
    } else if (i === 1) {
      p('#cd6737', 0, 0.506, 0.053, 0.678, 0.084, 0.331, cubo, 0, -0.43, 0.152);
      for (let j = -2; j < 3; j++)
        p(crema, 0.079 * j, 0.526 + j * 0.01, 0.05 + 0.036 * j, 0.064, 0.175, 0.427, cubo, 0, -0.43, 0.143);
    } else {
      aro(0, 0.472, 0, 0.586, '#52b2a7', 1.177);
      for (let j = 0; j < 7; j++)
        p(
          j % 2 ? crema : naranja,
          0.215 * cos((j * 2 * PI) / 7),
          0.553,
          0.215 * sin((j * 2 * PI) / 7),
          0.19,
          0.176,
          0.198,
          esfera,
        );
    }
    reunir(cesto);
    const carga = cesto.clone();
    carga.scale.setScalar(0.752);
    carga.position.set(i === 2 ? 1.158 : -1.31, 0.119, i === 2 ? 0 : i ? 0.364 : -0.364);
    bote.add(carga);
    aBordo.push(carga);
    g.add(cesto);
    p('#69442f', -0.299, 0.798, -0.228, 0.071, 1.268, 0.071, poste);
    p(oro, -0.299, 1.451, -0.228, 0.16, 0.149, 0.16, bola);
    for (let k = 0; k <= i; k++) p(crema, -0.299, 0.948 - 0.132 * k, -0.228, 0.095, 0.082, 0.095, poste);
    p(naranja, -0.055, 1.244, -0.226, 0.514, 0.319, 0.047, cubo, 0.062, -0.045, 0.013);
    p('#ff8c17', 0.333, 1.236, -0.177, 0.287, 0.253, 0.046, cubo, -0.068, -0.251, -0.128);
    p(crema, 0.043, 1.239, -0.191, 0.125, 0.211, 0.024, cubo, 0, 0.073, -0.349);
    p(crema, 0.043, 1.239, -0.261, 0.125, 0.211, 0.024, cubo, 0, 0.073, -0.349);
    reunir(g);
    return g;
  });
  poste.dispose();
  canasta.dispose();
  anillo.dispose();
  esfera.dispose();
  function mecer(t: number, n: number) {
    for (let i = 0; i < blancos.length; i++) {
      const o = blancos[i];
      o.visible = i === n;
      aBordo[i].visible = i < n;
      if (o.visible) {
        o.scale.setScalar(1);
        o.position.set(CESTOS[i].x, NIVEL_MAR + 0.042 * sin(2.51 * t), CESTOS[i].z);
        o.rotation.set(0.084 * cos(2 * t), 0.41 * sin(0.96 * t), 0.091 * sin(2.13 * t));
      }
    }
    for (let i = 0; i < defensas.length; i++) {
      defensas[i].position.y = NIVEL_MAR + 0.052 * sin(2.39 * t + 2 * i);
      defensas[i].rotation.z = 0.081 * sin(1.675 * t + 3 * i);
    }
  }
  return { mecer, blancos };
}

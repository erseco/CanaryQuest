import * as T from 'three';
import type { planeo } from '../../sistemas/Pardelas';
import { tallerDePiezas } from '../piezas';
const { cos, sin, abs, max, min } = Math;
const dorso = '#705e57',
  sombra = '#362e36',
  cuello = '#927d6d',
  vientre = '#fff4d9',
  marfil = '#e5d7bf',
  oscuro = '#493e3d';

type Punto = [number, number, number];

/** Perfil del ala en sección, con intradós claro, rémiges que se
 * estrechan hacia la punta y una bisagra en la muñeca. */
type Plumaje = 'pardela' | 'petrel' | 'paino';
function planoAla(mano: boolean, pluma: Plumaje) {
  // x, altura, borde de ataque, borde de salida, grosor del ala
  const secciones = mano
    ? [
        [0, 0, 0.076, -0.073, 0.025],
        [0.056, -0.004, 0.074, -0.068, 0.022],
        [0.112, -0.013, 0.061, -0.074, 0.019],
        [0.158, -0.022, 0.046, -0.085, 0.016],
        [0.196, -0.032, 0.023, -0.101, 0.012],
        [0.237, -0.043, -0.004, -0.128, 0.01],
        [0.274, -0.055, -0.036, -0.129, 0.006],
        [0.289, -0.061, -0.07, -0.114, 0.002],
        [0.303, -0.066, -0.104, -0.107, 0.001],
      ]
    : [
        [-0.014, 0, 0.071, -0.084, 0.053],
        [0.035, 0.004, 0.079, -0.102, 0.055],
        [0.084, 0.006, 0.076, -0.112, 0.049],
        [0.139, 0.008, 0.074, -0.111, 0.044],
        [0.178, 0.009, 0.071, -0.104, 0.038],
        [0.215, 0.008, 0.073, -0.089, 0.032],
        [0.25, 0.005, 0.075, -0.081, 0.029],
        [0.277, 0.002, 0.076, -0.073, 0.025],
      ];
  if (pluma !== 'pardela') {
    // Rémiges largas en el petrel, ala más corta y redondeada en el paíño.
    for (const seccion of secciones) {
      const radio = seccion[0] + (mano ? 0.277 : 0);
      const flecha = (pluma === 'paino' ? 0.19 : 0.082) * radio ** 2;
      const ancho = pluma === 'paino' ? 1.226 : 0.874;
      seccion[1] *= pluma === 'paino' ? 0.452 : 0.783;
      seccion[2] = seccion[2] * ancho - flecha;
      seccion[3] = seccion[3] * ancho - flecha;
    }
  }
  const pos: number[] = [],
    tinte: number[] = [];
  const vert = (p: Punto, c: string) => {
    const tono = new T.Color(c);
    pos.push(...p);
    tinte.push(tono.r, tono.g, tono.b);
  };
  const registrar = (a: Punto, b: Punto, c: Punto, d: Punto, color: string) => {
    for (const v of [a, b, c, a, c, d]) vert(v, color);
  };
  const hilera = ([x, y, a, b, h]: number[]): Punto[] => [
    [x, y, a],
    [x, y + 0.39 * h, a * 0.908 + b * 0.092],
    [x, y + 0.611 * h, a * 0.681 + b * 0.319],
    [x, y + 0.329 * h, a * 0.377 + b * 0.623],
    [x, y - 0.297 * h, b],
    [x, y - 0.387 * h, b * 0.877 + a * 0.123],
    [x, y - 0.366 * h, a * 0.397 + b * 0.603],
    [x, y - 0.314 * h, a * 0.841 + b * 0.159],
  ];
  for (let i = 1; i < secciones.length; i++) {
    const u = hilera(secciones[i - 1]),
      v = hilera(secciones[i]);
    const clara = mano ? (i < 4 ? '#bdab98' : '#77685f') : vientre;
    const contorno = pluma === 'paino' ? '#302d3e' : '#41323b';
    const paleta =
      pluma === 'pardela'
        ? [
            mano ? '#947e71' : '#b6a08b',
            i % 2 ? '#917967' : '#967c66',
            i % 2 ? '#79665a' : '#8e7c6d',
            i % 2 ? oscuro : '#5b4b46',
            '#9c8270',
            clara,
            clara,
            oscuro,
          ]
        : [
            contorno,
            pluma === 'petrel' && (!mano || i < 4) ? '#99867b' : '#464254',
            contorno,
            '#292638',
            '#343340',
            pluma === 'paino' && !mano ? '#fff8e4' : '#4b414a',
            pluma === 'paino' && !mano ? '#ded4be' : '#453943',
            contorno,
          ];
    for (let k = 0; k < u.length; k++) {
      const n = (k + 1) % u.length;
      registrar(u[k], v[k], v[n], u[n], mano && i > 5 ? (k === 0 ? sombra : oscuro) : paleta[k]);
    }
    const [x, y, , , h] = secciones[i];
    const [a, b, , z] = secciones[i - 1],
      fin = secciones[i][3];
    // Un pequeño escalón entre las plumas deja pasar el cielo.
    const d = mano ? min(0.027, 0.011 + 0.003 * i) : 0.012;
    if (!mano || i <= 6)
      registrar(
        [a, b - 0.26 * h, z + 0.009],
        [x, y - 0.26 * h, fin + 0.009],
        [x + 0.008, y - 0.39 * h, fin - d],
        [a + 0.009, b - 0.41 * h, z - d * 0.6],
        i % 2 ? oscuro : sombra,
      );
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geom.setAttribute('color', new T.Float32BufferAttribute(tinte, 3));
  geom.computeVertexNormals();
  return new T.Mesh(geom, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.945 }));
}

/** Envergadura extendida de 1,23 m. La cabeza compensa el alabeo
 * y los pies se recogen por debajo de la cola durante el planeo. */
export function pardela() {
  const g = new T.Group(),
    cabeza = new T.Group(),
    cola = new T.Group();
  const { pieza: p, reunir, bola: b } = tallerDePiezas();
  const ovo = new T.IcosahedronGeometry(0.5, 1);
  p(marfil, 0, -0.006, 0.002, 0.164, 0.152, 0.338, ovo, 0.124);
  p(vientre, 0, -0.014, 0.016, 0.16, 0.135, 0.314, ovo, 0.137);
  p(dorso, 0, 0.023, -0.019, 0.172, 0.12, 0.366, ovo, 0.123);
  p(cuello, 0, 0.019, 0.081, 0.132, 0.122, 0.191, ovo, -0.164);
  p(vientre, 0, -0.004, 0.118, 0.121, 0.1, 0.152, ovo, -0.223);
  for (const l of [-1, 1]) {
    p('#51433b', l * 0.045, 0.026, -0.074, 0.048, 0.054, 0.142, b, 0.226, l * -0.143);
    p('#a1836f', l * 0.025, -0.038, -0.14, 0.017, 0.022, 0.094, b, 0.131);
    p(sombra, l * 0.023, -0.04, -0.178, 0.034, 0.018, 0.062, b);
  }
  reunir(g, false);
  for (let k = -3; k <= 3; k++) {
    const u = abs(k) / 3;
    p(k % 2 ? oscuro : '#544742', k * 0.014, 0.004, -0.044, 0.037, 0.019, 0.171 - u * 0.037, b, 0.096, -0.085 * k);
  }
  reunir(cola, false);
  cola.position.set(0, 0.01, -0.127);
  g.add(cola);
  cabeza.position.set(0, 0.04, 0.126);
  p(cuello, 0, 0.002, 0.043, 0.132, 0.116, 0.148, ovo);
  p('#8a796d', 0, 0.024, 0.044, 0.121, 0.087, 0.134, ovo, -0.053);
  p(marfil, 0, -0.021, 0.067, 0.111, 0.084, 0.103, ovo);
  p(vientre, 0, -0.035, 0.051, 0.098, 0.064, 0.089, ovo);
  // Narinas tubulares sobre el pico amarillo y extremo curvo oscuro.
  p('#e9ad49', 0, -0.008, 0.136, 0.04, 0.027, 0.111, ovo, 0.109);
  p('#f5ce61', 0, -0.001, 0.139, 0.043, 0.027, 0.12, ovo, 0.131);
  p('#5b4235', 0, -0.02, 0.188, 0.024, 0.039, 0.022, b, 0.325);
  p('#d68831', 0, -0.02, 0.128, 0.037, 0.016, 0.094, b, 0.119);
  for (const l of [-1, 1]) {
    p('#b17a44', 0.006 * l, 0.011, 0.127, 0.014, 0.013, 0.046, ovo, 0.148);
    p(sombra, 0.007 * l, 0.01, 0.147, 0.009, 0.009, 0.012, b);
    p('#44362e', 0.054 * l, 0.013, 0.07, 0.029, 0.028, 0.029, ovo);
    p('#271b1e', 0.059 * l, 0.014, 0.072, 0.024, 0.023, 0.024, ovo);
    p('#fff4d3', 0.069 * l, 0.018, 0.076, 0.008, 0.008, 0.008, b);
  }
  reunir(cabeza, false);
  ovo.dispose();
  g.add(cabeza);
  return articular(g, cabeza, cola, 'pardela');
}

/** El hombro y la muñeca se flexionan por separado. En el planeo,
 * la cabeza sigue el horizonte mientras las alas se inclinan. */
export function articular(g: T.Group, cabeza: T.Group, cola: T.Group, pluma: Plumaje) {
  const derecha = planoAla(false, pluma),
    mano = planoAla(true, pluma);
  mano.position.set(0.277, 0.002, 0);
  derecha.add(mano);
  const izquierda = derecha.clone();
  izquierda.scale.x = -1;
  izquierda.position.set(-0.034, 0.021, -0.006);
  derecha.position.set(0.034, 0.021, -0.006);
  g.add(derecha, izquierda);
  const alas = [derecha, izquierda];
  function posar(v: ReturnType<typeof planeo>, reducido: boolean) {
    const t = reducido ? 0 : v.batida;
    g.position.set(v.x, v.y, v.z);
    g.rotation.set(-v.pendiente, v.rumbo, v.alabeo, 'YXZ');
    cabeza.rotation.set(0.473 * v.pendiente, 0.035 * sin(t * 0.372), -0.636 * v.alabeo, 'YXZ');
    cola.rotation.set(0.094 + 0.217 * v.pendiente - 0.035 * v.peso * sin(t + 0.318), -0.192 * v.alabeo, 0);
    for (const [i, ala] of alas.entries()) {
      const l = i ? -1 : 1,
        ang = t - 0.019 * l;
      const impulso = v.peso * sin(ang);
      const repliegue = v.peso * max(0, cos(ang));
      ala.rotation.set(
        -0.221 * v.peso * cos(ang),
        0,
        l * (0.018 + (pluma === 'paino' ? 0.794 : 0.646) * impulso) - 0.144 * v.alabeo,
        'YZX',
      );
      ala.children[0].rotation.set(-0.319 * repliegue, 0.139 * repliegue, 0.114 + 0.389 * v.peso * sin(ang - 0.784));
    }
  }
  return { g, posar };
}

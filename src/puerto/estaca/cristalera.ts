import * as T from 'three';
import { grupo, type TallerSalon } from '../pena/madera';
import { ESTACION as t } from '../../data/dialogos';
import { CAFETERIA, COTA, PUENTE, PELDANOS as e, alturaEstacion } from './terminal-plano';

export const cal = '#f7ecdb',
  salvia = '#29565e',
  metal = '#324654',
  haya = '#c4874c',
  acero = '#b5cccf';
const { PI, sin, cos } = Math;
export function letras(
  g: T.Group,
  texto: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  fondo = salvia,
  tinta = cal,
  giro = 0,
  rx = 0,
) {
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.min(1024, Math.round((96 * w) / h));
  lienzo.height = 96;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = fondo;
  c.fillRect(0, 0, lienzo.width, 96);
  c.font = '700 63px "Avenir Next", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = tinta;
  c.fillText(texto, lienzo.width / 2, 50, lienzo.width - 19);
  const map = new T.CanvasTexture(lienzo);
  map.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: 0.921 }));
  m.position.set(x, y, z);
  m.rotation.set(rx, giro, 0, 'YXZ');
  g.add(m);
  return m;
}

function baldosa(o: TallerSalon, w: number, a: number, b: number, y: number) {
  const { p } = o;
  p('#b5a68e', 0, y - 0.247, (a + b) * 0.5, w, 0.477, b - a);
  const nx = Math.ceil(w / 1.26),
    nz = Math.ceil((b - a) / 1.26);
  const dx = w / nx,
    dz = (b - a) / nz;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const color = ['#f1dfbf', '#e3cda9', '#dcc6a9', '#dfc8a9'][(i * 3 + j) % 4];
      p(color, -w * 0.5 + (i + 0.5) * dx, y - 0.067, a + (j + 0.5) * dz, dx - 0.018, 0.135, dz - 0.017);
    }
  for (const d of [-1, 1]) p(haya, d * 1.127, y + 0.003, (a + b) * 0.5, 0.056, 0.009, b - a);
}
function jardinera(o: TallerSalon, x: number, y: number, z: number) {
  const { p, maceta, bola } = o;
  p('#b35535', x, y + 0.294, z, 0.704, 0.58, 0.67, maceta);
  p('#8e422f', x, y + 0.532, z, 0.745, 0.112, 0.699, maceta);
  p('#60432d', x, y + 0.588, z, 0.677, 0.046, 0.654, maceta);
  for (let i = 0; i < 17; i++) {
    const a = i * 2.39,
      h = 0.37 + 0.46 * cos(i * 0.758) ** 2;
    p(
      ['#728c36', '#36865f', '#91a138', '#345f43'][i % 4],
      x + 0.213 * cos(a),
      y + 0.51 + h * 0.41,
      z + 0.211 * sin(a),
      0.247,
      h,
      0.136,
      bola,
      0.551 * sin(a),
      0,
      -0.556 * cos(a),
    );
  }
}
export function cristalera(o: TallerSalon, sala: T.Group) {
  const { p, cubo, viga, unir, basalto, cilindro } = o;
  const vest = grupo(sala),
    cafe = grupo(sala),
    paso = grupo(sala),
    frente = grupo(sala);
  const perfil = '#215066',
    base = '#ad6838',
    canto = '#e1ca8c';
  const luz = new T.MeshStandardMaterial({ color: '#fff6c1', emissive: '#ffe4a8', emissiveIntensity: 0.3 });
  const vidrio = new T.MeshStandardMaterial({
    color: '#7ebfc9',
    transparent: true,
    opacity: 0.11,
    roughness: 0.213,
    side: T.DoubleSide,
    depthWrite: false,
  });
  vidrio.forceSinglePass = true;
  function luzLineal(g: T.Group, x: number, y: number, z: number, w: number, d: number) {
    const m = new T.Mesh(new T.BoxGeometry(w, 0.068, d), luz);
    m.position.set(x, y, z);
    g.add(m);
  }
  function panos(g: T.Group, x: number, y: number, z: number, w: number, h: number, angulo = 0) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), vidrio);
    m.position.set(x, y, z);
    m.rotation.y = angulo;
    g.add(m);
  }
  // Sala de espera a doble altura. La fachada del lado del viajero
  // se abre junto al techo al salir de un primer plano.
  baldosa(o, 9.78, -2.841, 3.349, 0);
  for (const d of [-1, 1]) {
    const x = d * 3.149;
    basalto(vest, x, 1.818, -2.747, 3.448, 3.891, 0.237);
    p(haya, x, 3.786, -2.719, 3.509, 0.213, 0.378);
    p(cal, d * 4.829, 1.739, 0.224, 0.222, 3.842, 6.001);
    for (let k = 0; k < 8; k++) p(perfil, d * 4.713, 1.819, -2.326 + k * 0.747, 0.129, 3.517, 0.048);
    p(perfil, d * 4.686, 2.669, 0.291, 0.134, 0.103, 6.012);
    // Banco de espera y lamas que dan sombra a los asientos.
    for (let k = 0; k < 3; k++) {
      const bx = d * (1.949 + k * 0.929),
        bz = 2.736;
      p(k === 1 ? '#387b7b' : salvia, bx, 0.462, bz, 0.864, 0.147, 0.803);
      p('#2a6670', bx, 0.865, bz + 0.363, 0.861, 0.729, 0.113, cubo, 0.168);
      p(acero, bx, 0.932, bz + 0.281, 0.786, 0.061, 0.033, cubo, 0.168);
      for (const l of [-1, 1]) p(metal, bx + 0.317 * l, 0.221, bz, 0.066, 0.451, 0.64);
    }
    for (let k = 0; k < 6; k++)
      p(k % 2 ? '#c29762' : '#eed6aa', d * (1.978 + 0.471 * k), 0.01, 2.122, 0.234, 0.012, 2.389, cubo, 0, 0.244);
    p(metal, d * 1.374, 1.921, -2.61, 0.14, 3.852, 0.143);
    p(acero, d * 1.374, 2.117, -2.547, 0.067, 3.51, 0.059);
  }
  unir(vest);
  p(perfil, 0, 3.671, -2.624, 2.836, 0.312, 0.202);
  luzLineal(frente, 0, 3.482, -2.545, 2.193, 0.157);
  letras(frente, t.pasarela, 0, 3.669, -2.494, 2.443, 0.374);
  unir(frente);
  // Perfilería de la entrada y marquesina, solo al mirar desde dentro.
  for (let k = 0; k <= 11; k++) p(metal, -4.854 + k * 0.882, 1.885, 3.129, 0.066, 3.774, 0.09);
  for (let k = 0; k < 4; k++) p(metal, 0, 0.039 + k * 1.233, 3.129, 9.722, 0.067, 0.117);
  p('#bd5d3b', 0, 2.374, 3.014, 9.733, 0.123, 0.082);
  for (let k = 0; k <= 21; k++) p(base, -4.765 + 0.45 * k, 3.861, 3.821, 0.191, 0.144, 1.823);
  panos(frente, 0, 1.904, 3.131, 9.714, 3.675);
  unir(frente);
  // Catorce peldaños bajos. El borde de la huella coincide con el
  // punto medio de cada cambio de cota del paseo.
  for (let i = 0; i < e.total; i++) {
    const z = e.inicio - (i + 0.5) * e.huella,
      y = alturaEstacion(z);
    p('#c4b498', 0, y - 0.276, z, 3.127, 0.552, e.huella + 0.009);
    p('#e6c982', 0, y + 0.004, z + e.huella * 0.289, 2.914, 0.011, 0.036);
  }
  const plataforma = e.inicio - PUENTE;
  for (const d of [-1, 1]) {
    const x = d * 1.414;
    const ang = Math.atan2(COTA, plataforma);
    p(
      salvia,
      x,
      -0.195 + COTA / 2,
      (e.inicio + PUENTE) / 2,
      0.144,
      0.492,
      Math.hypot(plataforma, COTA) + 0.216,
      cubo,
      ang,
    );
    for (let i = 0; i <= 7; i++) {
      const z = e.inicio - 2 * i * e.huella;
      p(metal, x, alturaEstacion(z) + 0.445, z, 0.056, 0.95, 0.056);
    }
    for (const h of [0.446, 0.935]) viga(h > 0.6 ? haya : acero, [x, h, e.inicio], [x, COTA + h, PUENTE], 0.082);
  }
  const l = PUENTE - CAFETERIA,
    cz = (PUENTE + CAFETERIA) / 2;
  p(salvia, 0, COTA - 0.159, cz, 3.371, 0.297, l + 0.036);
  for (let i = 0; i < 19; i++)
    p(i % 3 ? '#af7c53' : '#c08454', 0, COTA - 0.043, CAFETERIA + ((i + 0.5) * l) / 19, 3.08, 0.089, l / 19 - 0.015);
  for (const d of [-1, 1]) {
    const x = d * 1.49;
    for (let i = 0; i <= 4; i++) {
      const z = PUENTE - (l * i) / 4;
      p(metal, x, COTA + 0.493, z, 0.071, 1.052, 0.064);
      p(haya, x, COTA + 1.013, z, 0.143, 0.11, 0.115);
    }
    for (const h of [0.088, 0.976]) p(h > 0.5 ? haya : acero, x, COTA + h, cz, 0.096, 0.084, l + 0.11);
    panos(paso, x, COTA + 0.52, cz, l, 0.911, PI / 2);
    for (let j = 0; j < 4; j++) p(canto, d * 0.864, COTA + 0.004, CAFETERIA + 0.62 + j * 1.062, 0.037, 0.018, 0.634);
  }
  unir(paso);
  const mirilla = grupo(sala, 1.473, COTA + 0.983, -8.712);
  p(metal, 0, 0.027, 0, 0.36, 0.069, 0.952);
  p('#ca8435', 0, 0.279, 0, 0.259, 0.491, 0.254, cilindro);
  p(dorado, 0, 0.353, 0, 0.331, 0.089, 0.336, cilindro);
  for (const d of [-1, 1]) {
    p(salvia, 0, 0.576, d * 0.127, 0.216, 0.639, 0.216, cilindro, 0, 0, PI / 2 + 0.116);
    p(dorado, 0.319, 0.619, d * 0.127, 0.243, 0.088, 0.243, cilindro, 0, 0, PI / 2 + 0.116);
    p('#172c3c', -0.315, 0.54, d * 0.127, 0.153, 0.161, 0.152, cilindro, 0, 0, PI / 2 + 0.116);
  }
  unir(mirilla);
  // El pabellón deja el testero al mar. Detrás del mostrador hay un
  // paño de piedra, mientras el ventanal rodea la vitrina de madera.
  baldosa(o, 10.994, -17.644, CAFETERIA, COTA);
  basalto(cafe, -5.398, COTA + 1.851, -14.262, 0.262, 3.745, 6.91);
  for (const d of [-1, 1]) {
    const x = 5.341 * d;
    p(canto, x, COTA + 0.082, -14.22, 0.296, 0.206, 6.679);
    p(metal, x, COTA + 3.629, -14.22, 0.209, 0.204, 6.692);
    p(metal, d * 1.589, COTA + 0.553, CAFETERIA + 0.013, 0.179, 1.156, 0.185);
  }
  for (let i = 0; i <= 10; i++) p(metal, -5.336 + 1.067 * i, COTA + 1.818, -17.394, 0.074, 3.717, 0.132);
  for (let i = 0; i < 6; i++) p(metal, 5.333, COTA + 1.801, -17.391 + i * 1.29, 0.073, 3.717, 0.107);
  for (const h of [0.16, 0.753, 2.992, 3.58]) p(perfil, 0, COTA + h, -17.386, 10.724, 0.071, 0.172);
  panos(cafe, 0, COTA + 1.889, -17.398, 10.674, 3.46);
  panos(cafe, 5.331, COTA + 1.889, -14.24, 6.337, 3.398, PI / 2);
  jardinera(o, -4.772, COTA, -16.659);
  jardinera(o, 4.981, COTA, -11.713);
  jardinera(o, 4.821, COTA, -16.692);
  unir(cafe);
  for (const d of [-1, 1]) {
    const x = d * 1.49;
    for (const z of [CAFETERIA, PUENTE]) p(metal, x, COTA + 1.723, z, 0.156, 3.451, 0.146);
    p(perfil, x, COTA + 3.394, cz, 0.195, 0.122, l + 0.087);
    const xc = d * 3.479;
    for (let i = 0; i < 5; i++) p(metal, d * (1.59 + i * 0.948), COTA + 1.824, CAFETERIA, 0.101, 3.66, 0.116);
    for (const h of [0.19, 1.207, 3.626]) p(perfil, xc, COTA + h, CAFETERIA, 3.784, 0.114, 0.118);
    p(salvia, xc, COTA + 0.549, CAFETERIA, 3.733, 1.122, 0.087);
    panos(frente, xc, COTA + 2.436, CAFETERIA, 3.695, 2.447);
  }
  for (let i = 0; i < 8; i++) {
    const x = -4.921 + 1.407 * i;
    p('#a76d3e', x, COTA + 3.743, -14.205, 0.15, 0.166, 6.77);
  }
  luzLineal(cafe, -4.937, COTA + 3.494, -13.21, 0.161, 3.555);
  unir(frente);
  return { luz, frente, mirilla };
}
const dorado = '#efb64c';

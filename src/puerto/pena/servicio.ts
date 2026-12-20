import type * as T from 'three';
import { grupo, type TallerSalon, cal, cedro, nogal, caoba, junco, tea } from './madera';
import { persona } from '../persona';
import { BARRA } from './comedor-plano';
const { PI, cos, sin } = Math;
const azul = '#21697c',
  crudo = '#fde6ac';

function silla(o: TallerSalon, x: number, z: number, a: number) {
  const poner = (color: string, u: number, h: number, v: number, w: number, d: number, f: number) =>
    o.p(color, x + u * cos(a) + v * sin(a), h, z + v * cos(a) - u * sin(a), w, d, f, o.cubo, 0, a);
  for (const s of [-1, 1]) {
    poner(nogal, 0.244 * s, 0.234, 0.226, 0.069, 0.471, 0.061);
    poner(caoba, 0.244 * s, 0.503, -0.211, 0.073, 1.012, 0.076);
  }
  poner(cedro, 0, 0.487, 0, 0.571, 0.091, 0.578);
  poner('#bda161', 0, 0.538, 0, 0.459, 0.048, 0.482);
  poner(tea, 0, 1.001, -0.222, 0.589, 0.093, 0.081);
  for (let i = -1; i < 2; i++) poner(cedro, i * 0.126, 0.756, -0.219, 0.071, 0.434, 0.038);
}

function mojo(o: TallerSalon, x: number, z: number, s: number) {
  const { p, maceta, cilindro, taza } = o;
  p('#b84a28', x, 0.965, z, 0.307, 0.14, 0.307, maceta);
  p(crudo, x, 1.021, z, 0.311, 0.041, 0.311, cilindro);
  p(s < 0 ? '#d03d13' : '#78a231', x, 1.043, z, 0.265, 0.027, 0.265, cilindro);
  for (let i = 0; i < 8; i++) {
    const a = 2.392 * i;
    p(i % 3 ? '#ffc746' : '#5f7624', x + 0.087 * sin(a), 1.061, z + 0.087 * cos(a), 0.019, 0.008, 0.014, taza);
  }
}
function mesa(o: TallerSalon, g: T.Group, x: number, z: number) {
  const { p, cilindro, taza, aro } = o;
  o.sombra(x, z, 2.105, 1.762);
  p(caoba, x, 0.387, z, 0.239, 0.794, 0.239, cilindro);
  p(nogal, x, 0.093, z, 0.88, 0.136, 0.88, cilindro);
  p(cedro, x, 0.799, z, 1.998, 0.132, 1.998, cilindro);
  p(cal, x, 0.871, z, 1.972, 0.038, 1.972, cilindro);
  p('#428c8d', x, 0.893, z, 1.881, 0.037, 1.881, aro, PI / 2);
  for (const a of [-1.468, -0.022, 1.571]) {
    const px = x - 0.679 * sin(a),
      pz = z - 0.679 * cos(a);
    silla(o, x - 1.189 * sin(a), z - 1.189 * cos(a), a);
    p('#589c99', px, 0.906, pz, 0.395, 0.035, 0.395, cilindro);
    p(cal, px, 0.924, pz, 0.337, 0.021, 0.337, cilindro);
    p('#ebac56', px, 0.964, pz, 0.164, 0.071, 0.139, taza, 0, a);
    const u = x - 0.622 * sin(a + 0.533),
      v = z - 0.622 * cos(a + 0.533);
    p(azul, u, 0.992, v, 0.136, 0.167, 0.136, cilindro);
    p('#d1ebe5', u, 1.078, v, 0.155, 0.132, 0.155, aro, PI / 2);
    p('#b96633', u, 1.071, v, 0.128, 0.018, 0.128, cilindro);
  }
  for (const s of [-1, 1]) mojo(o, x + s * 0.214, z + 0.239, s);
  p('#bb7938', x, 0.906, z - 0.078, 0.717, 0.038, 0.286, o.cubo, 0, -0.153);
  for (let j = 0; j < 4; j++)
    p('#f4d786', x - 0.227 + j * 0.133, 0.974, z - 0.118 + 0.022 * j, 0.123, 0.119, 0.162, o.cubo, 0, 0.183, 0.043);
  p('#cb6a2d', x + 0.344, 0.986, z - 0.293, 0.382, 0.142, 0.224, taza, 0.127, 0.258);
  for (let i = -1; i < 2; i++) p(crudo, x + 0.344 + i * 0.068, 1.057, z - 0.293, 0.034, 0.014, 0.134, taza, 0.126, 0.31);
  o.unir(g);
}

function molde(o: TallerSalon, x: number, y: number, z: number, relleno: boolean) {
  const { p, cilindro, taza } = o;
  const color = relleno ? '#b86224' : '#82949a';
  p(color, x, y, z, 0.317, 0.083, 0.317, cilindro);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    p(color, x + 0.147 * sin(a), y, z + 0.147 * cos(a), 0.098, 0.089, 0.098, cilindro);
    if (relleno) p('#f5b949', x + 0.139 * sin(a), y + 0.041, z + 0.139 * cos(a), 0.092, 0.039, 0.096, taza);
  }
  if (relleno) p('#efaa3d', x, y + 0.045, z, 0.317, 0.076, 0.317, taza);
  else p('#445057', x, y + 0.044, z, 0.312, 0.014, 0.312, cilindro);
}

function mostrador(o: TallerSalon, g: T.Group) {
  const { p, cilindro, aro, maceta, taza } = o;
  const { x, z, ancho, fondo } = BARRA;
  p(caoba, x, 0.52, z, ancho, 1.04, fondo);
  p(cedro, x, 1.031, z, ancho + 0.257, 0.127, fondo + 0.313);
  for (let i = 0; i < 19; i++)
    p(i % 3 ? nogal : tea, x - ancho * 0.463 + 0.267 * i, 0.486, z + 0.628, 0.239, 0.884, 0.068);
  for (const i of [0, 1]) p(junco, x, 0.149 + i * 0.693, z + 0.675, ancho + 0.048, 0.044, 0.041);
  // Expositor de postres, dos moldes de hojalata y el limón a la vista.
  p('#ead7ad', x - 0.486, 1.105, z + 0.287, 1.618, 0.021, 0.611, o.cubo, 0, -0.08);
  for (let i = 0; i < 3; i++) molde(o, x - 0.995 + i * 0.47, 1.169, z + 0.271 + i * 0.028, i !== 2);
  p(azul, x + 0.738, 1.243, z + 0.17, 0.52, 0.295, 0.52, maceta);
  p(crudo, x + 0.738, 1.397, z + 0.17, 0.537, 0.537, 0.537, aro, PI / 2);
  for (let i = 0; i < 4; i++)
    p(
      '#ffcf35',
      x + 0.738 + 0.145 * sin(i * 2.39),
      1.389 + i * 0.034,
      z + 0.17 + 0.128 * cos(i * 2.39),
      0.231,
      0.186,
      0.17,
      taza,
      0.21,
      i,
      0.196,
    );
  p('#607d57', x + 1.564, 1.369, z - 0.168, 0.293, 0.531, 0.293, cilindro);
  for (let i = 0; i < 5; i++) {
    const stem = 1.952 + 0.134 * sin(i * 2.017);
    const u = x + 1.564 + 0.244 * cos(i * 2.37),
      v = z - 0.168 + 0.243 * sin(i * 2.37);
    o.viga('#46805b', [x + 1.564, 1.579, z - 0.168], [u, stem, v], 0.019, 0.019, o.rama);
    p(i % 2 ? '#e34233' : '#ffb842', u, stem, v, 0.174, 0.159, 0.178, o.bola);
  }
  for (let j = 0; j < 4; j++) {
    const px = x - 1.928 + 0.128 * (j % 2),
      pz = z + 0.241 - 0.439 * (j >> 1);
    p(cal, px, 1.187, pz, 0.254, 0.185, 0.254, maceta);
    p(azul, px, 1.286, pz, 0.262, 0.241, 0.262, aro, PI / 2);
    p('#6d3b1f', px, 1.282, pz, 0.209, 0.017, 0.209, cilindro);
    p(cal, px - 0.136, 1.199, pz, 0.135, 0.14, 0.114, aro);
  }
  o.unir(g);
  const mujer = persona(x - 0.376, z - 1.046, false, 'panadera');
  // Dácil atiende desde una tarima al otro lado de la barra.
  const tarima = 0.324;
  p(nogal, x, tarima * 0.5, z - 1.228, 2.669, tarima, 1.15);
  o.unir(g);
  mujer.position.y = tarima;
  g.add(mujer);
  const bandeja = grupo(g);
  p(azul, 0, 0, 0, 0.683, 0.041, 0.433);
  p(cal, 0, 0.028, 0, 0.626, 0.022, 0.376);
  molde(o, 0, 0.076, 0, true);
  o.unir(bandeja);
  return (t: number, reducir: boolean, mirar: boolean) => {
    const gesto = reducir ? 0 : sin(t * 1.462);
    const dar = reducir ? Number(mirar) : 0.5 + 0.5 * cos(t * 1.692);
    const h = 0.803 + dar * 0.057,
      a = gesto * 0.056;
    const d = 0.254 + 0.041 * dar;
    mujer.caminar(t * 2.719, 0);
    mujer.sujetar(h, a, d, gesto);
    mujer.cabeza.rotation.x = mirar ? 0.062 * gesto : 0.271 + 0.066 * gesto;
    mujer.cabeza.rotation.y = mirar ? -0.067 : -0.241 + 0.187 * gesto;
    bandeja.position.set(mujer.position.x, tarima + h + 0.019, mujer.position.z + d);
    bandeja.rotation.z = a;
  };
}

export function servir(o: TallerSalon, sala: T.Group) {
  const sitio = grupo(sala),
    barra = grupo(sala),
    fondo = grupo(sala);
  mesa(o, sitio, -4.429, -11.519);
  mesa(o, fondo, 5.032, -11.455);
  mesa(o, fondo, -7.365, -9.699);
  const atender = mostrador(o, barra);
  return { sitio, barra, atender };
}

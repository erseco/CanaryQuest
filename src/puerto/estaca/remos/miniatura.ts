import * as T from 'three';
import { grupo, tallerSalon, type TallerSalon } from '../../pena/madera';
import { desmontarPiezas } from '../../piezas';
import { correillo } from '../correillo';
import type { Marco } from './camara';
const { sin, cos, sqrt, PI, min, max, atan2 } = Math;
const dorado = '#df963c',
  laton = '#ffc864',
  cobre = '#bb5532',
  verde = '#1d5960',
  eje = '#273946',
  acero = '#b7d4ca',
  caoba = '#733f2a';
const ALTURA = 0.913,
  CARRERA = 0.642,
  BIELA = 1.027;

/** Una muñequilla cada 120 grados. Cada émbolo se desliza por su guía,
 * mientras la biela conserva su longitud hasta el cigüeñal. */
export function piston(angulo: number) {
  const z = (sin(angulo) * CARRERA) / 2,
    y = ALTURA + (cos(angulo) * CARRERA) / 2;
  const altura = sqrt(BIELA ** 2 - z * z);
  return { y, z, centro: y + altura, giro: atan2(-z, altura) };
}
function bancada(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, unir, aro, viga } = o;
  p(verde, 0, 0.177, 0, 6.981, 0.336, 1.924);
  p(laton, 0, 0.326, 0, 6.918, 0.069, 1.836);
  p(eje, 0, ALTURA, 0, 0.139, 7.19, 0.139, cilindro, 0, 0, PI / 2);
  for (const d of [-1, 1]) {
    for (const x of [-2.814, -1.309, 0.16, 2.139]) {
      p(verde, x, 0.617, 0, 0.222, 0.641, 0.421);
      viga(verde, [x, 0.336, d * 0.63], [x, 0.895, 0], 0.124);
    }
    for (const x of [-2.816, 2.092]) {
      p(cobre, x, 1.563, d * 0.737, 0.111, 2.438, 0.107, cilindro);
      p(laton, x, 2.669, d * 0.737, 0.157, 0.128, 0.156, cilindro);
    }
  }
  p(verde, -0.357, 2.798, 0, 5.156, 0.128, 1.684);
  p(dorado, -0.357, 2.816, 0.851, 5.154, 0.074, 0.035);
  for (let i = 0; i < 15; i++) p(laton, -2.631 + i * 0.327, 2.818, 0.88, 0.049, 0.048, 0.045, cilindro, PI / 2);
  p(cobre, 0, 2.486, -0.751, 0.127, 5.579, 0.128, cilindro, 0, 0, PI / 2);
  unir(g);
  const volante = grupo(g, 2.929, ALTURA, 0);
  p(cobre, 0, 0, 0, 1.699, 1.701, 3.126, aro, 0, PI / 2);
  for (const d of [-1, 1]) p(laton, d * 0.081, 0, 0, 1.756, 1.756, 0.909, aro, 0, PI / 2);
  for (let k = 0; k < 4; k++) p(verde, 0, 0, 0, 0.121, 1.648, 0.107, cubo, (PI * k) / 4);
  p(acero, 0, 0, 0, 0.369, 0.493, 0.364, cilindro, 0, 0, PI / 2);
  p(laton, 0.301, 0, 0, 0.227, 0.221, 0.227, cilindro, 0, 0, PI / 2);
  p(caoba, 0.243, 0.568, 0, 0.133, 0.411, 0.138, cilindro, 0, 0, PI / 2);
  unir(volante);
  const ciguenales = [-2.057, -0.648, 1.056].map((x, i) => {
    // Diámetros relativos 419, 686 y 1007 mm. La cara frontal queda
    // abierta en esta miniatura para poder observar los pistones.
    const w = [419, 686, 1007][i] * 0.001354;
    for (const y of [1.382, 2.578]) {
      p(cobre, x, y, 0, w + 0.147, 0.144, w + 0.147, cilindro);
      p(laton, x, y + 0.071, 0, w + 0.083, 0.047, w + 0.083, cilindro);
    }
    for (const d of [-1, 1]) {
      p(cobre, x + d * (w * 0.5 + 0.029), 2.047, 0, 0.074, 1.169, 0.119, cilindro);
      p(verde, x + d * w * 0.379, 2.038, -w * 0.296, 0.194, 1.076, 0.226);
    }
    p(verde, x, 1.983, -w * 0.383, w * 0.867, 1.038, w * 0.354);
    p(dorado, x, 2.676, 0, w * 0.447, 0.221, w * 0.45, cilindro);
    unir(g);
    const polea = grupo(g, x, ALTURA, 0),
      palanca = grupo(g, x),
      embolo = grupo(g, x);
    for (const d of [-1, 1]) p(cobre, 0.204 * d, 0.168, 0, 0.091, 0.441, 0.214);
    p(dorado, 0, CARRERA * 0.5, 0, 0.174, 0.521, 0.174, cilindro, 0, 0, PI / 2);
    unir(polea);
    p(acero, 0, BIELA * 0.5, 0, 0.104, BIELA, 0.098, cilindro);
    p(eje, 0, 0, 0, 0.311, 0.237, 0.314, cilindro, 0, 0, PI / 2);
    p(laton, 0, BIELA, 0, 0.243, 0.339, 0.244, cilindro, 0, 0, PI / 2);
    unir(palanca);
    p(dorado, 0, 0, 0, w, 0.233, w, cilindro);
    p(laton, 0, 0.092, 0, w + 0.013, 0.063, w + 0.013, cilindro);
    p(eje, 0, -0.021, 0, w + 0.025, 0.031, w + 0.025, cilindro);
    unir(embolo);
    return (a: number) => {
      const ang = a + (2 * PI * i) / 3;
      const q = piston(ang);
      polea.rotation.x = ang;
      palanca.position.set(x, q.y, q.z);
      palanca.rotation.x = q.giro;
      embolo.position.y = q.centro;
    };
  });
  return (a: number) => {
    volante.rotation.x = a;
    for (const giro of ciguenales) giro(a);
  };
}

export function miniatura() {
  const escena = new T.Scene(),
    vitrina = grupo(escena);
  escena.background = new T.Color('#10374a');
  const o = tallerSalon(false),
    { p, unir } = o;
  const barco = correillo(o, vitrina);
  for (const d of [-1, 1]) {
    const x = d * 5.063;
    p(caoba, x, -1.776, 0, 0.475, 3.071, 0.812);
    p(dorado, x, -0.499, 0, 0.684, 0.281, 1.137);
    p(verde, x, -3.212, 0, 1.621, 0.479, 1.654);
    p(laton, x, -2.964, 0, 1.496, 0.136, 1.484);
    p(cobre, x, -1.745, 0, 0.512, 0.167, 1.011);
  }
  p(caoba, 0, -3.667, 0, 13.194, 0.553, 2.841);
  p(laton, 0, -3.455, 0, 13.311, 0.116, 2.94);
  p(verde, 0, -4.019, 0, 13.639, 0.227, 3.361);
  unir(vitrina);
  const accionar = bancada(o, grupo(vitrina, 0, -3.384, 0.081));
  o.cerrar();
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 142);
  const sol = new T.DirectionalLight('#fff0c7', 2.637),
    rebote = new T.DirectionalLight('#ffe3ad', 1.33);
  sol.position.set(-5.677, 7.342, 4.417);
  rebote.position.set(6.751, 1.311, -4.374);
  escena.add(sol, rebote, new T.HemisphereLight('#fff7e8', '#98badc', 1.917));
  let angulo = 0.271,
    tiempo = 0,
    cerca = false,
    hasta = -1;
  function girar(a: number) {
    hasta = -1;
    angulo += a;
  }
  function cuerda(reducido: boolean) {
    if (reducido) girar(PI * 0.371);
    else hasta = tiempo + 5.661;
  }
  function avanzar(dt: number, reducido: boolean) {
    if (reducido) hasta = -1;
    tiempo += dt;
    const antes = Math.floor((angulo * 3) / PI);
    angulo += dt * min(1, max(0, hasta - tiempo)) * 2.971;
    return antes !== Math.floor((angulo * 3) / PI);
  }
  function presentar(w: number, h: number, m: Marco) {
    const escala = max(1, cerca ? min(m.w / 8.713, m.h / 4.535) : min(m.w / 15.683, m.h / 10.25));
    const a = cerca ? 0.524 : 0.278,
      y = cerca ? -1.786 : 0.183;
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.position.set(38 * sin(a), y + (cerca ? 5.071 : 7.697), 38 * cos(a));
    camara.lookAt(0, y, 0);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    accionar(angulo);
    barco.avanzar(angulo * 0.261);
  }
  return {
    escena,
    camara,
    presentar,
    avanzar,
    girar,
    cuerda,
    acercar: () => {
      cerca = !cerca;
    },
    cerca: () => cerca,
    enMarcha: () => tiempo < hasta,
    cerrar: () => desmontarPiezas(escena),
  };
}

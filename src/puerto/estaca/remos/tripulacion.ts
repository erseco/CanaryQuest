import * as T from 'three';
import { grupo, type TallerSalon } from '../../pena/madera';
import type { LanchaCaletera } from '../../../sistemas/LanchaCaletera';
const { sin, cos, min, max, sqrt, PI } = Math;
const tez = '#b9643c',
  piel = '#ed995a',
  hilo = '#fff1ca',
  añil = '#213e50',
  cinta = '#c63d28',
  tea = '#9b4827';
const yLocal = new T.Vector3(0, 1, 0);

function retrato(o: TallerSalon, padre: T.Group, pañuelo: boolean) {
  const { p, bola, taza, cilindro, unir } = o;
  const g = grupo(padre);
  p(piel, 0, 0, 0.026, 0.467, 0.442, 0.404, taza);
  p(tez, 0, -0.041, -0.015, 0.482, 0.321, 0.431, taza);
  p('#372533', 0, 0.074, -0.046, 0.512, 0.385, 0.451, taza);
  for (const d of [-1, 1]) {
    p(piel, d * 0.212, -0.04, 0.023, 0.097, 0.142, 0.093, taza);
    p('#261a22', d * 0.092, 0.002, 0.215, 0.049, 0.076, 0.027, taza);
    p('#fff6de', d * 0.091, 0.02, 0.231, 0.019, 0.018, 0.018, bola);
    p(tez, d * 0.124, -0.054, 0.191, 0.09, 0.047, 0.03, taza);
    p('#4d2924', d * 0.108, 0.063, 0.193, 0.092, 0.019, 0.017, o.cubo, 0, 0.118 * d, 0.13 * d);
  }
  p(tez, 0, -0.062, 0.232, 0.054, 0.049, 0.043, taza);
  p('#712622', 0, -0.108, 0.199, 0.073, 0.018, 0.022, taza);
  if (pañuelo) {
    p(cinta, 0, 0.121, -0.029, 0.56, 0.153, 0.477, cilindro);
    p(cinta, 0.212, 0.059, -0.186, 0.127, 0.126, 0.112, bola);
    p('#ffb246', 0.326, -0.014, -0.226, 0.298, 0.092, 0.073, bola, 0, 0.44, -0.514);
    p('#3c2631', 0, 0.204, -0.021, 0.446, 0.173, 0.398, taza);
  } else {
    p('#d7812e', 0, 0.167, -0.017, 0.831, 0.059, 0.805, cilindro);
    p('#edaf4b', 0, 0.195, -0.017, 0.79, 0.055, 0.756, cilindro);
    p('#f3b958', 0, 0.261, -0.01, 0.481, 0.173, 0.481, cilindro);
    p(cinta, 0, 0.246, -0.01, 0.496, 0.065, 0.492, cilindro);
    p('#f5c769', 0, 0.348, -0.011, 0.441, 0.037, 0.454, cilindro);
  }
  unir(g);
  return g;
}

export function cargador(o: TallerSalon, padre: T.Group, x: number, z: number, giro: number, camisa: string) {
  const { p, cilindro, taza, bola, unir } = o;
  const pie = grupo(padre, x, 0, z);
  pie.rotation.y = giro;
  const torso = grupo(pie, 0, 0.498, 0);
  for (const d of [-1, 1]) {
    p(añil, 0.109 * d, 0.287, 0.012, 0.175, 0.42, 0.179, cilindro);
    p('#542c21', 0.109 * d, 0.093, 0.05, 0.194, 0.155, 0.31, taza);
  }
  unir(pie);
  p(camisa, 0, 0.172, 0, 0.46, 0.516, 0.334, taza);
  p('#af3826', 0, 0.039, 0, 0.405, 0.102, 0.317, cilindro);
  p(hilo, 0, 0.377, 0.036, 0.34, 0.078, 0.307, taza);
  p(camisa, -0.216, 0.27, 0.112, 0.13, 0.281, 0.226, bola, -0.517);
  p(piel, -0.209, 0.181, 0.234, 0.121, 0.137, 0.157, taza);
  unir(torso);
  const cabeza = retrato(o, torso, true);
  cabeza.position.set(0, 0.587, 0.019);
  const brazo = grupo(torso, 0.203, 0.342, 0);
  p(camisa, 0.045, -0.107, 0.043, 0.144, 0.243, 0.156, cilindro, -0.438, 0, 0.443);
  p(piel, 0.111, -0.218, 0.182, 0.123, 0.242, 0.117, cilindro, -1.041);
  p(piel, 0.117, -0.282, 0.277, 0.145, 0.16, 0.152, taza);
  unir(brazo);
  return (t: number, levanta: number) => {
    brazo.rotation.x = 0.114 * sin(t * 2.186) - levanta * 2.017;
    brazo.rotation.z = 0.173 + 0.211 * levanta * sin(t * 6.37);
    torso.rotation.x = 0.068 + sin(t * 1.873) * 0.036 - levanta * 0.122;
    cabeza.rotation.y = 0.21 * sin(t * 1.337);
  };
}

function hombroRemero(o: TallerSalon, g: T.Group, lado: number) {
  const { p, cilindro, taza, unir } = o;
  const tolete = grupo(g, 0.557 * lado, 0.468, 0.164);
  const palo = grupo(tolete);
  p(tea, 0, 0.395, 0, 0.064, 1.862, 0.064, cilindro);
  p('#deac63', 0, -0.441, 0, 0.077, 0.199, 0.077, cilindro);
  p('#e8b254', 0, 1.213, 0, 0.169, 0.472, 0.058);
  p('#b8652b', 0, 1.417, 0, 0.166, 0.061, 0.061);
  p('#fff4c2', 0, 1.331, 0, 0.172, 0.042, 0.062);
  p('#fbecbf', 0, -0.027, 0, 0.108, 0.188, 0.107, cilindro);
  unir(palo);
  const manga = grupo(g),
    puno = grupo(g),
    mano = grupo(g);
  p('#177888', 0, 0.47, 0, 0.157, 0.924, 0.163, cilindro);
  p('#f3e8c7', 0, 0.845, 0, 0.166, 0.189, 0.169, cilindro);
  unir(manga);
  p(piel, 0, 0.501, 0, 0.115, 1, 0.121, cilindro);
  unir(puno);
  p(piel, 0, 0, 0, 0.155, 0.16, 0.149, taza);
  p(tez, 0, 0.022, 0.014, 0.14, 0.118, 0.145, taza);
  unir(mano);
  const codo = grupo(g);
  p(piel, 0, 0, 0, 0.126, 0.136, 0.128, taza);
  unir(codo);
  const eje = new T.Vector3(),
    hombro = new T.Vector3(),
    normal = new T.Vector3(),
    v = new T.Vector3();
  const extremo = new T.Vector3();
  function segmento(m: T.Group, a: T.Vector3, b: T.Vector3) {
    m.position.copy(a);
    m.scale.y = v.subVectors(b, a).length();
    m.quaternion.setFromUnitVectors(yLocal, v.normalize());
  }
  function mover(torso: T.Group, recorrido: number, hundir: number, sacar: number) {
    const z = 0.491 * recorrido;
    const y = -0.189 - 0.244 * hundir + 0.286 * sacar;
    eje.set(lado * sqrt(1 - y * y - z * z), y, z);
    tolete.quaternion.setFromUnitVectors(yLocal, eje);
    palo.rotation.y = lado * (0.351 + 0.651 * hundir);
    extremo.copy(tolete.position).addScaledVector(eje, 1.412);
    mano.position.copy(tolete.position).addScaledVector(eje, -0.441);
    // Dos segmentos de 28 cm. El triángulo entre hombro, codo y muñeca
    // se pliega hacia fuera y hacia abajo según vuelve la empuñadura.
    hombro
      .set(0.19 * lado, 0.328, 0.04)
      .applyQuaternion(torso.quaternion)
      .add(torso.position);
    const l = eje.subVectors(mano.position, hombro).length();
    eje.normalize();
    normal.set(lado * 0.672, -1, -0.398);
    normal.addScaledVector(eje, -normal.dot(eje)).normalize();
    codo.position
      .lerpVectors(hombro, mano.position, 0.5)
      .addScaledVector(normal, sqrt(max(0, 0.281 ** 2 - l * l * 0.25)));
    segmento(manga, hombro, codo.position);
    segmento(puno, codo.position, mano.position);
  }
  return { tolete, mover, extremo, mano, manga, puno };
}
export function remero(o: TallerSalon, g: T.Group) {
  const { p, cilindro, taza, unir, viga } = o;
  const tronco = grupo(g, 0, 0.441, -0.201);
  p('#146777', 0, 0.224, 0, 0.457, 0.436, 0.315, taza);
  p(hilo, 0, 0.231, 0, 0.431, 0.11, 0.304, cilindro);
  p('#168897', 0, 0.33, 0, 0.432, 0.141, 0.32, taza);
  p(cinta, 0, 0.394, 0, 0.329, 0.074, 0.29, cilindro);
  p(piel, 0, 0.423, 0, 0.187, 0.134, 0.192, cilindro);
  unir(tronco);
  const cabeza = retrato(o, tronco, false);
  cabeza.position.set(0, 0.602, 0.025);
  p(añil, 0, 0.41, -0.138, 0.444, 0.222, 0.353, taza);
  for (const d of [-1, 1]) {
    viga(añil, [d * 0.128, 0.412, -0.124], [d * 0.167, 0.426, 0.201], 0.158, 0.163, cilindro);
    viga('#284c62', [d * 0.167, 0.432, 0.181], [d * 0.178, 0.196, 0.358], 0.131, 0.134, cilindro);
    p(añil, d * 0.167, 0.404, 0.173, 0.176, 0.173, 0.153, taza);
    p('#42291e', d * 0.178, 0.18, 0.384, 0.139, 0.108, 0.272, taza);
  }
  unir(g);
  const brazos = [hombroRemero(o, g, -1), hombroRemero(o, g, 1)];
  function mover(j: LanchaCaletera, t: number) {
    const u = j.palada;
    const ida = min(1, u / 0.566);
    const avance = u < 0.566 ? -cos(PI * ida) : cos((PI * (u - 0.566)) / 0.434);
    const fuerza = sin(PI * ida);
    const impulso = u < 0.566 ? min(1, fuerza * 2.445) : 0;
    const recupera = u > 0.566 ? sin((PI * (u - 0.566)) / 0.434) : 0;
    tronco.rotation.set(0.106 - 0.347 * avance, -0.179 * j.giro * fuerza, 0.051 * sin(t * 2.242), 'YXZ');
    cabeza.rotation.set(-tronco.rotation.x * 0.877 - 0.342, 0.116 * sin(t * 1.651) + 0.32 * j.giro * fuerza, 0);
    for (const [i, brazo] of brazos.entries()) {
      const d = i * 2 - 1;
      const corto = max(0, j.giro * d);
      const paleta = avance - (avance + 1) * corto * 0.663;
      brazo.mover(tronco, paleta, impulso * (1 - corto * 0.789), recupera * 0.466 + corto * fuerza * 0.363);
    }
  }
  return { brazos, mover };
}

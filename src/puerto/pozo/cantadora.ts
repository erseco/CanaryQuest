import * as T from 'three';
import { toqueDelPozo } from '../../sistemas/ToqueDelPozo';
import { grupo, nogal, tea, cal, junco, type TallerSalon } from '../pena/madera';
import { PARCHE, tambor } from './tambor';
const { PI, cos, sin, max, min, sqrt } = Math;

/** Nela es un personaje de ficción. El movimiento de la muñeca sigue
 * al parche incluso cuando se balancea el instrumento. */
export function cantadora(o: TallerSalon, g: T.Group) {
  const { p, bola, taza, cilindro, cubo, unir, maceta } = o;
  const piel = '#b96944',
    pelo = '#38232a',
    falda = '#18716a',
    rojo = '#be3730',
    negro = '#322029';
  const cuerpo = grupo(g);
  // Zapatos, falda acampanada y mandil.
  for (const s of [-1, 1]) {
    p('#633727', s * 0.131, 0.089, 0.056, 0.221, 0.162, 0.369, taza);
    p('#512728', s * 0.131, 0.045, 0.054, 0.217, 0.071, 0.328);
    p('#e7c596', s * 0.134, 0.143, 0, 0.159, 0.225, 0.178, cilindro);
  }
  p(falda, 0, 0.359, 0, 0.694, 0.472, 0.568, maceta, PI);
  p('#104c51', 0, 0.151, 0, 0.714, 0.075, 0.59, cilindro);
  p('#ffb842', 0, 0.189, 0, 0.681, 0.019, 0.556, cilindro);
  for (let j = 0; j < 20; j++) {
    const a = (j * PI) / 10;
    p(j % 2 ? '#299388' : '#13756b', 0.297 * sin(a), 0.342, 0.243 * cos(a), 0.078, 0.391, 0.052, cubo, -0.156, a);
  }
  p('#f5c46e', -0.029, 0.377, 0.264, 0.344, 0.359, 0.055, cubo, -0.178);
  p('#fe8753', -0.029, 0.244, 0.301, 0.348, 0.062, 0.047, cubo, -0.177);
  for (let j = 0; j < 4; j++) p('#8e4533', -0.147 + j * 0.079, 0.252, 0.327, 0.038, 0.038, 0.019, cubo, 0, 0, PI / 4);
  unir(cuerpo);
  const torso = grupo(cuerpo, 0, 0.516, 0);
  p(cal, 0, 0.217, 0, 0.449, 0.449, 0.367, cilindro);
  p('#fff4d9', 0, 0.352, 0, 0.571, 0.214, 0.379, taza);
  p(rojo, 0, 0.103, 0, 0.481, 0.153, 0.398, cilindro);
  p('#6d392d', 0, 0.083, 0, 0.494, 0.036, 0.406, cilindro);
  p(piel, 0, 0.446, 0, 0.162, 0.234, 0.163, cilindro);
  for (const s of [-1, 1]) {
    p(rojo, s * 0.169, 0.296, 0.113, 0.117, 0.274, 0.087, cubo, -0.19, 0, -s * 0.18);
    p('#e57b39', s * 0.066, 0.389, 0.166, 0.167, 0.087, 0.076, cubo, 0, 0, s * 0.532);
  }
  for (let j = 0; j < 7; j++) {
    const a = (PI * j) / 6;
    p(
      j === 3 ? '#ee9736' : junco,
      0.133 * cos(a),
      0.374 - 0.108 * sin(a),
      0.163 + 0.036 * sin(a),
      0.043,
      0.044,
      0.047,
      taza,
    );
  }
  unir(torso);
  const cabeza = grupo(torso, 0, 0.697, 0);
  p(piel, 0, -0.013, 0.003, 0.549, 0.543, 0.532, taza);
  p('#da8758', 0, -0.036, 0.257, 0.081, 0.066, 0.059, taza);
  p(pelo, 0, 0.121, -0.071, 0.602, 0.496, 0.548, taza, 0.127);
  p('#573039', -0.102, 0.201, 0.102, 0.434, 0.166, 0.291, taza, 0.02, 0, 0.274);
  p(pelo, 0.172, 0.177, 0.122, 0.263, 0.178, 0.255, taza, 0.427, 0, -0.457);
  p('#cb4731', 0, 0.205, -0.041, 0.642, 0.304, 0.601, taza, 0.294);
  p('#769337', 0.232, 0.274, 0.124, 0.141, 0.064, 0.083, bola, 0, 0.29, 0.514);
  for (let j = 0; j < 10; j++) {
    const a = (PI * 2 * j) / 10;
    p('#ffe4a0', 0.29 * sin(a), 0.219 - 0.066 * cos(a), -0.02 + 0.272 * cos(a), 0.049, 0.057, 0.044, bola);
  }
  p(pelo, 0.033, 0.059, -0.333, 0.357, 0.351, 0.322, taza);
  for (const s of [-1, 1]) {
    p(pelo, s * 0.231, 0.041, 0.092, 0.121, 0.207, 0.158, taza, 0, 0, -s * 0.179);
    p(piel, s * 0.266, -0.034, 0.033, 0.094, 0.134, 0.116, taza);
    p('#ffbe3d', s * 0.276, -0.113, 0.085, 0.081, 0.095, 0.089, o.aro);
    p('#f6a149', s * 0.279, -0.167, 0.088, 0.061, 0.071, 0.046, taza);
    p('#c15b44', s * 0.176, -0.068, 0.194, 0.079, 0.031, 0.034, taza, 0, s * 0.614);
    p(pelo, s * 0.108, 0.072, 0.237, 0.087, 0.018, 0.021, cubo, 0, s * 0.358, -s * 0.171);
  }
  for (let k = 0; k < 6; k++) {
    const a = (2 * PI * k) / 6;
    p('#ffb32e', 0.212 + 0.059 * cos(a), 0.212 + 0.059 * sin(a), 0.201, 0.082, 0.08, 0.089, bola);
  }
  p('#8c3d21', 0.212, 0.212, 0.242, 0.081, 0.081, 0.045, taza);
  unir(cabeza);
  const ojos = grupo(cabeza, 0, 0.002, 0.237);
  for (const s of [-1, 1]) {
    p(negro, 0.107 * s, 0, 0, 0.069, 0.102, 0.061, taza);
    p(cal, 0.107 * s - 0.009, 0.016, 0.027, 0.02, 0.026, 0.016, taza);
  }
  unir(ojos);
  const boca = grupo(cabeza, 0, -0.112, 0.233);
  p('#783737', 0, 0, 0, 0.089, 0.063, 0.029, taza, 0.4);
  p('#f39276', 0, -0.011, 0.012, 0.057, 0.021, 0.012, taza);
  unir(boca);

  // Hombro, codo y muñeca. Se resuelve el triángulo en el plano que
  // contiene la mano y el codo abierto ligeramente hacia fuera.
  const arriba = new T.Vector3(0, 1, 0),
    ejePalo = new T.Vector3(0, 0, 1);
  const paso = new T.Vector3(),
    eje = new T.Vector3(),
    fuera = new T.Vector3(),
    codo = new T.Vector3();
  function brazo(s: number) {
    const hombro = new T.Vector3(s * 0.25, 0.369, 0),
      manga = grupo(torso),
      antebrazo = grupo(torso),
      mano = grupo(torso);
    p(cal, 0, 0.093, 0, 0.198, 0.257, 0.19, cilindro);
    p(cal, 0, 0.021, 0, 0.208, 0.204, 0.208, taza);
    p('#e8b17a', 0, 0.196, 0, 0.197, 0.045, 0.183, cilindro);
    unir(manga);
    p(piel, 0, 0.022, 0, 0.154, 0.166, 0.154, taza);
    p(piel, 0, 0.096, 0, 0.128, 0.191, 0.132, cilindro);
    p(junco, 0, 0.129, 0, 0.144, 0.035, 0.149, cilindro);
    unir(antebrazo);
    p(piel, 0, 0, 0, 0.159, 0.165, 0.173, taza);
    p('#d68964', -s * 0.044, 0.035, 0.046, 0.069, 0.076, 0.069, taza);
    unir(mano);
    function colocar(a: T.Group, b: T.Vector3, c: T.Vector3, l: number) {
      paso.subVectors(c, b);
      a.position.copy(b);
      a.scale.y = paso.length() / l;
      a.quaternion.setFromUnitVectors(arriba, paso.normalize());
    }
    return (palma: T.Vector3) => {
      const a = 0.218,
        b = 0.198;
      eje.subVectors(palma, hombro);
      const d = eje.length();
      eje.normalize();
      fuera.set(0.413 * s, -1, 0.081);
      fuera.addScaledVector(eje, -eje.dot(fuera)).normalize();
      const u = (a * a - b * b + d * d) / (2 * d);
      codo
        .copy(hombro)
        .addScaledVector(eje, u)
        .addScaledVector(fuera, sqrt(max(0, a * a - u * u)));
      colocar(manga, hombro, codo, a);
      colocar(antebrazo, codo, palma, b);
      mano.position.copy(palma);
    };
  }
  const sostener = brazo(1),
    golpear = brazo(-1);
  const { caja, parche, piel: membrana } = tambor(o, torso);
  caja.position.set(0.352, 0.088, 0.362);
  caja.rotation.x = 0.417;
  const destello = membrana.material.clone();
  membrana.material = destello;
  destello.emissive.set('#ff9d23');
  const palo = grupo(torso);
  const largo = 0.352;
  p(nogal, 0, largo / 2 - 0.039, 0, 0.028, largo + 0.076, 0.029, cilindro);
  p(tea, 0, -0.021, 0, 0.043, 0.144, 0.046, cilindro);
  p(junco, 0, 0.113, 0, 0.035, 0.027, 0.035, cilindro);
  p('#e5ac67', 0, largo, 0, 0.057, 0.057, 0.057, taza);
  unir(palo);
  const sujecion = new T.Vector3(),
    impacto = new T.Vector3(),
    direccion = new T.Vector3();
  function colocar(t: number, fuerza: number, voz: number, quieto = false) {
    const f = quieto ? 0 : fuerza;
    const latido = quieto ? 0 : sin(t * 3.114);
    torso.rotation.set(0.034 + 0.042 * f, 0.082 * latido, -0.042 + 0.044 * latido);
    cabeza.rotation.set(-0.017 + 0.103 * f - 0.075 * voz, -0.087 - 0.081 * latido, 0.042 * latido);
    ojos.scale.y = quieto ? 1 : 1 - 0.947 * max(0, 1 - Math.abs((t % 4.275) - 2.37) * 11.8);
    boca.scale.y = 0.379 + 1.236 * voz;
    caja.rotation.x = 0.417 + 0.057 * latido;
    caja.rotation.z = 0.036 * latido - 0.041 * f;
    parche.scale.y = 1 + 0.088 * f;
    destello.emissiveIntensity = 0;
    caja.updateMatrix();
    sujecion.set(0.043, PARCHE + 0.029, -0.288).applyMatrix4(caja.matrix);
    sostener(sujecion);
    impacto.set(-0.129, PARCHE + 0.029, 0.016).applyMatrix4(caja.matrix);
    // El nudillo acompaña al palo. En el acento el extremo queda
    // tangente a la membrana. La punta sube antes del golpe siguiente.
    const alzar = 1 - f;
    direccion.set(0.839, -0.364, 0.406).normalize();
    palo.position.copy(impacto).addScaledVector(direccion, -largo);
    palo.position.y += 0.087 * alzar;
    palo.position.x -= 0.056 * alzar;
    direccion.applyAxisAngle(ejePalo, 0.81 * alzar);
    palo.quaternion.setFromUnitVectors(arriba, direccion);
    golpear(palo.position);
  }
  function tocar(t: number, dt: number, quieto: boolean, hablando: boolean) {
    const { gesto, luz, fase: f, golpe } = toqueDelPozo(t, dt);
    const voz = quieto
      ? 0
      : hablando
        ? 0.365 + 0.266 * sin(t * 16.442)
        : f > 1.774
          ? min(1, (f - 1.774) * 14) * (0.472 + 0.413 * sin(22 * t))
          : 0;
    colocar(t, gesto, voz, quieto);
    destello.emissiveIntensity = luz * 1.83;
    return golpe;
  }
  colocar(0, 0, 0, true);
  return { cuerpo, tocar, colocar, caja, parche, membrana, palo };
}

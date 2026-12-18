import * as T from 'three';
import { FONDEADERO } from '../../sistemas/Correo';
import { falua } from '../falua';
import { modeloGaviota } from '../gaviotas';
import { aguaDeLaPunta } from '../muelleAntiguo';
import { persona } from '../persona';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos } = Math;
const punta = FONDEADERO / 2;

function orilla(escena: T.Scene) {
  const suelo = new T.Group();
  const { pieza, bola, cubo, reunir } = tallerDePiezas();
  const cal = '#ffe2b0', sombra = '#524356', tono = '#836256';
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  // Tras los bajos, la pared de El Golfo y las nubes que desbordan el cantil.
  for (let i = -29; i <= 29; i++) {
    const x = 1.69 * i, h = 6.72 + 2.63 * cos(x * 0.256) + 1.15 * sin(x);
    pieza(i % 2 ? '#64617c' : '#796b81', x, 0, -21.1, 6.99, h * 2.49, 7.64, bola, -0.3, i, 0.21);
    pieza('#4f5363', x, -0.554, -17.11, 6.66, h * 1.61, 4.77, bola, -0.56, -i, 0.415);
    pieza(i % 3 ? '#80635f' : '#926a5d', x, -0.715, -14.21, 5.79, 6.613 + 2.1 * sin(i), 4.665, bola, i, 0, i);
    pieza('#ffdda9', x, 6.298 + 0.388 * sin(0.7 * i), -16.9, 4.263, 0.851 + sin(i) * 0.274, 1.317, bola, i);
    const z = -11.15 + 1.752 * sin(0.347 * x) + 1.097 * cos(0.964 * x);
    for (let n = 0; n < 3; n++) {
      const a = i * 4.79 + n * 0.32;
      pieza(n === 1 ? '#604c50' : '#473947', x + sin(a), -0.652, z + cos(a),
        4.767, 4.154 + sin(a) * 1.6, 3.477, bola, i, a, n);
    }
    pieza('#a7ece1', x, 0.116, z + 1.698, 3.751, 0.178, 1.246, bola);
    if (i % 3 === 0 && Math.abs(x) < 26) {
      const y = 2.22 + 0.317 * sin(i * 5.79), u = x + sin(i) * 0.91;
      const ancho = 1.664 + 0.41 * cos(i * 1.21);
      pieza('#6a504d', u, y / 2 - 0.136, -13.337, ancho + 0.78, y, 2.185);
      pieza(i % 2 ? '#f2b888' : cal, u, y + 0.392, -13.537, ancho, 1.119, 1.106);
      for (const l of [-1, 1]) {
        pieza('#aa4531', u, y + 1.068, -13.537 + 0.317 * l, ancho + 0.155, 0.122, 0.766, cubo, 0.434 * l);
        pieza('#233643', u + l * ancho * 0.257, y + 0.407, -12.958, 0.294, 0.465, 0.089);
        pieza('#854a2f', u + l * ancho * 0.257, y + 0.149, -12.914, 0.417, 0.067, 0.114);
      }
      if (i % 2) pieza('#e0b189', u - 0.41, y + 1.229, -13.863, 0.258, 0.673, 0.295);
    }
    for (let k = 0; k < 4; k++)
      pieza(k % 2 ? '#697042' : '#455b42', x + cos(i * 3.517 + k), 1.58 + 0.479 * cos(i + k),
        -12.041 + 0.39 * sin(k), 1.492, 0.963 + sin(i * 0.577 + k) * 0.577, 1.322, bola, i * 0.94, i, 0.562 * k);
  }
  // Saliente de la casa de La Punta y su pescante de madera a escala.
  const x = punta + 5.22;
  for (let i = 0; i < 14; i++)
    pieza(i % 2 ? sombra : '#443847', x + 1.79 * cos(i * PI / 7), -0.48,
      -7.115 + 1.496 * sin(i * PI / 7), 2.611, 3.361, 2.876, bola, 0.376, i);
  pieza('#c09668', x, 0.947, -7.183, 4.261, 0.364, 3.247);
  pieza('#6a5553', x + 0.677, 2.402, -7.269, 2.319, 2.694, 2.515);
  pieza(sombra, x + 0.677, 3.765, -7.269, 2.474, 0.143, 2.674);
  pieza('#40363d', x + 0.677, 1.797, -5.93, 1.012, 1.365, 0.142);
  pieza(tono, x + 0.668, 2.51, -5.806, 1.226, 0.128, 0.305);
  for (let i = -1; i <= 1; i++) {
    pieza(cal, x + 0.677 + i * 0.679, 3.077, -5.952, 0.436, 0.691, 0.117);
    pieza('#28505a', x + 0.677 + i * 0.679, 3.077, -5.889, 0.323, 0.55, 0.103);
  }
  pieza(tono, x - 1.181, 2.643, -6.196, 0.185, 3.17, 0.182, tubo);
  pieza('#c98742', x - 2.176, 3.25, -5.93, 0.116, 2.571, 0.125, cubo, 0.217, 0, 0.951);
  pieza('#4b3533', x - 2.196, 4.034, -5.931, 2.217, 0.044, 0.049, cubo, 0, 0.253);
  pieza('#4b3533', x - 3.214, 3.36, -5.663, 0.051, 1.401, 0.051);
  pieza('#d3903b', x - 3.214, 2.737, -5.663, 0.197, 0.337, 0.192, tubo);
  // El barco pasa entre dos boyas. El agua queda libre bajo la cadena.
  for (const a of [-9.71, 3.11, punta - 6.37, punta + 9.472]) {
    pieza('#c33825', a, 0.146, 2.114, 0.697, 0.479, 0.682, bola);
    pieza(cal, a, 0.241, 2.114, 0.492, 0.057, 0.492, tubo);
    pieza('#8f372f', a, 0.497, 2.114, 0.059, 0.759, 0.059, tubo);
    pieza('#fff194', a, 0.856, 2.114, 0.167, 0.207, 0.164, bola);
  }
  reunir(suelo);
  escena.add(suelo);
  tubo.dispose();
}

function aves(escena: T.Scene) {
  const cuerpo = modeloGaviota();
  const aves = [cuerpo, cuerpo.clone()];
  const bandada = aves.map(o => {
    escena.add(o);
    o.scale.setScalar(0.711);
    o.getObjectByName('Patas')!.rotation.x = 1.362;
    return { o, alas: ['Izquierda', 'Derecha'].map(a => o.getObjectByName(a)!) };
  });
  return (t: number, x: number) => {
    for (const [i, { o, alas }] of bandada.entries()) {
      const a = 0.653 * t + i * 0.482;
      const pulso = 10.316 * t + 3.213 * i;
      const batir = Math.max(0, sin(1.42 * t + i));
      o.position.set(x - 1.341 + 5.872 * sin(a), 2.19 + i + 0.563 * sin(a + 0.981), -2.849 + 0.863 * cos(a));
      o.rotation.set(-0.15 * cos(a + 0.981), Math.atan2(5.872 * cos(a), -0.863 * sin(a)), -0.461 * sin(a), 'YXZ');
      for (const [j, ala] of alas.entries()) {
        ala.rotation.z = (j ? 1 : -1) * (0.157 + sin(pulso) * batir * 0.69);
        ala.children[0].rotation.z = -0.177 + sin(pulso - 0.934) * batir * 0.41;
      }
    }
  };
}

/** El punto de apoyo del remo es fijo. Cada empuñadura sigue a su mano
 * al doblar los codos, también cuando el bote cabecea o vira. */
function armarFalua(escena: T.Scene) {
  const bote = falua(), remero = persona(0.196, 0, false, 'pescador');
  remero.scale.setScalar(0.791);
  remero.rotation.y = -PI / 2;
  remero.position.y = -0.066;
  bote.add(remero);
  bote.scale.setScalar(0.637);
  escena.add(bote);
  const { pieza, reunir, bola } = tallerDePiezas();
  pieza('#c78245', 0.2, 0.236, 0, 0.39, 0.109, 1.703);
  for (const l of [-1, 1])
    pieza('#884129', -0.037, 0.353, l * 0.869, 0.087, 0.216, 0.091);
  reunir(bote);
  const manos = [new T.Vector3(), new T.Vector3()];
  const remos = manos.map(() => {
    const remo = new T.Group();
    pieza('#b47439', 0, 0, 0.929, 0.065, 0.066, 2.149);
    pieza('#e49043', 0, 0, 1.893, 0.276, 0.086, 0.987, bola);
    pieza('#fddfa4', 0, 0, 1.985, 0.174, 0.072, 0.109);
    reunir(remo, false);
    bote.add(remo);
    return remo;
  });
  const eje = new T.Vector3(0, 0, 1), direccion = new T.Vector3();
  return {
    bote,
    remar(llegada: number) {
      remero.remar(llegada * 8 * PI - 0.831, manos);
      for (const [i, remo] of remos.entries()) {
        remo.position.copy(bote.worldToLocal(manos[i]));
        direccion.set(-0.037, 0.389, i ? 0.869 : -0.869).sub(remo.position);
        remo.quaternion.setFromUnitVectors(eje, direccion.normalize());
      }
    },
  };
}

export function costa(escena: T.Scene) {
  orilla(escena);
  const moverAves = aves(escena), mar = aguaDeLaPunta(escena, false);
  const { bote, remar } = armarFalua(escena);
  const viaje = new T.CatmullRomCurve3([
    [4.015, -4.273], [6.244, -3.085], [7.136, -0.551], [6.82, 1.99], [4.831, 3.115], [1.315, 3.036],
  ].map(([x, z]) => new T.Vector3(x + punta, 0, z)));
  const dir = new T.Vector3();
  return (t: number, x: number, llegada: number) => {
    mar(t);
    moverAves(t, x);
    const tramo = T.MathUtils.smoothstep(llegada, 0, 1);
    viaje.getPointAt(tramo, bote.position);
    viaje.getTangentAt(tramo, dir);
    bote.position.y = 0.208 + 0.063 * sin(t * 2.17);
    bote.rotation.set(0.096 * sin(t * 1.991), Math.atan2(-dir.z, dir.x), 0.034 * sin(t * 1.4), 'YXZ');
    remar(llegada);
  };
}

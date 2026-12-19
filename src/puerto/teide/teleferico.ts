import * as T from 'three';
import { EXTREMOS, TORRES, POSTALES, cable, trayecto, vagon } from '../../sistemas/Cabinas';
import { TEIDE } from '../../data/dialogos';
import type { Rincon } from '../../data/pueblos';
import type { Obras } from '../sitios/pinar-taller';
import { CENTRAL, PARADAS } from '../sitios/teide-plano';
import { tallerDePiezas } from '../piezas';
const { PI, cos, sin } = Math;
const metal = '#72818a',
  brillo = '#daebeb',
  oscuro = '#2b2940',
  acero = '#45414b',
  fuego = '#d85826',
  azul = '#1c5896';
const coches = [CENTRAL.x + 2.013, CENTRAL.x - 2.013];
const parada = PARADAS[0].nombre;

function cabina(o: Obras, segunda: boolean) {
  const { pieza: p, reunir } = tallerDePiezas();
  const cabeza = new T.Group(),
    suspension = new T.Group(),
    carro = new T.Group();
  const fondo = segunda ? '#264b77' : '#00529c',
    franja = segunda ? '#318ec5' : '#339cd8';
  const rueda = new T.CylinderGeometry(1, 1, 1, 16),
    chapa = '#498db9';
  // Tren de poleas orientado con la tangente local del cable.
  p(acero, 0, 0.099, 0, 0.377, 0.16, 1.281);
  for (let j = -2; j <= 2; j++) {
    p(oscuro, 0, 0.159, 0.246 * j, 0.132, 0.38, 0.132, rueda, 0, 0, PI / 2);
    for (const l of [-1, 1]) p(metal, l * 0.216, 0.159, 0.246 * j, 0.066, 0.081, 0.066, rueda, 0, 0, PI / 2);
  }
  reunir(carro, false);
  cabeza.add(carro, suspension);
  // Péndulo y tejadillo bajo el carril.
  p(acero, 0, -0.741, 0, 0.274, 1.635, 0.235);
  for (const l of [-1, 1]) {
    p(metal, 0, -0.951, l * 0.319, 0.157, 1.375, 0.119, undefined, -l * 0.581);
    p(fuego, l * 0.168, -0.383, 0, 0.051, 0.591, 0.258);
  }
  p(oscuro, 0, -1.575, 0, 1.67, 0.147, 1.692);
  p('#eceae4', 0, -1.698, 0, 2.246, 0.173, 2.935);
  p(franja, 0, -1.797, 0, 2.375, 0.121, 3.126);
  p('#22394b', 0, -2.433, 0, 2.292, 1.271, 3.011);
  p(fondo, 0, -3.497, 0, 2.385, 0.907, 3.131);
  p(oscuro, 0, -3.951, 0, 2.283, 0.11, 3.042);
  for (const l of [-1, 1]) {
    p('#294765', 0, -2.476, l * 1.521, 2.223, 1.127, 0.074);
    p('#4685b3', 0, -2.302, l * 1.565, 2.187, 0.741, 0.019);
    p('#92c7d7', l * 0.557, -2.312, l * 1.585, 0.115, 0.764, 0.026, undefined, 0, 0, -0.426);
    p(oscuro, 0, -2.434, l * 1.592, 0.07, 1.226, 0.074);
    p(brillo, 0, -3.152, l * 1.587, 2.354, 0.134, 0.041);
    p(franja, 0, -3.502, l * 1.58, 2.354, 0.157, 0.041);
    for (const q of [-1, 1]) {
      p(franja, 1.109 * q, -2.431, l * 1.476, 0.131, 1.251, 0.149);
      p('#ffbd4f', q * 0.823, -3.729, l * 1.582, 0.16, 0.093, 0.069);
    }
    for (let n = -1; n <= 1; n++) {
      p(chapa, l * 1.164, -2.271, n * 0.941, 0.041, 0.793, 0.879);
      p('#87bbcf', l * 1.19, -2.264, n * 0.941 + 0.18, 0.018, 0.761, 0.092, undefined, 0.415);
      p(metal, l * 1.195, -2.442, n * 0.941 - 0.462, 0.073, 1.246, 0.067);
    }
    p(brillo, l * 1.204, -3.149, 0, 0.034, 0.136, 3.116);
    p(franja, l * 1.203, -3.513, 0, 0.032, 0.217, 3.103);
    p(oscuro, l * 1.225, -2.889, 0, 0.022, 2.07, 0.037);
    p('#eefbfb', l * 1.232, -3.543, 0.096, 0.029, 0.145, 0.154);
  }
  reunir(suspension, false);
  rueda.dispose();
  cabeza.position.x = coches[segunda ? 1 : 0];
  cabeza.traverse(m => {
    if (m instanceof T.Mesh) o.marcar(parada, m);
  });
  o.t.escena.add(cabeza);
  return { cabeza, suspension, carro };
}

function terminal(o: Obras) {
  const { t, bloque, rotulo, tocar } = o;
  const { x } = CENTRAL;
  const pared = '#795648',
    oro = '#f5b854';
  for (const u of coches) {
    bloque('#24364b', u, 2.973, -0.712, 3.586, 3.773, 0.121);
    for (let i = 0; i < 5; i++) {
      bloque(metal, u, 1.311 + i * 0.146, -0.609, 3.329, 0.063, 0.113);
      bloque('#4b8297', u - 1.239 + 0.616 * i, 3.217, -0.612, 0.559, 1.659, 0.107);
    }
    bloque(oro, u, 4.604, -0.527, 2.013, 0.127, 0.218);
    for (const lado of [-1, 1]) {
      const carril = u + lado * 1.603;
      bloque(acero, carril, 2.717, 0.821, 0.092, 4.338, 2.728);
      bloque(azul, carril, 3.021, 1.391, 0.182, 0.098, 2.191);
      for (const h of [1.223, 3.973, 4.311]) bloque(brillo, carril, h, 2.233, 0.137, 0.077, 0.113);
    }
  }
  bloque(oscuro, x, -1.261, 0.267, 8.981, 2.746, 5.668);
  tocar(parada, pared, x, 2.918, -1.693, 8.956, 6.83, 1.868);
  bloque(azul, x, 6.431, 0.264, 9.288, 0.388, 6.11);
  bloque(fuego, x, 6.65, 0.192, 9.527, 0.144, 6.182);
  for (let n = 0; n < 31; n++) bloque('#9e5336', x - 4.502 + n * 0.299, 6.748, 0.19, 0.044, 0.059, 6.083);
  for (let i = 0; i < 32; i++) {
    for (const lado of [-1, 1]) {
      const u = x + lado * 3.858;
      t.pieza(
        t.formas.esfera,
        ['#72554b', '#684541', '#362f3e', '#805d4f'][i % 4],
        u + 0.271 * cos(i * 0.891),
        i * 0.152 - 0.306,
        -2.554,
        0.351,
        0.213,
        0.135,
        0.416,
        i,
        0.121,
      );
    }
  }
  for (const lado of [-1, 1]) {
    const u = x + 4.31 * lado;
    for (let i = 0; i < 6; i++)
      t.pieza(t.formas.caja, '#598199', u + 0.349 * lado, 3.217, 1.956 - i * 0.696, 0.029, 0.838, 0.091, 0.353, 0, 0);
    bloque(pared, u, 2.963, 0.275, 0.359, 6.568, 5.849);
    for (let i = 0; i < 16; i++) {
      const h = i * 0.316;
      const cantidad = i % 2 ? 7 : 8;
      for (let j = 0; j < cantidad; j++) {
        const x0 = -2.463 + ((j + 0.5) * 5.375) / cantidad;
        bloque(
          ['#624239', '#573c3d', '#835849', '#745345'][Math.floor(t.azar() * 4)],
          u + 0.186 * lado,
          h,
          x0,
          0.075,
          0.293,
          0.693,
        );
      }
    }
    bloque(metal, u + 0.248 * lado, 2.921, 0.22, 0.115, 1.769, 4.274);
    for (let i = 0; i < 6; i++) bloque('#264964', u + 0.318 * lado, 2.93, 1.947 - 0.696 * i, 0.034, 1.587, 0.603);
    bloque(fuego, u + 0.253 * lado, 5.482, 0.24, 0.191, 1.812, 5.774);
    bloque(azul, u + 0.153 * lado, 1.886, 0.151, 0.208, 0.168, 4.773);
    for (let i = 0; i < 4; i++) bloque(azul, u + 0.273 * lado, 2.571, 0.135 + i * 0.914, 0.082, 5.517, 0.109);
    rotulo(parada, TEIDE.estacion, u + 0.373 * lado, 5.382, 0.165, 4.574, 0.614, '#fff9d6', fuego, (lado * PI) / 2);
  }
  for (let i = 0; i < 3; i++) {
    const u = x + (i - 1) * 4.062;
    bloque(azul, u, 2.957, 3.066, 0.33, 6.728, 0.351);
    bloque(fuego, u, 0.453, 3.071, 0.443, 0.943, 0.414);
  }
  bloque(fuego, x, 6.116, 3.291, 9.256, 1.09, 0.28);
  bloque('#fff4cf', x, 5.58, 3.356, 9.256, 0.112, 0.227);
  rotulo(parada, TEIDE.linea, x, 6.117, 3.443, 5.632, 0.961, '#fffae8', fuego);
  for (const u of coches) {
    bloque('#62544d', u, 0.069, 0.154, 3.648, 0.259, 3.723);
    bloque(oscuro, u, 0.215, 0.154, 3.556, 0.129, 3.717);
  }
  for (let i = -1; i <= 1; i++) {
    bloque('#f3d9ac', x + i * 2.412, 2.611, -2.649, 1.941, 1.829, 0.136);
    bloque('#33465b', x + i * 2.412, 2.611, -2.734, 1.775, 1.671, 0.095);
    bloque(azul, x + i * 2.412, 2.612, -2.812, 0.089, 1.721, 0.08);
  }
  rotulo(parada, TEIDE.estacion, x, 4.475, -2.672, 4.891, 0.78, '#fff6b8', azul, PI);
}

function tendido({ barra, bloque, t }: Obras) {
  for (let j = 1; j < EXTREMOS.length; j++) {
    const a = EXTREMOS[j - 1],
      b = EXTREMOS[j];
    for (let n = 0; n < 10; n++) {
      const s = a + ((b - a) * n) / 10,
        f = a + ((b - a) * (n + 1)) / 10;
      for (const u of coches) {
        barra(oscuro, [u, cable(s), s], [u, cable(f), f], 0.074);
        barra(metal, [u + 0.114, cable(s) + 0.234, s], [u + 0.114, cable(f) + 0.234, f], 0.034);
      }
    }
  }
  const x = CENTRAL.x;
  for (const z of TORRES) {
    const y = cable(z),
      pie = Math.max(-40, -0.728 * z - 2);
    const a = y - pie;
    bloque(acero, x, pie, z, 2.489, 1.43, 2.433);
    const altura = y - 0.318;
    for (const l of [-1, 1]) {
      const u = x + l * 0.783;
      barra(metal, [u, pie, z - 0.329], [x + 0.242 * l, altura, z - 0.162], 0.354);
      barra(acero, [u, pie, z + 0.329], [x + 0.242 * l, altura, z + 0.162], 0.354);
      for (let j = 0; j < 6; j++) {
        const p = j / 6,
          q = (j + 1) / 6;
        barra(
          acero,
          [x + l * (0.764 - p * 0.513), pie + a * p, z + 0.117],
          [x - l * (0.764 - q * 0.513), pie + a * q, z + 0.117],
          0.097,
        );
      }
      bloque(metal, x + l * 1.231, y - 0.253, z, 2.573, 0.198, 0.307);
      barra(acero, [x + l * 0.38, y - 1.583, z], [x + l * 1.801, y - 0.298, z], 0.138);
      t.pieza(t.formas.poste, oscuro, x + l * 2.013, y - 0.128, z, 0.232, 0.719, 0.241, 0, 0, PI / 2);
    }
    bloque(fuego, x, y + 0.301, z, 0.352, 1.225, 0.347);
  }
  // Andén inferior visto desde la cabina.
  const z = EXTREMOS.at(-1)!;
  bloque('#a7704d', x, -36.57, z + 0.42, 11.38, 4.522, 7.526);
  bloque('#70493f', x, -31.961, z + 2.938, 11.193, 5.896, 2.096);
  const fin = cable(z);
  for (const u of coches) {
    bloque('#302e3a', u, fin - 2.563, z + 1.912, 3.717, 4.467, 0.218);
    bloque(fuego, u, fin - 0.673, z + 1.769, 3.75, 0.492, 0.093);
    for (let j = 0; j < 4; j++) {
      const a = u - 0.957 + j * 0.637;
      bloque('#5590a1', a, fin - 1.865, z + 1.759, 0.594, 1.505, 0.082);
      bloque('#8eb6b8', a, fin - 1.589, z + 1.704, 0.542, 0.754, 0.033);
      t.pieza(t.formas.caja, '#99d6dc', a - 0.097, fin - 1.588, z + 1.668, 0.058, 0.787, 0.018, 0, 0, -0.415);
      bloque(metal, u, fin - 3.013 - j * 0.286, z + 1.714, 3.352, 0.083, 0.162);
    }
    for (const lado of [-1, 1]) {
      const a = u + 1.623 * lado;
      bloque('#1e3348', a, fin - 4.183, z, 0.343, 0.337, 4.173);
      bloque('#f8ba51', a, fin - 4.015, z, 0.316, 0.044, 4.17);
      bloque(metal, a, fin + 0.258, z + 1.071, 0.174, 0.641, 3.74);
    }
  }
  for (const lado of [-1, 1]) {
    const u = x + lado * 5.043;
    bloque('#705140', u, fin - 1.916, z + 0.137, 1.024, 5.361, 4.134);
    for (let i = 0; i < 12; i++) {
      for (let n = 0; n < 6; n++) {
        const a = z - 1.578 + n * 0.646 - 0.097 * (i % 2);
        bloque((i + n) % 3 ? '#754d41' : '#956252', u + 0.528 * lado, fin - 4.348 + 0.429 * i, a, 0.061, 0.398, 0.629);
      }
    }
    const frente = u + 0.601 * lado;
    bloque(acero, frente, fin - 1.836, z + 0.062, 0.173, 2.139, 3.414);
    for (let j = 0; j < 5; j++) {
      const a = z - 1.239 + j * 0.635;
      bloque('#427494', frente + 0.102 * lado, fin - 1.838, a, 0.067, 1.863, 0.58);
      bloque('#7badba', frente + 0.149 * lado, fin - 1.457, a, 0.026, 0.964, 0.562);
    }
    bloque(fuego, frente, fin - 0.29, z + 0.122, 0.174, 0.571, 4.272);
  }
  bloque('#ad7e5d', x, fin - 4.514, z + 0.036, 11.316, 0.527, 4.73);
  bloque(azul, x, fin - 4.683, z - 2.366, 11.286, 0.219, 0.164);
  for (let n = -1; n <= 1; n++) {
    const u = x + n * 4.095;
    bloque(azul, u, -31.278, z - 1.927, 0.411, 6.413, 0.414);
    bloque(fuego, u, fin - 3.949, z - 1.927, 0.512, 0.758, 0.537);
  }
  bloque('#e4aa63', x, -28.826, z + 0.531, 11.41, 0.349, 6.208);
  bloque(fuego, x, -28.645, z + 0.531, 11.641, 0.238, 6.416);
}
export function teleferico(o: Obras) {
  terminal(o);
  tendido(o);
  const cabinas = [cabina(o, false), cabina(o, true)];
  let tiempo = -1.821,
    mirando = false;
  return (dt: number, reducir: boolean, detalle: Rincon['detalle'], segunda: boolean) => {
    const foco = detalle?.cabina;
    if (foco && !mirando) tiempo = 0;
    mirando = !!foco;
    if (!reducir && (!foco || (segunda && !foco.pausa))) tiempo += dt;
    const ida = reducir ? (foco ? (segunda ? POSTALES[foco.punto] : 0) : 0.072) : trayecto(tiempo);
    cabinas.forEach(({ cabeza, carro, suspension }, i) => {
      const p = vagon(ida, i === 1);
      cabeza.position.set(coches[i], p.y, p.z);
      carro.rotation.x = p.giro;
      suspension.rotation.x = reducir ? 0 : p.balanceo;
      suspension.rotation.z = reducir ? 0 : 0.012 * sin(tiempo * 1.553 + i);
      if (i === 0 && foco && detalle) {
        foco.siguiendo = segunda;
        if (segunda) {
          detalle.x = coches[0];
          detalle.y = p.y - 2.773;
          detalle.z = p.z;
        }
      }
    });
  };
}

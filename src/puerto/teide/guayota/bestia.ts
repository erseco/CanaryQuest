import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
import { CHOQUE, ROTURA, type Guayota } from '../../../sistemas/Guayota';

const { PI, sin, cos, min, max, abs } = Math;
const { smoothstep } = T.MathUtils;
const picon = '#262138',
  lava = '#ff5026',
  borde = '#813341',
  blanco = '#fff4c4',
  naranja = '#ff8920',
  cristal = '#ffd343',
  sombra = '#130f26',
  roca = '#453952',
  piedra = '#5c4960';

/** El guardián de la brújula. Máscara articulada, placas de basalto y
 * dos patas con nudillos de cobre. Todo se talla en sus ejes de giro. */
export function bestia() {
  const g = new T.Group(),
    cara = new T.Group(),
    quijada = new T.Group(),
    labio = new T.Group();
  const { pieza: p, reunir, bola: b } = tallerDePiezas();
  const ovo = new T.IcosahedronGeometry(0.5, 1),
    pico = new T.ConeGeometry(0.5, 1, 7),
    cono = new T.CylinderGeometry(0.294, 0.5, 1, 8),
    cobre = new T.CylinderGeometry(0.5, 0.5, 1, 9);
  g.add(cara);
  cara.add(quijada, labio);
  // Peto de coladas solapadas sobre el cilindro del autómata.
  p(borde, 0, 0.316, -1.69, 4.117, 2.756, 2.32, ovo);
  p(lava, 0, 0.23, -1.538, 4.206, 2.18, 2.332, ovo);
  for (let i = -3; i <= 3; i++) {
    const x = 0.478 * i,
      z = -0.299 - 0.121 * i * i;
    p(i % 2 ? picon : roca, x, 0.203, z, 0.714, 0.775, 0.528, b, -0.191, 0.22 * i, 0.05 * i);
    p(i % 2 ? borde : piedra, x, 0.342, z + 0.081, 0.487, 0.375, 0.391, b, -0.124, 0.217 * i, 0.052 * i);
    p(naranja, x, 0.249, z + 0.223, 0.132, 0.154, 0.116, b);
  }
  for (const l of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = l * (1.17 + 0.293 * i),
        y = 0.321 + 0.168 * i,
        z = -1.396 - 0.116 * i;
      p(i % 2 ? picon : roca, x, y, z, 1.677 - 0.123 * i, 1.165, 1.616, b, 0.256, i, l * -0.501);
      p(i % 2 ? borde : picon, x, y + 0.237, z - 0.481, 0.859, 1.927 - 0.117 * i, 0.94, pico, -0.32, 0, -0.669 * l);
    }
  }
  reunir(g, false);
  // Frente, sienes, mechones de picón y dos orejas con el interior encendido.
  p(picon, 0, 0.123, -0.141, 3.257, 2.621, 2.214, ovo);
  p(borde, 0, 0.219, 0.05, 3.146, 2.364, 2.081, ovo);
  p(roca, 0, 0.21, 0.094, 3.068, 2.309, 2.096, ovo);
  for (const l of [-1, 1]) {
    const x = 1.22 * l;
    p(picon, x, 0.887, -0.48, 1.427, 2.103, 1.192, pico, -0.141, 0.122, -l * 0.424);
    p(borde, x + l * 0.136, 1.043, -0.19, 1.018, 1.535, 0.824, pico, -0.074, 0.133, -l * 0.424);
    p(lava, x + l * 0.185, 1.139, -0.04, 0.649, 1.153, 0.519, pico, -0.072, 0.174, -l * 0.424);
    for (let i = 0; i < 3; i++) {
      const z = 0.03 + 0.115 * i,
        u = x + 0.101 * l * (2 - i),
        y = 0.416 - 0.412 * i;
      p(i === 1 ? borde : picon, u, y, z, 1.23, 0.977, 0.924, b, 0, 0.133, -l * (0.345 + i * 0.06));
      p(i === 1 ? piedra : roca, u, y + 0.105, z + 0.173, 1.011, 0.776, 0.898, b, 0.079, 0.047, -l * 0.47);
      p(
        i === 2 ? naranja : lava,
        u + 0.173 * l,
        y + 0.031,
        z + 0.569,
        0.555,
        0.077,
        0.139,
        undefined,
        0,
        0.303 * l,
        -l * 0.355,
      );
    }
    // Cantero bajo cada ojo y cejas quebradas.
    p(sombra, 0.658 * l, 0.091, 0.754, 1.246, 1.037, 0.766, ovo, 0, 0.336 * l, 0.237 * l);
    p('#703144', 0.829 * l, -0.298, 0.966, 0.736, 0.274, 0.251, ovo, 0, 0.335 * l, 0.124 * l);
    p(picon, 0.622 * l, 0.589, 0.884, 1.313, 0.613, 0.779, b, 0, 0.219 * l, 0.36 * l);
    p('#b43e31', 0.627 * l, 0.466, 1.014, 1.126, 0.294, 0.533, b, -0.023, 0.239 * l, 0.434 * l);
    p(naranja, 0.624 * l, 0.459, 1.097, 1.093, 0.165, 0.468, b, -0.02, 0.254 * l, 0.425 * l);
  }
  // Mecha central de piedra fundida.
  for (let k = -2; k <= 2; k++) {
    const n = abs(k),
      x = k * 0.291,
      y = 1.289 - n * 0.11;
    p(borde, x, y, -0.211, 0.741, 1.626 - 0.277 * n, 0.813, pico, -0.325, k * 0.132, -k * 0.238);
    p(lava, x, y - 0.057, 0.019, 0.525, 1.443 - 0.287 * n, 0.598, pico, -0.356, k * 0.13, -k * 0.236);
    p(cristal, x * 0.981, y - 0.208, 0.214, 0.305, 0.971 - 0.207 * n, 0.368, pico, -0.337, k * 0.118, -k * 0.213);
  }
  p(piedra, 0, 0.88, 0.558, 0.939, 1.039, 1.203, b, 0.354, 0.259);
  p(picon, 0, 0.822, 1.064, 0.684, 0.684, 0.222, undefined, 0.3, 0, PI / 4);
  p(naranja, 0, 0.831, 1.13, 0.49, 0.5, 0.21, undefined, 0.3, 0, PI / 4);
  p(blanco, 0, 0.847, 1.188, 0.268, 0.268, 0.231, undefined, 0.3, 0, PI / 4);
  // El fuego nace entre los colmillos, por debajo del hocico.
  p(sombra, 0, -0.617, 0.683, 1.821, 1.108, 0.831, ovo);
  p(lava, 0, -0.65, 0.785, 1.318, 0.704, 0.638, ovo);
  for (const l of [-1, 1]) {
    p('#955352', 0.319 * l, -0.344, 1.125, 0.907, 0.656, 0.577, ovo, 0.081, 0.217 * l, 0.071 * l);
    p(piedra, 0.294 * l, -0.261, 1.209, 0.756, 0.557, 0.542, ovo, 0.021, 0.236 * l, 0.116 * l);
    p(blanco, 0.579 * l, -0.678, 1.183, 0.264, 0.478, 0.281, pico, PI - 0.261, 0, -0.133 * l);
  }
  p(sombra, 0, -0.133, 1.484, 0.878, 0.483, 0.456, ovo);
  p('#997794', -0.113, -0.01, 1.679, 0.321, 0.094, 0.069, ovo);
  reunir(cara, false);
  p(picon, 0, -0.291, 0.251, 1.661, 0.592, 0.869, ovo);
  p(roca, 0, -0.319, 0.426, 1.337, 0.423, 0.614, ovo);
  p('#ef4d30', 0, -0.06, 0.312, 1.37, 0.19, 0.749, ovo);
  for (const l of [-1, 1]) p(blanco, 0.714 * l, 0.017, 0.336, 0.174, 0.37, 0.229, pico, 0.348, 0, 0.213 * l);
  reunir(quijada, false);
  const ojos = [-1, 1].map(l => {
    const parpado = new T.Group(),
      iris = new T.Group();
    cara.add(parpado);
    parpado.position.set(0.66 * l, 0.09, 1.087);
    parpado.rotation.set(0, 0.332 * l, 0.308 * l);
    p(naranja, 0, 0, 0, 0.854, 0.596, 0.346, ovo);
    p(cristal, 0, 0.018, 0.048, 0.787, 0.509, 0.369, ovo);
    p(blanco, -0.045, 0.012, 0.097, 0.634, 0.405, 0.313, ovo);
    reunir(parpado, false);
    p(sombra, 0, 0, 0.248, 0.197, 0.438, 0.104, ovo);
    p('#fffceb', -0.039, 0.082, 0.301, 0.076, 0.078, 0.073, b);
    reunir(iris, false);
    parpado.add(iris);
    return { parpado, iris };
  });
  labio.position.set(0, -0.732, 1.366);

  const brazos = [-1, 1].map(l => {
    const mano = new T.Group();
    g.add(mano);
    p(picon, 0, 0, 0, 1.671, 1.521, 1.687, ovo);
    p(borde, 0, 0.022, 0.13, 1.713, 1.32, 1.427, ovo);
    p(roca, 0, 0.139, 0.188, 1.648, 1.217, 1.402, ovo);
    p(naranja, 0, 0.15, -0.608, 1.781, 0.469, 1.688, cono, PI * 0.461);
    p('#813338', 0, 0.151, -0.535, 1.796, 0.283, 1.711, cobre, PI * 0.461);
    p(cristal, 0, 0.171, -0.46, 1.817, 0.104, 1.732, cobre, PI * 0.461);
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.487;
      p(picon, x, 0.026, 0.577, 0.716, 0.918, 0.902, b, 0.142, i);
      p(piedra, x, 0.177, 0.632, 0.649, 0.617, 0.683, b, 0.132, i * 0.234);
      p('#dc8134', x, 0.125, 0.929, 0.413, 0.303, 0.329, ovo);
      p('#ffe4a0', x, -0.013, 1.071, 0.39, 0.723, 0.391, pico, PI * 0.646, 0.22 * i);
    }
    p(picon, -l * 0.709, -0.086, 0.146, 0.724, 0.884, 0.786, ovo);
    p('#ffd572', -l * 0.799, -0.264, 0.46, 0.318, 0.568, 0.252, pico, 1.93, -l * 0.239);
    reunir(mano, false);
    const juntas = Array.from({ length: 5 }, (_, i) => {
      const junta = new T.Group();
      p(i % 2 ? picon : roca, 0, 0, 0, 1.378 - i * 0.051, 1.227 - i * 0.039, 0.897, ovo);
      p(i % 2 ? lava : naranja, 0, 0, 0.154, 1.114 - i * 0.05, 1.08 - i * 0.031, 0.845, b);
      reunir(junta, false);
      g.add(junta);
      return junta;
    });
    return { mano, l, juntas };
  });
  for (const geo of [ovo, cono, pico, cobre]) geo.dispose();
  const objetivo = new T.Vector3(),
    eje = new T.Vector3(),
    saliva = new T.Vector3();
  function animar(j: Guayota, t: number, quieto: boolean, soltar: number) {
    const reagrupar =
      j.estado === 'rebote'
        ? smoothstep(j.choque, CHOQUE - 0.034, CHOQUE + 0.187) * (1 - smoothstep(j.choque, CHOQUE + 0.191, 1.081))
        : 0;
    const golpe = quieto ? 0 : reagrupar;
    const exhalar =
      j.estado === 'ataque'
        ? smoothstep(j.compas, j.intervalo - 2.389, j.intervalo - 1.752) * (1 - smoothstep(j.vuelo, 0.028, 0.552))
        : 0;
    const suspirar = sin(t * 2.581);
    g.position.y = -4.836 * soltar;
    g.position.z = -0.66 * soltar;
    g.visible = soltar < 0.975;
    const girar = (0.19 * j.pos.x) / 4.21;
    cara.position.set(
      (quieto ? 0 : 0.126 * sin(1.206 * t)) - 0.077 * golpe,
      1.808 + 0.085 * suspirar + 0.32 * golpe,
      -1.286 - 0.526 * golpe + 0.207 * exhalar,
    );
    cara.rotation.set(
      -0.756 + 0.213 * exhalar - 0.42 * golpe + 0.027 * sin(t * 1.5),
      girar,
      0.028 * sin(t * 2.93) + 0.177 * golpe,
      'YXZ',
    );
    quijada.position.set(0, -0.619 - 0.316 * exhalar - 0.131 * golpe + 0.051 * suspirar, 0.72);
    quijada.rotation.x = 0.066 + 0.659 * exhalar + 0.405 * golpe;
    const pestana = quieto ? 1 : 1 - 0.945 * max(golpe, 1 - smoothstep(abs(((t + 1.317) % 3.52) - 1.76), 0, 0.093));
    for (const o of ojos) {
      o.parpado.scale.y = pestana * (1 - 0.107 * exhalar);
      o.iris.position.set(j.pos.x * 0.027, -0.009 - j.pos.z * 0.008, 0);
    }
    for (const [a, { mano, l, juntas }] of brazos.entries()) {
      const marca = j.marcas[a],
        u = marca?.edad ?? -1;
      const subir = quieto ? 0 : smoothstep(u, 0, ROTURA - 0.197) * (1 - smoothstep(u, ROTURA - 0.197, ROTURA));
      const punar = quieto ? 0 : smoothstep(u, ROTURA - 0.174, ROTURA) * (1 - smoothstep(u, ROTURA, ROTURA + 0.422));
      const ataque = marca ? 1 - smoothstep(u, ROTURA, ROTURA + 0.38) : 0;
      const x = 3.913 * l + (0.127 * cos(t * 2.523 + l) - 0.462 * subir - 0.341 * punar) * l;
      const y = 0.673 + 0.161 * sin(t * 2.137 + l * 0.967) + 1.022 * subir - 0.494 * punar;
      const z = -0.174 + 0.191 * sin(2.144 * t + l) - 0.438 * subir + 0.361 * punar;
      mano.position.set(x, y, z);
      mano.rotation.set(
        -0.309 - 0.392 * subir + 0.458 * punar + 0.103 * cos(t * 3.165),
        -0.274 * l + ataque * min(0.434, max(-0.434, ((marca?.x ?? 0) - x) * 0.133)),
        l * 0.109,
      );
      eje.set(1.883 * l, 0.763, -2.131);
      objetivo.set(x, y, z - 0.367);
      for (const [i, n] of juntas.entries()) {
        const u = (i + 0.47) / juntas.length;
        n.position.lerpVectors(eje, objetivo, u);
        n.position.x += 0.754 * l * sin(PI * u);
        n.position.y += sin(PI * u) * (0.274 + 0.114 * cos(4.291 * t + u * 6.86));
        n.lookAt(objetivo);
        n.rotation.z = 0.257 * i;
      }
    }
    return labio.getWorldPosition(saliva);
  }
  return { g, animar };
}

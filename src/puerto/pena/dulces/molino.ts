import * as T from 'three';
import type { Quesadillas } from '../../../sistemas/Quesadillas';
import {
  grupo,
  type Banco,
  PI,
  cos,
  sin,
  min,
  max,
  cal,
  crema,
  miel,
  cacao,
  borde,
  azul,
  turquesa,
  hojalata,
  peltre,
  menta,
} from './utensilios';

function colador(g: T.Group, o: Banco) {
  const { p, disco, aro, asa, plato, perla, grano } = o;
  o.sombra(0.056, -0.007, 1.115, 0.061);
  disco(borde, 1.038, 0.169, 0.196, 0, 0, o.taza);
  disco(turquesa, 1.057, 0.267, 0.099);
  aro(cal, 1.055, 0.309);
  disco(azul, 0.996, 0.348, 0.061);
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 16;
    p(i % 2 ? crema : cal, 1.04 * sin(a), 1.04 * cos(a), 0.265, 0.028, 0.025, 0.026, perla);
  }
  // Cuenco abierto, con pestaña y las dos caras de la chapa.
  const bordeAcero = new T.LatheGeometry(
    [
      [0.741, 0.337],
      [0.941, 0.616],
      [0.957, 0.647],
      [0.919, 0.648],
      [0.879, 0.601],
      [0.709, 0.382],
      [0.741, 0.337],
    ].map(([r, h]) => new T.Vector2(r, h)),
    68,
  ).rotateX(PI / 2);
  p(hojalata, 0, 0, 0, 1, 1, 1, bordeAcero);
  bordeAcero.dispose();
  disco('#61767d', 0.754, 0.371, 0.044);
  aro(cal, 0.946, 0.654);
  aro(peltre, 0.713, 0.396);
  for (let j = 0; j < 4; j++) {
    const n = 10 + j * 5;
    for (let i = 0; i < n; i++) {
      const a = (i * PI * 2) / n + 0.127 * j,
        x = (0.247 + 0.13 * j) * cos(a),
        y = (0.247 + 0.13 * j) * sin(a);
      disco(hojalata, 0.037, 0.403, 0.016, x, y, grano);
      disco('#233847', 0.032, 0.414, 0.008, x, y, grano);
    }
  }
  // Mango lateral y oreja donde apoya la máquina.
  for (const s of [-1, 1]) {
    p(peltre, s * 1.013, 0, 0.599, 0.261, 0.219, 0.066);
    p(hojalata, s * 1.047, 0, 0.644, 0.256, 0.21, 0.057);
    p(borde, s * 1.219, 0, 0.634, 0.432, 0.317, 0.166);
    p('#11898a', s * 1.237, 0, 0.663, 0.246, 0.174, 0.098, perla);
    disco(borde, 0.083, 0.75, 0.019, s * 1.278, 0, plato);
    aro(cal, 0.083, 0.761, s * 1.278, 0, asa);
  }
  disco(peltre, 0.121, 0.576, 0.323);
  disco(hojalata, 0.171, 0.72, 0.061);
  o.unir(g);
}

function manivela(g: T.Group, o: Banco) {
  const { p, disco, aro, perla } = o;
  p('#596775', 0, -0.331, 0.537, 0.147, 0.647, 0.166);
  p('#c8d6ce', -0.011, -0.357, 0.625, 0.102, 0.626, 0.024);
  p('#617379', 0, 0.394, 0.791, 0.148, 0.872, 0.083);
  p('#d2d6c3', 0, 0.398, 0.834, 0.108, 0.858, 0.021);
  disco(borde, 0.11, 0.843, 0.051);
  disco('#e8b365', 0.071, 0.876, 0.041, 0, 0, o.grano);
  p(cacao, 0, 0, 0.897, 0.089, 0.015, 0.007, o.cubo, 0, 0, 0.153);
  disco(peltre, 0.138, 0.815, 0.18, 0, 0.794);
  disco('#fa9c23', 0.128, 0.933, 0.232, 0, 0.794, o.taza);
  p('#bc3328', 0, 0.794, 1.035, 0.188, 0.189, 0.159, perla);
  p('#f4562b', 0, 0.794, 1.096, 0.167, 0.167, 0.118, perla);
  p('#ffcb6e', -0.063, 0.844, 1.198, 0.053, 0.024, 0.016, perla, 0.036, 0.114, 0.34);
  aro(miel, 0.157, 1.136, 0, 0.794, o.asa);
  o.unir(g);
}

function queso(o: Banco, g: T.Group, i: number) {
  const q = grupo(g, 0.446 * sin(i * 2.094 + 1.184), 0.446 * cos(i * 2.094 + 1.184), 0.431);
  const a = new T.BoxGeometry(0.278, 0.23, 0.162, 3, 3, 2);
  const v = a.attributes.position;
  for (let k = 0; k < v.count; k++) {
    const x = v.getX(k),
      y = v.getY(k),
      z = v.getZ(k);
    v.setXYZ(k, x * (1.412 - 4.77 * y * y), y * (1.132 + z), z * (1.082 - 1.719 * (x * x + y * y)));
  }
  a.computeVertexNormals();
  for (let k = 0; k < 2; k++) {
    const x = k * 0.169 - 0.075,
      y = k * 0.221 - 0.095;
    o.p(k ? crema : '#fff6ca', x, y, 0.089 + k * 0.037, 1, 1, 1, a, 0, 0.117, 0.393);
    for (let n = 0; n < 6; n++) {
      const t = n * 2.396;
      o.disco('#efc573', n % 2 ? 0.013 : 0.018, 0.181 + k * 0.037, 0.009, 0.087 * cos(t) + x, 0.071 * sin(t) + y, o.grano);
    }
  }
  a.dispose();
  for (let k = 0; k < 11; k++)
    o.p(k % 3 ? cal : crema, o.azar() * 0.5 - 0.25, o.azar() * 0.542 - 0.266, 0.026, 0.067, 0.041, 0.046, o.bola, 0, 0, k);
  o.unir(q);
  return q;
}

export function molinillo(g: T.Group, o: Banco) {
  colador(g, o);
  const palanca = grupo(g);
  manivela(palanca, o);
  const trozos = [0, 1, 2].map(i => queso(o, g, i));
  const marcas = [0, 1, 2].map(i => {
    const q = grupo(g, (i - 1) * 0.39, -1.167, 0.137);
    o.disco(borde, 0.151, 0, 0.084);
    o.aro(turquesa, 0.137, 0.049, 0, 0, o.asa);
    o.unir(q);
    const luz = grupo(q);
    o.estrella(0, 0, 0.067, 0.116, miel);
    o.unir(luz, miel, 0.654);
    return luz;
  });
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) * PI) / 12;
    o.p(menta, 1.011 * sin(a), 1.011 * cos(a), 0.638, 0.182, 0.047, 0.034, o.perla, 0, 0, -a);
  }
  const arcos = o.unir(g, menta, 0.543).geometry;
  const vertices = arcos.attributes.position.count / 24;
  const pasta = grupo(g);
  for (let i = 0; i < 72; i++) {
    const a = i * 2.412,
      r = 0.206 + o.azar() * 0.459;
    o.p(i % 5 ? crema : cal, r * sin(a), r * cos(a), 0.409, 0.049, 0.043, 0.039, o.bola, 0, 0, i);
  }
  o.unir(pasta);
  return (j: Quesadillas) => {
    palanca.rotation.z = -j.giro;
    const k = j.cuenta + j.vuelta;
    for (const [i, t] of trozos.entries()) {
      t.visible = i >= j.cuenta;
      t.rotation.z = j.reducido ? 0 : -j.giro * 0.214;
      t.scale.setScalar(max(0.001, min(1, 1 + i - k)));
      marcas[i].visible = i < j.cuenta;
    }
    const n = j.completo ? 24 : Math.floor(j.vuelta * 24);
    arcos.setDrawRange(j.giro < 0 ? (24 - n) * vertices : 0, n * vertices);
    pasta.visible = k > 0.1;
    pasta.rotation.z = j.reducido ? 0 : -j.giro * 0.426;
    pasta.scale.z = 1 + 0.082 * min(k, 3);
  };
}

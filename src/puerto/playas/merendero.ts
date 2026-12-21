import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { type Cantera, negro, lava } from '../timijiraque/cantera';
import { PLAYAS as B, PASEO_PLAYAS as R } from '../../data/dialogos';
import { LLANO } from '../sitios/playas-plano';
import { sombrasDePaso } from '../hilera/sombras';
import { persona } from '../persona';
import { tallerDePiezas } from '../piezas';
const { cos, PI, min, max, sin, sqrt } = Math;
const madera = '#99512d',
  roble = '#c17a3b',
  miel = '#eeae5c',
  nogal = '#613528',
  lino = '#fff0c8';
const azul = '#22547b',
  mar = '#198b94',
  naranja = '#ee6027';
export function merendero(o: Obras, c: Cantera) {
  const {
    t: {
      azar,
      pieza,
      formas: { poste, caja, esfera },
    },
    barra,
    bloque,
    tocar,
  } = o;
  const { cara, muro, tramo } = c;
  const huecos = sombrasDePaso(o.t.escena, 18, () => LLANO);
  for (const x of [-17.399, -12.121, -6.844, -0.384]) huecos(x, -7.71, 0, 5.873, 4.421);
  for (const x of [-20.039, -14.761, -9.483, -4.205, -3.166, 2.734]) huecos(x, -4.76, 0.553, 0.879, 0.648);
  huecos(-0.98, -3.44, -0.13, 1.387, 1.125);
  huecos(-26.49, -1.34, 0.4, 3.98, 2.92);
  huecos(-24.63, -1.318, -0.034, 4.64, 1.839);
  huecos(1.913, -7.433, 0, 1.14, 0.783);
  for (const x of [-18.941, -14.481]) for (const z of [-1.829, 0.442]) huecos(x, z, 0, 0.868, 0.721);
  // El canto del paseo da paso a la gravilla, antes de los bolos.
  tramo(-32.984, -0.122, 4.729, -0.122, LLANO, LLANO, 7.844, '#ae906e', 0.76);
  tramo(-32.964, -5.904, -29.741, -5.904, LLANO, LLANO, 3.951, '#ad8b70', 0.697);
  tramo(-20.892, -6.956, 3.371, -6.956, LLANO, LLANO, 6.148, '#755349', 0.74);
  const sol = new T.Color('#ae906e'),
    fresco = new T.Color('#694a43');
  for (let i = 0; i < 20; i++) {
    const z = -10.01 + i * 0.311;
    const tinte = fresco.clone().lerp(sol, T.MathUtils.smoothstep(z, -8.71, -4.138));
    tramo(-20.86, z, 3.37, z, LLANO + 0.004, LLANO + 0.004, 0.312, '#' + tinte.getHexString(), 0);
  }
  for (let i = 0; i < 236; i++) {
    const x = azar() * 35.71 - 32.964,
      z = azar() * 7.511 - 3.917;
    const a = azar() * 0.051 + 0.046;
    cara(
      c.elige(['#cca77a', '#866858', '#af8057', '#927361', '#cfb486']),
      [x, LLANO + 0.006, z],
      [x + a, LLANO + 0.006, z - 0.029],
      [x - 0.03, LLANO + 0.006, z - a],
    );
  }
  for (const [a, b] of [
    [-20.039, -4.205],
    [-3.166, 2.734],
  ]) {
    const n = a < -4 ? 3 : 1,
      L = (b - a) / n,
      y = a < -4 ? 3.619 : 3.802;
    const alto = (z: number) => y + 0.138 * (-4 - z);
    for (let f = 0; f <= n; f++) {
      const x = a + f * L;
      pieza(poste, madera, x, LLANO + (y - LLANO) * 0.5, -4.703, 0.248, y - LLANO, 0.248);
      pieza(poste, nogal, x, 0.666, -4.703, 0.296, 0.523, 0.296);
      barra(nogal, [x, y - 0.108, -4.103], [x, y + 0.642, -9.991], 0.222);
      if (f) barra(roble, [x, y - 0.917, -4.703], [x - 0.94, y - 0.131, -4.703], 0.136);
      if (f < n) barra(roble, [x, y - 0.917, -4.703], [x + 0.94, y - 0.131, -4.703], 0.136);
      if (f === n) continue;
      const d = x + L / 2,
        z = -7.65;
      // Bancos corridos y mesa de piedra con tablones de pino.
      for (const v of [-1, 1]) {
        bloque('#746258', d + v * 0.897, 0.771, z, 0.31, 0.696, 0.703);
        for (const u of [-1, 1]) bloque('#746258', d + v * 0.926, 0.642, z + u * 0.88, 0.315, 0.452, 0.316);
        bloque(madera, d, 0.88, z + v * 0.88, 2.799, 0.155, 0.39);
        bloque(roble, d, 0.933, z + v * 0.88, 2.723, 0.054, 0.394);
      }
      for (let j = 0; j < 4; j++)
        bloque(j % 2 ? roble : '#aa6434', d, 1.175, z + (j - 1.5) * 0.274, 2.849, 0.148, 0.268);
      if (x < -11) {
        const l = x + 0.826;
        bloque('#423a3b', l, 1.415, -9.606, 1.177, 1.884, 0.519);
        for (const v of [-1, 1]) bloque('#897669', l + 0.441 * v, 1.427, -9.316, 0.223, 1.876, 0.252);
        bloque('#7c6555', l, 2.419, -9.418, 1.18, 0.214, 0.511);
        bloque('#a38364', l, 1.224, -9.382, 1.13, 0.185, 0.691);
      }
    }
    for (const z of [-4.33, -5.91, -8.179, -9.622])
      bloque(madera, (a + b) * 0.5, alto(z) - 0.156, z, b - a + 0.822, 0.168, 0.169);
    // Lajas volcánicas sobre las vigas. El vuelo deja unos huecos oscuros
    // entre cada dos piezas, visibles desde el pretil de arriba.
    tramo((a + b) * 0.5, -10.065, (a + b) * 0.5, -3.962, alto(-10.065), alto(-3.962), b - a + 0.714, nogal, 0.156);
    for (let i = 0; i < 11; i++) {
      const z = -9.99 + i * 0.542,
        Z = z + 0.544;
      let x = a - 0.369;
      while (x < b + 0.323) {
        const X = min(b + 0.364, x + 0.564 + 0.63 * azar()),
          h = 0.044 + 0.032 * azar(),
          u = azar() * 0.072;
        const A: [number, number, number] = [x, alto(z) + h, z],
          D: [number, number, number] = [x + u, alto(Z) + h, Z];
        const C: [number, number, number] = [X - 0.013, alto(Z) + h, Z],
          E: [number, number, number] = [X - u, alto(z) + h, z];
        cara(c.elige(['#92745e', '#876655', '#7b6258', '#9e8671', '#795e4e']), A, D, C, E);
        cara('#5d4035', D, [D[0], D[1] - 0.087, Z], [C[0], C[1] - 0.087, Z], C);
        x = X;
      }
    }
  }
  muro(-3.686, -9.886, -3.686, -5.686, 3.722, 3.641, 0.354, 0.354, 1.133, negro);
  muro(-20.737, -9.877, -20.737, -5.476, 3.894, 3.63, 0.179, 0.31, 0.527, negro);
  // Un aro blanco y naranja cuelga de la pared umbría.
  for (let k = 0; k < 16; k++) {
    const p = (j: number) => [-6.644 + 0.422 * sin((j * PI) / 8), 2.581 + 0.422 * cos((j * PI) / 8), -9.948];
    barra(k % 4 < 2 ? lino : '#fd5424', p(k), p(k + 1), 0.124);
  }
  // Cubo con capucha al lado de la entrada, dejando paso por ambos lados.
  pieza(poste, '#317558', -0.947, 0.924, -3.325, 0.578, 1.03, 0.578);
  pieza(poste, '#27586f', -0.947, 1.471, -3.325, 0.662, 0.146, 0.659);
  for (const l of [-1, 1])
    barra(azul, [-0.947 + l * 0.255, 1.433, -3.325], [-0.947 + l * 0.255, 1.804, -3.325], 0.058);
  pieza(esfera, '#269ac5', -0.947, 1.863, -3.325, 0.427, 0.185, 0.433);
  bloque(lino, -0.947, 1.053, -3.049, 0.211, 0.157, 0.025);
  // En la sombra de la palma, la pluma que da la primera pista.
  const p = B.palma.nombre;
  const v = tocar(p, '#fff7de', -32.79, 0.629, -5.787, 0.618, 0.032, 0.086);
  v.rotation.y = 0.494;
  for (let i = 0; i < 16; i++) {
    const h = i / 15,
      ancho = 0.044 + 0.132 * sin(h * PI) ** 0.56;
    for (const l of [-1, 1]) {
      const f = 0.5 * ancho * l;
      const x = -33.117 + 0.612 * h + 0.474 * f,
        z = -5.618 - 0.339 * h + 0.88 * f;
      pieza(
        caja,
        i < 4 ? '#302e37' : l > 0 ? '#ffffee' : '#e7d0ac',
        x,
        0.636,
        z,
        0.061,
        0.019,
        ancho,
        0,
        0.49 - 0.488 * l,
        -0.084,
      );
    }
  }
  barra('#dfac58', [-33.12, 0.654, -5.616], [-32.312, 0.646, -6.042], 0.023);
  c.roca(-32.876, 0.462, -5.813, 0.81, 0.157, 0.53, lava);
  const jugar = parque(o);
  picnic(o);
  const dibujar = dara(o);
  return (t: number, saludar: boolean) => {
    jugar(t);
    dibujar(t, saludar);
  };
}

function picnic(o: Obras) {
  const {
    t: {
      pieza,
      formas: { caja, poste, esfera },
    },
    bloque,
    barra,
    tocar,
  } = o;
  const x = -6.842,
    z = -7.65;
  const p = B.cesta.nombre;
  tocar(p, lino, x, 1.27, z, 2.174, 0.038, 1.128);
  for (let i = -5; i <= 5; i++) bloque('#df7651', x + i * 0.19, 1.291, z, 0.095, 0.006, 1.119);
  for (let i = -2; i <= 2; i++) bloque('#e8895d', x, 1.293, z + i * 0.19, 2.14, 0.005, 0.089);
  for (let i = -5; i <= 5; i++)
    for (let j = -2; j <= 2; j++) bloque('#c64735', x + i * 0.19, 1.295, z + j * 0.19, 0.095, 0.005, 0.089);
  for (let k = 0; k < 6; k++) {
    const r = 0.573 + 0.028 * k;
    pieza(poste, k % 2 ? '#b35b2d' : '#e2a353', x - 0.478, 1.335 + k * 0.066, z, r, 0.07, r * 0.9);
  }
  for (let i = 0; i < 10; i++) {
    const a = (j: number) => [x - 0.476 + 0.368 * cos((j * PI) / 10), 1.676 + 0.347 * sin((j * PI) / 10), z];
    barra(roble, a(i), a(i + 1), 0.063);
  }
  for (const s of [-1, 1]) {
    const y = 1.433;
    pieza(esfera, naranja, x + 0.197 + 0.034 * s, y, z + s * 0.224, 0.156, 0.147, 0.162);
    pieza(esfera, '#549147', x + 0.166 + 0.04 * s, y + 0.146, z + s * 0.224, 0.045, 0.02, 0.079, 0.04, 0.48, 0.21);
  }
  pieza(poste, lino, x + 0.68, 1.324, z - 0.171, 0.575, 0.051, 0.572);
  pieza(esfera, '#c27b32', x + 0.679, 1.436, z - 0.181, 0.297, 0.169, 0.181);
  for (let i = -1; i <= 1; i++)
    pieza(caja, miel, x + 0.688 + 0.11 * i, 1.572 - 0.022 * Math.abs(i), z - 0.188, 0.035, 0.015, 0.166, 0, 0.37);
  bloque('#ffd97c', x + 0.634, 1.351, z + 0.258, 0.402, 0.102, 0.164);
  bloque('#bf712d', x + 0.635, 1.42, z + 0.25, 0.398, 0.041, 0.161);
  for (const [i, t] of [azul, '#137ea5', mar, '#46bcbe', '#8dd9db', lino].entries()) {
    const u = x - 0.629 + i * 0.058;
    pieza(poste, t, u, 1.839, z + 0.115, 0.048, 0.449, 0.047, 0, 0, (3 - i) * 0.067);
    pieza(poste, miel, u - 0.011 * (3 - i), 2.073, z + 0.112, 0.041, 0.061, 0.041);
    pieza(poste, t, u - 0.011 * (3 - i), 2.118, z + 0.112, 0.023, 0.042, 0.023);
  }
}

function dara(o: Obras) {
  const n = B.libro.nombre;
  const artista = persona(1.947, -7.433, true, 'ilustradora');
  artista.position.y = LLANO;
  artista.rotation.y = -0.432;
  const bloc = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  p('#27466a', 0, 0, 0, 0.718, 0.061, 0.428);
  p(lino, 0, 0.037, 0, 0.677, 0.044, 0.405);
  p('#bd9d79', 0, 0.061, 0, 0.016, 0.009, 0.398);
  for (const l of [-1, 1]) {
    p(naranja, 0.085 * l - 0.151, 0.066, 0.049, 0.024, 0.007, 0.13);
    p(naranja, 0.085 * l - 0.134, 0.067, -0.017, 0.063, 0.007, 0.019);
    p(mar, 0.162, 0.065, l * 0.112, 0.258, 0.007, 0.031);
  }
  reunir(bloc);
  artista.sujetar(0.962, 0, 0.314, 0, bloc);
  artista.traverse(m => {
    if (m instanceof T.Mesh) o.marcar(n, m);
  });
  o.t.escena.add(artista);
  const x = -0.318,
    y = 1.294,
    z = -7.65;
  o.tocar(n, azul, x, y, z, 1.158, 0.089, 0.849);
  o.bloque(lino, x, y + 0.066, z, 1.118, 0.048, 0.826);
  o.bloque(naranja, x + 0.232, y + 0.063, z + 0.474, 0.074, 0.026, 0.267);
  o.bloque(mar, x - 0.289, y + 0.102, z, 0.437, 0.018, 0.765);
  for (let i = 0; i < 5; i++) {
    o.bloque(i % 2 ? azul : lino, x - 0.289, y + 0.118, z + 0.24 - 0.036 * i, 0.324, 0.015, 0.022);
  }
  o.rotulo(n, R.libro, x + 0.272, y + 0.164, z + 0.091, 0.494, 0.113, azul, lino).rotation.x = -PI / 2;
  o.rotulo(n, R.autora, x + 0.262, y + 0.117, z + 0.32, 0.284, 0.089, nogal, lino, 0, true).rotation.x = -PI / 2;
  const hojas = Array.from({ length: 3 }, (_, i) => {
    const hoja = o.tocar(
      n,
      i === 0 ? '#ead6a4' : lino,
      x + 0.291,
      y + 0.098 + i * 0.004,
      z - 0.194,
      0.488,
      0.018,
      0.257,
    );
    hoja.rotation.y = 0.047 * i;
    return hoja;
  });
  return (t: number, saludar: boolean) => {
    const mirar = saludar ? 0.87 : 0.42 + 0.55 * sin(0.697 * t);
    artista.caminar(0.005 * t, 0, 0, t);
    artista.sujetar(0.96 + 0.013 * sin(2.1 * t), 0.048 * sin(1.7 * t), 0.315, mirar, bloc);
    artista.cabeza.rotation.x = 0.321 - 0.364 * mirar;
    for (const [i, papel] of hojas.entries()) {
      const b = 0.331 * max(0, sin(2.184 * t + 0.204 * i)) ** 7 * (0.4 + i * 0.3);
      papel.rotation.x = b;
      papel.position.y = y + 0.098 + i * 0.006 + 0.126 * sin(b);
    }
  };
}
export const CADENAS = [2.141, 1.744];
export const anguloColumpio = (t: number, i: number) => 0.409 * cos(t * sqrt(9.81 / CADENAS[i]) + 0.08);

function parque(o: Obras) {
  const {
    bloque,
    barra,
    tocar,
    t: {
      pieza,
      formas: { caja, poste },
    },
  } = o;
  const x = -16.705,
    y = 3.116,
    z = -0.684;
  for (const s of [-1, 1]) {
    const X = x + 2.037 * s;
    for (const l of [-1, 1]) {
      barra(roble, [X + s * 0.164, LLANO, z + l * 1.117], [X, y + 0.199, z - l * 0.085], 0.186);
      pieza(poste, nogal, X + s * 0.164, 0.548, z + l * 1.117, 0.274, 0.273, 0.274);
    }
    barra(madera, [X + 0.121 * s, y - 1.855, z - 0.818], [X + 0.121 * s, y - 1.855, z + 0.818], 0.112);
    bloque(azul, X, y + 0.029, z, 0.251, 0.258, 0.388);
  }
  barra(miel, [x - 2.37, y, z], [x + 2.37, y, z], 0.203);
  const asientos = CADENAS.map((l, i) => {
    const g = new T.Group(),
      X = x + (i ? 1 : -1) * 0.924;
    g.position.set(X, y, z);
    o.t.escena.add(g);
    const { pieza: p, reunir } = tallerDePiezas();
    for (const a of [-1, 1]) {
      p('#545363', a * 0.354, -l * 0.5, 0, 0.034, l, 0.034);
      p('#ddd7b6', a * 0.354, -l * 0.5, 0.019, 0.016, l, 0.011);
      for (let k = 0; k < 8; k++) p('#514741', a * 0.354, (-l * (k + 1)) / 9, 0.014, 0.052, 0.059, 0.052);
      p(azul, a * 0.354, -l + 0.085, 0, 0.084, 0.162, 0.117);
      pieza(poste, '#5b4031', X + a * 0.354, y, z, 0.31, 0.123, 0.31, 0, 0, PI / 2);
    }
    p('#1b3d5d', 0, -l, 0, 0.832, 0.126, 0.42);
    p(i ? '#ff9b31' : '#1aa0b5', 0, -l + 0.074, 0, 0.826, 0.087, 0.408);
    reunir(g);
    o.marcar(B.vaiven.nombre, g.children[0] as T.Mesh);
    return g;
  });
  const sombra = sombrasDePaso(o.t.escena, 2, () => LLANO);
  const X = -26.34,
    Z = -1.138,
    Y = 2.077,
    b = B.tobogan.nombre;
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const u = X + 0.627 * i,
        v = Z + j * 0.661;
      pieza(poste, roble, u, 1.746, v, 0.166, 2.669, 0.166);
      pieza(poste, naranja, u, 3.126, v, 0.17, 0.176, 0.17);
    }
  bloque(nogal, X, Y - 0.142, Z, 1.477, 0.284, 1.447);
  for (let k = 0; k < 6; k++) {
    bloque(miel, X - 0.695, Y - 0.249 - k * 0.263, Z, 0.16, 0.099, 1.17);
    for (const i of [-1, 1]) bloque('#dea657', X + 0.179 * (k - 2.5), Y + 0.423, Z + i * 0.653, 0.114, 0.841, 0.094);
  }
  for (const i of [-1, 1]) bloque(roble, X, Y + 0.867, Z + 0.651 * i, 1.26, 0.152, 0.168);
  // Último tramo horizontal para que se lea la curva de la rampa naranja.
  for (const [a, d, u, v] of [
    [0.595, 1.039, Y, Y - 0.077],
    [1.039, 2.818, Y - 0.077, 0.847],
    [2.818, 3.156, 0.847, 0.746],
    [3.156, 3.762, 0.746, 0.742],
  ]) {
    const f = Math.atan2(v - u, d - a),
      r = Math.hypot(d - a, v - u),
      p = X + (a + d) / 2,
      q = (u + v) * 0.5;
    tocar(b, naranja, p, q, Z, r + 0.016, 0.121, 1.036).rotation.z = f;
    for (const s of [-1, 1]) pieza(caja, '#ff912a', p, q + 0.086, Z + s * 0.49, r + 0.024, 0.206, 0.091, 0, 0, f);
  }
  for (const i of [-1, 1]) pieza(poste, azul, X + 3.475, 0.559, Z + 0.39 * i, 0.097, 0.352, 0.097);
  return (t: number) => {
    for (let i = 0; i < asientos.length; i++) {
      const a = anguloColumpio(t, i);
      asientos[i].rotation.x = a;
      sombra(asientos[i].position.x - 0.246, z - CADENAS[i] * sin(a) - 0.266, 0, 1.464, 0.788);
    }
  };
}

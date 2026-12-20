import * as T from 'three';
import type { Quesadillas } from '../../../sistemas/Quesadillas';
import {
  grupo,
  type Banco,
  sin,
  cos,
  PI,
  cobre,
  cacao,
  miel,
  peltre,
  cal,
  crema,
  turquesa,
  borde,
  azul,
} from './utensilios';
import { fuente, flor } from './moldes';

function llama(o: Banco, g: T.Group, i: number) {
  const u = (i - 4) / 4;
  const fuego = grupo(g, 0.946 * u, 1.346 - 0.324 * u * u, 0.082);
  for (let k = 0; k < 4; k++) {
    const c = ['#d33915', '#f56819', '#ffad20', '#ffda54'][k];
    const h = 0.347 + 0.058 * cos(i);
    o.p(c, 0.042 * sin(i + k), 0, 0.136 + k * 0.077, 0.147 - k * 0.019, 0.104, h - 0.046 * k, o.bola, 0.239, -0.21, 0);
  }
  o.p(cal, 0, -0.077, 0.107, 0.079, 0.046, 0.172, o.perla, 0.13, 0.243);
  const v = o.unir(fuego, miel, 1.086);
  return (t: number) => {
    const a = sin(t * 5.61 + 2.449 * i),
      b = sin(7.31 * t + 0.936 * i);
    fuego.scale.z = 0.952 + 0.156 * a + 0.244 * b;
    fuego.rotation.y = 0.173 * b;
    v.material.emissiveIntensity = 0.795 + 0.123 * a + 0.093 * b;
  };
}

export function asar(g: T.Group, o: Banco) {
  const { p, azar, cubo, bola, aro, disco, unir } = o;
  p('#2d1f24', 0, 0, -0.157, 43, 36, 0.281);
  for (let i = -6; i <= 5; i++)
    for (let j = -5; j <= 5; j++) {
      const x = i * 0.923 + 0.457 * (j % 2),
        y = j * 0.52;
      const c = ['#593438', '#452b2d', '#643932', '#4d2e2f'][Math.floor(4 * azar())];
      p(c, x, y, -0.021, 0.907, 0.508, 0.068);
      for (let s = 0; s < 5; s++)
        p('#704135', x + azar() * 0.833 - 0.401, y + azar() * 0.44 - 0.22, 0.014, 0.026, 0.015, 0.006, bola, 0, s, i);
    }
  for (let n = 0; n < 3; n++)
    for (let i = -12; i <= 12; i++) {
      const a = i * 0.242 + n * 0.113,
        r = 1.957 + 0.061 * n;
      const x = r * sin(a),
        y = r * cos(a);
      p(n % 2 ? '#864537' : '#5f332f', x, y, 0.169 + 0.31 * n, 0.462, 0.442, 0.293, cubo, 0, 0, -a);
      p('#472b2a', x, y, 0.324 + 0.31 * n, 0.434, 0.412, 0.018, cubo, 0, 0, -a);
    }
  // La boca de piedra enmarca las brasas sin privar de sitio a la pala.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const x = s * (1.696 + 0.053 * sin(i * 1.6)),
        y = 0.952 - i * 0.37;
      p(i % 2 ? '#352b2e' : '#53403e', x, y, 0.375, 0.592, 0.451, 0.769, bola, 0.18, i, 0.18);
    }
    for (let k = 0; k < 4; k++) p('#ce6838', 1.398 * s, 0.432 - 0.427 * k, 0.214, 0.093, 0.294, 0.157, bola, 0, k, 0.164);
  }
  for (let k = 0; k < 4; k++) {
    const x = 0.498 * (k - 1.5);
    p(cacao, x, 1.491 - 0.341 * x * x, 0.091, 0.561, 0.124, 0.125, o.perla, 0.162, 0.061, -0.374 * x);
    p('#b42d1a', x, 1.413 - 0.337 * x * x, 0.145, 0.617, 0.045, 0.086, o.perla, 0.151, 0, -0.372 * x);
  }
  for (let i = 0; i < 64; i++) {
    const x = (azar() - 0.5) * 2.29,
      y = 1.316 - 0.361 * x * x + azar() * 0.216;
    p(i % 3 ? '#ac4624' : cobre, x, y, 0.126, 0.14, 0.12, 0.134, bola, 0.16, i, 0.244);
  }
  unir(g);
  for (let i = 0; i < 34; i++) {
    const x = 2.06 * azar() - 1.03;
    p(i % 2 ? '#ff8b27' : miel, x, 1.326 - 0.281 * x * x, 0.197, 0.09, 0.04, 0.07, bola, 0.29, i, 0.16);
  }
  unir(g, '#ff4410', 1.474);
  const llamas = Array.from({ length: 9 }, (_, i) => llama(o, g, i));
  const lumbre = new T.PointLight('#ff8542', 3.371, 3.713, 1.09);
  lumbre.position.set(0, 1.55, 1.122);
  g.add(lumbre);
  const girar = fuente(g, o, true);
  // Tres clavos junto a la boca dejan ver cuántas flores guarda la caja.
  const clavos = [0, 1, 2].map(n => {
    const a = (n - 1) * 0.747;
    const luz = grupo(g, 0.377 * (n - 1), -1.363 + a * a * 0.062, 0.287);
    disco(borde, 0.143, 0, 0.053);
    aro(peltre, 0.151, 0.034, 0, 0, o.asa);
    unir(luz);
    const ok = grupo(luz);
    o.estrella(0, 0, 0.059, 0.093, crema);
    unir(ok, miel, 0.673);
    return ok;
  });
  return (j: Quesadillas) => {
    const t = j.reducido ? 0 : j.t;
    lumbre.intensity = 2.493 + 0.227 * sin(6.251 * t) + 0.112 * cos(11.329 * t);
    for (const f of llamas) f(t);
    for (let i = 0; i < clavos.length; i++) clavos[i].visible = i < j.cuenta;
    girar(j);
  };
}

/** El recuerdo queda abierto. El reverso en forma de tapa lleva
 * un dibujo original del risco, la costa y la casa de la puerta azul. */
export function caja(g: T.Group, o: Banco) {
  const { p, cubo, perla, bola, unir, disco, aro, azar } = o;
  const paquete = grupo(g, 0, -0.127, 0.661);
  const papel = '#dd9550';
  p(papel, 0, 0, -0.074, 2.426, 1.964, 0.145);
  p(crema, 0, 0, 0.014, 2.348, 1.862, 0.024);
  for (const s of [-1, 1]) {
    p('#964129', 0, s * 0.967, 0.112, 2.419, 0.066, 0.358);
    p(papel, s * 1.18, 0, 0.112, 0.077, 1.984, 0.358);
    p(cal, s * 1.182, 0, 0.279, 0.08, 1.982, 0.023);
    p(turquesa, 0.568 * s, 0, -0.151, 0.14, 1.972, 0.021);
    p(turquesa, s * 0.568, -1.008, 0.109, 0.137, 0.025, 0.365);
    p(cal, 0, s * 0.971, 0.294, 2.426, 0.073, 0.018);
  }
  const perfil = flor();
  for (const [x, y, a] of [
    [-0.587, 0.333, -0.13],
    [0.571, 0.337, 0.109],
    [0, -0.437, 0.23],
  ]) {
    disco('#bd7741', 0.491, 0.032, 0.009, x, y);
    p('#fff4d8', x, y, 0.041, 0.508, 0.508, 0.028, perfil, 0, 0, a);
    p('#b45421', x, y, 0.076, 0.443, 0.443, 0.183, perfil, 0, 0, a);
    p('#ea8921', x, y, 0.201, 0.452, 0.452, 0.093, perfil, 0, 0, a);
    p('#fba632', x, y, 0.277, 0.426, 0.426, 0.059, perfil, 0, 0, a);
    p('#ffc553', x, y, 0.334, 0.36, 0.36, 0.073, perla);
    for (let i = 0; i < 12; i++) {
      const b = a + (i * PI) / 6;
      p('#fbae3b', x + 0.346 * cos(b), y + 0.346 * sin(b), 0.324, 0.102, 0.076, 0.049, perla, 0, 0, b);
    }
    for (let i = 0; i < 43; i++) {
      const r = Math.sqrt(azar()) * 0.343,
        b = i * 2.413,
        h = 0.336 + 0.073 * Math.sqrt(1 - (r / 0.36) ** 2);
      p(i % 3 ? '#c16b2c' : '#ffe695', x + r * sin(b), y + r * cos(b), h, 0.022, 0.014, 0.004, bola, 0, 0, b);
    }
  }
  perfil.dispose();
  for (const s of [-1, 1]) {
    p('#578449', 0.832 * s, -0.552, 0.062, 0.197, 0.08, 0.019, perla, 0, 0.073, 0.679 * s);
    p('#aac264', 0.842 * s, -0.693, 0.068, 0.207, 0.091, 0.017, perla, 0.163, 0, -0.374 * s);
    p('#ffd044', 0.832 * s, -0.613, 0.157, 0.134, 0.139, 0.111, perla);
    aro(cal, 0.12, 0.212, 0.832 * s, -0.613, o.asa);
  }
  unir(paquete);
  const tapa = grupo(paquete, 0, 0.974, 0.264);
  p('#bf6937', 0, 0.954, 0.014, 2.426, 1.946, 0.077);
  p('#fff1bc', 0, 0.945, 0.063, 2.321, 1.839, 0.038);
  p('#85d6d6', 0, 0.96, 0.092, 2.233, 1.753, 0.041);
  disco(miel, 0.294, 0.117, 0.036, 0.583, 1.366);
  p(azul, 0, 0.579, 0.129, 2.233, 0.862, 0.037);
  p(turquesa, 0, 0.286, 0.15, 2.233, 0.317, 0.034);
  for (let i = 0; i < 11; i++) {
    const x = -1.012 + i * 0.107;
    p(i % 2 ? '#568d56' : '#427550', x, 0.977 - i * 0.057, 0.158, 0.22, 0.586 - i * 0.04, 0.019, bola, 0, 0, 0.329);
  }
  for (let i = 0; i < 19; i++) {
    const x = -0.994 + azar() * 1.981;
    p(i % 3 ? '#7ce7d3' : cal, x, 0.174 + azar() * 0.642, 0.181, 0.074, 0.009, 0.012, perla);
  }
  for (let i = 0; i < 14; i++) {
    const x = -1.042 + i * 0.129;
    p(
      i % 2 ? '#5d4140' : '#382e33',
      x,
      0.213 + 0.042 * sin(i * 1.912),
      0.209,
      0.233,
      0.17 + azar() * 0.123,
      0.053,
      bola,
      0,
      0,
      i,
    );
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      p('#ffffed', -0.531 + 0.234 * i + s * 0.073, 1.585 - 0.16 * i, 0.167, 0.088, 0.022, 0.018, perla, 0, 0, 0.349 * s);
    }
  }
  p('#744436', 0.331, 0.581, 0.224, 0.68, 0.641, 0.052);
  p('#512d27', 0.331, 0.919, 0.241, 0.719, 0.072, 0.064);
  p('#e79742', 0.331, 0.864, 0.246, 0.711, 0.036, 0.051);
  p(cal, 0.331, 0.436, 0.267, 0.191, 0.315, 0.058);
  p(azul, 0.331, 0.427, 0.299, 0.142, 0.286, 0.023);
  for (const s of [-1, 1]) {
    p(cal, 0.331 + 0.176 * s, 0.705, 0.266, 0.14, 0.164, 0.042, cubo);
    p(azul, 0.331 + 0.176 * s, 0.705, 0.294, 0.083, 0.101, 0.024, cubo);
    p('#422428', 0.331 + 0.316 * s, 0.876, 0.272, 0.082, 0.226, 0.069);
    p(miel, 0.331 + 0.246 * s, 0.433, 0.273, 0.057, 0.057, 0.039, perla);
  }
  unir(tapa, '#feb269', 0.107);
  o.sombra(0.03, -0.124, 1.37, 0.063);
  unir(g);
  return (t: number, giro: number, angulo: number) => {
    paquete.rotation.z = giro;
    paquete.rotation.x = angulo;
    tapa.rotation.x = 1.195 + 0.04 * sin(t * 0.95);
  };
}

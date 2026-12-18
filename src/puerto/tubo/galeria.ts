import * as T from 'three';
import { cotaTubo, ejeTubo } from '../../sistemas/TuboGuinea';
import { grano } from './grano';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos, exp, abs, max, hypot } = Math;
const nivel = (s: number, centro: number, radio: number) => exp(-(((s - centro) / radio) ** 2));

export const nervio = (a: number) => 13.114 + 0.295 * sin(7.617 * a) + 0.145 * sin(12.319 * a);

/** Sección irregular, con la bóveda de la burbuja y la abertura del jameo.
 * Los indicios del juego parten de esta misma roca. */
export function roca(s: number, a: number) {
  const sala = nivel(s, 12.916, 3.11), patio = nivel(s, 27.682, 3.851);
  const frente = 0.091 * sin(s * 2.207 - a) + 0.084 * cos(s * 1.197 + a * 4);
  const r = 2.263 + 0.176 * cos(0.927 * s) + 1.939 * sala + 1.318 * patio + frente;
  const h = 3.097 + 0.183 * cos(0.712 * s) + 2.704 * sala + 2.363 * patio + frente;
  const u = sin(a);
  const filo = nivel(s, nervio(a), 0.278 + 0.114 * sin(19.2 * a)) * (0.214 + 0.052 * sin(43 * a));
  return new T.Vector3(ejeTubo(s) - (r - filo) * cos(a) + 0.13 * sin(7 * a + 0.64 * s) * u,
    cotaTubo(s) + (h - filo) * u ** 0.829 - 0.227 + 0.167 * sin(s * 1.013 + 3 * a) * u, -s);
}

export function semillaTubo(n: number) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

const faroles = Array.from({ length: 16 }, (_, i) => ({
  lado: i % 2 ? -1 : 1, s: -1.375 + i * 1.814, frio: i % 5 === 3,
}));

function luzFija(x: number, s: number, altura: number, tono: T.Color) {
  // Se hornean los apliques en la roca. La luz del casco sí se mueve.
  let miel = 0, agua = 0;
  for (const f of faroles) {
    if (abs(f.s - s) > 3.92) continue;
    const d = (f.s - s) ** 2 + (x - f.lado * 1.193) ** 2 + (altura * 0.61 - 0.38) ** 2;
    if (f.frio) agua += 0.84 * exp(-d * 0.587);
    else miel += exp(-d * 0.736);
  }
  const dia = nivel(s, 27.561, 3.904);
  tono.r *= 0.526 + 4.77 * miel + 1.221 * agua + 1.438 * dia;
  tono.g *= 0.554 + 2.621 * miel + 3.163 * agua + 1.599 * dia;
  tono.b *= 0.694 + 1.114 * miel + 5.618 * agua + 1.561 * dia;
}

function galeria(suelo: boolean, mapa: T.DataTexture) {
  const azar = semillaTubo(suelo ? 311 : 734), n = 204, m = suelo ? 30 : 44;
  const desde: number[] = [];
  const pos: number[] = [], uv: number[] = [], color: number[] = [], caras: number[] = [];
  const c = new T.Color(), veta = new T.Color('#af6a45');
  const gris = new T.Color('#6e5561'), musgo = new T.Color('#627343');
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    if (!j) desde.push(caras.length);
    const k = pos.length / 3;
    const t = -5.72 + i * 0.19;
    const s = t + (azar() - 0.5) * 0.105;
    const u = (j + (j && j < m ? (azar() - 0.5) * 0.548 : 0)) / m;
    const p = roca(s, PI * u);
    const luz = nivel(s, 27.68, 3.1);
    if (suelo) {
      const dx = (u - 0.5) * 9.921;
      const margen = T.MathUtils.smoothstep(abs(dx), 0.947, 1.73);
      p.set(ejeTubo(s) + dx, cotaTubo(s) - 0.007 + margen * (0.25 * azar() + 0.057 * cos(3 * s)), -s);
      c.set('#ac8464').lerp(gris, 0.327 + margen * 0.53);
      c.multiplyScalar(0.842 + 0.304 * azar());
    } else {
      const relieve = 0.081 * sin(21.3 * u + 2.574 * s) + 0.183 * (azar() - 0.5);
      p.x += cos(u * PI) * relieve;
      p.y -= sin(u * PI) * relieve;
      const estrato = 0.38 * sin(p.y * 8.29 - s * 0.287 + 1.441 * cos(2 * s));
      c.copy(gris).lerp(veta, 0.299 + estrato + 0.219 * cos(s + j));
      const verdin = max(0, sin(p.x * 2.04 + p.y * 4.659 + s * 1.972));
      c.lerp(musgo, verdin * (0.194 + 0.667 * luz));
      const vena = nivel(s, nervio(PI * u), 0.333 + 0.134 * sin(43 * u));
      c.lerp(veta, vena).multiplyScalar(1 + 1.061 * vena);
      c.multiplyScalar((0.817 + 0.63 * azar() + relieve) * (0.81 + 0.177 * sin(s * 1.896) ** 2));
    }
    luzFija(p.x - ejeTubo(s), s, p.y - cotaTubo(s), c);
    uv.push((suelo ? p.x * 0.973 : 4.68 * u), s * (suelo ? 0.973 : 0.498));
    c.multiplyScalar(suelo ? 1.248 : 1.438);
    pos.push(p.x, p.y, p.z);
    color.push(c.r, c.g, c.b);
    if (i === n || j === m) continue;
    if (!suelo && hypot((t - 27.572) / 2.57, (j / m - 0.488) * 4.518) < 1) continue;
    const d = k + m + 1;
    if (suelo) caras.push(k, k + 1, d, k + 1, d + 1, d);
    else caras.push(k, d, k + 1, k + 1, d, d + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  g.setIndex(caras);
  g.computeVertexNormals();
  const o = new T.Mesh(g, new T.MeshStandardMaterial({
    vertexColors: true, flatShading: !suelo, roughness: 0.947,
    map: mapa, bumpMap: mapa, bumpScale: suelo ? 0.0061 : 0.025,
  }));
  o.receiveShadow = true;
  return {
    objeto: o,
    recortar(s: number) {
      // Una parada permite mirar a la pared. Se conserva la banda de
      // roca alrededor de la cámara, incluida la parte superior.
      const fila = Math.max(0, Math.floor((s + 2.71) / 0.19));
      g.setDrawRange(desde[fila], caras.length - desde[fila]);
    },
  };
}

export function armarGaleria(escena: T.Scene) {
  const fondo = new T.Group(), { pieza, bola, reunir } = tallerDePiezas();
  const azar = semillaTubo(109);
  const tonos = ['#59434a', '#925441', '#473747', '#63474c', '#5b4849', '#836351'];
  const tono = new T.Color();
  const mapa = grano(semillaTubo(818));
  const techo = galeria(false, mapa), suelo = galeria(true, mapa);
  escena.add(techo.objeto, suelo.objeto, fondo);
  // Limitar las rocas y los bordillos visibles a tramos de unos siete metros.
  const tramos = Array.from({ length: 5 }, (_, k) => {
    const tramo = new T.Group();
    for (const l of [-1, 1]) {
      for (let i = 16 * k; i < 16 * (k + 1); i++) {
        const s = -3.1 + i * 0.419;
        const x = ejeTubo(s) + 1.049 * l, y = cotaTubo(s);
        const giro = Math.atan((ejeTubo(s - 0.21) - ejeTubo(s + 0.21)) / 0.42);
        tono.set(tonos[i % 6]);
        luzFija(1.05 * l, s, 0.112, tono);
        const c = '#' + tono.getHexString();
        pieza(c, x, y + 0.046, -s, 0.297, 0.221 + azar() * 0.078, 0.457, undefined, 0, giro);
        pieza(c, x, y + 0.166, -s, 0.355, 0.147, 0.565, bola, 0.142, giro);
      }
      for (let i = 0; i < 83; i++) {
        const s = -3.24 + 7.12 * (k + azar()), lado = l * (1.451 + 1.7 * azar()), r = 0.18 + azar() * 0.595;
        tono.set(tonos[i % 6]);
        luzFija(lado, s, r / 2, tono);
        pieza('#' + tono.getHexString(), ejeTubo(s) + lado, cotaTubo(s) + 0.062, -s,
          r, r * (0.674 + 0.974 * azar()), r * 1.181, bola, 0.869, i);
      }
      for (let i = 0; i < 51; i++) {
        const s = -3.19 + 6.8 * (k + azar()), lado = l * (0.653 + 0.191 * azar());
        pieza(tonos[i % 6], ejeTubo(s) + lado, cotaTubo(s), -s, 0.028 + 0.043 * azar(),
          0.037, 0.046 + azar() * 0.04, bola, 0.647, i);
      }
    }
    reunir(tramo, false);
    fondo.add(tramo);
    return tramo;
  });
  for (let i = 0; i < 36; i++) {
    const a = i * 2.391;
    pieza(tonos[i % 6], 3.1 * cos(a), 1.325 + 2.881 * sin(a), -31.469, 3.611, 3, 1.746, bola, a, i);
  }
  pieza('#544449', 0, 1.11, -32.211, 7.688, 6.997, 0.886);
  const bombillas = ['#ffda88', '#b6f6ff'].map(color => new T.MeshBasicMaterial({ color }));
  const forma = new T.BoxGeometry(0.155, 0.108, 0.313);
  for (const { lado, s, frio } of faroles) {
    const x = ejeTubo(s) + lado * 1.063, y = cotaTubo(s);
    pieza('#38282e', x, y + 0.238, -s, 0.223, 0.154, 0.4);
    pieza('#966337', x, y + 0.322, -s, 0.28, 0.044, 0.457);
    const m = new T.Mesh(forma, bombillas[Number(frio)]);
    m.position.set(x - lado * 0.062, y + 0.263, -s);
    fondo.add(m);
  }
  reunir(fondo, false);
  return {
    mapa,
    recortar(s: number) {
      techo.recortar(s);
      suelo.recortar(s);
      tramos.forEach((tramo, k) => {
        tramo.visible = k * 7.12 - 4.65 < s + 22.46 && (k + 1) * 7.12 > s;
      });
    },
  };
}

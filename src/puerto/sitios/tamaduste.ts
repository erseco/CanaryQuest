import * as T from 'three';
import { TAMADUSTE } from '../../data/dialogos';
import { pintarOceano } from '../horizonte';
import type { Sitio, Taller } from '../maqueta';
import { casasDelRio, paseoAlto } from './tamaduste-casas';
import { paseoDelRio } from './tamaduste-orilla';
import { CALLE, CANTIL, linea } from './tamaduste-plano';
import { pleamar } from './pleamar';

const { max, min, sin, cos, PI, abs } = Math;
const { lerp, smoothstep } = T.MathUtils;

/** Los lomos secos del nordeste descienden al mar a ambos lados de la cala. */
export function horizonteTamaduste() {
  const cielo = document.createElement('canvas');
  cielo.width = 1536;
  cielo.height = 448;
  const c = cielo.getContext('2d')!;
  pintarOceano(c);
  const cumbre = (x: number) => 355 - max(0, sin(PI * (x - 86) / 1364)) ** 0.71
    * (156 + 18 * sin(x / 68) + 10 * cos(x / 141) + 4.7 * sin(x / 26) + 1.8 * cos(x / 4));
  for (let x = 86; x < 1450; x += 22) {
    const y = cumbre(x), u = cumbre(x + 22);
    c.fillStyle = '#9b8e94';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 22, u);
    c.lineTo(x + 33, 364);
    c.lineTo(x - 20, 364);
    c.fill();
    c.beginPath();
    c.moveTo(x, y + 4);
    c.lineTo(x + 22, u);
    c.lineTo(x - 19, 364);
    c.fillStyle = x % 44 < 22 ? '#796e7c' : '#96858b';
    c.fill();
  }
  for (let i = 0; i < 17; i++) {
    c.beginPath();
    c.ellipse(340 + 23 * i, 184 - 15 * sin(i * 0.208), 37, 10 + 3 * sin(i * 3.1), -0.07, 0, PI * 2);
    c.fillStyle = '#fff4df96';
    c.fill();
  }
  const textura = new T.CanvasTexture(cielo);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}

/** Sobre el agua, el cantil sur cae casi a plomo. Se deja una punta baja
 * hacia la bocana y la hondonada de la cueva al pie de los dos picachos. */
function barrancos(t: Taller, hitos: NonNullable<Sitio['hitos']>) {
  const { pieza, azar, formas: { esfera, caja } } = t;
  const monte = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide });
  const oscuro = new T.Color('#413b44'), risco = new T.Color('#77614f');
  const pasto = new T.Color('#a78e52'), seca = new T.Color('#775846');
  type Cota = (u: number, v: number) => [number, number, number];
  function manto(nx: number, nz: number, posar: Cota) {
    const g = new T.PlaneGeometry(1, 1, nx, nz);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const i = k % (nx + 1), j = Math.floor(k / (nx + 1));
      const u = (i + (i && i < nx ? (azar() - 0.5) * 0.687 : 0)) / nx;
      const v = (j + (j && j < nz ? (azar() - 0.5) * 0.738 : 0)) / nz;
      p.setXYZ(k, ...posar(u, v));
    }
    const geo = g.toNonIndexed();
    const colores: number[] = [];
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const veta = sin(x * 0.6 - z * 0.37) + 0.52 * sin(x * 1.3 + z * 2.44) + 0.45 * sin(x * 0.26);
      const pardo = oscuro.clone().lerp(veta > 0 ? risco : seca, 0.747 * smoothstep(y + 1.5 * veta, 0, 7))
        .lerp(pasto, 0.742 * smoothstep(y, 4, 18) * smoothstep(veta, -1.32, 0.94))
        .multiplyScalar(0.78 + 0.49 * azar());
      for (let v = 0; v < 3; v++) colores.push(pardo.r, pardo.g, pardo.b);
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
    geo.computeVertexNormals();
    t.superficie(geo, monte, 0, 0, 0, 1, 1, 1, 5);
    geo.dispose();
    g.dispose();
  }
  const alturaSur = (x: number, d: number) => {
    const cresta = 8.16 + 7.72 * max(0, 1 - abs(x + 5.26) / 16) + 5.727 * max(0, 1 - abs(x - 1.01) / 8.7);
    const corte = 0.786 * sin(x * 0.58 - d * 0.213) + 0.56 * cos(x * 0.972 + d * 0.162);
    const labio = 1 - smoothstep(x, -1.1, 36);
    return min(d * 2.75, (cresta + corte + d * 0.101) * (1 - Math.exp(-max(0, d) * 0.117)))
      * labio + 0.29 * d + 0.36 * sin(x * 1.091 + d * 1.23);
  };
  manto(83, 34, (u, v) => {
    const x = lerp(-38, 42, u), d = -1.39 + 43 * v ** 1.78;
    return [x, min(alturaSur(x, d), (42 - x) * 1.7 - 2.5), linea(CANTIL, x) + d];
  });
  // Pared al oeste y subida hacia las afueras, detrás del caserío.
  manto(43, 74, (u, v) => {
    const z = lerp(-63.25, 45, v);
    const d = 52 * u, x = -25.89 - d;
    const vaguada = smoothstep(z, 9.2, 14.6) * (1 - smoothstep(z, 21.7, 27));
    const fondo = max(0, d - vaguada * 6.32);
    const cota = 0.107 + 2.71 * (1 - smoothstep(z, -6.5, 7)) + 0.337 * fondo
      + 2.92 * smoothstep(fondo, 2, 17) * sin(z * 0.324 + 0.12 * d);
    const y = cota + 0.26 * sin(z * 1.771 + d) - 0.48 * vaguada;
    // El sendero sale del barranco por una escalera. La roca se
    // queda debajo de la cimentación y aflora de nuevo tras el rellano.
    const paso = -0.372 + 0.233 * max(0, d - 6.404);
    const bajo = z > 13.72 && z < 22.56 && d < 16.42 ? min(y, paso) : y;
    const remate = smoothstep(d, 12.52, 16.77) * (1 - smoothstep(d, 23, 36)) * vaguada;
    return [x, lerp(bajo, 2.448 + 0.194 * (d - 16), remate), z];
  });
  manto(58, 25, (u, v) => {
    const x = lerp(-34, 41, u), d = v * 52;
    const y = 2.77 + d * 0.32 + 3.5 * sin(x * 0.15 + 0.037 * d) * smoothstep(d, 0, 32);
    return [x, min(y + 0.32 * sin(x + d), 0.985 * (36.35 - x)), -23.8 - d];
  });
  // Lajas junto a la línea del agua, con un diente de lava delante de la cueva.
  for (let j = 0; j < 242; j++) {
    const x = -21.2 + 59.4 * azar();
    const w = 0.36 + 1.27 * azar(), z = linea(CANTIL, x) + (azar() - 0.47) * 2.1;
    pieza(esfera, ['#61504c', '#524546', '#383440', '#3f3c45'][j % 4],
      x, -0.37 + azar() * 0.535, z, w, (1.64 + w) * (x < 24 ? 0.728 : 0.388), w * 0.936,
      -0.3 + 0.6 * azar(), x * 2, 0.6 * azar() - 0.29);
  }
  for (let j = 0; j < 145; j++) {
    const x = 25.71 + azar() * 10.1;
    const z = -26 + 29 * azar();
    if (x < 33.25 && z < 0.55) continue;
    const d = min(1.71, max(0, 35.6 - x));
    pieza(esfera, j % 3 ? '#4c4143' : '#625552', x, -0.433, z, 1.326, 0.717 + d * 1.184, 1.613, x * 0.019, z, 0.19);
  }
  // Vista exterior de la bóveda desde la orilla opuesta.
  const cueva = t.superficie(esfera, t.materiales.basalto, -11.2, 1.49, 25.09, 4.91, 4.31, 2.77, 3.14);
  pieza(esfera, '#241f2b', -11.339, 0.714, 23.441, 3.344, 2.655, 1.37);
  for (let k = 0; k <= 13; k++) {
    const a = PI * k / 13;
    pieza(esfera, k % 3 ? '#584945' : '#62514b', -11.33 + 3.547 * cos(a), 0.319 + 3.26 * sin(a),
      22.968, 1.085, 1.317, 0.953, 0.166, k * 0.76, a);
  }
  const piso = t.superficie(caja, t.materiales.basalto, -11.39, -0.747, 22.769, 7.932, 1.861, 2.24, 2.333);
  hitos.push({ nombre: TAMADUSTE.cueva.nombre, superficies: [cueva, piso] });
  for (const [x, z, ancho] of [[11.7, 30.514, 5.6], [29.342, 22.53, 3.41]]) {
    const y = alturaSur(x, z - linea(CANTIL, x)) + 1.11;
    t.superficie(caja, t.materiales.basalto, x, y / 2, z, ancho + 0.594, y + 0.072, 4.96, 3.61);
    pieza(caja, '#f7e9d9', x, y + 1.004, z, ancho, 2.013, 3.732);
    for (const k of [-1, 0, 1]) pieza(caja, '#4e5353', x + k * ancho / 3.38, y + 1.08, z - 1.891, 0.673, 0.991, 0.084);
    for (const lado of [-1, 1]) pieza(caja, '#b8745a', x, y + 2.248, z + lado * 0.972, ancho + 0.482, 0.257, 2.14, 0.196 * lado);
    // Las casas solitarias descansan sobre un bancal de la ladera.
    pieza(caja, '#d6c6a9', x, y - 0.093, z - 2.43, ancho + 0.791, 0.24, 0.255);
    for (let i = 0; i < 22; i++) {
      const px = x + (azar() - 0.5) * (ancho + 2.15), pz = z - 2.55 - 1.43 * azar();
      const h = min(y - 1.21, alturaSur(px, pz - linea(CANTIL, px)));
      pieza(esfera, i % 3 ? '#69564c' : '#544d45', px, h - 0.431, pz, 1.07, 1.32, 0.951, 0.128, i);
      if (i % 3 === 0)
        pieza(esfera, i % 2 ? '#7a7c43' : '#a59951', px, h + 0.738, pz, 0.623, 0.487, 0.603, 0.45, i);
    }
  }
  // Afloramientos a distintas cotas sobre la veta de roca oscura.
  for (let i = 0; i < 138; i++) {
    const x = -17.5 + 51.3 * azar();
    const d = 0.981 + 11.6 * azar(), z = linea(CANTIL, x) + d;
    if (abs(x + 11.3) < 4.63 && d < 4.44) continue;
    const r = 0.576 + 0.838 * azar();
    pieza(esfera, ['#834f3d', '#564845', '#736147', '#504649'][i % 4],
      x, alturaSur(x, d) - 0.652, z, r, r * 1.19, r * 0.744, d * 0.73, x, 0.378);
  }
  return monte;
}

export function trazarTamaduste(t: Taller): Sitio {
  const hitos: NonNullable<Sitio['hitos']> = [];
  // Bajo el sol de tarde se conserva el contraste de la cantería
  // oscura con las paredes de cal y los tablones del paseo.
  t.materiales.basalto.color.setRGB(0.135, 0.248, 0.438);
  t.materiales.adoquin.color.setRGB(0.487, 0.645, 0.839);
  t.materiales.cal.color.setRGB(1.472, 1.569, 1.67);
  const monte = barrancos(t, hitos);
  paseoDelRio(t, hitos);
  paseoAlto(t, hitos);
  const fachada = casasDelRio(t, hitos);
  // Segunda línea escalonada y las viviendas que flanquean el callejón del este.
  for (const [x, z, w, h, fondo] of [[22.69, -16.81, 6.473, 5.869, 8.737], [31.992, -16.231, 2.811, 6.387, 7.917],
    [-23.439, -27.45, 6.952, 6.23, 5], [-15.131, -27.45, 7.118, 7.113, 5.682],
    [-6.52, -26.112, 6.511, 5.913, 6.938], [3.342, -27.663, 6.147, 6.86, 5.9],
    [16.95, -28.123, 8.33, 5.18, 5.553], [24.747, -27.98, 6.471, 7.65, 5.6]]) {
    t.casa(x, z, w, h, fondo, x < 0 ? '#3d7489' : '#3f7560', CALLE);
  }
  const ola = pleamar(t.escena, [38.588, 20.86], [37.84, 16.69], -0.12);
  return {
    fachadas: [fachada], hitos, recortables: [monte, t.materiales.basalto, t.materiales.cal, t.materiales.adoquin],
    amarres: [[0, 48, 5.5, 0.78], [1, 57, -8.33, 0.665], [2, -19.17, 15.6, -0.44]],
    enSeco: [],
    actualizar(_dt, tiempo, pos, _dialogo, _hablar, reducir) {
      ola(tiempo, reducir, Math.hypot(pos.x - 38.2, pos.z - 18.63));
    },
  };
}

import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { ANDEN, CALLE, BROCAL, ESCALON, PUNTA, SUELOS } from '../sitios/pozo-plano';
import { canteria, type Muros } from '../pena/basaltos';
import { POZO } from '../../data/dialogos';
const { PI, cos, sin, hypot, ceil } = Math;

/** El frente del paseo se pliega sobre la ensenada. En la plataforma
 * baja la escalera gira a la derecha para salvar la última hilada. */
export function paseo(o: Obras, m: Muros) {
  const { t, bloque } = o;
  const { caja, poste } = t.formas;
  const material = new T.MeshStandardMaterial({ map: canteria(t.azar), color: '#a7a5a9', roughness: 0.976 });
  o.recortables.push(material);
  function recinto(x0: number, z0: number, x1: number, z1: number, y: number) {
    t.superficie(caja, material, (x0 + x1) / 2, y - 2.832, (z0 + z1) / 2, x1 - x0, 5.664, z1 - z0, 2.38);
  }
  recinto(-14.65, -8.554, 2.4, -0.79, ANDEN);
  recinto(-14.33, -11.122, -8.428, -8.554, ANDEN);
  recinto(-13.352, -11.945, -9.41, -11.122, ANDEN);
  recinto(6.12, -8.47, 15.51, -4.34, ESCALON);
  recinto(12.13, -4.34, 15.71, -0.248, ESCALON);
  recinto(6.12, -4.34, 6.967, -0.248, ESCALON);
  recinto(9.739, -4.34, 12.13, -3.026, ESCALON);
  recinto(6.947, -3.07, 12.13, -0.248, BROCAL);
  // Patios enlosados. Pequeña cenefa crema en el fondo del pozo.
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 6; j++) {
      bloque(
        i === 0 || i === 9 || j === 0 || j === 5 ? '#edc78d' : (i + j) % 3 ? '#ae6244' : '#c47e52',
        7.266 + i * 0.512,
        BROCAL + 0.005,
        -2.833 + j * 0.467,
        0.503,
        0.023,
        0.458,
      );
    }
  // Las dos líneas de los pretiles siguen la misma altura que la ruta.
  function pared(p: number[][], alto = 0.615, fondo = 0.43, base = 5.56) {
    for (let i = 1; i < p.length; i++) m.muro(p[i - 1], p[i], alto, fondo, false, base);
  }
  const a = ANDEN,
    b = ESCALON;
  pared([
    [-14.192, a, -1.02],
    [-14.192, a, -9.632],
    [-13.124, a, -11.55],
    [-10.112, a, -11.646],
    [-8.697, a, -9.865],
    [-8.714, a, -8.219],
    [-3.61, a, -8.319],
    [1.574, a, -8.293],
    [2.442, a, -7.393],
  ]);
  pared(
    [
      [2.39, a, -7.393],
      [6.128, b, -7.393],
      [7.621, b, -8.095],
      [12.736, b, -8.112],
      [14.79, b, -7.53],
      [15.049, b, -5.641],
      [15.064, b, -2.075],
    ],
    0.614,
  );
  pared(
    [
      [2.39, a, -3.617],
      [6.128, b, -3.617],
      [6.57, b, -3.221],
      [6.57, b, -0.214],
    ],
    0.584,
  );
  pared(
    [
      [2.39, a, -3.617],
      [2.39, a, -0.74],
    ],
    0.624,
    0.61,
  );
  pared(
    [
      [9.877, b, -3.691],
      [11.467, b, -3.691],
      [12.483, b, -2.975],
      [12.483, b, -0.247],
    ],
    0.24,
    0.483,
    1.71,
  );
  pared(
    [
      [6.35, BROCAL, 0.009],
      [12.742, BROCAL, 0.009],
    ],
    0.84,
    0.49,
    3.8,
  );
  for (const x of [-2.646, 2.016]) {
    m.muro([x, a, -1.019], [x, CALLE, 5.25], 0.541, 0.49, false, 5.74);
  }
  for (const [x0, x1] of [
    [-14.584, -2.596],
    [2.036, 6.42],
  ])
    m.muro([x0, a, -0.643], [x1, a, -0.643], 0.595, 0.48, false, 4.6);
  // La cara superior y las marcas de los escalones usan la misma
  // pendiente que las botas. Los listones no añaden peldaños invisibles.
  for (const {
    r: [x0, z0, x1, z1],
    y,
    y2,
    eje,
  } of SUELOS) {
    if (y2 === undefined || y === undefined) continue;
    const lateral = eje === 'x',
      d = lateral ? x1 - x0 : z1 - z0,
      w = (lateral ? z1 - z0 : x1 - x0) + 0.29;
    const centroX = (x0 + x1) * 0.5,
      centroZ = (z0 + z1) * 0.5;
    const giro = Math.atan2(y2 - y, d),
      via = y === PUNTA;
    const n = ceil(d / (via ? 0.841 : 0.365));
    const inclinado = (f: number, grosor: number, h: number, color: string, elevacion = 0) => {
      const u = d * (f - 0.5) + Math.sin(giro) * (h * 0.5);
      t.pieza(
        caja,
        color,
        centroX + (lateral ? u : 0),
        y + f * (y2 - y) - Math.cos(giro) * h * 0.5 + elevacion,
        centroZ + (lateral ? 0 : u),
        lateral ? grosor : w,
        h,
        lateral ? w : grosor,
        lateral ? 0 : -giro,
        0,
        lateral ? giro : 0,
      );
    };
    inclinado(0.5, hypot(d, y2 - y) + 0.018, 0.293, via ? '#514c4c' : '#524a47');
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n;
      if (!via) inclinado(k, (hypot(d, y2 - y) - 0.26) / n, 0.097, i % 2 ? '#8d7f76' : '#827873', 0.004);
      const u = (k - 0.5) * d;
      bloque(
        via ? '#776e68' : i % 3 ? '#b9a998' : '#998878',
        centroX + (lateral ? u : 0),
        y + (y2 - y) * k + 0.008,
        centroZ + (lateral ? 0 : u),
        lateral ? 0.076 : w,
        0.023,
        lateral ? w : via ? 0.023 : 0.076,
      );
      bloque(
        '#464041',
        centroX + (lateral ? u : 0),
        y + (y2 - y) * k - 3.526,
        centroZ + (lateral ? 0 : u),
        lateral ? d / n + 0.003 : w,
        6.637,
        lateral ? w : d / n + 0.003,
      );
    }
    if (via) for (const x of [x0 - 0.42, x1 + 0.42]) m.muro([x, y, z0], [x, y2, z1], 0.467, 0.501, false, 7.666);
  }
  // Asiento anular en el empedrado. Los sectores de tosca rompen el borde.
  const x = -3.497,
    z = -4.681;
  o.tocar(POZO.callaos.nombre, '#645148', x, a + 0.183, z, 2.35, 0.352, 2.35, poste);
  t.pieza(poste, '#927054', x, a + 0.34, z, 1.98, 0.08, 1.98);
  for (let i = 0; i < 16; i++) {
    const ang = (i * PI) / 8;
    t.pieza(
      caja,
      i % 3 ? '#c29778' : '#966f55',
      x + cos(ang) * 1.183,
      a + 0.372,
      z + sin(ang) * 1.183,
      0.305,
      0.133,
      0.46,
      0,
      -ang,
      0,
    );
  }
  // Hito de la punta encajado en el pretil y banco de madera a sotavento.
  o.tocar(POZO.gorames.nombre, '#50423b', -11.35, a + 0.48, -11.769, 2.159, 0.712, 0.503);
  for (const x of [-11.975, -10.645]) bloque('#584339', x, a + 0.235, -11.145, 0.268, 0.417, 0.312);
  for (const z of [-11.311, -11.086]) bloque('#c28545', -11.31, a + 0.456, z, 1.941, 0.112, 0.206);
  // Posadero sobre el remate de piedra de Los Gorames.
  t.pieza(poste, '#694531', -11.758, a + 0.986, -11.769, 0.247, 0.411, 0.247);
  t.pieza(poste, '#b57547', -11.758, a + 1.191, -11.769, 0.293, 0.066, 0.293);
  // La calle termina en la lengua de lava junto a Los Palos.
  t.pieza(poste, '#573f34', 39.061, PUNTA + 0.367, -5.33, 0.319, 0.713, 0.319);
  t.pieza(poste, '#b57547', 39.061, PUNTA + 0.703, -5.33, 0.373, 0.062, 0.373);
  recinto(38.85, -7.594, 46.247, -2.251, PUNTA);
  pared(
    [
      [39.046, PUNTA, -2.38],
      [39.071, PUNTA, -6.892],
      [40.46, PUNTA, -7.25],
      [45.748, PUNTA, -7.134],
      [45.798, PUNTA, -2.255],
    ],
    0.398,
    0.409,
    4.82,
  );
}

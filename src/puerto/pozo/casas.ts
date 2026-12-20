import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from '../pena/basaltos';
import { CALLE, PUNTA } from '../sitios/pozo-plano';
import { FONDA, POZO, PASEO_POZO } from '../../data/dialogos';
const { PI, cos, sin } = Math;

/** En la orilla este alternan la cal, las piedras a la vista y las
 * casas de azotea. Las fachadas dan al norte, en dirección al mar. */
export function casas(o: Obras, m: Muros) {
  const { t, cal, bloque, tejado } = o;
  const {
    pieza,
    formas: { esfera, caja, poste },
    azar,
  } = t;
  const y = CALLE;
  function ventana(x: number, z: number, alto: number, c: string, reja = false) {
    bloque(c, x, alto, z, 1.128, 1.209, 0.128);
    bloque('#fff4d7', x, alto, z - 0.068, 0.922, 1.046, 0.091);
    t.ventanas.push([x, alto, z - 0.115, 0.761, 0.896, 0.056]);
    bloque('#fffbe5', x, alto, z - 0.152, 0.062, 0.969, 0.031);
    bloque('#fffbe5', x, alto, z - 0.157, 0.852, 0.05, 0.042);
    bloque('#f2d5a5', x, alto - 0.588, z - 0.131, 1.168, 0.087, 0.249);
    if (reja) for (let k = -2; k <= 2; k++) bloque('#36333c', x + k * 0.184, alto, z - 0.193, 0.036, 1.053, 0.035);
  }
  function puerta(x: number, z: number, color: string) {
    bloque('#6b442d', x, y + 1.068, z, 1.025, 2.104, 0.13);
    for (const s of [-1, 1]) {
      bloque(color, x + s * 0.212, y + 1.041, z - 0.094, 0.408, 1.987, 0.071);
      for (let i = 0; i < 3; i++)
        bloque('#352e35', x + s * 0.212, y + 1.123 + i * 0.289, z - 0.154, 0.296, 0.238, 0.052);
      for (let i = 0; i < 2; i++)
        bloque('#594433', x + s * 0.212, y + 0.316 + i * 0.419, z - 0.157, 0.286, 0.311, 0.063);
    }
    pieza(esfera, '#f5bb48', x + 0.087, y + 0.913, z - 0.226, 0.058, 0.061, 0.061);
  }
  // La construcción alta detrás de la antigua casa de baños conserva
  // sólo algunos paños de cal y el arranque de la escalera exterior.
  cal(9.049, y + 2.34, 17.521, 11.917, 4.687, 3.319, '#e1d4b8');
  cal(13.962, y + 2.894, 13.955, 2.72, 5.824, 5.016, '#dbd0b9');
  bloque('#55423b', 13.962, y + 5.967, 13.955, 2.738, 0.329, 5.036);
  bloque('#514237', 14.917, y + 6.361, 12.808, 0.827, 0.651, 2.71);
  for (const a of [5.297, 7.82, 10.519]) ventana(a, 15.791, y + 3.786, '#51759b');
  for (const a of [1.71, 4.134]) ventana(13.97, 11.442, y + a, '#746049');
  for (let i = 0; i < 9; i++) bloque('#9b8970', 10.208 + i * 0.283, y + 3.987 + i * 0.161, 15.257, 0.38, 0.182, 0.883);
  const nombre = POZO.rosa.nombre;
  o.tocar(nombre, '#ded1b2', 8.505, y + 1.643, 14.861, 7.448, 3.282, 4.31);
  bloque('#964531', 8.506, y + 0.493, 14.847, 7.506, 0.996, 4.412);
  // Pintura saltada por el salitre en el zócalo y la fachada.
  for (let i = 0; i < 163; i++) {
    const cerco = i > 100;
    const a = cerco ? 12.607 + 2.58 * azar() : 4.846 + 7.349 * azar();
    const h = cerco ? 4.969 : 2.041;
    pieza(
      esfera,
      i % 3 ? '#ae9b85' : '#8c7d72',
      a,
      y + 1.09 + h * azar(),
      cerco ? 11.432 : 12.705,
      0.034 + azar() * 0.133,
      0.021 + azar() * 0.095,
      0.014,
      0,
      0,
      i,
    );
  }
  for (const a of [6.087, 8.489, 10.861]) ventana(a, 12.655, y + 1.809, '#893e31');
  tejado(8.523, y + 3.342, 14.862, 7.997, 4.876, 1.32, true, '#edd097', nombre);
  for (const h of [1.241, 2.423]) bloque('#903a27', 4.737, y + 1.604, 12.365 + h, 0.139, 3.166, 0.164);
  for (const s of [-1, 1])
    o.barra('#80372b', [4.534, y + 3.296, 14.862 + s * 2.412], [4.534, y + 4.659, 14.862], 0.165);
  o.rotulo(nombre, PASEO_POZO.rosa, 4.489, y + 3.576, 14.862, 3.469, 0.562, '#342c29', '#ddcfa9', -PI / 2);
  // Cobertizo bajo, hueco entablado y puerta de listones verde junto al patio.
  cal(3.836, y + 1.368, 14.811, 2.038, 2.774, 2.378, '#dbcca8');
  bloque('#935437', 3.792, y + 2.779, 14.816, 2.196, 0.126, 2.68);
  bloque('#352e2e', 2.769, y + 1.058, 14.841, 0.126, 2.117, 1.177);
  for (let i = 0; i < 4; i++)
    pieza(caja, '#8b745a', 2.686, y + 0.53 + i * 0.376, 14.854, 0.097, 0.192, 1.268, 0.091 * sin(i * 3.13 + 0.47));
  m.muro([0.942, y, 11.746], [1.451, y, 11.746], 0.662, 0.284);
  m.muro([2.765, y, 11.746], [3.42, y, 11.746], 0.662, 0.284);
  m.muro([0.942, y, 11.746], [0.942, y, 18.614], 0.658, 0.277);
  for (let i = 0; i < 8; i++) bloque('#3e8973', 1.597 + 0.141 * i, y + 0.632, 11.481, 0.097, 1.256, 0.069);
  bloque('#438974', 2.089, y + 1.24, 11.47, 1.201, 0.067, 0.095);
  o.tocar(FONDA.acceso, '#33684e', 2.089, y + .613, 11.487, 1.19, 1.217, .085);
  bloque('#305747', 2.089,y+.199,11.418,1.193,.113,.079);
  for (const a of [1.397,2.786]){
    bloque('#bb663c',a,y+1.178,11.547,.18,2.396,.222);
    bloque('#ffd694',a,y+2.033,11.551,.265,.123,.306);
    bloque('#a75733',a,y+1.189,12.784,.143,2.367,2.391);
  }
  o.rotulo(FONDA.acceso,FONDA.rotulo,2.089,y+2.002,11.367,1.39,.355,'#fff6d6','#235a46',PI);
  bloque('#775035',2.089,y+2.323,11.597,1.921,.113,.806);
  for(let i=0;i<9;i++){
    pieza(poste,i%2?'#b95636':'#d27338',1.25+.209*i,y+2.376,11.558,.188,.84,.194,PI/2-.138);
  }
  pieza(esfera,'#f1ae3b',2.53,y+.851,11.359,.085,.081,.099);

  // Primer frente de lava, seguido del arco de piedra en la cal.
  m.muro([18.542, y, 11.536], [22.981, y, 11.536], 3.249, 0.724);
  for (const s of [18.929, 22.871]) m.muro([s, y, 11.316], [s, y, 15.77], 3.191, 0.741);
  tejado(20.799, y + 3.427, 13.298, 5.063, 4.812, 0.747, true);
  ventana(19.397, 11.121, y + 1.66, '#985f43', true);
  puerta(20.833, 11.123, '#744020');
  ventana(22.198, 11.121, y + 1.714, '#824729', true);
  o.tocar(POZO.arco.nombre, '#fff6df', 24.95, y + 1.637, 13.106, 3.411, 3.264, 4.136);
  bloque('#efe5c8', 24.914, y + 3.317, 13.128, 3.541, 0.132, 4.169);
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 6; i++) {
      const p = 23.571 + 0.54 * i + (azar() - 0.5) * 0.213,
        h = 0.225 + 0.444 * j;
      if (p > 24.368 && h < 2.441 && p < 26.281) continue;
      pieza(
        esfera,
        j % 3 ? '#463f40' : '#352f39',
        p,
        y + h,
        11.031,
        0.163 + 0.064 * azar(),
        0.094 + 0.071 * azar(),
        0.059,
        0,
        0,
        1.09 * azar() - 0.496,
      );
    }
  pieza(poste, '#6c4a31', 25.351, y + 2.028, 10.979, 1.021, 0.151, 1.021, PI / 2);
  puerta(25.351, 10.936, '#77503a');
  for (let j = 0; j < 9; j++) {
    const a = (PI * (j + 0.5)) / 9;
    pieza(caja, '#fff4d9', 25.351 + 0.588 * cos(a), y + 1.986 + 0.586 * sin(a), 10.882, 0.202, 0.149, 0.213, 0, 0, a);
  }
  o.rotulo(POZO.arco.nombre, PASEO_POZO.cal, 25.351, y + 2.947, 10.939, 1.811, 0.551, '#302b32', '#fff4dc', PI);

  // Una esquina de cantos oscuros, dos casas entre medianeras y una
  // última ventana blanca antes del codo que baja hacia la punta.
  for (const [x, w, h, color] of [
    [31.215, 2.988, 3.319, '#407fa3'],
    [33.884, 2.356, 3.019, '#f8eaca'],
    [36.243, 2.36, 3.141, '#e28e6c'],
  ] as const) {
    cal(x, y + h / 2, 13.412, w, h, 4.804, color);
    bloque('#c8ab88', x, y + h, 13.419, w + 0.057, 0.137, 4.964);
    bloque('#88624c', x, y + 0.206, 10.979, w, 0.38, 0.089);
  }
  for (let i = 0; i < 8; i++) {
    const h = y + 0.192 + 0.393 * i;
    bloque(i % 2 ? '#845134' : '#775746', 29.87, h, 11.044, i % 2 ? 0.354 : 0.49, 0.377, 0.206);
  }
  puerta(30.718, 10.974, '#375c65');
  ventana(32.023, 10.991, y + 1.609, '#704234', true);
  puerta(33.948, 10.91, '#b89162');
  ventana(36.255, 10.967, y + 1.617, '#b1503d');
  for (let i = 0; i < 5; i++) {
    const a = 35.426 + i * 0.449;
    pieza(poste, i % 2 ? '#8b3e20' : '#d36231', a, y + 0.194, 10.604, 0.369, 0.376, 0.369);
    pieza(poste, '#e78a56', a, y + 0.369, 10.604, 0.426, 0.09, 0.426);
    for (let j = 0; j < 5; j++) {
      const x = a + 0.109 * cos(j * 2.514),
        z = 10.602 + 0.102 * sin(j * 2.514),
        h = 0.152 + 0.168 * azar();
      pieza(
        esfera,
        j % 2 ? '#679845' : '#507936',
        x,
        y + 0.457,
        z,
        0.124,
        h,
        0.123,
        -0.451 * cos(j * 2.514),
        0,
        -0.58 * sin(j * 2.514),
      );
      if (j % 2) pieza(esfera, i % 3 ? '#fb5151' : '#ffb420', x, y + 0.475 + h, z, 0.069, 0.061, 0.071);
    }
  }
  m.muro([37.422, y, 11.402], [40.11, y, 11.402], 3.426, 0.766);
  m.muro([39.705, y, 11.264], [39.705, y, 15.781], 3.329, 0.792);
  m.muro([37.448, y, 15.44], [40.101, y, 15.44], 3.329, 0.774);
  bloque('#e1caa7', 38.776, y + 3.379, 13.416, 2.849, 0.206, 4.931);
  for (const a of [38.21, 39.329]) ventana(a, 10.995, y + 1.697, '#fff3de');
  // Segunda fila y pequeños patios abiertos con murete a media altura.
  for (const [x, z, w, h, color, teja] of [
    [20.411, 17.526, 3.713, 2.431, '#b99973', true],
    [25.021, 17.456, 3.317, 3.407, '#fff2dc', false],
    [32.329, 17.522, 5.104, 3.814, '#f0cfad', false],
    [38.687, 17.596, 2.797, 2.954, '#f3d9ac', true],
    [16.339, 25.398, 5.212, 3.056, '#f2d89b', true],
    [21.645, 25.286, 5.295, 3.661, '#f3eee1', false],
    [27.388, 25.295, 3.989, 2.991, '#d7ad99', true],
    [35.381, 25.452, 6.351, 2.827, '#ffe2ce', true],
    [-0.339, 27.578, 8.666, 5.807, '#f7ecd7', true],
  ] as const) {
    cal(x, y + h / 2, z, w, h, 3.148, color);
    if (teja) tejado(x, y + h, z, w + 0.317, 3.595, 0.89);
    else bloque('#886e5c', x, y + h, z, w + 0.188, 0.168, 3.341);
    bloque('#624134', x, y + 1.048, z - 1.597, 0.939, 2.079, 0.113);
    if (w > 3.417) for (const a of [-1, 1]) ventana(x + a * w * 0.31, z - 1.594, y + 1.547, '#75614e');
    if (h > 4.91) for (let i = -1; i <= 1; i++) ventana(x + i * 2.712, z - 1.594, y + 4.331, '#579596');
    if (z < 20) {
      bloque('#567367', x, y + 1.494, z + 1.63, 1.321, 1.187, 0.13);
      t.ventanas.push([x, y + 1.494, z + 1.698, 1.163, 1.021, 0.067]);
      bloque('#ffd7a3', x, y + 1.494, z + 1.762, 0.078, 1.04, 0.074);
    }
  }
  for (const x of [22.827, 36.082]) m.muro([x - 1.19, y, 19.025], [x + 1.234, y, 19.025], 0.763, 0.411);
  // Casita en el malpaís. El costado blanco se ve desde la plaza baja.
  const k = PUNTA;
  o.tocar(POZO.palos.nombre, '#fffae8', 42.705, k + 1.446, -10.217, 5.23, 2.912, 4.21);
  bloque('#a9957b', 42.705, k + 2.911, -10.212, 5.392, 0.196, 4.378);
  bloque('#eadcb8', 42.688, k + 0.302, -8.126, 5.299, 0.636, 0.117);
  bloque('#655443', 42.205, k + 1.017, -8.028, 1.259, 2.055, 0.168);
  for (let i = 0; i < 6; i++) bloque('#487578', 41.771 + 0.174 * i, k + 1.023, -7.922, 0.159, 1.918, 0.05);
  for (const a of [40.946, 44.063]) {
    bloque('#b59873', a, k + 1.633, -8.044, 1.137, 1.211, 0.159);
    bloque('#345053', a, k + 1.633, -7.964, 0.921, 1.033, 0.061);
    bloque('#e7c384', a, k + 1.633, -7.924, 0.069, 1.027, 0.058);
  }
  for (const b of [-9.299, -11.157]) {
    bloque('#9e744f', 40.062, k + 1.589, b, 0.12, 1.196, 1.142);
    bloque('#375555', 39.994, k + 1.58, b, 0.087, 1.012, 0.979);
  }
  bloque('#fff4ca', 44.719, k + 3.244, -11.64, 0.558, 0.675, 0.578);
  bloque('#ba6948', 44.719, k + 3.617, -11.64, 0.641, 0.14, 0.654);
}

export function lavaderos(o: Obras, m: Muros) {
  const {
    pieza,
    formas: { esfera, caja, poste },
    azar,
  } = o.t;
  const { bloque } = o;
  const y = CALLE;
  // El horno exento y las pocetas evocan las instalaciones que se
  // documentaron junto al pozo. La boca del horno mira a la calle.
  const x = 17.521,
    z = 2.247;
  o.tocar(POZO.horno.nombre, '#645147', x, y + 0.415, z, 2.113, 0.817, 2.048);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 5; j++) {
      const a = 0.413 * (j - 2),
        b = 0.147 + 0.258 * i;
      for (const s of [-1, 1]) {
        const color = (i + j) % 3 ? '#75614f' : '#8c7358';
        pieza(esfera, color, x + a, y + b, z + s * 1.013, 0.296, 0.165, 0.132, 0, 0.264 * i);
        pieza(esfera, color, x + s * 1.033, y + b, z + a, 0.114, 0.166, 0.275, 0, 0.123 * j);
      }
    }
  bloque('#cfa271', x, y + 0.831, z, 2.223, 0.116, 2.19);
  o.tocar(POZO.horno.nombre, '#79503a', x, y + 0.914, z, 1.131, 0.986, 1.093, esfera);
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4,
      h = i / 64,
      d = 1.107 * Math.sqrt(1 - h * h);
    if (h < 0.652 && d * sin(a) > 0.63 && Math.abs(d * cos(a)) < 0.575) continue;
    pieza(
      esfera,
      i % 4 ? '#654a40' : '#826047',
      x + d * cos(a),
      y + 0.919 + h,
      z + d * sin(a),
      0.265,
      0.184,
      0.236,
      0,
      -a,
    );
  }
  bloque('#251e23', x, y + 1.026, z + 1.082, 0.648, 0.302, 0.141);
  pieza(poste, '#241e21', x, y + 1.172, z + 1.093, 0.651, 0.151, 0.651, PI / 2);
  for (let i = 0; i < 7; i++) {
    const a = (PI * (i + 0.5)) / 7;
    pieza(
      caja,
      i % 2 ? '#e1aa6c' : '#d4955d',
      x + cos(a) * 0.447,
      y + 1.148 + sin(a) * 0.472,
      z + 1.081,
      0.236,
      0.253,
      0.251,
      0,
      0,
      a,
    );
  }
  for (const s of [-1, 1]) bloque('#d59964', x + s * 0.441, y + 1.036, z + 1.078, 0.227, 0.294, 0.249);
  // Seis pilas con laja inclinada y un hueco tras el paredón.
  m.muro([19.192, y, 1.379], [25.307, y, 1.379], 1.193, 0.582, false, 4.19);
  for (const a of [19.423, 25.076]) m.muro([a, y, 1.371], [a, y, 3.572], 0.715, 0.437, false, 4.19);
  bloque('#976f51', 22.331, y + 1.377, 1.389, 1.026, 0.321, 0.581);
  o.tocar(POZO.pocetas.nombre, '#392f32', 22.331, y + 1.219, 1.654, 0.697, 0.294, 0.126);
  // El canto entre las batideras recoge también el toque en su parte alta.
  const canto = o.tocar(POZO.pocetas.nombre, '#464148', 22.345, y + 0.596, 3.369, 4.875, 0.091, 0.772);
  canto.rotation.x = -0.335;
  o.tocar(POZO.pocetas.nombre, '#797674', 22.345, y + 0.196, 2.748, 5.071, 0.41, 1.479);
  for (let i = 0; i < 6; i++) {
    const a = 20.252 + i * 0.837;
    bloque('#698d8d', a, y + 0.427, 2.61, 0.737, 0.081, 0.922);
    bloque('#967f69', a, y + 0.493, 2.101, 0.868, 0.237, 0.157);
    bloque('#978674', a, y + 0.463, 3.319, 0.838, 0.214, 0.253);
    pieza(caja, i % 2 ? '#4c4542' : '#635751', a, y + 0.649, 3.366, 0.678, 0.116, 0.807, -0.335);
    for (let j = 0; j < 4; j++)
      bloque('#b6dadd', a - 0.224 + azar() * 0.421, y + 0.477, 2.324 + azar() * 0.479, 0.166, 0.008, 0.024);
  }
  for (let j = 0; j < 7; j++) bloque('#998571', 19.837 + j * 0.837, y + 0.496, 2.747, 0.106, 0.236, 1.341);
}

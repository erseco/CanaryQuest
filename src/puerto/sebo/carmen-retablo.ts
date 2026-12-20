import * as T from 'three';
import { PIEZAS_CARMEN } from './carmen-plano';
import { cal, vino, roble, miel, dorado, bronce } from './carmen-obra';
import type { TallerIglesia } from '../taller-iglesia';

const { PI, cos, sin } = Math;
const hierro = '#3b4042',
  brillo = '#899599',
  cuerda = '#e0bc79',
  laton = '#c0822e';

export function retablo(o: TallerIglesia, sala: T.Group) {
  const { p, palo, reunir, aro, poste, vaso, elipse, cubo, bola } = o;
  const blancos = PIEZAS_CARMEN.map(() => {
    const parte = new T.Group();
    sala.add(parte);
    return parte;
  });

  // Pie del atril y rueda de madera. Los cabos de los radios sobresalen.
  const { cx: x, cy: y, cz: z } = PIEZAS_CARMEN[0];
  p(vino, x, 0.432, z - 0.054, 0.971, 0.117, 0.852);
  p(miel, x, 0.515, z - 0.054, 0.797, 0.083, 0.696);
  p(roble, x, 1.329, z - 0.217, 0.193, 1.659, 0.268, poste);
  p(vino, x, 2.218, z - 0.183, 0.971, 0.116, 0.742, cubo, 0.309);
  p(miel, x, 2.177, z + 0.119, 0.995, 0.103, 0.071, cubo, 0.309);
  for (const l of [-1, 1]) {
    p('#ba6349', x + 0.181 * l, 2.31, z - 0.191, 0.373, 0.049, 0.46, cubo, 0.289, 0, l * 0.132);
    p('#fff4cf', x + 0.181 * l, 2.34, z - 0.191, 0.344, 0.046, 0.414, cubo, 0.289, 0, l * 0.132);
  }
  p(vino, x, y, z, 1.235, 1.235, 2.274, aro);
  p(miel, x, y, z + 0.055, 1.282, 1.282, 0.632, aro);
  for (let k = 0; k < 8; k++) {
    const a = (PI * k) / 4,
      dx = cos(a),
      dy = sin(a);
    palo(roble, [x, y, z], [x + 0.827 * dx, y + 0.827 * dy, z], 0.081);
    p(dorado, x + 0.584 * dx, y + 0.584 * dy, z + 0.046, 0.085, 0.085, 0.076, bola);
    p(vino, x + 0.763 * dx, y + 0.763 * dy, z, 0.126, 0.31, 0.099, elipse, 0, 0, a - PI / 2);
  }
  p(bronce, x, y, z, 0.324, 0.217, 0.324, poste, PI / 2);
  p(miel, x, y, z + 0.136, 0.266, 0.065, 0.266, poste, PI / 2);
  p(dorado, x, y, z + 0.182, 0.142, 0.077, 0.142, poste, PI / 2);
  reunir(blancos[0]);

  // Dos brazos de hierro forjado bajo el tablero de la mesa.
  const az = PIEZAS_CARMEN[1].cz;
  p(vino, 0, 0.448, az, 1.724, 0.086, 0.694);
  p(hierro, 0, 0.986, az, 0.155, 1.097, 0.142);
  p(hierro, 0, 0.709, az, 0.957, 0.129, 0.131);
  p(brillo, 0, 0.76, az, 0.965, 0.026, 0.148);
  p(hierro, 0, 1.368, az, 0.42, 0.42, 1.64, aro);
  p(brillo, 0, 1.368, az + 0.04, 0.43, 0.43, 0.394, aro);
  for (const l of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const a = i / 9,
        b = (i + 1) / 9;
      palo(hierro, [l * a * 1.14, 0.523 + 0.714 * a * a, az], [l * b * 1.14, 0.523 + 0.714 * b * b, az], 0.157);
      palo(
        brillo,
        [l * a * 1.14, 0.563 + 0.714 * a * a, az + 0.067],
        [l * b * 1.14, 0.563 + 0.714 * b * b, az + 0.067],
        0.026,
      );
    }
    p(hierro, 1.142 * l, 1.268, az, 0.316, 0.48, 0.167, bola, 0, 0, -l * 0.539);
    p(dorado, 1.169 * l, 1.429, az, 0.181, 0.118, 0.185, poste);
  }
  p(vino, 0, 1.501, az, 2.917, 0.117, 1.127);
  p(roble, 0, 1.552, az, 2.993, 0.068, 1.171);
  p(cal, 0, 1.606, az, 3.027, 0.049, 1.231);
  p('#fff9ec', 0, 1.472, az + 0.598, 3.046, 0.241, 0.052);
  p(dorado, 0, 1.391, az + 0.631, 3.029, 0.026, 0.016);
  for (let k = -13; k <= 13; k++) {
    p('#fff2d6', k * 0.11, 1.323, az + 0.617, 0.121, 0.113, 0.047, bola);
  }
  for (let k = -1; k <= 1; k++) {
    p(dorado, k, 1.513, az + 0.634, 0.031, 0.139, 0.014);
    p(dorado, k, 1.539, az + 0.636, 0.105, 0.032, 0.011);
  }
  reunir(blancos[1]);

  // Gran red tendida del caballete a ambas paredes. El seno cuelga en
  // el centro y las dos familias de hilos abren mallas en rombo.
  function nudo(u: number, v: number): [number, number, number] {
    const x = u * (3.681 - v * 0.639);
    const borde = Math.abs(u);
    return [
      x,
      5.165 - 0.467 * borde + 0.314 * borde ** 4 - v * (2.84 - 0.749 * borde),
      -8.207 + 0.231 * v + 0.023 * sin(u * 16 + v * 6),
    ];
  }
  for (let i = -16; i <= 16; i++)
    for (let j = 0; j < 12; j++) {
      const u = i / 16,
        v = j / 12;
      if ((i + j) % 2 === 0)
        for (const l of [-1, 1]) {
          if (Math.abs(i + l) <= 16) palo('#ab8554', nudo(u, v), nudo((i + l) / 16, (j + 1) / 12), 0.018);
        }
      if (i < 16 && (j === 0 || j === 11))
        palo(cuerda, nudo(u, j === 0 ? 0 : 1), nudo((i + 1) / 16, j === 0 ? 0 : 1), 0.064);
    }
  for (let j = -8; j <= 8; j++) {
    const q = nudo(j / 8, 0);
    p(j % 2 ? '#bd7842' : '#dfaa62', q[0], q[1], q[2], 0.134, 0.197, 0.133, elipse, 0, 0, j * 0.57);
  }
  // Tablas curvadas por tramos. La borda sube hacia la proa.
  const fondo = -7.583;
  function cuaderna(t: number, h: number): [number, number, number] {
    return [t * (2.018 + 0.432 * h), 1.409 + h * 0.758 + 0.37 * t ** 4, fondo + 0.195 * h - 0.407 * t * t];
  }
  for (let j = 0; j < 6; j++)
    for (let i = -12; i < 12; i++) {
      const a = cuaderna(i / 12, j / 5),
        b = cuaderna((i + 1) / 12, j / 5);
      palo([vino, roble, '#c7814b', '#b86a36', vino, miel][j], a, b, j === 5 ? 0.184 : 0.217, cubo);
    }
  p(vino, 0, 1.365, fondo - 0.091, 3.716, 0.177, 0.639);
  p('#915337', 0, 1.172, fondo - 0.124, 2.375, 0.335, 0.768);
  p(roble, 0, 2.112, fondo - 0.231, 4.282, 0.143, 0.777);
  for (const l of [-1, 1]) {
    palo('#723924', [l * 1.979, 1.722, fondo - 0.316], [l * 2.559, 2.692, fondo - 0.181], 0.171, cubo);
    p(bronce, l * 2.475, 2.533, fondo - 0.187, 0.209, 0.079, 0.239);
  }
  // Sagrario, imágenes y flores. Todas las tallas se modelan aquí.
  p(bronce, 0, 2.566, fondo - 0.163, 0.761, 0.767, 0.495);
  p(dorado, 0, 2.932, fondo - 0.163, 0.857, 0.107, 0.527);
  p('#e8b54c', 0, 2.552, fondo + 0.096, 0.519, 0.539, 0.061);
  p('#fff2bd', 0, 2.557, fondo + 0.134, 0.214, 0.214, 0.054, poste, PI / 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    p('#ffe79f', 0.163 * cos(a), 2.557 + 0.163 * sin(a), fondo + 0.138, 0.023, 0.139, 0.025, cubo, 0, 0, a + PI / 2);
  }
  const cobrizo = '#cb8c59',
    caoba = '#602f22',
    perla = '#fff1ce';
  const cruz = -1.161,
    zC = -7.733;
  p(laton, cruz, 3.966, zC - 0.01, 0.731, 0.731, 1.321, aro);
  p(caoba, cruz, 3.319, zC, 0.171, 2.496, 0.158);
  p(vino, cruz, 3.982, zC, 1.827, 0.177, 0.163);
  p(perla, cruz, 4.399, zC + 0.094, 0.363, 0.152, 0.04, cubo, 0, 0, 0.063);
  p(cobrizo, cruz, 3.538, zC + 0.163, 0.411, 0.814, 0.262, elipse, 0, 0, -0.038);
  p(caoba, cruz - 0.054, 3.934, zC + 0.142, 0.445, 0.529, 0.36, elipse, 0, 0, 0.239);
  p(cobrizo, cruz - 0.057, 3.903, zC + 0.261, 0.319, 0.344, 0.248, elipse, 0, 0, 0.254);
  p(caoba, cruz - 0.037, 3.775, zC + 0.31, 0.251, 0.173, 0.124, elipse, 0, 0, 0.25);
  for (const s of [-1, 1])
    p(caoba, cruz - 0.064 + s * 0.066, 3.909 + s * 0.015, zC + 0.369, 0.069, 0.023, 0.025, elipse, 0, 0, 0.26);
  p(perla, cruz, 3.195, zC + 0.173, 0.489, 0.359, 0.315, vaso, 0, 0, 0.071);
  for (const l of [-1, 1]) {
    palo(cobrizo, [cruz + 0.117 * l, 3.755, zC + 0.132], [cruz + 0.78 * l, 3.969, zC + 0.13], 0.108);
    p(cobrizo, cruz + 0.79 * l, 3.97, zC + 0.121, 0.138, 0.136, 0.092, bola);
    palo(cobrizo, [cruz + 0.128 * l, 3.069, zC + 0.124], [cruz - 0.048, 2.424, zC + 0.188], 0.116);
    p(cobrizo, cruz - 0.041 + 0.051 * l, 2.431, zC + 0.221, 0.11, 0.09, 0.19, elipse);
  }
  const vx = 1.177,
    vz = -7.678;
  p(bronce, vx, 2.319, vz, 0.782, 0.221, 0.617, poste);
  p('#66412b', vx, 2.954, vz, 0.668, 1.29, 0.551, vaso);
  p(perla, vx, 3.037, vz - 0.105, 1.122, 1.479, 0.724, vaso);
  p('#a26935', vx, 3.075, vz + 0.202, 0.496, 1.315, 0.266, vaso);
  p('#e2b663', vx, 2.445, vz + 0.025, 1.192, 0.076, 0.756, poste);
  for (const l of [-1, 1]) {
    palo('#f1c15f', [vx + l * 0.174, 3.649, vz + 0.252], [vx + l * 0.354, 2.456, vz + 0.295], 0.061);
    p('#fff4d6', vx + l * 0.154, 3.88, vz - 0.012, 0.369, 0.69, 0.512, elipse, 0, 0, l * 0.265);
  }
  p(caoba, vx, 3.961, vz + 0.115, 0.478, 0.598, 0.444, elipse);
  p('#e6a76c', vx - 0.022, 3.948, vz + 0.231, 0.362, 0.443, 0.324, elipse);
  for (const s of [-1, 1]) {
    p('#482924', vx - 0.022 + s * 0.072, 3.961, vz + 0.376, 0.041, 0.064, 0.038, elipse);
    p('#482924', vx - 0.252 + s * 0.051, 3.718, vz + 0.48, 0.027, 0.039, 0.023, elipse);
    p(caoba, vx + s * 0.141, 4.089, vz + 0.323, 0.128, 0.173, 0.103, elipse, 0, 0, 0.48 * s);
    p(laton, vx + s * 0.108, 3.056, vz + 0.33, 0.031, 0.915, 0.069, cubo, 0, 0, 0.105 * s);
  }
  p('#c55c43', vx - 0.022, 3.864, vz + 0.375, 0.059, 0.022, 0.021, elipse);
  p(dorado, vx, 4.209, vz + 0.173, 0.423, 0.216, 0.423, poste);
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    p(dorado, vx + 0.169 * cos(a), 4.356, vz + 0.158 + 0.182 * sin(a), 0.108, 0.215, 0.112, bola);
  }
  p(dorado, vx, 4.013, vz - 0.19, 1.263, 1.263, 0.751, aro);
  for (let i = 0; i < 13; i++) {
    const a = (PI * i) / 12;
    p('#ecb946', vx + 0.616 * cos(a), 4.013 + 0.616 * sin(a), vz - 0.191, 0.118, 0.123, 0.082, bola);
  }
  p(perla, vx - 0.309, 3.485, vz + 0.348, 0.346, 0.413, 0.264, vaso, 0, 0, -0.264);
  p('#dda368', vx - 0.252, 3.713, vz + 0.384, 0.254, 0.289, 0.211, elipse);
  p(dorado, vx - 0.248, 3.872, vz + 0.352, 0.237, 0.124, 0.23, poste);
  p(perla, vx + 0.27, 3.459, vz + 0.295, 0.193, 0.458, 0.27, elipse, 0, 0, -0.789);
  p('#e5a56a', vx + 0.184, 3.332, vz + 0.451, 0.144, 0.139, 0.129, bola);
  for (const l of [-1, 1]) {
    const x = l * 1.858;
    p(dorado, x, 2.427, fondo - 0.109, 0.262, 0.312, 0.221, vaso);
    for (let j = 0; j < 12; j++) {
      const a = j * 2.39,
        y = 2.616 + (0.29 * (j % 3)) / 2,
        u = x + 0.221 * cos(a),
        w = fondo - 0.083 + 0.143 * sin(a * 3.1);
      palo('#4e8d53', [x, 2.497, fondo - 0.109], [u, y, w], 0.037);
      p(j % 3 === 0 ? perla : l > 0 ? '#ffcd49' : '#e04535', u, y, w, 0.16, 0.154, 0.173, bola);
    }
  }
  reunir(blancos[2]);

  // Pila de piedra volcánica. Los nervios divergen desde la charnela.
  const pila = PIEZAS_CARMEN[3],
    sx = pila.cx,
    sz = pila.cz;
  const lava = '#705d55',
    ceniza = '#a28c78';
  p(lava, sx, 0.443, sz, 0.852, 0.118, 0.749, poste);
  p(ceniza, sx, 0.528, sz, 0.632, 0.064, 0.522, poste);
  p(lava, sx, 0.865, sz, 0.397, 0.659, 0.427, vaso);
  p(ceniza, sx, 1.142, sz, 0.513, 0.137, 0.487, poste);
  concha(o, sx, sz);
  reunir(blancos[3]);

  // Remos que sostienen la vela y dos candeleros tallados en forma de pez.
  const mechas: T.Vector3[] = [];
  function cirio(x: number, y: number, z: number, alto: number) {
    p(bronce, x, y, z, 0.281, 0.084, 0.269, poste);
    p(dorado, x, y + 0.05, z, 0.337, 0.063, 0.331, poste);
    p('#fff2c3', x, y + 0.047 + alto / 2, z, 0.165, alto, 0.165, poste);
    p(caoba, x, y + 0.098 + alto, z, 0.039, 0.131, 0.039, poste);
    mechas.push(new T.Vector3(x, y + 0.166 + alto, z));
  }
  for (const s of [-1, 1]) {
    palo(vino, [-3.708 - s * 0.295, 0.415, -6.443], [-3.708 + s * 0.184, 1.746, -6.443], 0.08);
    p(roble, -3.708 - s * 0.202, 0.693, -6.443, 0.264, 0.571, 0.112, elipse, 0, 0, -s * 0.328);
    const x = 2.69 + s * 0.348,
      z = -6.842;
    p(roble, x, 0.524, z, 0.463, 0.291, 0.266, elipse);
    p(vino, x, 0.937, z, 0.267, 0.792, 0.313, elipse, 0, 0, s * 0.181);
    p(miel, x + s * 0.043, 1.095, z, 0.248, 0.433, 0.349, elipse, 0, 0, -s * 0.191);
    p(bronce, x + s * 0.055, 1.187, z + 0.153, 0.054, 0.062, 0.047, bola);
    cirio(x, 1.313, z, 0.388);
  }
  cirio(-3.708, 1.762, -6.443, 0.749);
  reunir(sala);
  return { blancos, mechas };
}

// El borde ondula al ritmo de las costillas. El exterior se cierra
// bajo la copa y el interior baja hasta el agua.
function concha(o: TallerIglesia, x: number, z: number) {
  function curva(a: number, r: number, y: number, relieve: number) {
    const onda = cos(17 * a),
      amplitud = 0.746 * r * (1 + 0.044 * onda * r);
    return [
      amplitud * sin(a) * (0.936 + 0.146 * cos(a)),
      y + relieve * onda - 0.021 * r * cos(a),
      0.795 * amplitud * cos(a) - 0.064,
    ];
  }
  const perfil: readonly (readonly [number, number, number])[] = [
    [0, 1.14, 0],
    [0.418, 1.178, -0.013],
    [0.704, 1.282, -0.043],
    [0.887, 1.388, -0.042],
    [1, 1.484, -0.026],
    [0.985, 1.542, -0.022],
    [0.873, 1.561, -0.013],
    [0.781, 1.449, -0.016],
    [0.556, 1.324, -0.007],
    [0, 1.307, 0],
  ] as const;
  const tonos = ['#4b403c', '#61534f', '#847066', '#908079', '#6c5951', '#b9a796', '#9b897e', '#7c736b', '#695949'];
  for (let j = 0; j < perfil.length - 1; j++) {
    const vert: number[] = [];
    for (let i = 0; i < 102; i++) {
      const u = (PI * i) / 51,
        v = (PI * (i + 1)) / 51;
      const a = curva(u, ...perfil[j]),
        b = curva(v, ...perfil[j]),
        c = curva(v, ...perfil[j + 1]),
        d = curva(u, ...perfil[j + 1]);
      vert.push(...a, ...c, ...d, ...a, ...b, ...c);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vert, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((2 * vert.length) / 3), 2));
    g.computeVertexNormals();
    o.p(tonos[j], x, 0, z, 1, 1, 1, g);
    g.dispose();
  }
  const agua = new T.CircleGeometry(0.5, 44);
  o.p('#7ba399', x, 1.422, z - 0.051, 1.084, 0.815, 1, agua, -PI / 2);
  o.p('#dbeed9', x - 0.172, 1.428, z + 0.059, 0.261, 0.008, 0.043, o.elipse, 0, 0.316);
  o.p('#b5ecda', x - 0.281, 1.43, z - 0.034, 0.123, 0.009, 0.031, o.elipse, 0, 0.154);
  agua.dispose();
}

import * as T from 'three';
import { grupo, nogal, tea, cal, caoba, junco, type TallerSalon } from '../pena/madera';
const { PI, cos, sin, abs } = Math;
const mar = '#2a6967',
  borde = '#e4a247',
  pared = '#f8d69f';
/** Zaguán de tablas al sur. Al norte, el patio y una galería descubierta.
 * La cenefa de rombos conduce desde la puerta hasta los postigos. */
export function patio(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, maceta, bola, aro, azar, viga, unir } = o;
  const frente = grupo(g),
    vigas = grupo(g),
    toldo = grupo(g);
  const ancho = 12.56;
  // El sol entra por la parte sin cubrir. Las tablas se interrumpen
  // en el umbral de piedra.
  p('#573222', 0, -0.224, -2.496, ancho, 0.373, 11.467);
  for (let i = 0; i < 30; i++) {
    const x = (i - 14.5) * 0.417;
    const color = ['#a9633e', '#ae643a', '#ba7848', '#a46446'][i % 4];
    p(color, x, -0.042, 0.549, 0.412, 0.082, 5.267);
    for (const z of [-1.868, 1.017, 2.911])
      for (const s of [-1, 1]) p('#54372c', x + s * 0.131, 0.002, z, 0.034, 0.01, 0.034, cilindro);
  }
  for (let i = 0; i < 23; i++)
    for (let j = 0; j < 11; j++) {
      const x = (i - 11) * 0.544,
        z = -2.371 - 0.532 * j;
      const f = abs(i - 11),
        oro = (f === 2 && j < 9) || (j === 8 && f < 2);
      const borde = f > 9 || j === 10;
      p(oro ? mar : borde ? '#bd6743' : j % 2 === i % 2 ? '#de9967' : '#f2ba7c', x, -0.036, z, 0.533, 0.072, 0.525);
      if (oro) {
        p(j % 2 ? junco : cal, x, 0.003, z, 0.226, 0.007, 0.226, cubo, 0, PI * 0.25);
        p(mar, x, 0.008, z, 0.111, 0.008, 0.111, cubo, 0, PI * 0.25);
      } else if (!borde && f < 2 && j < 8) p('#c97554', x, 0.004, z, 0.11, 0.008, 0.11, cubo, 0, PI * 0.25);
    }
  p('#786759', 0, -0.033, -2.096, 2.94, 0.085, 0.401);
  p('#d7ba8a', 0, 0.015, -2.099, 2.76, 0.033, 0.305);
  p('#b37042', 0, 0.015, 2.827, 2.117, 0.035, 0.267);
  for (const s of [-1, 1]) {
    const x = s * 6.084;
    p(pared, x, 1.623, -2.379, 0.247, 3.282, 10.819);
    p(mar, x - 0.136 * s, 0.438, -2.373, 0.094, 0.871, 10.663);
    p('#235e5b', x - 0.19 * s, 0.231, -2.381, 0.046, 0.452, 10.601);
    p(borde, x - 0.178 * s, 0.872, -2.38, 0.096, 0.053, 10.707);
    p('#f3e7c2', x - 0.19 * s, 1.063, -2.381, 0.071, 0.089, 10.694);
    p(pared, 3.919 * s, 1.671, -7.715, 4.472, 3.372, 0.192);
    p(mar, 3.952 * s, 0.48, -7.589, 4.366, 0.969, 0.094);
    p(borde, 3.981 * s, 0.891, -7.519, 4.362, 0.071, 0.108);
    p('#8c5435', 3.859 * s, 0.063, -7.514, 4.517, 0.121, 0.156);
    p('#91452e', 5.827 * s, 1.62, -7.433, 0.317, 3.262, 0.327);
    // Dos paños laterales dejan una embocadura abierta detrás del viajero.
    p('#945d37', s * 1.479, 0.192, -2.158, 0.33, 0.387, 0.392);
    p('#774426', s * 1.479, 0.36, -2.158, 0.365, 0.096, 0.405);
    p('#82542d', s * 1.331, 0.226, 2.772, 0.216, 0.459, 0.221);
    for (let j = 0; j < 3; j++) {
      const a = 3.116 + j * 0.838;
      p('#dd9053', s * a, 1.764, -7.588, 0.582, 0.803, 0.081);
      p('#325969', s * a, 1.774, -7.525, 0.504, 0.726, 0.054);
      p('#f0b77b', s * a, 1.976, -7.477, 0.374, 0.076, 0.06);
      p(j % 2 ? '#649f95' : '#cf8161', s * a + 0.086, 1.767, -7.463, 0.253, 0.227, 0.098, bola);
      p('#f4e3ba', s * a - 0.097, 1.622, -7.447, 0.214, 0.181, 0.076, cubo, 0, 0, 0.159);
      viga('#83452e', [s * a - 0.245, 2.177, -7.657], [s * a, 2.446, -7.594], 0.039);
      viga('#83452e', [s * a + 0.245, 2.177, -7.657], [s * a, 2.446, -7.594], 0.039);
    }
  }
  // Alfombra tejida por delante del vano. El hueco central queda libre.
  p('#93442f', -0.01, 0.006, 0.326, 2.114, 0.011, 2.734);
  for (let j = 0; j < 15; j++) {
    const z = -0.917 + j * 0.176;
    p(
      j % 4 === 0 ? '#dca456' : j % 4 === 1 ? '#e7c595' : j % 4 === 2 ? '#774338' : '#318080',
      0,
      0.015,
      z,
      2.045,
      0.011,
      0.107,
    );
    for (const a of [-1, 1]) p('#fce0a7', a * 1.092, 0.018, z, 0.104, 0.026, 0.057);
  }
  // Canteros elevados con hierbas y geranios. Quedan fuera del paso.
  function tiesto(x: number, z: number, r: number, c: string, h = 0) {
    p('#543727', x, h + 0.019, z, 1.241 * r, 0.028, r, cilindro);
    p('#a74327', x, h + 0.399 * r, z, 0.918 * r, 0.783 * r, 0.918 * r, maceta);
    p('#de6d37', x, h + 0.722 * r, z, r, 0.165 * r, r, cilindro);
    p('#5c382c', x, h + 0.814 * r, z, 0.878 * r, 0.034 * r, 0.878 * r, cilindro);
    for (let k = 0; k < 12; k++) {
      const a = k * 2.399,
        d = (0.16 + 0.37 * azar()) * r;
      const dx = d * cos(a),
        dz = d * sin(a),
        v = (1.017 + 0.34 * azar()) * r;
      p(
        k % 2 ? '#39855a' : '#77a142',
        x + dx,
        h + v,
        z + dz,
        r * 0.399,
        r * 0.141,
        r * 0.677,
        bola,
        0.483 + azar() * 0.5,
        PI * 0.5 - a,
      );
      if (k % 2 === 0) {
        viga('#497c42', [x, h + 0.755 * r, z], [x + dx, h + v + 0.266 * r, z + dz], 0.035);
        for (let i = 0; i < 4; i++)
          p(
            c,
            x + dx + 0.09 * r * cos(PI * i * 0.5),
            h + v + 0.269 * r,
            z + dz + 0.09 * r * sin(PI * i * 0.5),
            0.184 * r,
            0.198 * r,
            0.189 * r,
            bola,
          );
        p('#ffcf42', x + dx, h + v + 0.37 * r, z + dz, 0.143 * r, 0.12 * r, 0.139 * r, bola);
      }
    }
  }
  for (const [x, z, r, c] of [
    [-2.536, -6.983, 0.873, '#ea4737'],
    [-1.954, -7.166, 0.561, '#fff2dc'],
    [1.998, -7.011, 0.486, '#f4514e'],
    [-5.31, -5.931, 0.749, '#ffb334'],
    [5.577, -6.798, 0.757, '#ee3631'],
    [-5.386, 1.928, 0.942, '#e64146'],
    [4.703, 1.952, 0.804, '#fff3da'],
    [-1.947, -2.025, 0.478, '#ff8b22'],
    [2.137, -2.019, 0.518, '#f1442e'],
  ] as const)
    tiesto(x, z, r, c);
  // Banco corrido escondido tras la jamba de poniente.
  for (let k = 0; k < 3; k++)
    p(k % 2 ? caoba : nogal, -4.315, 0.443, -6.669 - k * 0.174, 2.218, 0.102, 0.164, cubo, 0, 0.003, 0);
  for (const x of [-5.192, -3.531]) {
    p(nogal, x, 0.213, -6.791, 0.138, 0.42, 0.421);
    p(tea, x, 0.763, -7.131, 0.106, 1.303, 0.128);
  }
  for (let k = 0; k < 3; k++) p(k % 2 ? '#328b79' : '#347570', -4.315, 0.784 + 0.19 * k, -7.12, 2.224, 0.156, 0.095);
  unir(g);
  for (const s of [-1, 1]) {
    const x = s * 1.479;
    p(nogal, x, 1.863, -2.157, 0.217, 3.036, 0.218);
    p(tea, x - 0.033 * s, 1.859, -2.034, 0.061, 2.893, 0.054);
    p(pared, 3.859 * s, 1.656, -2.141, 4.584, 3.312, 0.174);
    p(mar, 3.869 * s, 0.406, -2.037, 4.571, 0.812, 0.062);
    p('#ffffca', 3.869 * s, 0.855, -2.033, 4.623, 0.062, 0.105);
    p('#794527', 3.775 * s, 0.058, -2.254, 4.528, 0.116, 0.16);
    p(nogal, x, 2.959, -2.147, 0.294, 0.209, 0.379);
    for (const a of [-1, 1]) viga(tea, [x, 2.588, -2.158], [x + 0.522 * a, 3.166, -2.158], 0.139, 0.121);
  }
  p(tea, 0, 3.172, -2.154, 12.285, 0.247, 0.322);
  unir(frente);
  for (const a of [-1, 1]) {
    p(nogal, a * 5.838, 3.197, -2.376, 0.223, 0.227, 10.65);
    p(tea, a * 5.839, 3.313, -2.376, 0.421, 0.123, 10.642);
  }
  for (const z of [-7.434, -6.142, -1.658, -0.303, 1.089, 2.541]) p(nogal, 0, 3.158, z, 12.172, 0.215, 0.227);
  for (let k = -13; k <= 13; k++) {
    const c = k % 3 ? tea : nogal;
    p(c, k * 0.444, 3.361, -6.868, 0.422, 0.076, 1.985);
    p(c, k * 0.444, 3.361, 0.215, 0.422, 0.076, 5.048);
  }
  unir(vigas);
  // Lona a rayas. Si nos acercamos al patio se retira la cubierta con la cámara.
  for (const s of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const x = s * (2.25 + i * 0.35);
      p(i % 2 ? '#e9b879' : '#fff3ce', x, 3.277, -4.129, 0.347, 0.06, 3.796, cubo, 0.063);
      p(i % 2 ? '#d48243' : '#fee1a6', x, 3.009, -5.974, 0.349, 0.28, 0.05);
      p(i % 2 ? '#d48243' : '#fee1a6', x, 2.877, -5.974, 0.342, 0.171, 0.053, bola);
    }
  unir(toldo);
  for (const x of [-4.703, 4.723]) {
    p(caoba, x, 2.872, -6.182, 0.041, 0.593, 0.042);
    p('#492e29', x, 2.575, -6.182, 0.527, 0.143, 0.482, maceta);
    p('#442a29', x, 2.263, -6.182, 0.373, 0.066, 0.358, cilindro);
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3;
      p('#4d332d', x + cos(a) * 0.159, 2.396, -6.182 + sin(a) * 0.159, 0.022, 0.28, 0.022, cilindro);
    }
    p('#ba7133', x, 2.183, -6.182, 0.156, 0.153, 0.156, aro);
  }
  unir(g);
  const luz = new T.MeshStandardMaterial({ color: '#fff8ca', emissive: '#ffb53b', roughness: 0.468 });
  for (const x of [-4.703, 4.723]) {
    const m = new T.Mesh(new T.CylinderGeometry(0.151, 0.123, 0.261, 12), luz);
    m.position.set(x, 2.397, -6.182);
    g.add(m);
  }
  return { frente, vigas, toldo, luz };
}

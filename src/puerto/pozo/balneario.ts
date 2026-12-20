import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from '../pena/basaltos';
import { CALLE } from '../sitios/pozo-plano';
import { PASEO_POZO as t, POZO } from '../../data/dialogos';
const { PI, cos, sin } = Math;

/** Dos alturas color almagra, pabellones de piedra a cada lado.
 * La piscina queda al sur, a resguardo de la brisa del norte. */
export function balneario(o: Obras, m: Muros) {
  const { bloque, tejado } = o;
  const {
    pieza,
    ventanas,
    formas: { esfera, caja, poste, piramide },
  } = o.t;
  const y = CALLE,
    x = -26.237,
    z = 8.573;
  const hotel = POZO.hotel.nombre;
  const cal = o.t.materiales.cal.clone();
  cal.color.set('#844535');
  o.marcar(hotel, o.t.superficie(caja, cal, x, y + 3.208, z, 18.122, 6.415, 10.473, 3.55));
  bloque('#ffd8b5', x, y + 0.441, z, 18.288, 0.88, 10.62);
  bloque('#fff4d8', x, y + 6.315, z, 18.278, 0.121, 10.668);
  bloque('#703427', x, y + 6.463, z, 18.522, 0.179, 10.803);
  tejado(x, y + 6.593, z, 19.04, 11.232, 1.688, false, '#f3ac7f');
  bloque('#eac6a7', x, y + 8.053, z, 11.018, 0.318, 1.731);
  for (const s of [-1, 1]) {
    pieza(caja, '#fbf2da', x, y + 8.331, z + s * 0.473, 11.311, 0.092, 1.224, s * 0.57);
    for (let i = 0; i < 8; i++)
      pieza(caja, '#c7e4dc', x + 1.33 * (i - 3.5), y + 8.384, z + s * 0.473, 1.232, 0.057, 1.085, s * 0.57);
  }
  for (const s of [-1, 1])
    for (const a of [-6.53, -2.059, 2.156, 6.502]) {
      const b = z + s * 2.347;
      bloque('#fee3c5', x + a, y + 7.86, b, 0.567, 1.956, 0.527);
      bloque('#fff1d8', x + a, y + 8.851, b, 0.663, 0.143, 0.62);
      bloque('#ae7657', x + a, y + 8.647, b, 0.58, 0.087, 0.546);
    }
  // Huecos verticales con hojas blancas, parteluz y un alféizar ancho.
  function hueco(px: number, pz: number, a: number, dx: number, dz: number, alto: number, puerta = false) {
    const ancho = puerta ? 1.324 : 0.972;
    const horizontal = !!dz;
    function pieza(u: number, v: number, r: number, w: number, h: number, d: number, c: string, vidrio = false) {
      const x = px + u * dz + r * dx,
        z = pz + u * dx + r * dz;
      const medidas = [x, a + v, z, horizontal ? w : d, h, horizontal ? d : w];
      if (vidrio) ventanas.push(medidas);
      else bloque(c, x, a + v, z, horizontal ? w : d, h, horizontal ? d : w);
    }
    pieza(0, 0, 0.07, ancho + 0.235, alto + 0.196, 0.179, '#fff2d6');
    pieza(0, 0, 0.18, ancho, alto, 0.087, puerta ? '#224446' : '#425d67', true);
    pieza(0, 0, 0.213, 0.076, alto, 0.054, '#fff1d2');
    pieza(0, 0.172 * alto, 0.213, ancho, 0.061, 0.055, '#fff1d2');
    pieza(0, -alto * 0.5, 0.185, ancho + 0.291, 0.121, 0.217, '#f9deb5');
    for (const s of [-1, 1]) {
      pieza(s * (ancho * 0.5 - 0.056), 0, 0.237, 0.048, alto, 0.056, '#f4e3bf');
      pieza(s * (ancho * 0.5 - 0.072), alto * 0.389, 0.218, 0.048, 0.161, 0.021, '#98b5ac');
    }
    if (puerta) pieza(0, -alto * 0.367, 0.237, ancho, 0.419, 0.072, '#84492e');
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const lugar = x + (i - 3.5) * 2.187;
      hueco(lugar, z + 5.237 * s, y + 4.613, 0, s, i > 5 ? 0.738 : 1.923);
      hueco(lugar, z + 5.237 * s, y + 1.375, 0, s, i > 5 ? 0.73 : 2.144, i === 4 || i === 5);
    }
    for (const a of [4.85, 7.208, 9.68, 12.284]) {
      hueco(x + s * 9.061, a, y + 4.59, s, 0, 1.922);
      hueco(x + s * 9.061, a, y + 1.351, s, 0, 2.318, a === 9.68);
    }
  }
  o.rotulo(hotel, t.hotel, -16.956, y + 2.993, 9.653, 3.231, 0.48, '#ffe7b0', '#714031', PI / 2);
  // Pequeñas pirámides sobre tejas a cuatro aguas.
  for (const [a, b] of [
    [-14.407, 1.925],
    [-38.213, 8.52],
  ]) {
    bloque('#654946', a, y - 1.418, b, 5.452, 2.854, 5.219);
    for (const s of [-1, 1]) {
      m.muro([a - 2.418, y, b + s * 2.315], [a + 2.418, y, b + s * 2.315], 3.445, 0.616, false, 3.52);
      m.muro([a + s * 2.411, y, b - 2.375], [a + s * 2.411, y, b + 2.375], 3.414, 0.624, false, 3.52);
    }
    for (const l of [-1.59, 0, 1.59]) {
      bloque('#753a22', a + l, y + 1.699, b + 2.655, 1.035, 1.643, 0.119);
      ventanas.push([a + l, y + 1.682, b + 2.758, 0.891, 1.474, 0.062]);
      bloque('#ebbf8c', a + l, y + 1.702, b + 2.808, 0.059, 1.494, 0.069);
    }
    tejado(a, y + 3.484, b, 6.221, 5.977, 1.652, false, '#faad78');
    bloque('#ffe2bb', a, y + 4.693, b, 2.121, 0.137, 2.121);
    pieza(piramide, '#e1f4ef', a, y + 5.297, b, 1.639, 1.199, 1.639, 0, PI / 4);
  }
  bloque('#d5b396', -28.926, y - 1.752, 14.078, 25.61, 3.5, 26.862);
  // Alberca, vallado y hamacas.
  const ax = -26.669,
    az = 20.28;
  bloque('#ffefd9', ax, y + 0.134, az, 12.018, 0.284, 6.461);
  bloque('#2cb9cf', ax, y + 0.277, az, 11.57, 0.087, 5.969);
  for (let i = 0; i < 10; i++) {
    const a = 20.71 - i * 0.235;
    bloque('#67d3e2', -31.25 + i * 0.972, y + 0.334, a, 0.64, 0.018, 0.033);
    bloque('#bbf6ed', -30.87 + i * 0.974, y + 0.334, a + 1.871, 0.48, 0.019, 0.045);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const l = ax - 6.57 + i * 1.642;
      bloque('#fff6de', l, y + 0.57, az + s * 3.661, 0.069, 1.179, 0.073);
      if (i > 6) continue;
      const a = az + s * 4.829;
      bloque('#f9ffef', l + 1.686, y + 0.374, a, 0.755, 0.138, 1.829);
      pieza(caja, '#ffb155', l + 1.686, y + 0.613, a + 0.664 * s, 0.754, 0.112, 0.699, -s * 0.687);
      for (const u of [-1, 1]) bloque('#896042', l + 1.686, y + 0.18, a + 0.619 * u, 0.655, 0.339, 0.069);
    }
    bloque('#fff8e6', ax, y + 1.137, az + s * 3.661, 13.162, 0.066, 0.071);
    for (let j = 1; j <= 4; j++)
      bloque('#fff8e6', ax + s * 6.57, y + 0.577, az - 3.66 + j * 1.464, 0.066, 1.145, 0.071);
    bloque('#fff8e6', ax + s * 6.57, y + 1.137, az, 0.066, 0.067, 7.376);
  }
  // Fuente de platos junto al jardín de la entrada oriental.
  for (const [base, d, alto] of [
    [0.11, 2.81, 0.255],
    [0.422, 0.336, 0.49],
    [0.717, 1.58, 0.129],
    [0.971, 0.184, 0.453],
    [1.206, 0.812, 0.121],
  ]) {
    pieza(poste, '#e3b78e', -17.129, y + base, 17.334, d, alto, d);
  }
  pieza(poste, '#63c0bd', -17.129, y + 0.256, 17.334, 2.485, 0.056, 2.485);
  pieza(esfera, '#e7d2ab', -17.129, y + 1.384, 17.334, 0.134, 0.172, 0.134);
  for (let j = 0; j < 10; j++) {
    const a = (j * PI) / 5;
    o.barra(
      '#8bd8ce',
      [-17.13 + 0.711 * cos(a), y + 0.715, 17.334 + 0.711 * sin(a)],
      [-17.13 + 0.894 * cos(a), y + 0.253, 17.334 + 0.894 * sin(a)],
      0.023,
    );
  }
}

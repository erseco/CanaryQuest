import type { Taller } from '../maqueta';

/** Casas entre medianeras. Las primeras filas conservan puertas, persianas
 * y ampliaciones. En el fondo basta con la silueta de las azoteas. */
export function laderaRisco(t: Taller, altura: (x: number, z: number) => number) {
  const {
    pieza,
    formas: { caja, poste },
    azar,
  } = t;
  const cal = [
    '#f1bc53',
    '#e07753',
    '#e8a698',
    '#6bbca7',
    '#f7dda4',
    '#c88389',
    '#76b4c6',
    '#eed6cd',
    '#c9584b',
    '#b9ce97',
    '#c897b1',
    '#feebc9',
  ];
  const madera = ['#305e67', '#534744', '#893842', '#285b3f', '#274b62'];
  let numero = 0;
  function hilera(
    x: number,
    z: number,
    hacia: 'e' | 'o' | 'n' | 's',
    longitud: number,
    cantidad: number,
    fondo: number,
    lejos = false,
  ) {
    const nx = hacia === 'e' ? 1 : hacia === 'o' ? -1 : 0,
      nz = hacia === 's' ? 1 : hacia === 'n' ? -1 : 0;
    let inicio = 0;
    for (let i = 0; i < cantidad; i++) {
      const n = numero++;
      const fin = i === cantidad - 1 ? longitud : ((i + 1) * longitud) / cantidad + 0.531 * (azar() - 0.5);
      const ancho = fin - inicio - 0.017;
      const c = (inicio + fin) / 2;
      const a = x + (nx ? 0 : c),
        b = z + (nx ? c : 0);
      inicio = fin;
      const d = fondo - azar() * 0.464;
      const px = a + (nx * d) / 2,
        pz = b + (nz * d) / 2;
      const alto = altura(px, pz);
      const plantas = lejos ? 1 + Math.floor(azar() * 3) : n % 6 === 4 ? 3 : n % 3 === 0 ? 2 : 1;
      const h = 2.14 * plantas + 0.453 * azar() + 0.38;
      const tinte = cal[(n * 5 + Math.floor(3 * azar())) % cal.length];
      const marco = madera[n % madera.length];
      function tramo(color: string, u: number, y: number, v: number, w: number, h: number, l: number) {
        pieza(caja, color, px + nz * u + nx * v, alto + y, pz - nx * u + nz * v, nx ? l : w, h, nx ? w : l);
      }
      tramo(tinte, 0, h / 2 - 1.42, -d / 2, ancho, h + 2.84, d);
      tramo('#f8ebd4', 0, h, -d / 2, ancho + 0.052, 0.158, d + 0.058);
      if (n % 4 === 0) {
        const w = ancho * 0.411;
        tramo(n % 8 === 0 ? '#ead6ae' : tinte, ancho * 0.23, h + 0.493, -d * 0.61, w, 1.008, d * 0.55);
        tramo('#f9efce', ancho * 0.23, h + 1.052, -d * 0.61, w + 0.09, 0.117, d * 0.58);
      } else if (n % 3 === 1) pieza(poste, '#83979a', a + 0.352, h + alto + 0.393, b - 0.228, 0.724, 0.677, 0.724);
      if (lejos) {
        for (const y of [h - 0.924, h - 2.832]) if (y > 0.42) tramo('#595a5a', 0, y, 0.019, ancho * 0.64, 0.578, 0.047);
        continue;
      }
      tramo('#be9c84', 0, 0.153, 0.013, ancho, 0.41, 0.05);
      tramo(marco, -ancho * 0.234, 0.913, 0.051, 0.837, 1.936, 0.101);
      tramo('#ffdf9c', -ancho * 0.188, 0.926, 0.121, 0.09, 0.089, 0.057);
      for (let j = 0; j < plantas; j++)
        for (const lado of [-1, 1]) {
          if (j === 0 && lado === -1) continue;
          const u = lado * ancho * 0.239,
            y = 1.255 + j * 2.114;
          tramo('#fff2d6', u, y, 0.044, 1.176, 1.209, 0.09);
          tramo(marco, u, y, 0.097, 0.96, 0.959, 0.029);
          tramo('#e5d6b8', u, y - 0.575, 0.091, 1.268, 0.079, 0.263);
          if ((n + j) % 3 === 0) tramo('#a6cebd', u + 0.177, y, 0.123, 0.414, 0.826, 0.031);
          if ((n + j * 3 + lado) % 4 === 0)
            t.ventanas.push([
              px + nz * u + nx * 0.132,
              alto + y,
              pz - nx * u + nz * 0.132,
              nx ? 0.033 : 0.813,
              0.835,
              nx ? 0.813 : 0.033,
            ]);
        }
      if (n % 4 === 2) {
        tramo('#35718a', 0, h + 0.164, -0.084, ancho, 0.271, 0.153);
        tramo('#fff5d8', 0, h + 0.317, -0.084, ancho, 0.052, 0.171);
      }
    }
  }
  hilera(-14.65, -7.95, 'e', 54, 12, 4.573);
  hilera(-9.24, -7.87, 'e', 55.15, 13, 4.804);
  hilera(-3.92, -7.65, 'e', 7.23, 2, 4.148);
  hilera(-0.36, 3.8, 'e', 31.52, 8, 4.431);
  hilera(-1.551, 36.64, 'e', 9.87, 2, 2.574);
  hilera(22.702, 26.06, 'o', 15.74, 4, 4.5);
  hilera(18.89, 43.13, 'o', 10.34, 3, 4.65);
  hilera(27.663, 26.81, 'o', 16.43, 4, 4.514);
  hilera(-18.86, -17.514, 's', 37.1, 8, 5.365);
  hilera(1.47, -23.741, 's', 40.73, 9, 5.567);
  hilera(-17.23, 50.735, 'n', 31.745, 7, 5.036);
  // La ciudad continúa más allá de la última calle que se puede recorrer.
  hilera(-21.7, -9.6, 'e', 61.886, 11, 6.237, true);
  hilera(-31.47, -24.83, 'e', 77.57, 14, 7.284, true);
  hilera(-28.14, -31.655, 's', 81.02, 13, 7.0, true);
  hilera(51.196, -17.17, 'o', 47.28, 8, 6.73, true);
  hilera(29.85, 37.14, 'n', 29.87, 6, 6.446, true);
  hilera(-25.61, 58.625, 'n', 67.96, 12, 7.21, true);
}

/** Latas en el alféizar y matas a distinta altura. Todo queda dentro
 * de la fachada, salvo el vuelo sobre la acera. */
export function alfeizar(t: Taller, x: number, y: number, z: number, nx: number, nz: number, i: number) {
  const {
    pieza,
    formas: { poste, esfera, caja },
  } = t;
  const petalo = ['#fa6973', '#fff7cb', '#ea427f', '#ffbe38'][i % 4];
  pieza(caja, '#efddba', x + nx * 0.107, y, z + nz * 0.107, nx ? 0.378 : 1.04, 0.094, nx ? 1.04 : 0.378);
  for (const s of [-1, 1]) {
    const a = x + nx * 0.123 + nz * s * 0.236,
      b = z + nz * 0.123 - nx * s * 0.236;
    pieza(poste, s < 0 ? '#bd6643' : '#528dad', a, y + 0.156, b, 0.234, 0.231, 0.234);
    pieza(poste, '#ffe7bf', a, y + 0.238, b, 0.261, 0.048, 0.261);
    pieza(esfera, s > 0 ? '#45815a' : '#739545', a, y + 0.377, b, 0.248, 0.197, 0.238);
    for (const k of [-1, 1])
      pieza(
        esfera,
        petalo,
        a + nx * 0.143 + nz * 0.115 * k,
        y + 0.442 + s * k * 0.059,
        b + nz * 0.143 - nx * 0.115 * k,
        0.104,
        0.115,
        0.109,
      );
  }
}

/** Dos franjas plantadas entre el muro del talud y la avenida. La banda
 * de paso remata en la baranda y no atraviesa los parterres. */
export function jardines(t: Taller) {
  const {
    pieza,
    formas: { caja, esfera, poste },
  } = t;
  for (const [z0, z1] of [
    [-7.12, 8.05],
    [11.96, 24.07],
  ]) {
    const l = z1 - z0,
      z = (z1 + z0) / 2;
    for (const [x, w, h] of [
      [23.98, 3.994, 0.417],
      [22.651, 1.885, 1.304],
    ]) {
      pieza(caja, '#b38969', x, h / 2 - 0.155, z, w, h + 0.31, l);
      pieza(caja, '#85974f', x, h, z, w + 0.02, 0.13, l);
      pieza(caja, '#ede3c5', x + w * 0.5, h + 0.118, z, 0.228, 0.274, l + 0.118);
      for (const borde of [z0, z1]) pieza(caja, '#e1c49f', x, h * 0.5 - 0.064, borde, w, h + 0.583, 0.134);
    }
    const cantidad = Math.round(l / 0.84);
    for (let i = 0; i < cantidad; i++) {
      const b = z0 + 0.393 + ((i + 0.5) * (l - 0.786)) / cantidad;
      const a = 22.69 + 0.242 * Math.cos(b * 2.7),
        d = 24.758 + 0.308 * Math.sin(b * 1.976);
      const rosa = i % 6 < 3;
      pieza(esfera, i % 3 ? '#68934c' : '#40785b', a, 1.54, b, 0.891, 0.54 + 0.255 * Math.sin(2.84 * b), 0.885);
      pieza(esfera, i % 2 ? '#7bab4d' : '#3e7954', d, 0.655, b, 0.821, 0.419, 0.791);
      if (i % 5 !== 1)
        for (let k = -1; k <= 1; k++) {
          pieza(
            esfera,
            rosa ? '#f68ab1' : '#d8446e',
            a + 0.533 - 0.155 * k * k,
            1.868 + 0.159 * Math.cos(i + k * i),
            b + k * 0.28,
            0.312,
            0.234,
            0.314,
          );
        }
      if (i % 4 === 0) {
        for (let j = 0; j < 7; j++) {
          const ang = (j * Math.PI * 2) / 7;
          pieza(
            esfera,
            j % 2 ? '#5e986c' : '#a2b95e',
            d + 0.326 * Math.sin(ang),
            1.144,
            b + 0.326 * Math.cos(ang),
            0.124,
            0.155,
            0.607,
            -0.681,
            ang,
            0,
          );
        }
        pieza(poste, '#769341', d, 1.242, b, 0.046, 1.061, 0.046);
        pieza(esfera, '#f28a36', d, 1.759, b, 0.119, 0.242, 0.112);
      } else if (i % 2)
        for (const k of [-1, 1]) {
          pieza(esfera, i % 3 ? '#ffd060' : '#ffedde', d + 0.44, 0.891, b + k * 0.166, 0.127, 0.144, 0.171);
        }
    }
  }
  // Casitas escalonadas a la espalda del muro.
  for (const [a, b, y, col] of [
    [19.103, -4.55, 1.516, '#b66547'],
    [19.114, -0.447, 1.812, '#e7b54b'],
    [19.103, 3.685, 2.184, '#65ada4'],
    [19.117, 18.43, 3.123, '#d78491'],
    [19.087, 26.922, 3.886, '#df8a54'],
  ] as const) {
    const alto = 2.897;
    pieza(caja, col, a, y + alto / 2 - 0.93, b, 3.662, alto + 1.86, 3.93);
    pieza(caja, '#fae2b9', a, y + alto, b, 3.805, 0.154, 4.055);
    pieza(caja, '#628b8b', a - 1.855, y + 0.894, b - 0.973, 0.123, 1.91, 0.934);
    for (const s of [-1, 1]) {
      const x = a + 1.837 * s;
      pieza(caja, '#ffeccb', x, y + 1.425, b + 0.977, 0.097, 1.395, 1.302);
      pieza(caja, '#2c5055', x + 0.066 * s, y + 1.425, b + 0.977, 0.048, 1.139, 1.038);
      pieza(caja, '#9cc0bc', x + 0.095 * s, y + 1.425, b + 0.703, 0.022, 1.03, 0.403);
      alfeizar(t, x + 0.136 * s, y + 0.872, b + 0.977, s, 0, Math.abs(Math.floor(b + s)));
    }
    pieza(caja, '#f8eaca', a + 1.687, y + alto + 0.227, b, 0.151, 0.394, 3.938);
  }
}

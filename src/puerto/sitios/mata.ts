import type * as T from 'three';
import { RISCO } from '../../data/dialogos';
import type { Taller } from '../maqueta';

/** La esquina del frente norte. La pala de la casamata da al tramo
 * que trepa ladera arriba. Las caras largas comparten ritmo de huecos. */
export function castilloDeMata(t: Taller, piedra: T.MeshStandardMaterial) {
  const {
    pieza,
    superficie,
    formas: { caja, poste, esfera },
  } = t;
  const cbase = 1.6;
  const arena = '#bfab91',
    granito = '#74695f',
    piedraClara = '#dbc6ab';
  const superficies: T.Mesh[] = [];
  function muralla(x: number, z: number, ancho: number, fondo: number, alto: number, giro = 0) {
    const cara = superficie(caja, piedra, x, cbase + alto / 2 - 0.64, z, ancho, alto + 1.28, fondo, 2.337);
    cara.rotation.y = giro;
    superficies.push(cara);
    function tramo(c: string, a: number, y: number, b: number, w: number, h: number, d: number) {
      pieza(
        caja,
        c,
        x + a * Math.cos(giro) + b * Math.sin(giro),
        cbase + y,
        z - a * Math.sin(giro) + b * Math.cos(giro),
        w,
        h,
        d,
        0,
        giro,
      );
    }
    tramo(granito, 0, 0.342, 0, ancho + 0.195, 1.18, fondo + 0.176);
    tramo('#a69482', 0, 0.921, 0, ancho + 0.203, 0.147, fondo + 0.197);
    tramo(arena, 0, alto, 0, ancho + 0.218, 0.228, fondo + 0.212);
    tramo('#957c68', 0, alto + 0.124, 0, ancho - 0.432, 0.08, fondo - 0.411);
    for (const lado of [-1, 1]) {
      const f = (lado * fondo) / 2;
      const a = (lado * ancho) / 2;
      tramo('#756450', 0, alto + 0.23, f, ancho + 0.157, 0.297, 0.21);
      tramo('#88745f', a, alto + 0.23, 0, 0.224, 0.299, fondo + 0.177);
      const n = Math.round(ancho / 1.005);
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5 - n / 2) * ancho) / n;
        tramo(arena, u, alto + 0.525, f, 0.671, 0.386, 0.34);
        tramo(piedraClara, u, alto + 0.735, f, 0.717, 0.08, 0.374);
        if (alto < 3.12 || lado > 0 || (!giro && Math.abs(6.5 - x - u) < 0.97)) continue;
        for (const y of [1.71, 3.407]) {
          if (y + 0.38 > alto) continue;
          tramo('#968574', u, y, f - 0.021, 0.615, 0.868, 0.055);
          tramo('#3d3936', u, y - 0.027, f - 0.051, 0.382, 0.699, 0.027);
          tramo('#211f22', u + 0.043, y - 0.067, f - 0.074, 0.287, 0.579, 0.035);
          tramo(arena, u, y - 0.419, f - 0.08, 0.565, 0.076, 0.176);
        }
      }
      const m = Math.round(fondo / 1.032);
      for (let j = 0; j < m; j++) {
        const v = ((j + 0.5 - m / 2) * fondo) / m;
        tramo(arena, a, alto + 0.525, v, 0.331, 0.392, 0.648);
        tramo(piedraClara, a, alto + 0.735, v, 0.375, 0.084, 0.701);
        if (alto > 3.44) {
          tramo('#a79378', a + lado * 0.021, 2.214, v, 0.06, 0.795, 0.51);
          tramo('#2c2728', a + lado * 0.066, 2.218, v, 0.048, 0.604, 0.343);
        }
      }
    }
  }
  // Tramo ascendente y terraza posterior, de oeste a este.
  muralla(-4.14, 1.644, 5.641, 1.28, 3.241);
  muralla(-0.678, 1.57, 2.17, 2.13, 3.443);
  muralla(4.244, 1.361, 6.164, 2.941, 5.613);
  muralla(5.408, -1.882, 7.284, 4.035, 4.724);
  muralla(1.23, -1.145, 3.997, 4.024, 4.133, Math.PI / 4);

  // Puerta de madera, herrajes y sillares que enmarcan el hueco.
  pieza(caja, '#b7a593', 6.5, cbase - 0.12, -4.34, 1.85, 0.29, 0.36);
  pieza(caja, '#6d645b', 6.5, cbase + 1.4, -4.012, 1.8, 2.9, 0.24);
  pieza(caja, '#3d2c20', 6.5, cbase + 1.25, -4.108, 1.3, 2.4, 0.14);
  for (const dx of [-0.48, -0.24, 0, 0.24, 0.48]) pieza(caja, '#64432e', 6.5 + dx, cbase + 1.25, -4.186, 0.215, 2.32, 0.025);
  for (const dy of [0.48, 1.87]) pieza(caja, '#25262b', 6.5, cbase + dy, -4.212, 1.23, 0.115, 0.025);
  pieza(esfera, '#cb984e', 6.74, cbase + 1.1, -4.208, 0.075, 0.075, 0.035);

  for (const s of [-1, 1])
    for (let f = 0; f < 6; f++)
      pieza(caja, f % 2 ? '#9d8b73' : '#ae9b84', 6.5 + s * 0.828, 0.224 + cbase + 0.454 * f, -4.094, 0.336, 0.433, 0.159);
  pieza(caja, arena, 6.5, cbase + 2.736, -4.068, 2.196, 0.308, 0.32);
  pieza(caja, piedraClara, 6.5, cbase + 2.736, -4.158, 0.408, 0.436, 0.154);
  for (const s of [-1, 1]) pieza(caja, '#312a29', 6.5 + s * 0.179, cbase + 3.578, -3.934, 0.23, 0.575, 0.09);

  // Vestíbulo del museo. Vidrio en dos frentes bajo un forjado claro.
  const museo = superficie(caja, t.materiales.cal, 10.339, 3.324, -0.362, 3.245, 4.213, 5.923, 2.016);
  superficies.push(museo);
  pieza(caja, '#fff0ce', 10.513, 5.407, -0.412, 3.471, 0.236, 6.575);
  pieza(caja, '#b4a893', 10.581, 1.441, -0.46, 3.208, 0.686, 6.208);
  for (let i = 0; i < 4; i++) {
    const x = 9.355 + i * 0.744;
    pieza(caja, '#345561', x, 3.172, -3.421, 0.733, 2.841, 0.227);
    pieza(caja, i === 1 ? '#83aeb5' : '#59929a', x, 3.159, -3.551, 0.631, 2.692, 0.046);
    pieza(caja, '#d7f0e2', x + 0.179, 3.759, -3.586, 0.039, 1.242, 0.023);
    t.ventanas.push([x, 3.024, -3.593, 0.6, 2.421, 0.017]);
  }
  for (let i = 0; i < 6; i++) {
    const z = -2.544 + 0.847 * i;
    pieza(caja, '#244553', 12.022, 3.098, z, 0.194, 2.706, 0.834);
    pieza(caja, i % 3 ? '#52818c' : '#70acb5', 12.131, 3.099, z, 0.028, 2.572, 0.718);
    pieza(caja, '#fff0ce', 12.124, 3.746, z, 0.096, 0.073, 0.841);
    t.ventanas.push([12.154, 3.019, z, 0.018, 2.314, 0.656]);
  }
  pieza(caja, '#eee4c9', 10.595, 4.732, -3.59, 3.217, 0.226, 1.119);
  for (const x of [9.018, 11.971]) pieza(caja, '#e0cba3', x, 3.044, -3.844, 0.164, 3.262, 0.168);
  pieza(caja, '#914428', 10.95, 4.934, -3.856, 1.635, 0.51, 0.099);
  // En el dintel se repite el perfil de las almenas en miniatura.
  pieza(caja, '#ffe9b3', 10.95, 4.869, -3.931, 0.986, 0.172, 0.043);
  for (let i = -1; i <= 1; i++) pieza(caja, '#ffe9b3', 10.95 + 0.373 * i, 5.011, -3.931, 0.24, 0.131, 0.043);
  pieza(caja, '#914428', 10.95, 4.831, -3.962, 0.114, 0.104, 0.031);

  // Jardín en tres terrazas. Queda fuera de la acera, a la derecha de la
  // puerta vista desde la plaza. El extremo se abre hacia la carretera.
  for (let i = 0; i < 3; i++) {
    const z = -2.461 - i * 2.412;
    const w = 4.872 + i * 0.984;
    const x = -6.791 + w / 2;
    const y = 2.858 - i * 0.357;
    pieza(caja, '#9b7952', x, y * 0.5, z, w, y, 2.4);
    pieza(caja, '#809356', x, y, z, w, 0.11, 2.409);
    pieza(caja, '#b09f86', x, y * 0.5, z - 1.153, w + 0.044, y + 0.359, 0.145);
    pieza(caja, '#f3e4c4', x, y + 0.193, z - 1.153, w + 0.108, 0.128, 0.241);
    pieza(caja, '#d7c4a4', x + w * 0.5, y * 0.5, z, 0.12, y + 0.399, 2.395);
    pieza(caja, '#f3e4c4', x + w * 0.5, y + 0.199, z, 0.195, 0.112, 2.438);
    for (let j = 0; j < 6 + i; j++) {
      const a = x - w * 0.5 + 0.533 + j * 0.758;
      pieza(esfera, j % 2 ? '#699947' : '#3e7954', a, y + 0.282, z - 0.52, 0.556, 0.381, 0.564);
      if (j % 3)
        for (let k = -1; k <= 1; k++) {
          pieza(esfera, i % 2 ? '#e3525f' : '#ffd76b', a + 0.211 * k, y + 0.531 - 0.081 * k * k, z - 0.678, 0.155, 0.132, 0.169);
        }
    }
  }
  for (const z of [-8.137, -6.564, -5.127]) {
    pieza(caja, '#ae8b77', 0.626, 1.535, z, 0.518, 0.561, 1.542);
    pieza(caja, '#faeacd', 0.626, 1.823, z, 0.55, 0.079, 1.554);
  }
  // Murete y especies bajas al pie del lienzo que sube.
  for (let i = 0; i < 9; i++) {
    const x = -6.654 + i * 0.574;
    const y = 2.886 - i * 0.046;
    pieza(caja, '#eee0cb', x, y * 0.5, -0.025, 0.581, y, 0.578);
    pieza(esfera, i % 2 ? '#6c9b57' : '#42785c', x, y + 0.239, -0.105, 0.552, 0.461, 0.511);
    if (i % 3 === 0) pieza(poste, '#ad6245', x, y + 0.628, -0.238, 0.154, 0.287, 0.147);
  }
  return { nombre: RISCO.mata.nombre, superficies };
}

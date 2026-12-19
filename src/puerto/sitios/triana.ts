import * as T from 'three';
import { TRIANA } from '../../data/dialogos';
import type { Sitio, Taller } from '../maqueta';
import { letreros, tienda } from '../triana/vitrinas';
import { este, marfil, negro, oeste, piedra, tallerFachadas } from '../triana/canteria';
import { modernista, teatro } from '../triana/edificios';
import { palomas } from '../triana/palomas';
import { parque } from '../triana/parque';
import { peatones } from '../triana/peatones';
import { enlosar } from '../triana/cielo';
import { BANCOS, PALMERAS, LINEA, PLANTAS, PORTALES, SOMBREROS, TEATRO } from './triana-plano';

/** Casas, comercios y plaza del teatro miran al espacio peatonal.
 * Se acortan las distancias para poder ir andando de un extremo al otro. */
export function trazarTriana(t: Taller): Sitio {
  const {
    pieza,
    formas: { caja, esfera, poste },
  } = t;
  const { frente, terminar } = tallerFachadas(t);
  const letras = letreros();
  const hitos: NonNullable<Sitio['hitos']> = [{ nombre: TRIANA.rosa.nombre, superficies: [enlosar(t)] }];
  const canteria = new T.MeshStandardMaterial({ color: '#ba9c74' });
  // El plano táctil queda un poco dentro del muro, detrás de la pintura.
  function marcar(nombre: string, x: number, z: number, a: number, d: number, h: number) {
    const superficie = t.superficie(caja, canteria, x, h * 0.5, z, a, h, d, 1);
    hitos.push({ nombre, superficies: [superficie] });
    return superficie;
  }
  for (const [i, p] of PORTALES.entries()) {
    modernista(t, frente, letras.pintar, i);
    marcar(p.nombre, p.x + 0.092, p.z, 0.12, p.ancho - 0.039, p.alto - 0.084);
  }
  hitos[1].superficies.push(t.superficie(caja, canteria, 8.805, 4.063, 6.488, 7.368, 8.126, 0.119, 1));
  teatro(frente, letras.pintar);
  marcar(TRIANA.teatro.nombre, TEATRO.x, TEATRO.z - 0.729, 15.355, 0.188, 9.12);

  const tonos = [
    '#d09f6d',
    '#f3d9ac',
    '#93afa4',
    '#ba7571',
    '#c4aa8d',
    '#a8becc',
    '#d6916b',
    '#e2c67d',
    '#ede1c5',
    '#aebfb4',
  ];
  function comercio(x: number, z: number, ancho: number, alto: number, i: number, giro: number, conToldo = false) {
    const f = frente(x, z, giro);
    const color = tonos[(i + 2) % tonos.length];
    const tinte = ['#425465', '#88472e', '#387060', '#593933'][i % 4];
    f.caja(color, 0, alto * 0.5, -3.45, ancho - 0.018, alto, 6.9);
    f.caja(piedra, 0, 2.826, 0.09, ancho, 0.166, 0.275);
    f.caja(marfil, 0, alto - 0.127, -3.36, ancho + 0.017, 0.169, 7.258);
    f.caja('#a99a88', 0, alto + 0.012, -3.465, ancho - 0.396, 0.049, 6.383);
    f.caja(marfil, (ancho * 0.5 - 1.339) * (i % 2 ? 1 : -1), alto + 0.424, -4.911, 1.8, 0.85, 1.674);
    f.caja('#bfab95', (ancho * 0.5 - 1.339) * (i % 2 ? 1 : -1), alto + 0.876, -4.911, 1.985, 0.089, 1.775);
    const pisos = alto > 7.408 ? 2 : 1;
    const huecos = ancho > 5.9 ? 3 : 2;
    for (let k = 0; k < pisos; k++) {
      const dy = (alto - 2.8) / pisos,
        y = 2.856 + k * dy + dy * 0.428;
      for (let j = 0; j < huecos; j++) {
        const u = ((j - (huecos - 1) * 0.5) * ancho) / (huecos + 0.155);
        f.caja(marfil, u, y, 0.064, 1.291, 1.693, 0.157);
        f.caja(tinte, u, y, 0.149, 1.048, 1.564, 0.111);
        if ((i + k + j) % 4 === 0) f.luz(u, y, 0.214, 0.866, 1.299);
        else f.caja('#66858b', u, y, 0.222, 0.884, 1.309, 0.065);
        f.caja(tinte, u, y, 0.269, 0.074, 1.374, 0.059);
        f.caja(tinte, u, y + 0.241, 0.27, 0.937, 0.068, 0.071);
        f.caja(marfil, u, y - 0.858, 0.149, 1.505, 0.139, 0.325);
        if (i % 3 === 1) for (const l of [-1, 1]) f.caja(tinte, u + l * 0.661, y, 0.165, 0.29, 1.529, 0.111, 0, 0.402 * l);
        if (i % 3 === 2 && j === 0) f.arco('medio', marfil, u, y + 0.83, 0.026, 0.671, 0.307, 0.14);
        if (i % 2 && k === 0 && j === 1) f.balcon(u, y - 0.777, 1.776);
        if (i % 2 === 0 && j === 0) {
          f.caja('#ab4933', u, y - 0.663, 0.311, 0.909, 0.314, 0.32);
          for (let l = -3; l <= 3; l++) {
            f.flor('#476c38', u + l * 0.141, y - 0.442 + 0.088 * Math.sin(l), 0.374, 0.159, 0.18, 0.146);
            f.flor(l % 2 ? '#f46653' : '#f3d051', u + l * 0.153, y - 0.351, 0.456, 0.082);
          }
        }
      }
    }
    tienda(f, ancho, i, letras.pintar, conToldo);
  }
  comercio(SOMBREROS.x, SOMBREROS.z, 6.738, 6.214, 1, este);
  comercio(-LINEA, -2.61, 6.721, 7.987, 2, este);
  marcar(TRIANA.comercios.nombre, -LINEA - 0.167, 0.768, 0.198, 13.403, 5.842);
  for (const [a, b, h, i] of [
    [-36, -28.1, 7.58, 4],
    [-28.1, -21.5, 6.12, 9],
    [-21.5, -14.26, 7.875, 7],
    [-14.26, -5.982, 5.842, 6],
    [7.493, 14.4, 6.728, 8],
    [14.4, 21.9, 8.25, 10],
    [21.9, 29.3, 6.142, 3],
    [29.3, 36, 7.973, 5],
  ])
    comercio(-LINEA, (a + b) * 0.5, b - a, h, i, este, i % 3 === 0);
  for (const [a, b, h, i] of [
    [-28.212, -21.79, 7.983, 5],
    [10.938, 17.1, 7.914, 7],
    [17.1, 22.663, 6.131, 6],
  ])
    comercio(LINEA, (a + b) * 0.5, b - a, h, i, oeste, i === 5 || i === 6);
  comercio(8.574, 22.66, 6.881, 6.137, 9, 0, true);
  comercio(15.724, 8.784, 4.601, 6.938, 8, oeste);

  // Las dos caras interiores de la bocacalle también se ven al asomarse.
  const libreria = frente(14.135, 6.542);
  libreria.caja('#ca9578', 0, 3.356, -3.49, 3.218, 6.712, 6.983);
  libreria.caja(marfil, 0, 6.729, -3.414, 3.291, .164, 7.091);
  libreria.caja('#43595c', 0, 1.354, .115, 2.71, 2.698, .221);
  libreria.ventana(0, 3.49, 'medio', '#813c28', marfil, .695);
  for (const lado of [-1, 1]) {
    libreria.caja('#364b50', lado * .64, 1.387, .245, 1.209, 2.386, .084);
    libreria.luz(lado * .64, 1.759, .311, .811, 1.216);
    libreria.caja(negro, lado*.64, 1.851, .342, .967, .059, .076);
  }
  const fondo = frente(10.47, 10.926, Math.PI);
  fondo.caja('#f2ca89', 0, 2.837, -.47, 10.814, 5.674, .942);
  fondo.caja('#8d7e78', 0, .299, .046, 10.768, .569, .117);
  for (const u of [-3.968,-1.301,1.301,3.968]) {
    fondo.ventana(u, 3.077, 'medio', '#814735', marfil, .516);
    fondo.caja('#235857', u, 1.172, .138, 1.472, 2.412, .212);
    fondo.caja('#547774', u, 1.396, .264, 1.112, 1.648, .079);
    fondo.caja('#17464e', u, 1.288, .33, .086, 2.201, .083);
    fondo.caja('#e8ce9a', u, 2.438, .192, 1.786, .166, .441);
  }
  const placa = frente(8.58, 6.55);
  placa.caja('#185372', 1.22, 2.435, 0.253, 1.421, 0.36, 0.158);
  letras.pintar(placa, 13, 1.22, 2.429, 0.349, 1.212, 0.233);

  for (const [x, z] of BANCOS) {
    const f = frente(x, z, x > 0 ? oeste : este);
    for (const lado of [-1, 1]) {
      f.caja('#603932', lado * 0.833, 0.201, 0, 0.149, 0.408, 0.588);
      f.caja('#603932', lado * 0.833, 0.539, -0.214, 0.111, 0.747, 0.123);
    }
    for (let i = 0; i < 4; i++) f.caja(i % 2 ? '#df3d28' : '#cd301e', 0, 0.449, 0.201 - i * 0.138, 2.353, 0.117, 0.127);
    for (let i = 0; i < 3; i++) f.caja(i % 2 ? '#f3502e' : '#d6361d', 0, 0.569 + i * 0.135, -0.211, 2.353, 0.119, 0.12);
  }
  for (const [x, z] of PLANTAS) {
    pieza(poste, '#ac6742', x, 0.242, z, 0.881, 0.486, 0.881);
    pieza(poste, '#e39e60', x, 0.468, z, 0.962, 0.121, 0.962);
    pieza(poste, '#573822', x, 0.539, z, 0.797, 0.047, 0.797);
    for (let k = 0; k < 13; k++) {
      const a = k * 2.4,
        r = 0.116 + (k % 4) * 0.1,
        dx = x + r * Math.sin(a),
        dz = z + r * Math.cos(a);
      pieza(esfera, k % 2 ? '#749448' : '#42673c', dx, 0.697, dz, 0.213, 0.256, 0.218);
      pieza(esfera, k % 3 ? '#df4172' : '#ffb537', dx, 0.894 + 0.089 * Math.sin(k * 57), dz, 0.104, 0.081, 0.099);
    }
    if (x > 9) {
      pieza(poste, '#90603a', x, 1.575, z, 0.278, 2.981, 0.278);
      for (let k = 0; k < 12; k++)
        pieza(
          esfera,
          k % 3 ? '#708d46' : '#456b45',
          x + 0.784 * Math.cos(k * 2.4),
          3.439 + 0.487 * Math.sin(k * 1.374),
          z + 0.784 * Math.sin(k * 2.4),
          1.118,
          1.153,
          1.029,
        );
    } else {
      pieza(poste, negro, x, 1.943, z, 0.093, 2.916, 0.093);
      for (const h of [1.315, 3.122, 3.19]) pieza(poste, '#695736', x, h, z, 0.158, 0.09, 0.158);
      pieza(poste, negro, x, 3.354, z, 0.386, 0.097, 0.386);
      t.ventanas.push([x, 3.591, z, 0.241, 0.414, 0.241]);
      pieza(t.formas.piramide, negro, x, 3.905, z, 0.332, 0.269, 0.332, 0, Math.PI / 4);
      pieza(esfera, '#ac8253', x, 4.054, z, 0.057, 0.086, 0.057);
    }
  }

  for (const z of [34.77, 10.717]) {
    const x = z > 0 && z < 20 ? 10.097 : 0;
    const f = frente(x, z, z < 0 ? 0 : Math.PI);
    for (let k = -2; k <= 2; k++) f.pieza(poste, negro, k * 1.824, 0.323, 0, 0.17, 0.671, 0.17);
  }

  // A ambos lados de Stagno, alcorques y bancos en la franja exterior.
  for (const [x, z] of PALMERAS.slice(0, 2)) {
    for (const s of [-1, 1]) {
      pieza(caja, '#ccbaa2', x + s * 1.03, 0.169, z, 0.157, 0.33, 1.311);
      pieza(caja, '#ccbaa2', x, 0.169, z + s * 0.627, 2.218, 0.33, 0.166);
    }
    pieza(caja, '#623e24', x, 0.189, z, 1.974, 0.241, 1.21);
    for (let i = 0; i < 24; i++) {
      const u = x + ((i % 8) - 3.5) * 0.24,
        v = z + (Math.floor(i / 8) - 1) * 0.339;
      pieza(esfera, i % 3 ? '#3d743f' : '#708b41', u, 0.376, v, 0.207, 0.19, 0.226);
      pieza(
        esfera,
        i % 7 ? '#ffc321' : '#f48329',
        u + 0.075 * Math.sin(i),
        0.527 + 0.068 * Math.cos(i),
        v,
        0.126,
        0.091,
        0.119,
      );
    }
  }
  for (const x of [12.98, 25.342]) {
    const f = frente(x, 32.666, Math.PI);
    for (const h of [0.499, 0.678, 0.866]) f.caja('#a8663d', 0, h, -0.1, 3.019, 0.138, 0.093);
    for (const n of [0, 0.126, 0.252, 0.378]) f.caja('#c58b54', 0, 0.467, n, 3.048, 0.101, 0.117);
    for (const u of [-1.17, 1.17]) {
      f.caja(negro, u, 0.401, -0.112, 0.108, 0.858, 0.174);
      f.caja(negro, u, 0.193, 0.342, 0.084, 0.392, 0.11);
      f.caja(negro, u, 0.351, 0.156, 0.085, 0.107, 0.562);
    }
  }
  // La travesía cruza hacia Vegueta y queda fuera de las baldosas del paseo.
  pieza(caja, '#987f69', 0, -0.076, 38.17, 87, 0.118, 5.22);
  pieza(caja, '#545359', 0, -0.049, 38.29, 81, 0.094, 4.611);
  pieza(caja, '#a2978d', 33.533, -0.078, 7.53, 5.59, 0.131, 56.44);
  for (let i = -3; i <= 3; i++) pieza(caja, '#dfd8c8', 1.84, 0.0014, 38.31 + i * 0.645, 2.94, 0.014, 0.319);
  for (const x of [-10.153, -4.149, 5.227, 10.881, 17.886, 23.933, 30.119]) {
    pieza(caja, '#d3b88a', x, 0.192, 35.163, 3.268, 0.376, 0.741);
    for (let k = 0; k < 8; k++)
      pieza(
        esfera,
        k % 3 ? '#447755' : '#76914b',
        x + (k - 3.5) * 0.39,
        0.578 + 0.052 * Math.sin(2 * k),
        35.163,
        0.464,
        0.415,
        0.467,
      );
  }
  for (const x of [-7.453, 8.446, 14.347, 21.484, 26.922]) {
    pieza(poste, negro, x, 1.898, 35.033, 0.159, 3.869, 0.159);
    pieza(poste, negro, x, 0.369, 35.033, 0.265, 0.75, 0.265);
    for (const s of [-1, 1]) {
      pieza(caja, negro, x + s * 0.23, 3.549, 35.033, 0.638, 0.086, 0.112, 0, 0, s * 0.369);
      pieza(poste, negro, x + s * 0.47, 3.77, 35.033, 0.41, 0.128, 0.41);
      t.ventanas.push([x + s * 0.47, 4.067, 35.033, 0.331, 0.546, 0.331]);
      pieza(t.formas.piramide, negro, x + s * 0.47, 4.459, 35.033, 0.422, 0.316, 0.422, 0, Math.PI / 4);
    }
  }
  // Azoteas y calles transversales, algo más allá de la zona transitable.
  pieza(caja, '#ad9c8b', 0, -0.415, 0, 188, 0.741, 183);
  for (let k = -6; k <= 6; k++)
    for (const l of [-1, 1]) {
      for (const j of [0, 1]) {
        const x = j ? l * 44 : 8.152 * k,
          z = j ? 8.152 * k : l < 0 ? -76.44 : 46.217;
        const h = 4.837 + 4.332 * t.azar();
        pieza(caja, tonos[Math.floor(t.azar() * tonos.length)], x, h / 2, z, 7.978, h, 7.937);
        pieza(caja, '#eddbc6', x, h + 0.044, z, 8.211, 0.159, 8.112);
        pieza(caja, '#c7ab98', x + 2, h + 0.716, z - 0.36, 2.477, 1.378, 2.836);
        for (const r of [-2.276, 0, 2.276])
          for (let piso = 1; piso < h - 1; piso += 2.451)
            pieza(
              caja,
              negro,
              x + (j ? -4.016 * l : r),
              piso + 0.532,
              z + (j ? r : -4.017 * l),
              j ? 0.081 : 1.074,
              1.4,
              j ? 1.086 : 0.082,
            );
      }
    }
  parque(t, frente, letras.pintar, marcar);
  terminar();
  const andar = peatones(t.escena);
  const volar = palomas(t.escena);
  return {
    hitos,
    recortables: [canteria, letras.instalar(t.escena)],
    amarres: [],
    enSeco: [],
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, _noche, reverso) {
      volar(dt, tiempo, pos, reducir, detalle?.motivo === 'palomas', !!reverso);
      for (const pasear of andar) pasear(dt, tiempo, pos, reducir, !!detalle && detalle.motivo !== 'mayor');
    },
  };
}

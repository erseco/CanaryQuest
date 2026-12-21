import * as T from 'three';
import type { Oficio } from '../sistemas/OficiosMogan';
import { apoyo, CADERA, HUESO, TOBILLO } from './marcha';
import { tallerDePiezas } from './piezas';

/** Centro del tobillo y orientación de la suela en el marco del personaje. */
export type Apoyo = { posicion: T.Vector3; giro: T.Quaternion };
export const SEMICADERA = 0.116;

export function persona(x: number, z: number, pastor: boolean, oficio?: Oficio | 'guardiana' | 'graciosero' | 'pescador' | 'quesera' | 'fotografa' | 'veraneante' | 'bordadora' | 'guia' | 'vecina' | 'vecina-risco' | 'geologa' | 'cabrero' | 'cafetero' | 'cocinera' | 'panadera' | 'astronoma' | 'arbitra' | 'cestera' | 'ilustradora' | 'lidia' | 'vera' | 'marisa') {
  const { pieza, reunir, bola, cubo } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.48, 0.55, 1, 10);
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const grupo = new T.Group();
  function articulacion(padre: T.Group, x: number, y: number, z = 0) {
    const nudo = new T.Group();
    padre.add(nudo);
    nudo.position.set(x, y, z);
    return nudo;
  }
  const viajero = !pastor && !oficio;
  const felo = oficio === 'graciosero';
  const nira = oficio === 'guardiana';
  const buzo = oficio === 'fotografa';
  const lidia = oficio === 'lidia', vera = oficio === 'vera', marisa = oficio === 'marisa';
  const ana = oficio === 'vecina-risco';
  const dibuja = oficio === 'ilustradora';
  const bordadora = oficio === 'bordadora';
  const arbitra = oficio === 'arbitra';
  const astronoma = oficio === 'astronoma';
  const geologa = oficio === 'geologa';
  const verano = oficio === 'veraneante';
  const cabrero = oficio === 'cabrero';
  const cafetero = oficio === 'cafetero';
  const cocina = oficio === 'cocinera', panadera = oficio === 'panadera';
  const camisa = oficio ? { lonja: '#eff6d3', barro: '#9e4441', red: '#38989b', pescador: '#df9448', graciosero: '#fff1d2', guardiana: '#247d76', quesera: '#ffead2', fotografa: '#152e49', veraneante: '#b63e4d', bordadora: '#aa3354', guia: '#ce5d29', arbitra: '#fffce7', cestera: '#df7151', vecina: '#47878f', 'vecina-risco': '#202432', astronoma: '#24416c', geologa: '#356477', cabrero: '#4d7463', cafetero: '#f5e1c4', cocinera: '#ffcf73', panadera: '#9ac2c2', ilustradora: '#197b85', lidia: '#cf6b46', vera: '#657e52', marisa: '#338b86' }[oficio]
    : pastor ? '#c89860' : '#168897';
  const piel = '#e6a370', cuero = '#9e4c2b', hilo = '#ffae4b', pelo = marisa ? '#ddd2bf' : vera ? '#322d43' : ana ? '#1c1b26' : panadera ? '#6d4934' : nira ? '#3d2533' : felo ? '#c1bab0' : cafetero ? '#726762' : cabrero ? '#6d4938' : oficio === 'vecina' ? '#aaa1a0' : bordadora ? '#575063' : verano ? '#c8b7a3' : pastor ? '#a68862' : '#4a2d23';
  const pelvis = articulacion(grupo, 0, CADERA);
  const tronco = articulacion(pelvis, 0, 0);
  const cabeza = articulacion(tronco, 0, 0.661);
  const ojos = articulacion(cabeza, 0, 0.008, 0.24);
  const mochila = articulacion(tronco, 0, 0.235, -0.212);
  const piernas: { muslo: T.Group; rodilla: T.Group; bota: T.Group }[] = [];
  const brazos: { brazo: T.Group; codo: T.Group }[] = [];
  for (const lado of [-1, 1]) {
    const muslo = articulacion(pelvis, lado * SEMICADERA, 0);
    const rodilla = articulacion(muslo, 0, -HUESO);
    const bota = articulacion(rodilla, 0, -HUESO);
    bota.name = lado < 0 ? 'Bota izquierda' : 'Bota derecha';
    piernas.push({ muslo, rodilla, bota });
    pieza('#35445a', 0, -0.101, 0, 0.189, 0.265, 0.195, poste);
    reunir(muslo);
    pieza('#29394b', 0, -0.075, 0, 0.158, 0.212, 0.157, poste);
    pieza(felo ? '#ffa628' : buzo ? '#203450' : '#70503a', 0, -0.178, 0, 0.181, 0.13, 0.186, poste);
    pieza(felo ? '#d97726' : buzo ? '#00c5c6' : '#b0693e', 0, -0.126, 0, 0.192, 0.046, 0.2, poste);
    reunir(rodilla);
    pieza(felo ? '#ffb338' : buzo ? '#1e3341' : '#77422c', 0, 0.001, 0.049, 0.225, 0.172, 0.339, redondo);
    pieza('#402f2b', 0, 0.022 - TOBILLO, 0.052, 0.185, 0.044, 0.284);
    pieza('#dfa557', 0, 0.062, 0.078, 0.126, 0.021, 0.038, undefined, 0.2);
    reunir(bota);

    const brazo = articulacion(tronco, lado * 0.265, 0.358);
    const codo = articulacion(brazo, lado * 0.03, -0.196);
    brazos.push({ brazo, codo });
    pieza(camisa, lado * 0.017, -0.077, 0, 0.183, 0.213, 0.182, poste, 0, 0, lado * 0.145);
    pieza(camisa, 0, 0.009, 0, 0.195, 0.156, 0.183, bola);
    reunir(brazo);
    pieza(camisa, 0, -0.032, 0, 0.16, 0.14, 0.163, poste);
    pieza(felo ? '#1b5173' : buzo ? '#0bd3be' : viajero ? '#8ac6b1' : ana ? '#363949' : '#efd08d', 0, -0.092, 0, 0.168, 0.048, 0.17, poste);
    pieza(piel, 0, -0.159, 0.012, 0.177, 0.178, 0.183, redondo);
    reunir(codo);
  }

  pieza(camisa, 0, 0.19, 0, 0.481, 0.499, 0.352, poste);
  pieza(camisa, 0, 0.37, 0, 0.555, 0.201, 0.392, redondo);
  pieza('#273643', 0, -0.015, 0, 0.433, 0.128, 0.335, poste);
  if (nira) {
    // Chaquetilla de dos tonos con un broche del color del lago.
    pieza('#143649', 0, .076, 0, .501, .147, .393, poste);
    for (const l of [-1, 1]) {
      pieza('#fbd597', .07 * l, .345, .196, .05, .201, .051, cubo, 0, 0, -l * .727);
      pieza('#14565c', .142 * l, .171, .148, .112, .055, .061);
    }
    pieza('#ffbf62', 0, .274, .217, .113, .147, .048, redondo);
    pieza('#73ece9', 0, .281, .24, .074, .089, .036, redondo);
  } else if (felo) {
    // Jersey marinero y silbato de latón sujeto al cuello.
    for (let i = 0; i < 4; i++) {
      const d = 0.506 + (3 - i) * 0.012;
      pieza('#2a5b88', 0, 0.031 + i * 0.088, 0, d, 0.04, d * 0.736, poste);
    }
    pieza('#193b5b', 0, 0.41, 0, 0.53, 0.069, 0.455, poste);
    for (const s of [-1, 1]) pieza('#98513c', 0.062 * s, 0.306, 0.213, 0.018, 0.244, 0.024, cubo, 0, 0, -s * 0.512);
    pieza('#ffbc4c', 0, 0.177, 0.222, 0.071, 0.098, 0.047, poste);
  } else if (oficio === 'guia') {
    pieza('#143d50', 0, 0.024, 0, 0.527, 0.112, 0.381, poste);
    for (const l of [-1, 1]) {
      pieza('#ffce58', l * 0.136, 0.247, 0.104, 0.078, 0.338, 0.181);
      pieza('#ffce58', l * 0.169, 0.26, -0.126, 0.081, 0.329, 0.106);
    }
    pieza('#fff3bc', 0, 0.203, 0, 0.532, 0.061, 0.396, poste);
    pieza('#153445', -0.059, 0.259, 0.2, 0.128, 0.164, 0.034);
    pieza('#fffadc', -0.059, 0.268, 0.218, 0.09, 0.072, 0.009);
    pieza('#244451', 0.246, 0.052, 0.077, 0.102, 0.218, 0.135);
    pieza('#382534', 0.266, 0.171, 0.083, 0.022, 0.124, 0.018);
  } else if (buzo) {
    for (const l of [-1, 1]) {
      pieza('#08b6ba', l * 0.178, 0.246, 0.106, 0.091, 0.378, 0.091, poste, 0, 0, -l * 0.269);
      pieza('#ffb324', l * 0.079, 0.325, 0.171, 0.158, 0.055, 0.023, undefined, 0, 0, l * 0.51);
    }
    pieza('#4b8297', 0, 0.162, 0.181, 0.024, 0.344, 0.037);
  } else if (oficio === 'cestera') {
    pieza('#255561', 0, -.046, 0, .619, .438, .46, poste);
    pieza('#208887', 0, .077, .186, .348, .518, .10);
    for (const l of [-1, 1]) pieza('#fff0bc', l * .14, .314, .155, .056, .219, .054, undefined, -.729);
    for (let k = 0; k < 3; k++) pieza(k === 1 ? '#fa9a4f' : '#ffe5a7', 0, -.119 + .038 * k, .24, .33, .022, .021);
    pieza('#2a5960', -.048, .144, .239, .144, .126, .023);
    pieza('#ffeac4', -.048, .188, .252, .146, .023, .017);
  } else if (ana) {
    // Pañuelo palestino anudado al cuello, con la punta sobre el pecho.
    const rojo = '#d71940', blanco = '#fff4df';
    const punta = new T.CylinderGeometry(Math.SQRT1_2, 0, 1, 4, 1, false, Math.PI / 4);
    const cuello = new T.CylinderGeometry(.5, .5, 1, 16);
    const rombo = cubo.clone().rotateZ(Math.PI / 4);
    pieza('#991330', 0, .361, 0, .62, .108, .525, cuello);
    pieza(rojo, 0, .39, .012, .64, .099, .548, cuello);
    pieza(blanco, 0, .435, .012, .639, .016, .551, cuello);
    pieza('#b91436', 0, .436, .012, .582, .056, .503, poste);
    pieza(rojo, 0, .247, .192, .34, .204, .136, punta);
    for (let fila = 0; fila < 4; fila++) {
      for (let i = 0; i <= fila; i++) {
        pieza(blanco, (i - fila / 2) * .062, .18 + fila * .036, .205 + fila * .012, .026, .026, .009, rombo, .322);
      }
    }
    for (let i = 0; i < 32; i++) {
      const a = i * Math.PI / 16, r = i % 2 ? .982 : 1;
      pieza(blanco, .32 * r * Math.sin(a), i % 2 ? .407 : .365, .012 + .274 * r * Math.cos(a), .033, .028, .012, rombo, 0, a);
    }
  } else if (oficio === 'vecina') {
    pieza('#415378', 0, -0.024, 0, 0.618, 0.483, 0.459, poste);
    for (const [i, color] of ['#ffcc6d', '#fbf2da', '#de525b'].entries()) {
      pieza(color, 0, 0.341 - i * 0.029, 0.049, 0.539, 0.036, 0.455, poste);
      pieza(color, -0.118, 0.11 - i * 0.046, 0.226, 0.136, 0.047, 0.054);
    }
    pieza('#d94b4c', -0.118, 0.226, 0.216, 0.136, 0.202, 0.066);
    for (const y of [0.217, 0.122, 0.04]) pieza('#fac66b', 0.056, y, 0.197, 0.045, 0.048, 0.042, bola);
  } else if (dibuja) {
    pieza('#173d51', 0, -.076, 0, .552, .236, .371, poste);
    pieza('#f7cd77', 0, .113, .16, .361, .499, .088);
    pieza('#c87943', 0, .061, .212, .262, .174, .027);
    for (const l of [-1, 1]) {
      pieza('#e4aa59', l * .143, .371, .131, .053, .221, .059, undefined, -.618);
      pieza(l < 0 ? '#214392' : '#f64932', .047 * l, .146, .224, .034, .131, .024, undefined, 0, 0, -.216 * l);
    }
  } else if (bordadora) {
    pieza('#286367', 0, -0.07, 0, 0.578, 0.343, 0.448, poste);
    pieza('#f4d6a0', 0, 0.087, 0.177, 0.386, 0.511, 0.096);
    for (const l of [-1, 1]) {
      pieza('#f8ebbb', l * 0.129, 0.381, 0.129, 0.086, 0.216, 0.067, undefined, -0.66);
      pieza('#bd3750', l * 0.154, 0.081, 0.226, 0.027, 0.48, 0.012);
      for (let i = 0; i < 3; i++)
        pieza('#327679', l * 0.077, 0.206 - i * 0.118, 0.226, 0.074, 0.066, 0.01, undefined, 0, 0, 0.78);
    }
    pieza('#bd3750', 0, -0.106, 0.226, 0.327, 0.032, 0.013);
  } else if (arbitra) {
    // Polo claro, silbato de metal y cordón azul.
    for (const l of [-1, 1]) {
      pieza('#182c51', l * .062, .323, .195, .014, .264, .019, cubo, .011, 0, -.489 * l);
      pieza('#193854', l * .099, .421, .118, .097, .088, .067, cubo, 0, 0, .477 * l);
    }
    pieza('#ffa938', .164, .301, .144, .065, .075, .029, cubo, 0, .388, .784);
    pieza('#243658', 0, .028, 0, .503, .067, .383, poste);
    pieza('#8398a4', 0, .191, .201, .063, .082, .049, cubo, .253);
    pieza('#cedcde', 0, .147, .216, .078, .058, .053, redondo);
  } else if (astronoma) {
    // Anorak de cuadros acolchados, bufanda a rayas y pase de visitante.
    for (let i = 0; i < 4; i++)
      pieza(i%2 ? '#254a67' : '#2d5574', 0, i * .12 - .034, 0, .561, .158, .461, poste);
    pieza('#203349', 0, .339, -.196, .61, .266, .425, redondo);
    pieza('#91c6ce', 0, .139, .244, .024, .517, .019);
    pieza('#cf3c45', 0, .414, 0, .597, .138, .524, poste);
    pieza('#ffac50', 0, .402, .002, .602, .028, .528, poste);
    pieza('#c53141', -.162, .278, .242, .139, .332, .081, cubo, .072, 0, -.302);
    pieza('#ffb961', -.202, .164, .273, .14, .032, .029, cubo, .072, 0, -.302);
    pieza('#f9efcb', .13, .179, .234, .15, .108, .033);
    pieza('#28abbb', .13, .211, .256, .146, .029, .015);
    pieza('#325a88', .101, .158, .253, .04, .037, .024);
  } else if (geologa) {
    // Chaleco de bolsillos y credencial colgada al cuello.
    for (const s of [-1, 1]) {
      pieza('#326053', s * 0.178, 0.163, 0.102, 0.187, 0.448, 0.225);
      pieza('#d5ac55', s * 0.181, 0.14, 0.216, 0.139, 0.112, 0.046);
      pieza('#f9c361', s * 0.059, 0.273, 0.225, 0.022, 0.285, 0.019, cubo, 0, 0, -s * 0.383);
    }
    pieza('#fff1bd', 0, 0.086, 0.239, 0.116, 0.135, 0.03);
    pieza('#287a78', 0, 0.127, 0.261, 0.105, 0.033, 0.019);
    pieza('#1a2934', 0, -0.07, 0, 0.56, 0.12, 0.404, poste);
  } else if (panadera) {
    pieza('#fff2d6', 0, 0.104, 0.202, 0.456, 0.519, 0.042);
    pieza('#fff4d8', 0, 0.063, 0, 0.54, 0.072, 0.442, poste);
    for (const s of [-1, 1]) {
      pieza('#fff2d6', s * 0.139, 0.351, 0.164, 0.053, 0.187, 0.067, cubo, 0, 0, -s * 0.283);
      pieza('#c34838', s * 0.198, 0.091, 0.226, 0.022, 0.508, 0.015);
      for (let i = 0; i < 3; i++) pieza('#bb6325', s * 0.031, 0.154 + i * 0.047, 0.232, 0.034, 0.083, 0.02, bola, 0, 0, -s * 0.791);
    }
    pieza('#c34838', 0, -0.106, 0.228, 0.405, 0.035, 0.012);
  } else if (cocina) {
    // Delantal cruzado y espiga de maíz bordada.
    pieza('#25847d', 0, 0.091, 0.198, 0.443, 0.552, 0.041);
    pieza('#28756c', 0, 0.086, 0, 0.555, 0.069, 0.438, poste);
    for (const s of [-1, 1]) {
      pieza('#227569', s * 0.135, 0.36, 0.159, 0.05, 0.188, 0.077, cubo, 0, 0, -s * 0.195);
      pieza('#ffebae', s * 0.115, 0.324, 0.223, 0.036, 0.037, 0.025, bola);
      pieza('#9fcc65', s * 0.046, 0.131, 0.236, 0.049, 0.111, 0.022, redondo, 0, 0, -0.767*s);
    }
    pieza('#ffbe36', 0, 0.183, 0.228, 0.072, 0.158, 0.033, redondo);
    for (let k=0;k<4;k++) pieza('#faf3ca', 0, -0.125+k*0.042, 0.221, 0.427, 0.017, 0.012);
  } else if (cafetero) {
    // Delantal con un paño de cuadros metido en el bolsillo.
    pieza('#884235', 0, 0.116, 0.184, 0.419, 0.516, 0.054);
    pieza('#833a31', 0, 0.097, 0, 0.533, 0.066, 0.431, poste);
    for (const s of [-1, 1]) pieza('#924437', 0.143 * s, 0.348, 0.147, 0.046, 0.194, 0.083, cubo, 0, 0, -s * 0.161);
    pieza('#5f3031', 0.064, 0.118, 0.225, 0.216, 0.101, 0.029);
    pieza('#fff2d6', 0.073, 0.042, 0.249, 0.167, 0.238, 0.032);
    for (const l of [-1, 1]) {
      pieza('#238b88', 0.073 + 0.052 * l, 0.042, 0.266, 0.017, 0.239, 0.011);
      pieza('#238b88', 0.073, 0.042 + 0.054 * l, 0.265, 0.168, 0.021, 0.013);
    }
    pieza('#ffc751', -0.084, 0.266, 0.21, 0.099, 0.087, 0.036, bola);
  } else if (cabrero) {
    // Pañuelo anudado y zurrón al costado.
    pieza('#9d3927', 0, 0.422, 0, 0.533, 0.113, 0.443, poste);
    pieza('#b6492d', 0, 0.352, 0.195, 0.317, 0.24, 0.071, bola, 0, 0, 0.16);
    pieza('#72422c', 0, 0.199, 0.196, 0.059, 0.628, 0.038, cubo, 0, 0, 0.726);
    pieza('#9d5834', 0.236, 0.026, 0.068, 0.191, 0.298, 0.329, redondo);
    pieza('#bd7447', 0.247, 0.097, 0.062, 0.195, 0.146, 0.314, redondo);
    pieza('#e8ac55', 0.341, 0.079, 0.105, 0.023, 0.049, 0.043, bola);
  } else if (verano) {
    for (const lado of [-1, 1]) {
      pieza('#fff3bf', lado * 0.087, 0.354, 0.181, 0.132, 0.164, 0.032, bola, 0, 0, lado * 0.68);
      for (let i = 0; i < 3; i++)
        pieza('#ffe99f', lado * 0.127, 0.038 + i * 0.103, 0.155, 0.048, 0.04, 0.039, bola);
    }
    pieza('#306d68', 0, -0.024, 0, 0.548, 0.238, 0.438, poste);
    pieza('#f7be53', 0, 0.074, 0, 0.555, 0.052, 0.442, poste);
  } else if (lidia || vera || marisa) {
    if (marisa) {
      pieza('#db785f', 0, .39, 0, .57, .102, .47, poste);
      pieza('#db785f', .106, .27, .186, .105, .21, .051, cubo, 0, 0, .2);
    } else {
      pieza(lidia ? '#255364' : '#4d6657', 0, .13, .166, .345, .392, .066);
      for (const l of [-1, 1]) pieza('#ffe3a1', l * .132, .324, .175, .043, .179, .036);
    }
  } else if (oficio) {
    const tela = oficio === 'barro' ? '#f0cf91' : oficio === 'red' ? '#952f52' : oficio === 'quesera' ? '#156956' : '#18536c';
    pieza(tela, 0, 0.146, 0.175, 0.36, 0.495, 0.061);
    pieza('#fff1be', 0, 0.205, 0.21, 0.36, 0.031, 0.022);
  } else if (pastor) {
    pieza('#805c42', 0.32, 0.14, 0.1, 0.045, 1.3, 0.045, poste);
  } else {
    pieza('#075767', 0, 0.007, 0, 0.508, 0.073, 0.385, poste);
    pieza('#ed7430', 0, 0.439, 0, 0.567, 0.135, 0.508, poste);
    pieza(hilo, 0, 0.422, 0.035, 0.55, 0.063, 0.496, poste, 0, 0, 0.109);
    pieza('#ef762e', 0.078, 0.336, 0.212, 0.121, 0.198, 0.047, undefined, -0.097, 0, 0.37);
    pieza(hilo, 0.046, 0.386, 0.248, 0.128, 0.132, 0.111, bola);
    for (const lado of [-1, 1]) {
      pieza('#683624', lado * 0.144, 0.211, 0.152, 0.063, 0.399, 0.055, undefined, 0, 0, -lado * 0.071);
      pieza('#f7cd72', lado * 0.142, 0.161, 0.188, 0.071, 0.048, 0.02);
    }
  }
  reunir(tronco);
  if (viajero) {
    pieza(cuero, 0, -0.012, -0.031, 0.421, 0.386, 0.19);
    pieza('#c8793f', 0, -0.052, -0.151, 0.317, 0.197, 0.076);
    pieza('#da884c', 0, 0.093, -0.108, 0.431, 0.146, 0.121, undefined, -0.14);
    pieza('#6a3523', 0, 0.044, -0.188, 0.08, 0.142, 0.031);
    pieza('#f7d476', 0, 0.045, -0.211, 0.064, 0.07, 0.031);
    pieza('#c3c483', 0, 0.229, -0.061, 0.137, 0.513, 0.137, poste, 0, 0, Math.PI / 2);
    for (const lado of [-1, 1]) pieza('#70492a', lado * 0.135, 0.229, -0.061, 0.154, 0.036, 0.154, poste, 0, 0, Math.PI / 2);
    reunir(mochila);
  }

  pieza(piel, 0, 0, 0.008, 0.566, 0.54, 0.518, redondo);
  pieza('#edab74', 0, -0.035, 0.251, 0.078, 0.068, 0.078, bola);
  for (const lado of [-1, 1]) {
    pieza(piel, lado * 0.265, -0.008, 0.005, 0.102, 0.158, 0.093, redondo);
    pieza('#cd7151', lado * 0.169, -0.056, 0.199, 0.072, 0.035, 0.024, bola, 0, lado * 0.59);
  }
  pieza(pelo, 0, 0.063, -0.083, 0.593, 0.538, 0.461, redondo);
  if (lidia || vera || marisa) {
    pieza(pelo, 0, .019, -.154, .631, .568, .408, redondo);
    for (const l of [-1, 1]) pieza(pelo, l * .26, .028, .028, .113, .372, .261, redondo);
    if (vera) {
      pieza(pelo, 0, .2, 0, .638, .331, .563, redondo);
      const gafas = new T.TorusGeometry(.083, .014, 5, 16);
      for (const l of [-1, 1]) pieza('#263448', l * .106, .017, .257, 1, 1, 1, gafas, 0, l * .22);
      pieza('#263448', 0, .024, .268, .066, .018, .022);
    } else if (lidia) {
      pieza('#ecc563', 0, .206, -.021, .662, .299, .624, redondo);
      pieza('#ffdc78', 0, .135, -.014, .64, .074, .566, poste);
      pieza('#ecc563', .259, .074, -.193, .163, .286, .142, bola, 0, 0, .49);
    } else {
      pieza('#33465f', 0, .226, -.014, .66, .293, .62, redondo);
      pieza('#4b7086', 0, .148, .214, .51, .044, .383, poste);
    }
  } else if (ana) {
    const montura = new T.TorusGeometry(.083, .013, 5, 16);
    pieza(pelo, 0, .176, -.058, .668, .386, .604, redondo);
    pieza(pelo, 0, -.046, -.192, .604, .425, .317, redondo);
    for (const l of [-1, 1]) {
      pieza(pelo, l * .266, .074, -.047, .185, .468, .428, redondo, -.42, 0, l * .17);
      pieza('#2b2936', l * .254, -.13, -.09, .209, .226, .411, redondo, .34, l * .28);
      pieza(pelo, l * .229, -.189, -.024, .189, .157, .308, redondo, .15, -l * .3);
      pieza('#34323f', l * .143, .008, -.249, .274, .491, .227, redondo, .09, 0, l * -.33);
      pieza('#161521', l * .106, .012, .261, 1.09, .91, 1, montura, 0, l * .21);
      pieza('#161521', l * .225, .047, .18, .026, .024, .169, cubo, 0, -l * .45);
    }
    pieza('#161521', 0, .025, .272, .061, .019, .025);
    // La raya a un lado deja caer las mechas claras sobre la sien.
    pieza(pelo, -.112, .22, .163, .467, .211, .275, redondo, 0, -.32, .53);
    pieza(pelo, .183, .199, .147, .299, .162, .252, redondo, 0, .35, -.69);
    const mecha = (color: string, radio: number, puntos: [number, number, number][]) => {
      const curva = new T.CatmullRomCurve3(puntos.map(([x, y, z]) => new T.Vector3(x, y, z)));
      pieza(color, 0, 0, 0, 1, 1, 1, new T.TubeGeometry(curva, 14, radio, 5));
    };
    mecha('#b9bac4', .022, [
      [.066, .294, .209], [.033, .311, .281], [-.075, .24, .299], [-.192, .184, .264],
      [-.262, .126, .199], [-.321, .072, .111], [-.354, .035, -.02], [-.311, -.028, -.096],
    ]);
    mecha('#f4f1ef', .013, [
      [.054, .256, .238], [-.031, .221, .296], [-.112, .171, .279], [-.184, .146, .253],
      [-.242, .1, .183], [-.262, .092, .157], [-.32, .04, .091],
    ]);
    mecha('#a5a4b0', .018, [
      [.107, .277, .17], [.16, .247, .26], [.238, .188, .245], [.292, .114, .161], [.337, .068, .07], [.318, .025, -.054],
    ]);
    for (const l of [-1, 1]) {
      mecha('#9595a1', .016, [
        [.054, .296, .068], [l * .132, .343, -.069], [l * .262, .275, -.131], [l * .318, .145, -.177],
        [l * .325, .068, -.198], [l * .275, .001, -.245], [l * .208, -.138, -.286], [l * .141, -.183, -.241],
      ]);
      mecha('#666672', .011, [
        [.04, .324, -.118], [l * .069, .324, -.218], [l * .132, .203, -.303],
        [l * .12, .06, -.345], [l * .078, -.084, -.347], [l * .044, -.199, -.269],
      ]);
    }
  } else if (nira) {
    pieza(pelo, 0, .169, 0, .637, .359, .609, redondo);
    pieza('#663949', -.053, .261, -.283, .422, .352, .359, redondo);
    pieza('#f8ae55', -.018, .211, -.253, .353, .111, .302, poste, .665);
    for (const l of [-1, 1]) {
      pieza(pelo, l * .216, .112, .133, .127, .349, .189, redondo, -.1, 0, l * .377);
      pieza('#65d5c6', l * .284, -.106, .069, .055, .103, .049, redondo);
    }
    pieza('#ff9f3e', .216, .225, .179, .136, .047, .08, cubo, .615, .158, -.743);
  } else if (oficio === 'cestera') {
    pieza(pelo, 0, .174, 0, .626, .323, .541, redondo);
    pieza('#f3ba4a', 0, .226, -.055, .668, .236, .591, redondo, .275);
    pieza('#fcf2ce', 0, .202, -.018, .658, .056, .581, poste, .242);
    for (const l of [-1, 1]) {
      pieza(pelo, l * .234, .089, .125, .092, .19, .145, redondo, 0, 0, l * .398);
      pieza('#fec744', l * .28, -.09, .052, .063, .095, .071, redondo);
      pieza('#ee9930', -.218 + l * .068, .286, .123, .091, .193, .095, bola, -.282, 0, -.64 * l);
    }
    pieza('#bb5338', -.211, .241, .175, .104, .095, .071, redondo);
  } else if (oficio === 'guia') {
    pieza('#392d2c', 0, 0.147, -0.027, 0.607, 0.257, 0.574, redondo);
    for (const lado of [-1, 1]) {
      pieza('#37252b', lado * 0.17, 0.061, -0.206, 0.264, 0.357, 0.223, redondo);
      pieza('#f3b84b', lado * 0.277, -0.079, 0.029, 0.061, 0.071, 0.063, redondo);
    }
  } else if (dibuja) {
    pieza(pelo, 0, .103, -.07, .648, .62, .591, redondo);
    for (const l of [-1, 1]) {
      pieza(pelo, .238 * l, .055, .045, .141, .424, .242, redondo, -.178, 0, .17 * l);
      pieza('#f9c664', .266 * l, -.076, .118, .061, .112, .061, redondo);
    }
    pieza('#e75735', 0, .204, .013, .683, .109, .612, poste, .147);
    pieza(pelo, .139, .321, -.113, .421, .337, .392, redondo);
    pieza('#fbc353', .227, .339, -.107, .034, .485, .034, poste, 0, 0, -.919);
    pieza('#dc4b2a', .073, .214, .196, .387, .148, .169, redondo, .133, 0, -.117);
    pieza('#ffb949', .201, .183, .265, .099, .088, .085, bola);
  } else if (bordadora) {
    pieza(pelo, 0, 0.16, 0.019, 0.608, 0.347, 0.548, redondo);
    pieza('#218888', 0, 0.219, -0.059, 0.671, 0.304, 0.611, redondo, 0.236);
    pieza('#fbe6a6', 0, 0.201, 0.012, 0.656, 0.068, 0.569, poste, 0.233);
    for (const l of [-1, 1]) {
      pieza('#ffbc4d', l * 0.279, -0.084, 0.05, 0.067, 0.095, 0.059, redondo);
      pieza(pelo, l * 0.203, 0.124, 0.136, 0.116, 0.286, 0.206, redondo, 0, 0, l * 0.69);
      pieza('#d9f3c1', l * 0.137, 0.327, -0.064, 0.067, 0.065, 0.082, bola);
      pieza('#1d6869', l * 0.078, 0.15, -0.323, 0.137, 0.287, 0.129, redondo, 0, 0, l * 0.793);
    }
    pieza('#d2f3c9', 0, 0.344, 0.057, 0.072, 0.068, 0.077, bola);
    pieza('#22a494', 0, 0.205, -0.319, 0.219, 0.194, 0.219, redondo);
  } else if (arbitra) {
    pieza(pelo, 0, .126, -.044, .607, .393, .546, redondo);
    pieza('#513139', -.149, .152, .153, .306, .152, .197, redondo, 0, .416, .571);
    pieza('#3e2734', .092, .166, .166, .362, .144, .181, redondo, 0, -.253, -.41);
    pieza('#ffb541', 0, .178, -.302, .176, .152, .121, redondo);
    pieza('#513139', 0, .047, -.375, .272, .381, .175, redondo, .429);
    for (const s of [-1, 1]) pieza(pelo, s*.244, .082, .062, .098, .208, .162, redondo);
  } else if (astronoma) {
    const montura = new T.TorusGeometry(.081, .012, 5, 16);
    for (const l of [-1, 1]) {
      pieza('#462623', l*.217, .033, -.09, .189, .407, .402, redondo);
      pieza('#613334', l*.215, .126, .12, .153, .233, .181, redondo, 0, 0, l*.577);
      pieza('#152338', l*.106, .012, .253, 1, 1, 1, montura, 0, l*.19);
      pieza('#f5b556', l*.278, -.083, .064, .052, .071, .052, bola);
    }
    pieza('#152338', 0, .023, .26, .075, .019, .026);
    pieza('#335b80', 0, .222, -.018, .619, .374, .594, redondo);
    pieza('#193b5c', 0, .175, -.015, .645, .113, .62, poste);
    pieza('#51adbf', 0, .19, -.014, .65, .025, .631, poste);
    pieza('#ffba47', 0, .416, -.027, .131, .131, .13, redondo);
    pieza('#ffdd81', -.115, .169, .285, .077, .077, .024, cubo, 0, -.335, .786);
  } else if (geologa) {
    pieza('#5a3223', 0, 0.19, -0.04, 0.621, 0.389, 0.609, redondo);
    pieza('#6d3526', 0.142, 0.273, -0.275, 0.314, 0.307, 0.315, redondo);
    pieza('#e19437', 0.124, 0.257, -0.224, 0.267, 0.115, 0.294, poste);
    const montura = new T.TorusGeometry(0.083, 0.014, 5, 16);
    for (const s of [-1, 1]) {
      pieza('#154349', s * 0.106, 0.017, 0.257, 1, 1, 1, montura, 0, s * 0.22);
      pieza('#4b2824', s * 0.247, 0.095, 0.031, 0.111, 0.242, 0.288, redondo);
      pieza('#ffc14d', s * 0.277, -0.06, 0.036, 0.051, 0.086, 0.053, redondo);
    }
    pieza('#164049', 0, 0.029, 0.264, 0.066, 0.019, 0.024);
  } else if (verano) {
    pieza(pelo, 0, 0.189, -0.041, 0.627, 0.371, 0.606, redondo);
    pieza('#b33b38', 0, 0.299, -0.208, 0.263, 0.088, 0.264, poste);
    pieza('#dfd1bb', 0, 0.352, -0.211, 0.339, 0.291, 0.333, redondo);
    const montura = new T.TorusGeometry(0.085, 0.012, 5, 16);
    for (const lado of [-1, 1]) {
      pieza('#563027', lado * 0.107, 0.01, 0.258, 1, 1, 1, montura, 0, lado * 0.214);
      pieza('#563027', lado * 0.239, 0.009, 0.116, 0.023, 0.026, 0.267, undefined, 0, -lado * 0.423);
      pieza('#ffdc6b', lado * 0.282, -0.076, 0.054, 0.049, 0.092, 0.047, redondo);
      pieza(pelo, lado * 0.208, 0.164, 0.104, 0.169, 0.319, 0.201, redondo, 0, 0, lado * 0.891);
    }
    pieza('#563027', 0, 0.03, 0.277, 0.066, 0.021, 0.024);
    montura.dispose();
  } else if (buzo) {
    pieza(pelo, 0, 0.177, -0.035, 0.614, 0.364, 0.563, redondo);
    pieza(pelo, -0.024, 0.282, -0.201, 0.326, 0.362, 0.349, redondo);
    pieza('#0b9da7', 0, 0.181, 0.023, 0.608, 0.099, 0.605, poste);
    pieza('#192734', 0, 0.171, 0.251, 0.511, 0.116, 0.086);
    for (const l of [-1, 1]) {
      pieza('#f2b834', l * 0.123, 0.169, 0.262, 0.263, 0.185, 0.102, redondo);
      pieza('#085675', l * 0.123, 0.169, 0.278, 0.227, 0.149, 0.099, redondo);
      pieza('#54d1da', l * 0.119, 0.176, 0.302, 0.189, 0.115, 0.069, redondo);
      pieza('#ddfbfa', l * 0.118 - 0.032, 0.19, 0.337, 0.073, 0.022, 0.013, bola, 0, 0, 0.56);
    }
  } else if (panadera) {
    pieza(pelo, 0, 0.119, -0.062, 0.653, 0.416, 0.554, redondo);
    pieza(pelo, 0.065, 0.194, -0.312, 0.416, 0.348, 0.364, redondo);
    pieza('#fff4d0', 0, 0.226, -0.043, 0.682, 0.285, 0.628, redondo, 0.221);
    pieza('#cf5636', 0, 0.208, -0.024, 0.676, 0.078, 0.612, poste, 0.081, 0, -0.104);
    for (const s of [-1, 1]) {
      pieza('#feb945', s * 0.281, -0.073, 0.026, 0.076, 0.082, 0.082, redondo);
      pieza(pelo, s * 0.244, 0.076, 0.088, 0.129, 0.239, 0.204, redondo);
      pieza('#f7d8ad', s * 0.128, 0.089, 0.219, 0.092, 0.019, 0.037, redondo, 0, s * 0.332, -s * 0.148);
    }
    pieza('#fff4d0', 0, 0.329, 0.022, 0.426, 0.148, 0.356, redondo);
  } else if (cocina) {
    pieza(pelo, 0, 0.092, -0.086, 0.649, 0.509, 0.517, redondo);
    pieza(pelo, 0.013, 0.225, -0.333, 0.419, 0.388, 0.379, redondo);
    pieza('#cf4237', 0, 0.247, -0.056, 0.661, 0.311, 0.603, redondo, -0.23);
    pieza('#ec6551', 0, 0.217, -0.015, 0.667, 0.11, 0.613, poste, -0.163, 0, 0.077);
    for (const s of [-1,1]) {
      pieza(pelo, s*0.235, 0.077, 0.133, 0.101, 0.233, 0.127, redondo, -0.38, 0, 0.126*s);
      pieza('#ffc052', s*0.297, -0.066, 0.069, 0.059, 0.087, 0.067, redondo);
      pieza('#dd523b', -0.179+s*0.073, 0.338, 0.166, 0.125, 0.242, 0.115, redondo, 0, 0, -s*0.769);
    }
    for (let i=-3;i<=3;i++) pieza('#fff2be', 0.329*Math.sin(i*0.391), 0.248+i*0.006, -0.006+0.29*Math.cos(i*0.391), 0.047,0.041,0.046,bola);
    pieza('#fff2be', -0.179, 0.273, 0.238, 0.087, 0.079, 0.086, redondo);
  } else if (cafetero) {
    pieza(pelo, 0, 0.195, -0.025, 0.63, 0.304, 0.593, redondo);
    pieza('#a9a197', -0.129, 0.211, 0.175, 0.324, 0.116, 0.227, redondo, 0, 0, -0.313);
    pieza('#29424a', 0, 0.27, -0.039, 0.679, 0.245, 0.682, redondo);
    pieza('#293939', 0, 0.222, 0.172, 0.605, 0.088, 0.386, redondo, 0.216);
    for (const s of [-1, 1]) {
      pieza(pelo, 0.253 * s, 0.018, 0.084, 0.081, 0.213, 0.164, redondo);
      pieza('#918983', 0.094 * s, -0.088, 0.234, 0.205, 0.109, 0.083, redondo, 0, s * 0.215, -s * 0.346);
      pieza('#63605a', s * 0.11, 0.083, 0.24, 0.128, 0.04, 0.054, redondo, 0, 0, s * 0.144);
    }
  } else if (felo) {
    pieza(pelo, 0, 0.051, -0.088, 0.618, 0.348, 0.444, redondo);
    pieza('#274b73', 0, 0.25, 0, 0.724, 0.234, 0.632, redondo, 0, 0, -0.081);
    pieza('#19324c', 0, 0.164, 0, 0.647, 0.108, 0.572, poste);
    pieza('#244469', 0, 0.116, 0.186, 0.606, 0.045, 0.472, poste, 0.112);
    pieza('#ffce65', 0, 0.202, 0.305, 0.074, 0.101, 0.036, bola);
    for (const s of [-1, 1]) {
      pieza(pelo, 0.247*s, 0.028, 0.086, 0.088, 0.226, 0.167, redondo);
      pieza('#fff2d6', s*0.085, -0.082, 0.243, 0.203, 0.096, 0.109, redondo, 0, s*0.231, -s*0.34);
      pieza('#806e60', s*0.112, 0.075, 0.214, 0.124, 0.034, 0.069, redondo, 0, 0, s*0.08);
    }
  } else if (cabrero) {
    pieza(pelo, 0, 0.091, -0.104, 0.608, 0.398, 0.454, redondo);
    pieza('#d8aa5f', 0, 0.186, 0, 0.894, 0.059, 0.839, poste, -0.061);
    pieza('#e8bd6d', 0, 0.277, 0, 0.583, 0.214, 0.538, poste);
    pieza('#874531', 0, 0.239, 0, 0.597, 0.064, 0.551, poste);
    for (const l of [-1, 1]) {
      pieza(pelo, 0.239 * l, -0.013, 0.087, 0.092, 0.261, 0.147, redondo);
      pieza('#77402c', 0.064 * l, -0.078, 0.232, 0.154, 0.061, 0.055, redondo, 0, 0, -l * 0.21);
    }
  } else if (oficio) {
    const tela = oficio === 'barro' ? '#f0cf91' : oficio === 'red' ? '#952f52' : oficio === 'quesera' ? '#156956' : '#18536c';
    pieza(tela, 0, 0.202, 0, 0.654, 0.196, 0.646, poste);
    if (oficio === 'vecina') {
      pieza(pelo, 0, 0.171, -0.264, 0.331, 0.318, 0.272, redondo);
      pieza('#e5d6cd', 0, 0.176, 0.11, 0.436, 0.119, 0.24, redondo);
      for (const lado of [-1, 1]) {
        pieza('#ddd2cf', lado * 0.217, 0.08, 0.136, 0.124, 0.226, 0.129, redondo);
        pieza('#fdc551', lado * 0.287, -0.099, 0.019, 0.063, 0.087, 0.048, redondo);
      }
    } else if (oficio === 'quesera') {
      pieza('#e49b45', 0, 0.145, 0, 0.659, 0.039, 0.654, poste);
      pieza(tela, 0, 0.272, -0.07, 0.59, 0.18, 0.535, redondo);
      pieza(tela, -0.16, 0.179, -0.257, 0.313, 0.256, 0.262, bola);
      for (const s of [-1, 1]) pieza('#fac147', s * 0.299, -0.11, 0.04, 0.056, 0.099, 0.053, redondo);
    } else if (oficio === 'pescador') {
      pieza(tela, 0, 0.119, 0.123, 0.59, 0.044, 0.421, poste);
      pieza('#af9e87', 0, -0.156, 0.107, 0.428, 0.277, 0.319, redondo);
    } else pieza(tela, 0, 0.126, -0.249, 0.285, 0.248, 0.259, bola);
  } else if (pastor) {
    pieza('#cfa667', 0, 0.206, 0, 0.872, 0.066, 0.79, poste);
    pieza('#dfa852', 0, 0.294, 0, 0.55, 0.153, 0.523, poste);
  } else {
    pieza(pelo, 0, 0.195, 0, 0.626, 0.347, 0.573, redondo);
    pieza('#633921', -0.103, 0.218, 0.128, 0.424, 0.239, 0.319, bola, 0.15, 0.13, 0.37);
    pieza('#673922', 0.159, 0.189, 0.142, 0.315, 0.212, 0.256, bola, 0, 0, -0.53);
    pieza('#804023', -0.041, 0.323, 0.067, 0.298, 0.159, 0.262, bola, 0, 0, 0.34);
    for (const lado of [-1, 1]) pieza(pelo, lado * 0.236, 0.082, 0.099, 0.134, 0.237, 0.168, bola);
  }
  reunir(cabeza);
  for (const lado of [-1, 1]) {
    pieza('#2a2123', lado * 0.106, 0, 0, 0.067, 0.093, 0.06, redondo);
    pieza('#fff9ec', lado * 0.106 - 0.007, 0.013, 0.028, 0.021, 0.024, 0.019, bola);
  }
  reunir(ojos);
  grupo.position.set(x, 0, z);
  const rodillaInversa = new T.Quaternion();
  // El paseo libre coloca las piernas por separado sobre cada losa.
  function bracear(fase: number, peso: number, giro: number, tiempo: number, carrera = T.MathUtils.clamp((peso - 1) / 0.42, 0, 1)) {
    const amplitud = 0.48 * peso;
    const paso = Math.sin(fase) * amplitud;
    const reposo = Math.max(0, 1 - peso);
    const aire = Math.sin(tiempo * 2.45) * reposo;
    for (let i = 0; i < 2; i++) {
      const { brazo, codo } = brazos[i];
      const signo = i ? 1 : -1;
      brazo.rotation.x = -signo * paso + 0.11;
      brazo.rotation.z = signo * (0.085 + 0.085 * peso);
      codo.rotation.set(-0.235 - 0.31 * peso - 0.45 * carrera, 0, 0);
    }
    tronco.rotation.set(0.083 * peso + 0.058 * carrera, paso * 0.23, -giro * 0.14 - paso * 0.05);
    tronco.position.y = aire * 0.007;
    mochila.rotation.x = 0.05 * Math.cos(2 * fase) * peso;
    mochila.position.y = 0.235 + peso * 0.018 * Math.sin(2 * fase - 0.4);
    cabeza.rotation.set(-0.06 * peso + aire * 0.038, giro * 0.38 - paso * 0.17 + reposo * Math.sin(1.31 * tiempo) * 0.13, giro * 0.05);
    ojos.scale.y = 1 - 0.92 * Math.max(0, 1 - Math.abs((tiempo + 0.57 * x) % 4.65 - 2.35) * 10);
  }
  const modelo = Object.assign(grupo, {
    /** Adapta las rodillas a las dos huellas sobre el relieve.
     * Bajamos la pelvis hasta que ambas piernas alcancen el apoyo real. */
    apoyar(pies: readonly [Apoyo, Apoyo], altura = pelvis.position.y) {
      pelvis.position.y = altura;
      const radio = 2 * HUESO - 0.003;
      for (let i = 0; i < 2; i++) {
        const { posicion: p } = pies[i];
        const lateral = p.x - piernas[i].muslo.position.x;
        const limite = p.y + Math.sqrt(Math.max(0, radio ** 2 - lateral ** 2 - p.z ** 2));
        const margen = Math.max(0, 0.019 - Math.abs(pelvis.position.y - limite));
        pelvis.position.y = Math.min(pelvis.position.y, limite) - margen * margen / 0.076;
      }
      for (let i = 0; i < 2; i++) {
        const { muslo, rodilla, bota } = piernas[i];
        const { posicion: p, giro } = pies[i];
        const lateral = p.x - muslo.position.x;
        const vertical = pelvis.position.y - p.y;
        const alto = Math.hypot(lateral, vertical);
        const flexion = Math.acos(Math.min(1, Math.hypot(alto, p.z) / (2 * HUESO)));
        muslo.rotation.set(Math.atan2(-p.z, alto) - flexion, 0, Math.atan2(lateral, vertical), 'ZXY');
        rodilla.rotation.x = 2 * flexion;
        rodillaInversa.multiplyQuaternions(muslo.quaternion, rodilla.quaternion).invert();
        bota.quaternion.multiplyQuaternions(rodillaInversa, giro);
      }
    },
    cabeza,
    mochila,
    /** Acortar el balanceo del brazo y dejar que el peso tire del asa.
     * El cesto y la pelvis son hermanos, el giro de la muñeca no lo vuelca. */
    llevar(cesto: T.Group, fase: number, peso: number, giro: number, reducir: boolean) {
      const { brazo, codo } = brazos[1];
      brazo.rotation.set(-0.573 - Math.sin(fase) * peso * 0.127, 0, 0.697 + 0.063 * peso + 0.151 * Math.max(0, -giro));
      codo.rotation.set(-0.793 - 0.208 * peso, 0.128, 0.293, 'YXZ');
      const palma = cesto.position.set(0, -0.159, 0.012);
      palma.applyQuaternion(codo.quaternion).add(codo.position);
      palma.applyQuaternion(brazo.quaternion).add(brazo.position);
      palma.applyQuaternion(tronco.quaternion).add(tronco.position).add(pelvis.position);
      const balanceo = reducir ? 0 : peso * Math.sin(fase - 1.173);
      cesto.rotation.set(-0.108 * balanceo, 1.491 + 0.053 * balanceo, 0.052 * giro, 'ZXY');
    },
    senalar(lado: number, peso: number) {
      const { brazo, codo } = brazos[lado > 0 ? 1 : 0];
      brazo.rotation.x -= 0.796 * peso;
      brazo.rotation.z += lado * 2.193 * peso;
      codo.rotation.x -= 0.249 * peso;
      cabeza.rotation.y += lado * 0.512 * peso;
      cabeza.rotation.x -= 0.361 * peso;
    },
    sujetar(altura: number, pendiente: number, distancia: number, mirada: number, soporte?: T.Group) {
      // Codo por debajo de la vara. Dos eslabones en el plano por delante
      // de cada hombro, con los mismos desfases que la manga y la palma.
      const a = 0.196, b = Math.hypot(0.159, 0.012);
      if (soporte) {
        if (soporte.parent !== tronco) tronco.add(soporte);
        soporte.position.set(0, altura - CADERA, distancia);
        soporte.rotation.z = Math.atan(pendiente);
      }
      cabeza.rotation.set(bordadora ? -0.228 : 0.261, mirada * 0.32, pendiente * 0.417);
      for (const [i, { brazo, codo }] of brazos.entries()) {
        const y = altura + (i ? 1 : -1) * 0.295 * pendiente - CADERA - brazo.position.y;
        const d = Math.min(a + b, Math.max(a - b, Math.hypot(y, distancia)));
        const alfa = Math.acos(T.MathUtils.clamp((d * d + a * a - b * b) / (2 * d * a), -1, 1));
        brazo.rotation.set(alfa - Math.atan2(distancia, -y), 0, 0);
        codo.rotation.x = Math.atan2(0.012, 0.159) - Math.acos(T.MathUtils.clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1));
      }
    },
    remar(fase: number, manos: T.Vector3[]) {
      const estirar = Math.sin(fase), alzar = Math.cos(fase);
      tronco.rotation.x = 0.073 + 0.366 * estirar;
      cabeza.rotation.x = -tronco.rotation.x * 0.613;
      for (let i = 0; i < 2; i++) {
        const { muslo, rodilla, bota } = piernas[i];
        muslo.rotation.x = -1.368;
        rodilla.rotation.x = 0.881;
        bota.rotation.x = 0.487;
        const { brazo, codo } = brazos[i];
        brazo.rotation.set(-0.783 - 0.66 * estirar - 0.263 * alzar - tronco.rotation.x, 0, (i ? 1 : -1) * 0.21);
        codo.rotation.set(-0.916 + 0.817 * estirar, 0, 0);
        codo.localToWorld(manos[i].set(0, -0.159, 0.012));
      }
    },
    plantar(peso: number) {
      // La rodilla se adelanta y el talón permanece en tierra al agacharse.
      const a = 0.864 * peso;
      pelvis.position.y = CADERA - 2 * HUESO * (1 - Math.cos(a));
      for (const { muslo, rodilla, bota } of piernas) {
        muslo.rotation.x = -a;
        rodilla.rotation.x = 2 * a;
        bota.rotation.x = -a;
      }
      tronco.rotation.x += 0.841 * peso;
      cabeza.rotation.x -= 0.369 * peso;
      for (const { brazo, codo } of brazos) {
        brazo.rotation.x -= 1.36 * peso;
        codo.rotation.x -= 0.187 * peso;
      }
    },
    saltarConDisco(u: number) {
      // Un pie lleva el salto, el de atrás se recoge y llega después.
      const vuelo = Math.sin(Math.PI * u);
      const recoger = Math.sin(Math.PI * u * u);
      tronco.rotation.x += .193 * vuelo;
      cabeza.rotation.x -= .216 * vuelo;
      piernas[0].muslo.rotation.x -= .793 * vuelo;
      piernas[0].rodilla.rotation.x += .757 * vuelo;
      piernas[1].muslo.rotation.x += .249 * vuelo - .344 * recoger;
      piernas[1].rodilla.rotation.x += .926 * vuelo;
      brazos[1].brazo.rotation.z += .778 * vuelo;
    },
    soltarDisco(mano: T.Vector3, peso: number, vuelta: number) {
      // Sacar el disco del costado derecho, girar hombros y extender el brazo.
      const { brazo, codo } = brazos[0];
      tronco.rotation.y += peso * .24 - vuelta * .813;
      brazo.rotation.x = T.MathUtils.lerp(brazo.rotation.x, -.718, peso) - .616 * vuelta;
      brazo.rotation.z -= .276 * peso + .249 * vuelta;
      codo.rotation.x = T.MathUtils.lerp(codo.rotation.x, -.868, peso) - .168 * vuelta;
      cabeza.rotation.y += vuelta * .395;
      codo.localToWorld(mano.set(0, -.159, .012));
    },
    pescar(mano: T.Vector3, tirar: number, recoger: number) {
      // La mano derecha marca el arranque de la caña. La otra gira junto al carrete.
      tronco.rotation.x = 0.055 - tirar * 0.21;
      cabeza.rotation.x = 0.26 - tirar * 0.15;
      for (let i = 0; i < 2; i++) {
        const { brazo, codo } = brazos[i];
        brazo.rotation.set(-0.88 - tirar * 0.54, 0, (i ? -1 : 1) * 0.46);
        codo.rotation.set(-0.77 + (i ? recoger * 0.28 : 0), i ? -0.75 : 0.55, 0);
      }
      brazos[0].codo.localToWorld(mano.set(0, -0.159, 0.012));
    },
    bracear,
    caminar(fase: number, amplitud: number, giro = 0, tiempo = fase / 3) {
      const peso = amplitud / 0.48;
      const postura = apoyo(fase, peso);
      for (let i = 0; i < 2; i++) {
        const { muslo, rodilla, bota } = piernas[i];
        const apoyoPie = i ? postura.derecha : postura.izquierda;
        muslo.rotation.set(apoyoPie.cadera, 0, 0);
        rodilla.rotation.x = apoyoPie.rodilla;
        bota.rotation.set(apoyoPie.tobillo, 0, 0);
      }
      pelvis.position.y = CADERA + postura.altura;
      bracear(fase, peso, giro, tiempo, postura.carrera);
    },
  });
  modelo.caminar(0, 0);
  return modelo;
}

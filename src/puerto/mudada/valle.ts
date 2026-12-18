import * as T from 'three';
import { META, PISTA } from '../../sistemas/Camion';
import { modeloGaviota } from '../gaviotas';
import { tallerDePiezas } from '../piezas';
import { angulo, colocar, FIN_PUENTE, INICIO_PUENTE, tierra } from './pista';

const { PI, sin, cos, abs } = Math;
const piedra = ['#594857', '#44374a', '#735048', '#463b44'];
const madera = '#83472e', cal = '#fff6db', almagre = '#bc472b';
const colores = ['#127874', '#c64b37', '#1d76aa', '#dc862a'];

/** El camino que Celia dibujó al lado de la casa. Las proporciones son
 * las de un juego infantil. El puente, la pista y la meta son imaginarios. */
export function paisaje(padre: T.Group, azar: () => number) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const pincho = new T.ConeGeometry(0.5, 1, 6);
  const tramos: { grupo: T.Group; s: number }[] = [];
  function tramo(s: number) {
    const grupo = new T.Group();
    padre.add(grupo);
    tramos.push({ grupo, s });
    return grupo;
  }
  function orilla(s: number, x: number) {
    const p = colocar(s, x);
    p.y = tierra(p.x, p.z);
    return p;
  }

  function casa(s: number, d: number, n: number, tamaño: number, torre = false) {
    const c = tramo(s);
    c.position.copy(orilla(s, d));
    c.rotation.y = angulo(s) - Math.sign(d) * (n % 2 ? 1.21 : 0.923);
    c.scale.setScalar(tamaño);
    const marco = colores[n % 4];
    pieza(cal, 0, 0.35, 0, 3.17, 3.22, 2.55);
    pieza('#95716a', 0, -0.014, 0, 3.224, 0.486, 2.599);
    pieza(marco, 0, 0.749, 1.292, 0.675, 1.467, 0.105);
    pieza('#ffc05a', 0.199, 0.663, 1.37, 0.091, 0.082, 0.078, bola);
    for (const l of [-1, 1]) {
      pieza(marco, l, 1.163, 1.299, 0.704, 0.757, 0.111);
      pieza('#263e54', l, 1.163, 1.369, 0.502, 0.594, 0.048);
      pieza('#d3f0e2', l, 1.163, 1.396, 0.071, 0.611, 0.045);
      pieza(marco, l * 1.059, 0.773, 1.429, 0.87, 0.19, 0.289);
      pieza('#386641', l * 1.059, 0.92, 1.504, 1.03, 0.352, 0.33, bola);
      for (let j = -1; j <= 1; j++)
        pieza('#fe5671', l * 1.059 + 0.289 * j, 1.027, 1.596, 0.227, 0.232, 0.213, bola);
      pieza(marco, l * 1.604, 1.036, 0, 0.122, 1.01, 0.853);
      pieza('#34475a', l * 1.668, 1.037, 0, 0.052, 0.829, 0.547);
    }
    if (s < 75) {
      for (const l of [-1, 1]) {
        pieza(almagre, 0, 2.196, l * 0.748, 3.637, 0.174, 1.609, undefined, l * 0.348);
        for (let j = -8; j <= 8; j++)
          pieza(j % 3 ? '#e8743f' : '#dd5933', j * 0.214, 2.279, l * 0.744, 0.101, 0.082, 1.637, undefined, l * 0.348);
      }
      pieza('#ff8757', 0, 2.557, 0, 3.724, 0.199, 0.235);
      pieza(cal, 1.05, 2.359, -0.619, 0.438, 1.072, 0.455);
      pieza(almagre, 1.05, 2.889, -0.619, 0.602, 0.14, 0.619);
    } else {
      pieza('#c89f80', 0, 1.986, 0, 3.25, 0.169, 2.694);
      for (const l of [-1, 1]) {
        pieza(cal, 0, 2.122, l * 1.281, 3.261, 0.348, 0.139);
        pieza(cal, l * 1.56, 2.122, 0, 0.14, 0.35, 2.623);
      }
      pieza(cal, 0.801, 2.42, -0.488, 1.371, 0.819, 1.55);
      pieza(marco, 0.801, 2.874, -0.488, 1.512, 0.126, 1.689);
    }
    if (torre) {
      pieza(cal, -1.62, 1.224, 0.431, 1.263, 4.77, 1.561);
      pieza('#393141', -1.62, 2.997, 1.268, 0.76, 0.746, 0.101);
      pieza('#faa832', -1.62, 2.939, 1.414, 0.654, 0.652, 0.614, pincho);
      pieza('#96402c', -1.62, 3.6, 0.413, 1.527, 0.194, 1.804);
      pieza('#bf5536', -1.62, 4.112, 0.413, 1.812, 1.044, 1.936, pincho);
    }
    reunir(c);
  }

  function higuera(p: T.Vector3, e: number) {
    const { x, y, z } = p;
    pieza(madera, x, y + 0.47 * e, z, 0.277 * e, 2.068 * e, 0.291 * e, undefined, 0.066, 0, 0.058);
    for (let j = 0; j < 5; j++) {
      const a = j * 2.61;
      const u = x + sin(a) * 0.518 * e, v = z + cos(a) * 0.56 * e;
      const h = y + (1.091 + 0.195 * j) * e;
      pieza(['#406335', '#6c9133', '#89aa37', '#558635', '#a8bb38'][j],
        u, h, v, 1.74 * e, 1.33 * e, 1.5 * e, bola, 0.275, j);
      pieza(j % 2 ? '#ee7732' : '#ffc632', u + sin(a) * 0.538 * e,
        h + 0.296 * e, v + cos(a) * 0.57 * e, 0.222 * e, 0.236 * e, 0.226 * e, bola);
    }
  }

  function palmera(p: T.Vector3, e: number) {
    const { x, y, z } = p;
    for (let i = -1; i < 7; i++) {
      const r = (0.32 - i * 0.019) * e;
      pieza(i % 2 ? '#9a6242' : '#bb7848', x + i * 0.042 * e, y + i * 0.334 * e,
        z, r, 0.475 * e, r, undefined, 0, i * 1.36, -0.118);
    }
    for (let i = 0; i < 11; i++) {
      const a = i * 2.394;
      const k = i < 7 ? 0.53 : 0.32;
      for (const j of [1, 2]) {
        const d = e * k * (j === 1 ? 1 : 2.46);
        pieza(i < 7 ? j === 1 ? '#387d48' : '#519549' : '#86b83a',
          x + 0.269 * e + d * sin(a), y + e * (i < 7 ? j === 1 ? 2.28 : 2.102 : j === 1 ? 2.456 : 2.61),
          z + d * cos(a), 0.679 * e, 0.274 * e, 1.517 * e, bola,
          i < 7 ? j === 1 ? -0.18 : 0.564 : j === 1 ? -0.62 : 0.218, a);
      }
    }
  }

  // Los tramos cercanos se reúnen para reducir llamadas de dibujo y
  // poder ocultar de una vez la parte del tablero que quedó atrás.
  for (const [s, x, i, escala] of [
    [-0.5, 5.595, 2, 0.933], [3.658, -5.42, 0, 1.129], [6.342, 5.269, 3, 0.882],
    [10.86, 5.578, 1, 1.01], [13.61, -5.838, 2, 1.221], [14.61, 6.023, 0, 0.882],
    [37.11, 6.526, 0, 0.819], [45.34, -6.272, 1, 0.916],
    [80.8, -5.417, 2, 0.853], [84.115, 5.875, 3, 1.034], [86.35, -5.398, 0, 0.984],
    [89.14, 5.62, 1, 1.055], [91.627, -5.81, 2, 0.941],
  ]) casa(s, x, i, escala, s === 3.658);
  for (const [s, x, e] of [
    [0.23, -4.48, 0.937], [3.02, 4.34, 1.219], [7, -3.76, 0.738], [9.47, -5.122, 1.04],
    [14.417, -3.445, 0.613], [19.42, -4.882, 1.082], [31.54, 4.823, 1.231],
    [34.72, 4.27, 0.743], [40.72, -4.37, 1.106], [48.71, 3.77, 0.802], [57.79, -4.411, 0.965],
    [66.43, 4.48, 0.834], [73.41, -4.877, 1.12], [78.68, 4.218, 0.947], [84.163, -4.25, 0.814],
    [87.83, 3.89, 0.736], [88.923, -4.46, 0.759], [92.491, 4.975, 1.057],
  ]) {
    (s < 43 ? higuera : palmera)(orilla(s, x), e);
    reunir(tramo(s));
  }

  for (let k = -1; k < 10; k++) {
    for (let i = 0; i < 10; i++) for (const l of [-1, 1]) {
      const s = 10 * k + i + 0.41 * azar();
      if (s >= META + 1) continue;
      const cruce = l > 0 && PISTA.some(p => p.tipo === 'cruce' && abs(s - p.s) < 3.53);
      if (s < 78) {
        const a = orilla(s, (8.744 + 6.46 * azar()) * l);
        const e = 1.91 + 3.64 * azar();
        pieza(s < 19 || s > 32 && s < 48 ? '#889b43' : piedra[i % 4],
          a.x, a.y - 0.45, a.z, 1.48 * e, e, 1.1 * e, bola, 0.18, i);
      }
      const c = orilla(s, l * (cruce ? 5.32 : 3.159 + azar() * 0.45));
      if (s > 47 && s < 81 && i % 2) {
        const e = 0.48 + azar() * 1.339;
        pieza(piedra[i % 4], c.x, c.y, c.z, e, e * 1.581, e * 1.239, bola, 0.23, s);
      } else {
        for (let j = 0; j < 3; j++) {
          const e = 0.264 + 0.513 * azar();
          pieza(j === 1 ? '#587438' : s < 46 ? '#8aaa37' : '#829b45', c.x + 0.23 * (j - 1), c.y + 0.114,
            c.z, e, e * 1.131, e, bola, 0.18, j, j - 1);
          if (j === 1 && i % 2)
            pieza(i % 3 ? '#ffb62c' : '#ed5946', c.x, c.y + e * 0.669, c.z, 0.214, 0.218, 0.217, bola);
        }
      }
    }
    reunir(tramo(10 * k + 5));
  }

  for (let i = 0; i < 4; i++) {
    const s = INICIO_PUENTE + (FIN_PUENTE - INICIO_PUENTE) * (i + 0.5) / 4;
    for (const l of [-1, 1]) {
      const a = colocar(s, 1.829 * l, -2.626);
      pieza('#764028', a.x, a.y, a.z, 0.463, 5.103, 0.513, undefined, 0, angulo(s));
      const b = colocar(s, 1.93 * l, -1.329);
      pieza('#b56937', b.x, b.y, b.z, 0.139, 0.244, 2.339, undefined, l * 0.626, angulo(s));
    }
  }
  reunir(tramo(25));

  // Parrales a ambos lados de la curva. Las varas se apoyan en la
  // ladera y llevan un cordón con pámpanos y racimos en relieve.
  for (const [s, lado] of [[30.45, -1], [38.95, 1], [47.9, -1]]) {
    for (let j = 0; j < 3; j++) {
      const p = orilla(s, (4.248 + j * 1.48) * lado), q = orilla(s + 6, (4.248 + j * 1.48) * lado);
      for (let i = 0; i <= 8; i++) {
        const a = p.clone().lerp(q, i / 8);
        const y = Math.max(a.y + 0.8, tierra(a.x, a.z) + 0.421);
        if (i % 4 === 0)
          pieza(madera, a.x, y - 0.634, a.z, 0.104, 1.943, 0.118);
        pieza(i % 3 ? '#508230' : '#81a52e', a.x, y, a.z, 1.098, 0.82, 1.31, bola, i * 0.4, angulo(s));
        if (i % 2)
          pieza('#633763', a.x - lado * 0.418, y - 0.18, a.z, 0.258, 0.41, 0.255, bola);
      }
    }
    reunir(tramo(s + 3));
  }

  const meta = tramo(META);
  meta.position.copy(colocar(META + 1.459));
  meta.rotation.y = angulo(META + 1.459);
  for (const l of [-1, 1]) {
    pieza(madera, l * 2.557, 0.663, 0, 0.153, 4.914, 0.155);
    pieza('#fdaf1d', l * 2.557, 3.142, 0, 0.359, 0.359, 0.359, bola);
  }
  for (let i = -5; i <= 5; i++) {
    const y = 2.637 + 0.014 * i * i;
    pieza(madera, i * 0.473, y, 0, 0.509, 0.039, 0.054, undefined, 0, 0, 0.059 * i);
    pieza(colores[(i + 5) % 4], i * 0.473, y - 0.275, 0, 0.486, 0.572, 0.137, pincho, PI, 0.61, i * 0.018);
  }
  reunir(meta);
  pincho.dispose();
  const mover = marDeJuguete(tramo(96), azar);
  const saludar = recibimiento(tramo(META));
  return (s: number, t: number) => {
    for (const sector of tramos) sector.grupo.visible = s - sector.s < 22 && sector.s - s < 32;
    if (s > 64) { mover(t); saludar(t); }
  };
}

function marDeJuguete(padre: T.Group, azar: () => number) {
  const mar = new T.Mesh(new T.PlaneGeometry(116, 84, 72, 56),
    new T.MeshStandardMaterial({ color: '#129db4', roughness: 0.414 }));
  mar.rotation.x = -PI / 2;
  mar.position.set(0, -0.212, -107);
  padre.add(mar);
  const { pieza, reunir, bola } = tallerDePiezas();
  for (let i = 0; i < 87; i++) {
    const a = i * 2.37;
    const radio = 1 + sin(3 * a) * 0.229 + sin(5 * a) * 0.119;
    const x = 2.22 + 16.415 * sin(a) * radio, z = -95.57 - 14.19 * cos(a) * radio;
    const y = tierra(x, z);
    if (y > -0.82 || z > -80) continue;
    const r = 0.529 + azar() * (x < -5.15 ? 2.947 : 1.39);
    pieza(piedra[i % 4], x, -0.258, z, 1.79 * r, r, 1.42 * r, bola, 0.17, i);
    pieza('#a7f5e1', x, -0.198, z, 2.514 * r, 0.074, 1.735 * r, bola, 0, i);
  }
  reunir(padre);
  const brillos = new T.Group();
  for (let i = 0; i < 291; i++)
    pieza(i % 4 ? '#57d7cf' : '#d1fff2', azar() * 62 - 31, -0.172, -81.18 - azar() * 44,
      0.412 + 1.672 * azar(), 0.046, 0.141 + 0.132 * azar(), bola);
  reunir(brillos, false);
  padre.add(brillos);
  const barcas = [[-1.661, -100.79, -0.697], [6.339, -103.926, 0.944], [12.316, -98.74, 0.382]].map(([x, z, a], i) => {
    const barca = new T.Group();
    pieza(cal, 0, 0.07, 0, 1.493, 0.959, 3.674, bola);
    pieza(colores[i], 0, 0.311, 0, 1.515, 0.443, 3.765, bola);
    pieza(madera, 0, 0.533, 0, 1.234, 0.143, 2.966, bola);
    pieza(madera, 0, 1.499, -0.413, 0.081, 2.174, 0.082);
    pieza(cal, 0, 1.39, 0.162, 0.078, 1.885, 1.234, new T.ConeGeometry(0.5, 1, 4), 0.41);
    pieza(colores[i], 0, 2.496, -0.143, 0.044, 0.327, 0.637);
    reunir(barca);
    barca.rotation.y = a;
    barca.position.set(x, -0.189, z);
    padre.add(barca);
    return barca;
  });
  const ave = modeloGaviota();
  const alas = [ave.getObjectByName('Izquierda')!, ave.getObjectByName('Derecha')!];
  ave.getObjectByName('Patas')!.rotation.x = 1.34;
  ave.scale.setScalar(1.371);
  padre.add(ave);
  return (t: number) => {
    const vuelta = t * 0.506 - 0.486;
    ave.position.set(1.923 + 8.31 * sin(vuelta), 2.423 + 0.62 * cos(2 * vuelta), -103.92 + 3.157 * cos(vuelta));
    ave.rotation.set(0, Math.atan2(8.31 * cos(vuelta), -3.157 * sin(vuelta)), -0.22, 'YXZ');
    const batir = Math.max(0, cos(vuelta * 4)) * 0.632;
    for (const [i, ala] of alas.entries()) {
      ala.rotation.z = (i ? 1 : -1) * (0.166 + batir * sin(t * 11.63));
      ala.children[0].rotation.z = -0.119 + 0.46 * batir * sin(t * 11.63 - 1);
    }
    brillos.position.x = sin(t * 0.736) * 0.619;
    brillos.position.y = cos(t * 0.973) * 0.018;
    barcas.forEach((g, i) => {
      g.rotation.z = 0.112 * sin(t * 2.43 + i);
      g.position.y = -0.17 + 0.076 * sin(t * 2.26 + 2.342 * i);
    });
  };
}

/** Las dos figuras de madera que en el relato esperan en la curva. */
function recibimiento(padre: T.Group) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const suave = new T.IcosahedronGeometry(0.5, 1);
  const sombrero = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const peques = [-1, 1].map((lado, i) => {
    const figura = new T.Group(), brazo = new T.Group();
    const piel = i ? '#d68b56' : '#f7af76', pelo = '#4d3025';
    const tela = i ? '#169dae' : '#e73335';
    for (const l of [-1, 1]) {
      pieza(piel, l * 0.126, 0.219, 0, 0.174, 0.351, 0.214, sombrero);
      pieza('#203546', l * 0.146, 0.075, 0.066, 0.24, 0.156, 0.348, suave);
    }
    pieza(tela, 0, 0.551, 0, 0.611, 0.544, 0.536, suave);
    pieza(cal, 0, 0.567, 0, 0.598, 0.078, 0.545, sombrero);
    pieza(pelo, 0, 1.059, -0.091, 0.85, 0.83, 0.852, suave);
    pieza(piel, 0, 1.024, 0.091, 0.79, 0.751, 0.71, suave);
    for (const l of [-1, 1]) {
      pieza('#302430', l * 0.144, 1.018, 0.413, 0.069, 0.114, 0.068, suave);
      pieza(piel, l * 0.367, 1.017, 0.017, 0.169, 0.188, 0.118, bola);
    }
    pieza('#ee9936', 0, 1.272, 0, 1.051, 0.084, 1.037, sombrero);
    pieza('#ffc455', 0, 1.404, 0, 0.741, 0.254, 0.759, sombrero);
    pieza(tela, 0, 1.343, 0, 0.751, 0.078, 0.775, sombrero);
    pieza(piel, lado * 0.337, 0.513, 0.049, 0.135, 0.448, 0.175, suave, -0.193, 0, lado * 0.354);
    reunir(figura);
    pieza(tela, 0, 0.117, 0, 0.188, 0.263, 0.182, suave);
    pieza(piel, 0, 0.292, 0, 0.129, 0.274, 0.126, sombrero);
    pieza(piel, 0, 0.465, 0, 0.205, 0.214, 0.188, suave);
    reunir(brazo);
    brazo.position.set(-lado * 0.231, 0.708, 0.113);
    figura.add(brazo);
    const p = colocar(META - 0.418, lado * 2.978);
    figura.position.set(p.x, tierra(p.x, p.z) + 0.061, p.z);
    figura.rotation.y = -lado * 0.852;
    figura.scale.setScalar(i ? 1 : 0.89);
    padre.add(figura);
    return { lado, figura, brazo };
  });
  sombrero.dispose();
  suave.dispose();
  return (t: number) => {
    for (const { lado, figura, brazo } of peques) {
      brazo.rotation.z = lado * (0.854 + 0.56 * sin(7.43 * t + lado));
      figura.rotation.z = 0.052 * sin(3.84 * t + lado);
    }
  };
}

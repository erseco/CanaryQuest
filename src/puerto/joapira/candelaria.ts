import * as T from 'three';
import { JOAPIRA } from '../../data/dialogos';
import type { Taller } from '../maqueta';

const negra = '#534846',
  cal = '#fff6ed';
const { sin, cos, PI } = Math;

// Las juntas claras de los sillares siguen la curva en vez de dibujar
// los tres remates de la portada sobre un hastial plano.
function coronacion(t: Taller) {
  const {
    pieza,
    formas: { caja },
  } = t;
  const forma = new T.Shape();
  forma.moveTo(-6, 0);
  for (const i of [-1, 0, 1]) {
    const a = i === 1 ? 2.54 : -6,
      b = i === -1 ? -2.54 : 6;
    const inicio = i ? a : -2.54,
      fin = i ? b : 2.54;
    const perfil = (x: number) =>
      i ? 6.467 - 1.271 * ((Math.abs(x) - 3.36) / 2.64) ** 2 : 5.617 + 2.436 * Math.sqrt(1 - (x / 2.698) ** 2);
    const n = i ? 10 : 17;
    for (let j = 0; j <= n; j++) {
      const x = inicio + ((fin - inicio) * j) / n,
        y = perfil(x);
      forma.lineTo(x, y);
      if (!j) continue;
      const paso = (fin - inicio) / n,
        dy = y - perfil(x - paso);
      pieza(
        caja,
        j % 3 ? negra : '#786457',
        -6 + x - paso / 2,
        y - dy / 2 + 0.065,
        11,
        0.986 * Math.hypot(paso, dy),
        0.192,
        0.413,
        0,
        0,
        Math.atan2(dy, paso),
      );
    }
  }
  forma.lineTo(6, 0);
  forma.closePath();
  const peto = new T.ExtrudeGeometry(forma, { depth: 0.45, bevelEnabled: false });
  const muro = t.superficie(peto, t.materiales.cal, -6, 0, 10.65, 1, 1, 1, 2.937);
  peto.dispose();
  pieza(caja, negra, -6, 8.483, 11, 0.057, 0.687, 0.064);
  pieza(caja, negra, -6, 8.584, 11, 0.493, 0.054, 0.064);
  return muro;
}

// Origen al pie del arco. La fachada mira al sur, la plaza al este.
function puerta(t: Taller, x: number, z: number, giro: number, ancho: number, alto: number, curva: number) {
  const {
    pieza,
    formas: { caja, esfera },
  } = t;
  const poner = (geo: T.BufferGeometry, c: string, u: number, y: number, d: number, w: number, h: number, f: number) =>
    pieza(geo, c, x + cos(giro) * u + sin(giro) * d, y, z - sin(giro) * u + cos(giro) * d, w, h, f, 0, giro);
  const arco = (color: string, rx: number, ry: number, v: number) => {
    const s = new T.Shape();
    s.moveTo(-rx, 0);
    s.lineTo(-rx, alto);
    s.absellipse(0, alto, rx, ry, PI, 0, true, 0);
    s.lineTo(rx, 0);
    s.closePath();
    const pieza = new T.ExtrudeGeometry(s, { depth: 0.12, steps: 1, curveSegments: 9, bevelEnabled: false });
    poner(pieza, color, 0, 0, v, 1, 1, 1);
    pieza.dispose();
  };
  arco('#f9e4ca', ancho + 0.253, curva + 0.253, -0.104);
  arco('#75402a', ancho, curva, -0.055);
  for (let i = 0; i < 15; i++) {
    const p = new T.Shape();
    for (const [j, g] of [
      [0.024, 0],
      [0.976, 0],
      [0.976, 0.247],
      [0.024, 0.247],
    ]) {
      const ang = (PI * (i + j)) / 15;
      const a = (ancho + g) * cos(ang),
        b = alto + (curva + g) * sin(ang);
      if (j === 0.024 && g === 0) p.moveTo(a, b);
      else p.lineTo(a, b);
    }
    p.closePath();
    const piedra = new T.ExtrudeGeometry(p, { bevelEnabled: false, depth: 0.083 });
    poner(piedra, i % 4 ? negra : '#69544a', 0, 0, 0.026, 1, 1, 1);
    piedra.dispose();
  }
  for (const l of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      poner(caja, negra, l * (ancho + 0.127), ((i + 0.5) * alto) / 9, 0.066, 0.247, alto / 9 - 0.014, 0.086);
    for (let j = 0; j < 3; j++) {
      const u = (l * (j + 0.5) * ancho) / 3;
      const h = alto + curva * Math.sqrt(1 - ((j + 0.95) / 3) ** 2);
      for (let k = 0; k < 8; k++) {
        const y = (h * (k + 0.5)) / 8;
        poner(caja, '#c27d46', u, y, 0.072, ancho / 3 - 0.031, h / 8 - 0.032, 0.028);
        poner(caja, (k + j) % 4 ? '#a55b35' : '#965033', u, y, 0.091, ancho / 3 - 0.089, h / 8 - 0.11, 0.023);
      }
    }
    poner(esfera, '#e1ac53', l * 0.104, 1.05, 0.132, 0.061, 0.061, 0.057);
  }
  poner(caja, negra, 0, 0.051, 0.157, ancho * 2 + 0.57, 0.105, 0.425);
}

// La fecha se lee incluso de cerca. Cada trazo tiene su propio relieve.
function fecha(t: Taller) {
  const {
    pieza,
    formas: { caja },
  } = t;
  for (let j = 0; j < 4; j++) {
    const x = -6 + (j - 1.5) * 0.199 - 0.028,
      y = 3.948;
    if (j % 2) {
      for (const i of [-1, 0, 1]) pieza(caja, negra, x, y + 0.136 * i, 11.114, 0.131, 0.026, 0.024);
      for (const i of [-1, 1]) pieza(caja, negra, x - 0.066, y + 0.068 * i, 11.114, 0.023, 0.129, 0.024);
    } else {
      pieza(caja, negra, x + 0.019, y + 0.098, 11.114, 0.102, 0.026, 0.024, 0, 0, 0.669);
      pieza(caja, negra, x + 0.066, y - 0.13, 11.114, 0.109, 0.024, 0.024);
    }
    pieza(caja, negra, x + 0.066, y, 11.114, 0.024, 0.276, 0.024);
  }
}

export function candelaria(t: Taller) {
  const {
    pieza,
    superficie,
    formas: { caja, poste },
    ventanas,
  } = t;
  const fachada = coronacion(t);
  const lado = superficie(caja, t.materiales.cal, -6, 2.608, 2.485, 12, 5.216, 16.635, 2.937);
  fecha(t);
  puerta(t, -6, 11.1, 0, 0.901, 2.969, 0.279);
  puerta(t, 0, 3.895, PI / 2, 0.847, 2.021, 0.847);
  puerta(t, -12, 3.895, -PI / 2, 0.847, 2.021, 0.847);
  for (const l of [-1, 1]) {
    const x = -6 + 5.774 * l;
    // Los óculos y la ventana del coro quedan ligeramente remetidos.
    const ojo = -6 + 4.213 * l;
    pieza(poste, negra, ojo, 4.421, 11.126, 1.022, 0.134, 1.022, PI / 2);
    pieza(poste, '#233342', ojo, 4.421, 11.212, 0.589, 0.041, 0.589, PI / 2);
    for (let i = 0; i < 6; i++) pieza(caja, '#ae9780', ojo, 4.421, 11.241, 0.648, 0.019, 0.016, 0, 0, (i * PI) / 6);
    ventanas.push([ojo, 4.421, 11.245, 0.288, 0.269, 0.012]);
    for (const z of [-5.625, 10.872]) {
      for (let i = 0; i < 17; i++) {
        const w = i % 2 ? 0.485 : 0.697;
        pieza(caja, i % 5 ? negra : '#806756', x - l * (w - 0.486) * 0.5, 0.151 + i * 0.306, z, w, 0.285, 0.515);
      }
      pieza(caja, negra, x, 5.206, z, 0.604, 0.112, 0.643);
    }
    for (const j of [0, 1]) {
      const z = -3.562 + 6.475 * j;
      if (j === 1 && l === 1) break;
      pieza(caja, negra, -6 + 6.036 * l, 3.817, z, 0.115, 1.24, 1.191);
      ventanas.push([-6 + 6.109 * l, 3.805, z, 0.032, 0.935, 0.905]);
      for (let n = -2; n <= 2; n++) pieza(caja, '#4e4442', -6 + 6.146 * l, 3.814, z + n * 0.168, 0.049, 1.125, 0.049);
    }
  }
  pieza(caja, negra, -6, 5.184, 11.169, 1.132, 1.564, 0.128);
  pieza(caja, '#143542', -6, 5.184, 11.253, 0.853, 1.32, 0.089);
  ventanas.push([-6, 5.184, 11.307, 0.762, 1.215, 0.017]);
  for (let i = -2; i <= 2; i++) {
    pieza(caja, '#805d41', -6 + 0.169 * i, 5.184, 11.346, 0.032, 1.284, 0.034);
    pieza(caja, '#805d41', -6, 5.184 + 0.246 * i, 11.346, 0.819, 0.029, 0.036);
  }
  // Tres tejados a dos aguas. Las cobijas levantan líneas de luz.
  for (let i = -1; i <= 1; i++) {
    const x = -6 + 3.965 * i,
      h = i ? 6.237 : 6.858;
    const hastial = new T.Shape();
    hastial.moveTo(-2, 5.041);
    hastial.lineTo(-2, h - 1.015);
    hastial.lineTo(0, h - 0.041);
    hastial.lineTo(2, h - 1.015);
    hastial.lineTo(2, 5.041);
    hastial.closePath();
    const geo = new T.ExtrudeGeometry(hastial, { depth: 16.957, bevelEnabled: false });
    pieza(geo, cal, x, 0, -6.224, 1, 1, 1);
    geo.dispose();
    if (!i) for (const l of [-1, 1]) pieza(caja, '#924e3b', x + 2.013 * l, h - 0.997, 2.221, 0.183, 0.157, 17.108);
    for (const l of [-1, 1]) {
      const g = 0.453 * l;
      const ala = superficie(caja, t.materiales.teja, x + l * 1.024, h - 0.526, 2.229, 2.369, 0.178, 17.146, 1.63);
      ala.rotation.z = -g;
      for (let k = 0; k < 37; k++) {
        pieza(
          caja,
          k % 4 ? '#bb6348' : '#d18a58',
          x + l * 1.024,
          h - 0.425,
          10.647 - k * 0.461,
          2.343,
          0.062,
          0.105,
          0,
          0,
          -g,
        );
      }
    }
    pieza(poste, '#bd6139', x, h + 0.036, 2.235, 0.227, 17.271, 0.237, PI / 2);
  }
  pieza(caja, cal, -5.988, 2.162, -7.742, 11.993, 4.324, 3.848);
  pieza(caja, '#e1c49b', -5.977, 4.314, -7.684, 12.093, 0.131, 4.096);
  for (let i = 0; i < 3; i++) {
    const z = -6.435 - i * 1.339;
    for (const y of [1.315, 3.123]) {
      pieza(caja, '#285449', 0.044, y, z, 0.117, 1.064, 0.832);
      ventanas.push([0.134, y, z, 0.023, 0.752, 0.412]);
      pieza(caja, '#0e423d', 0.148, y, z, 0.038, 0.795, 0.057);
    }
  }
  for (const x of [-10.4, -7.3, -4.62, -1.781]) {
    pieza(caja, '#355650', x, 2.77, -9.685, 1.161, 1.519, 0.12);
    ventanas.push([x, 2.77, -9.751, 0.87, 1.121, 0.044]);
  }
  return [
    { nombre: JOAPIRA.portada.nombre, superficies: [fachada] },
    { nombre: JOAPIRA.costado.nombre, superficies: [lado] },
  ];
}

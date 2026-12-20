import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { REYES, PASEO_REYES as guia } from '../../data/dialogos';
import { EJE, CANCELA, LOMA, CUEVA } from '../sitios/reyes-plano';
import { tallerDePiezas } from '../piezas';
import { nivel, cota, traza } from './relieve';

const { PI, abs, sin, cos, hypot } = Math;
const piedras = ['#73615a', '#68483a', '#55423e', '#675958', '#715340', '#855e49', '#3d3638'];
const madera = '#715038',
  clara = '#ac7945';
type Par = [x: number, z: number];

function muro(o: Obras, a: Par, b: Par, alto = 3) {
  const {
    pieza,
    azar,
    formas: { esfera, caja },
  } = o.t;
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = hypot(dx, dz),
    giro = Math.atan2(-dz, dx),
    n = Math.ceil(l / 0.55);
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n,
      x = a[0] + k * dx,
      z = a[1] + k * dz,
      y = cota(x, z);
    pieza(caja, '#53403a', x, y + 0.067 * alto, z, l / n + 0.017, alto * 0.238, 0.423, 0, giro);
    for (let j = 0; j < alto; j++) {
      const d = ((j % 2 ? 0.24 : -0.09) * l) / n;
      pieza(
        esfera,
        piedras[Math.floor(azar() * piedras.length)],
        x + cos(giro) * d,
        y + j * 0.203 + 0.061,
        z - sin(giro) * d,
        0.397 + 0.083 * azar(),
        0.178 + 0.05 * azar(),
        0.33 + 0.079 * azar(),
        0.39 * azar(),
        giro,
        0.296 * azar() - 0.15,
      );
    }
  }
}
function baranda(o: Obras, a: Par, b: Par, n: number) {
  const { barra, bloque } = o;
  let p: number[] | undefined;
  for (let i = 0; i <= n; i++) {
    const x = a[0] + (i * (b[0] - a[0])) / n,
      z = a[1] + (i * (b[1] - a[1])) / n,
      y = nivel(x, z);
    bloque(madera, x, y + 0.479, z, 0.135, 1.121, 0.122);
    const q = [x, y + 0.898, z];
    if (p) {
      barra(clara, p, q, 0.111);
      barra(madera, [p[0], p[1] - 0.421, p[2]], [q[0], q[1] - 0.421, q[2]], 0.087);
    }
    p = q;
  }
}

function senal(o: Obras, x: number, z: number, nombre: string, texto: string, lado: number, giro: number, pr = true) {
  const {
    tocar,
    bloque,
    t: {
      pieza,
      formas: { caja },
    },
  } = o;
  const y = cota(x, z);
  bloque(madera, x, y + 0.972, z, 0.128, 2.117, 0.134);
  const a = x + 0.329 * lado * cos(giro),
    b = z - 0.329 * lado * sin(giro);
  const letrero = tocar(nombre, '#9b5b2c', a, y + 1.746, b, 1.312, 0.273, 0.074);
  letrero.rotation.y = giro;
  o.rotulo(
    nombre,
    texto,
    a + 0.042 * sin(giro),
    y + 1.746,
    b + 0.042 * cos(giro),
    1.284,
    0.221,
    '#fff6dc',
    '#955332',
    giro,
  );
  pieza(
    caja,
    '#9b5b2c',
    a + 0.662 * lado * cos(giro),
    y + 1.746,
    b - 0.662 * lado * sin(giro),
    0.191,
    0.191,
    0.069,
    0,
    giro,
    PI / 4,
  );
  for (const [i, tinte] of ['#fff8dc', pr ? '#f8bc29' : '#c33923'].entries())
    bloque(tinte, x, y + 1.356 - i * 0.113, z, 0.149, 0.106, 0.157);
}

/** Las hojas giran hacia el lado bajo de la cuesta. Están ya recogidas
 * cuando el viajero entra en el alcance de sus extremos. */
export function abrirPaso(x: number, z: number, reducir: boolean) {
  const d = abs(z - CANCELA);
  if (abs(x - EJE) > 2.261) return 0;
  return reducir ? Number(d < 2.66) : 1 - T.MathUtils.smoothstep(d, 2.228, 3.319);
}
export function cancela(o: Obras) {
  const { t, tocar } = o;
  const y = nivel(EJE, CANCELA),
    nombre = REYES.cancela.nombre;
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const hojas = [-1, 1].map(l => {
    const x = EJE + 1.948 * l;
    tocar(nombre, '#604335', x, y + 0.653, CANCELA, 0.207, 1.623, 0.191);
    for (const a of [-0.118, -1.815]) {
      p(madera, l * a, 0.794, 0, 0.138, 1.219, 0.113);
      for (const h of [0.31, 1.257]) p('#433539', l * a, h, 0, 0.155, 0.095, 0.135);
    }
    for (const h of [0.253, 0.792, 1.311]) p('#ad7341', -0.98 * l, h, 0, 1.914, 0.143, 0.105);
    p('#945a34', -0.964 * l, 0.782, 0.067, 2.032, 0.121, 0.064, cubo, 0, 0, -0.514 * l);
    for (const h of [0.31, 1.257]) p('#40312a', -0.107 * l, h, 0.019, 0.286, 0.041, 0.087);
    p('#473832', -1.855 * l, 1.176, 0.063, 0.133, 0.206, 0.091);
    const puerta = new T.Group();
    puerta.position.set(x, y, CANCELA);
    reunir(puerta);
    t.escena.add(puerta);
    o.marcar(nombre, puerta.children[0] as T.Mesh);
    return puerta;
  });
  cubo.dispose();
  bola.dispose();
  return (x: number, z: number, reducir: boolean) => {
    const a = abrirPaso(x, z, reducir) * 1.59;
    hojas[0].rotation.y = -a;
    hojas[1].rotation.y = a;
  };
}

function caracol(o: Obras) {
  const {
    tocar,
    bloque,
    t: {
      pieza,
      azar,
      formas: { esfera, caja },
    },
  } = o;
  const nombre = REYES.caracol.nombre;
  // En el rellano de abajo el corral se reparte en dos cercados.
  muro(o, [-30.54, -1.761], [-31.072, 7.411], 3);
  muro(o, [-31.061, 7.519], [-28.016, 7.519], 3);
  muro(o, [-23.031, 3.116], [-19.113, 3.116], 3);
  muro(o, [-30.379, 3.835], [-27.875, 3.835], 2);
  baranda(o, [-27.811, 3.629], [-27.811, 8.041], 3);
  baranda(o, [-30.539, -1.768], [-31.023, 7.546], 5);
  baranda(o, [-23.106, 3.139], [-19.329, 3.139], 3);
  // Estrato volado de lava. Dos bocas de cantería quedan a la izquierda
  // y una oquedad ancha, de techo bajo, por encima de la hierba.
  const x = -25.603,
    y = CUEVA,
    z = -3.574;
  bloque('#453539', x, y + 1.52, z - 1.223, 9.918, 3.74, 2.478);
  tocar(nombre, '#211d26', x + 0.456, y + 1.847, z + 0.054, 5.67, 1.712, 0.379);
  for (let i = 0; i < 14; i++) {
    const a = x - 4.818 + i * 0.738,
      h = y + 3.073 + 0.394 * sin(i * 0.735) + azar() * 0.251;
    pieza(esfera, piedras[i % piedras.length], a, h, z + 0.152, 1.14, 0.91, 0.98, 0, azar() * 0.3, 0.197 * sin(i));
    pieza(esfera, '#a1784e', a, h + 0.448, z - 0.67, 0.981, 0.699, 0.991, 0, 0, 0.254 * cos(i));
    pieza(
      esfera,
      i % 2 ? '#4e3935' : '#3e2d2b',
      a,
      h - 0.412,
      z + 0.441,
      0.674,
      0.478,
      0.782,
      0,
      0.338 * azar(),
      0.303 * sin(i),
    );
    if (i < 4 || i > 11)
      pieza(esfera, i % 2 ? '#69514a' : '#91664e', a, y + 1.093, z + 0.029, 0.912, 1.801, 0.937, 0, 0.227 * azar());
  }
  for (let i = 0; i < 19; i++) {
    const a = x - 3.432 + i * 0.411;
    pieza(esfera, i % 3 ? '#a27343' : '#858140', a, y + 0.495, z + 0.161, 0.746, 0.669, 0.984, 0.247, 0.577 * sin(i));
  }
  for (const a of [-29.78, -28.448]) {
    tocar(nombre, '#211d21', a, y + 0.77, -2.564, 0.682, 1.503, 0.265);
    for (const l of [-1, 1])
      for (let i = 0; i < 6; i++)
        pieza(
          caja,
          piedras[(i + 2) % 7],
          a + 0.491 * l,
          y + 0.124 + i * 0.24,
          -2.401,
          0.314,
          0.232,
          0.318,
          0,
          0,
          0.064 * sin(i),
        );
    bloque('#62544d', a, y + 1.496, -2.358, 1.246, 0.212, 0.412);
  }
  for (let i = 0; i < 11; i++) {
    const a = -29.932 + 0.659 * i;
    pieza(esfera, '#867969', a, y + 0.143, -2.39, 0.443, 0.209, 0.344);
  }
  for (let i = 0; i < 9; i++) {
    const a = -27.556 + 0.466 * i;
    pieza(esfera, i % 2 ? '#658745' : '#8a963e', a, y + 0.511, -2.895, 0.594, 0.238, 0.598);
  }
  for (const [a, b] of [
    [-26.85, -2.737],
    [-23.751, -2.29],
    [-30.864, 0.123],
  ]) {
    for (let i = 0; i < 7; i++) {
      const px = a + 0.42 * cos(i * 2.39),
        pz = b + 0.36 * sin(i * 2.39);
      const alto = y + 0.974 + 0.22 * azar();
      o.barra('#6c4938', [a, y + 0.184, b], [px, alto, pz], 0.138);
      pieza(esfera, i % 3 ? '#9ba75a' : '#728b4b', px, alto, pz, 0.418, 0.289, 0.392, 0.062, i);
    }
  }
  senal(o, -21.236, -1.839, nombre, guia.caracol, -1, 0.591, false);
}

function piedra(o: Obras) {
  const nombre = REYES.piedra.nombre,
    x = -3.671,
    y = LOMA,
    z = -29.268;
  // La cara de arriba está labrada a nivel. Los laterales conservan
  // los chaflanes irregulares y las picaduras de la piedra volcánica.
  const f = new T.Shape();
  f.moveTo(-0.768, -0.582);
  f.lineTo(0.636, -0.591);
  f.lineTo(0.79, -0.387);
  f.lineTo(0.795, 0.481);
  f.lineTo(0.669, 0.598);
  f.lineTo(-0.604, 0.588);
  f.lineTo(-0.799, 0.413);
  f.closePath();
  const g = new T.ExtrudeGeometry(f, {
    depth: 0.843,
    bevelEnabled: true,
    bevelThickness: 0.062,
    bevelSize: 0.069,
    bevelSegments: 1,
  });
  g.rotateX(-PI / 2);
  g.computeVertexNormals();
  const s = o.tocar(nombre, '#63544a', x, y, z, 1, 1, 1, g);
  s.rotation.y = -0.183;
  g.dispose();
  const {
    pieza,
    formas: { esfera },
    azar,
  } = o.t;
  for (let i = 0; i < 102; i++) {
    const a = 1.281 * azar() - 0.641,
      h = 0.027 + 0.716 * azar(),
      d = 0.646 + azar() * 0.013;
    pieza(
      esfera,
      piedras[i % 7],
      x + a * cos(0.183) - d * sin(0.183),
      y + h,
      z + a * sin(0.183) + d * cos(0.183),
      0.022,
      0.025,
      0.019,
    );
  }
  o.barra(madera, [x - 0.281, y, z - 0.98], [x - 0.216, y + 1.749, z - 0.937], 0.104);
  o.rotulo(nombre, nombre, x - 0.203, y + 1.67, z - 0.852, 1.817, 0.242, '#fff0c8', '#975030', 0.23);
  senal(o, 2.981, -30.817, nombre, guia.raya, 1, -0.367, false);
}

export function caminos(o: Obras) {
  caracol(o);
  piedra(o);
  for (const lado of [-1, 1]) {
    const x = EJE + lado * 2.181;
    muro(o, [x, -30.903], [x, -36.566], 3);
    let previo: Par = [x, -36.566];
    for (const z of [-43, -46, -49, -52, -55, -58, -61, -64, -67]) {
      const fin: Par = [traza(z) + lado * (2.181 + 0.093 * cos(0.719 * z)), z];
      muro(o, previo, fin, z < -49 ? 2 : 3);
      previo = fin;
    }
    baranda(o, [lado * 1.737, 14.365], [lado * 1.737, 23.812], 6);
  }
  muro(o, [-17.63, -1.251], [-17.63, -15.217], 4);
  muro(o, [-17.621, -15.23], [-17.621, -25.393], 3);
  muro(o, [-17.731, -28.313], [-5.398, -28.313], 3);
  senal(o, -1.915, -31.928, REYES.cancela.nombre, guia.senal, -1, 0.137);
  senal(o, 2.718, -44.716, REYES.cancela.nombre, guia.senal, -1, -0.101);
  senal(o, -28.517, 6.943, REYES.caracol.nombre, guia.faro, 1, 0.579, false);
  senal(o, -13.941, 10.885, REYES.arco.nombre, guia.ermita, 1, 0.293);
  return cancela(o);
}

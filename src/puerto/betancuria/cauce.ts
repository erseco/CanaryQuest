import * as T from 'three';
import { VEGA } from '../../data/dialogos';
import { ESTE, NIVEL as y, OESTE, PASO as z } from './pasos';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
const { PI, cos, sin, abs } = Math;
const eje = (OESTE + ESTE) / 2;
const arena = ['#e6bb86', '#bd9872', '#c6a073', '#dfb685', '#deb487'];
const roca = ['#63463a', '#805647', '#987362', '#886051', '#764c3d', '#ab7851'];

/** El cauce alto corre entre las dos visitas. Se abre hacia las
 * gavias y enlaza con el barranco que cruza por debajo del museo. */
export function fondoCauce(x: number, z: number) {
  if (z < -80 || z > -31.3) return;
  const t = T.MathUtils.smoothstep(z, -39.93, -31.3);
  const centro = eje + 23 * t;
  const ancho = 3.229 + t * 2.311;
  if (abs(x - centro) < ancho) return -1.12 - 0.104 * sin(z * 0.58);
}

export function pasoDeCanas(t: Taller) {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  let semilla = 13207;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const piedra = () => roca[Math.floor(azar() * roca.length)];
  const fondo = -0.568;
  const largo = ESTE - OESTE;
  // La bóveda rebajada tiene boca en ambos lados del tablero.
  const perfil = new T.Shape();
  perfil.moveTo(OESTE - 0.252, fondo - 0.73);
  perfil.lineTo(eje - 2.116, fondo - 0.73);
  perfil.lineTo(eje - 2.116, fondo + 0.119);
  perfil.bezierCurveTo(eje - 1.719, y - 0.101, eje + 1.719, y - 0.101, eje + 2.116, fondo + 0.119);
  perfil.lineTo(eje + 2.116, fondo - 0.73);
  perfil.lineTo(ESTE + 0.252, fondo - 0.73);
  perfil.lineTo(ESTE + 0.252, y - 0.099);
  perfil.lineTo(OESTE - 0.252, y - 0.099);
  perfil.closePath();
  const ojo = new T.ExtrudeGeometry(perfil, { depth: 2.762, curveSegments: 16, bevelEnabled: false });
  p('#724735', 0, 0, z - 1.381, 1, 1, 1, ojo);
  ojo.dispose();
  for (const lado of [-1, 1]) {
    const b = z + lado * 1.243;
    p('#704b39', eje, y + 0.211, b, largo + 0.23, 0.622, 0.324);
    // Dovelas ajustadas a la línea exterior de la bóveda
    function punto(a: number) {
      const u = 1 - a;
      return [
        eje - 2.116 * u ** 3 - 3 * 1.719 * u * u * a + 3 * 1.719 * u * a * a + 2.116 * a ** 3,
        (fondo + 0.119) * (u ** 3 + a ** 3) + 3 * (y - 0.101) * u * a,
      ];
    }
    for (let i = 0; i < 17; i++) {
      const [xa, ya] = punto(i / 17),
        [xb, yb] = punto((i + 1) / 17),
        ang = Math.atan2(yb - ya, xb - xa);
      p(
        i === 8 ? '#efc694' : arena[i % 5],
        (xa + xb) / 2 - 0.113 * sin(ang),
        (ya + yb) / 2 + 0.113 * cos(ang),
        b + lado * 0.115,
        Math.hypot(xb - xa, yb - ya) * 1.043,
        0.239,
        0.181,
        cubo,
        0,
        0,
        ang,
      );
    }
    for (let i = 0; i < 12; i++) {
      const x = eje + (i - 5.5) * 0.505;
      for (let j = 0; j < 2; j++)
        p(
          piedra(),
          x + (j - 0.5) * 0.07,
          y + 0.127 + 0.239 * j,
          b,
          0.496,
          0.224,
          0.36 + azar() * 0.057,
          cubo,
          0,
          0.024 * sin(i * 7),
        );
      p(arena[i % 5], x, y + 0.521, b, 0.501, 0.124, 0.451, cubo, 0, 0.042 * cos(i));
    }
    for (const margen of [OESTE, ESTE]) {
      p('#745649', margen, y + 0.205, b, 0.473, 0.79, 0.496);
      p('#e8c198', margen, y + 0.633, b, 0.517, 0.142, 0.532);
    }
  }
  for (let i = 0; i < 14; i++) {
    const x = OESTE + ((i + 0.5) * largo) / 14;
    for (let f = -2; f <= 2; f++)
      p(arena[(i * 3 + f + 5) % 5], x, y - 0.08, z + f * 0.42, largo / 14 - 0.011, 0.159, 0.411);
  }
  const tablero = new T.Group();
  reunir(tablero);
  t.escena.add(tablero);
  const superficie = tablero.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const hito = { nombre: VEGA.puente.nombre, superficies: [superficie] };
  // Piedras volcánicas a ambos lados de la arena. Las cañas quedan
  // apartadas del ojo para verlo desde el lecho en el segundo encuadre.
  p('#c29667', eje, fondo - 0.254, -57.171, largo + 0.068, 0.491, 34.758);
  for (let i = 0; i < 137; i++) {
    const x = eje + azar() * 4.57 - 2.285,
      r = 0.063 + azar() ** 2 * 0.324;
    p(
      i % 5 ? arena[i % 5] : piedra(),
      x,
      fondo,
      -62.437 + azar() * 22.612,
      r,
      r * 0.49,
      r * 0.764,
      bola,
      0.23,
      azar() * PI,
      0.16,
    );
  }
  for (const lado of [-1, 1]) {
    const x = lado < 0 ? OESTE : ESTE;
    p('#76513d', x + lado * 0.501, 0.156, -56.4, 1.721, 2.638, 32.929);
    for (let i = 0; i < 39; i++) {
      const zz = -66.766 + i * 0.696;
      if (abs(zz - z) < 1.531) continue;
      p(
        piedra(),
        x - lado * 0.233,
        0.28,
        zz,
        0.832 + azar() * 0.486,
        2.575 + azar() * 0.336,
        0.986,
        bola,
        azar() * 0.3,
        0.29,
        0.21 * lado,
      );
      for (let n = 0; n < 3; n++)
        p(
          piedra(),
          x - lado * 0.19,
          0.963 + n * 0.25,
          zz + sin(n * 3) * 0.039,
          0.693,
          0.361,
          0.71,
          bola,
          0,
          0.098,
          0.173 * lado,
        );
      if (abs(zz - z) < 4.616) {
        p(piedra(), x - lado * 0.261, y + 0.217, zz, 0.25, 0.562, 0.703);
        p('#cca27b', x - lado * 0.261, y + 0.529, zz, 0.344, 0.105, 0.694);
      }
    }
  }
  // El cauce gira bajo el camino que lleva a la plaza.
  for (let i = 0; i < 34; i++) {
    const zz = -39.77 + i * 0.273;
    const u = T.MathUtils.smoothstep(zz, -39.93, -31.3),
      x = eje + 23 * u;
    p('#bf925d', x, -0.812, zz, 6.52 + 1.084 * u, 0.379, 0.372);
    for (const s of [-1, 1]) p(piedra(), x + s * (2.162 + azar() * 0.64), -0.171, zz, 0.86, 1.152, 0.531, bola);
  }
  p('#81553a', 10.455, 0.761, -33.954, 3.012, 1.027, 3.831);
  p('#544335', 10.421, 0.163, -33.922, 3.061, 1.073, 1.936);
  const paredes = new T.Group();
  reunir(paredes);
  t.escena.add(paredes);
  const tallos: T.Group[] = [];
  for (let n = 0; n < 4; n++) {
    const lado = n % 2 === 0 ? -1 : 1;
    for (let i = 0; i < 34; i++) {
      const a = azar(),
        xx = lado * (n < 2 ? 0.961 + azar() * 1.114 : 1.689 + azar() * 0.486),
        zz = (n < 2 ? -1 : 1) * (2.021 + a * (n < 2 ? 12 : 5.726));
      const alto = 0.611 + azar() * (n < 2 ? 2.16 : 0.851) + abs(xx) * 0.401;
      const inclinacion = (azar() - 0.5) * 0.291;
      const base = xx + inclinacion * alto * 0.5;
      p(i % 2 ? '#9ca049' : '#c69c49', xx, alto / 2 - 0.021, zz, 0.049, alto, 0.052, cubo, 0, 0, inclinacion);
      for (let j = 0; j < 4; j++) {
        const s = j % 2 === 0 ? 1 : -1;
        const d = 0.563 + j * 0.115;
        p(
          ['#74914a', '#97a74d', '#c7b445', '#c6bd65'][j],
          base - inclinacion * alto * d + s * 0.191,
          d * alto + 0.134,
          zz + 0.066 * cos(j),
          0.581,
          0.069,
          0.155,
          bola,
          0.132,
          s * 0.13 * cos(i),
          s * (0.355 + azar() * 0.617),
        );
      }
      if (i % 4 === 0)
        p('#eed795', base - alto * inclinacion, alto + 0.11, zz, 0.102, 0.473, 0.101, bola, 0, 0.36, inclinacion);
    }
    const cañas = new T.Group();
    reunir(cañas);
    cañas.position.set(eje, fondo, z);
    t.escena.add(cañas);
    tallos.push(cañas);
  }
  cubo.dispose();
  bola.dispose();
  return {
    hito,
    material: superficie.material,
    actualizar(tiempo: number, reducir: boolean) {
      for (const [i, tallo] of tallos.entries()) {
        tallo.rotation.z = reducir ? 0 : 0.046 * sin(tiempo * 1.94 + i * 0.264) + 0.014 * sin(tiempo * 4.738 + i);
        tallo.rotation.x = reducir ? 0 : 0.004 * sin(tiempo * 2.15 + i);
      }
    },
  };
}

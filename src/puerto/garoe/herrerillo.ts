import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import type { Rincon } from '../../data/pueblos';
import { GAROE } from '../../data/dialogos';
import { tallerDePiezas } from '../piezas';
import { suelo } from './monte';
import { penacho } from './til';

const { sin, cos, PI } = Math;
const r = T.MathUtils.smoothstep;
export type Observacion = NonNullable<Rincon['detalle']>['vuelo'];
export function parte(padre: T.Group, x: number, y: number, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  padre.add(g);
  return g;
}
export function relojAnimal(muestras: number[]) {
  let t = 0;
  return (dt: number, reducir: boolean, mirar: Observacion) => {
    if (reducir) return muestras[mirar?.pose ?? 0];
    if (!mirar?.pausa) t += dt * (mirar?.lento ? 0.226 : 1);
    return t;
  };
}
export const PERIODO = 7.386;
export const POSTURAS = [0.372, 1.486, 1.778, 2.176];
/** Un salto al acebuche del borde y vuelta al remate del murete.
 * Los dedos se cierran después del impulso y apuntan al apoyo antes de frenar. */
export function vuelo(t: number) {
  const s = t % PERIODO,
    ida = s < 3.96;
  const u = Math.min(1, Math.max(0, (s - (ida ? 1.374 : 5.413)) / 0.934));
  const f = ida ? r(u, 0, 1) : 1 - r(u, 0, 1);
  const giro = r(s, 3.407, 3.836) - r(s, 6.873, 7.287);
  const x = 0.495 + 2.231 * f,
    y = 5.389 + 0.913 * f + 0.738 * sin(PI * u),
    z = -13.21 - 1.071 * f - 0.152 * sin(PI * u);
  const sube = r(u, 0, 0.137),
    baja = r(u, 0.786, 1),
    abierto = sube - baja;
  const pose = u === 0 || u === 1 ? 0 : u < 0.191 ? 1 : u < 0.783 ? 2 : 3;
  const canto = [0.313, 0.502, 0.719, 0.805, 0.891, 0.977].reduce(
    (v, a) => v + sin(PI * r(s, a, a + (a > 0.6 ? 0.062 : 0.134))),
    0,
  );
  return { x, y, z, rumbo: 0.392 + PI * giro - 0.506 * sin(PI * giro), abierto, pose, canto, u, ida };
}
export function herrerillo(o: Obras) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const elipse = new T.IcosahedronGeometry(0.5, 1);
  const azul = '#2459a4',
    oscuro = '#152849',
    cielo = '#4698de',
    negro = '#10121b',
    marfil = '#fff9e4',
    oro = '#ffe234',
    pata = '#65666b';
  const ave = new T.Group();
  ave.name = GAROE.herrerillo.nombre;
  const cuerpo = parte(ave, 0, 0.136);
  p('#84903f', -0.012, 0.001, 0, 0.249, 0.147, 0.147, elipse, 0, 0, 0.192);
  p(oro, 0.017, -0.014, 0, 0.196, 0.143, 0.138, elipse, 0, 0, 0.29);
  p('#fff17e', 0.047, -0.019, 0, 0.126, 0.128, 0.124, elipse);
  p(oscuro, 0.069, 0.031, 0, 0.114, 0.118, 0.139, elipse);
  p('#e9b62a', 0.003, -0.077, 0, 0.114, 0.021, 0.017, bola, 0, 0, 0.19);
  reunir(cuerpo, false);
  const cabeza = parte(cuerpo, 0.081, 0.068);
  p(oscuro, 0, 0, 0, 0.141, 0.129, 0.135, elipse);
  p(azul, -0.005, 0.028, 0, 0.145, 0.096, 0.142, elipse);
  p('#23508c', -0.024, 0.044, 0, 0.101, 0.071, 0.122, elipse);
  for (const l of [-1, 1]) {
    p(marfil, 0.009, 0.001, 0.038 * l, 0.122, 0.079, 0.065, elipse, 0, 0, 0.142);
    p(oscuro, 0.018, 0.012, 0.057 * l, 0.106, 0.017, 0.041, elipse, 0, 0, -0.077);
    p(negro, 0.036, 0.012, 0.069 * l, 0.024, 0.026, 0.023, elipse);
    p('#ffffff', 0.041, 0.018, 0.079 * l, 0.007, 0.008, 0.006, bola);
    p(marfil, 0.022, 0.028, 0.052 * l, 0.103, 0.015, 0.029, elipse, 0, 0, -0.143);
  }
  p(negro, 0.082, 0.004, 0, 0.055, 0.022, 0.036, bola, 0, 0, -0.115);
  reunir(cabeza, false);
  const pico = parte(cabeza, 0.061, -0.006);
  p('#402816', 0.02, 0, 0, 0.048, 0.014, 0.028, bola);
  reunir(pico, false);
  const cola = parte(cuerpo, -0.094, 0.008);
  for (let i = -3; i <= 3; i++)
    p(
      i % 2 ? azul : cielo,
      -0.081,
      0.003 * Math.abs(i),
      i * 0.011,
      0.221 - 0.008 * Math.abs(i),
      0.012,
      0.025,
      bola,
      0,
      0.019 * i,
      0.062,
    );
  reunir(cola, false);
  const brazos = [-1, 1].map(l => {
    const ala = parte(cuerpo, 0.027, 0.029, l * 0.054);
    p(azul, -0.055, 0, 0, 0.16, 0.098, 0.061, elipse, 0, 0, 0.181);
    for (let j = 0; j < 5; j++) {
      const y = (j - 2) * 0.013;
      p(j % 2 ? cielo : '#3165af', -0.078 + 0.008 * j, y, l * 0.015, 0.136, 0.021, 0.037, bola, 0, 0, 0.121);
      p('#cce8ec', -0.122 + 0.005 * j, y, l * 0.023, 0.016, 0.018, 0.024, bola);
    }
    reunir(ala, false);
    const punta = parte(ala, -0.102, 0.003);
    for (let j = 0; j < 7; j++) {
      p(
        j % 2 ? azul : oscuro,
        -0.062,
        -0.035 + j * 0.011,
        l * 0.001,
        0.212 - 0.012 * j,
        0.021,
        0.026,
        bola,
        0,
        0,
        0.278 - 0.063 * j,
      );
      p(cielo, -0.087, -0.031 + j * 0.011, l * 0.008, 0.161 - 0.012 * j, 0.009, 0.017, bola, 0, 0, 0.278 - 0.063 * j);
    }
    reunir(punta, false);
    const pie = parte(ave, 0, 0.089, l * 0.036);
    p(pata, -0.011, -0.042, 0, 0.014, 0.097, 0.014, bola, 0, 0, -0.249);
    for (let j = -1; j < 2; j++) p(pata, 0.006, -0.084, l * 0.009 * j, 0.061, 0.011, 0.009, bola, 0, 0.283 * j);
    p(pata, -0.035, -0.084, 0, 0.041, 0.013, 0.011, bola);
    reunir(pie, false);
    return { ala, punta, pie, l };
  });
  elipse.dispose();
  o.t.escena.add(ave);
  ave.traverse(n => {
    if (n instanceof T.Mesh) o.marcar(ave.name, n);
  });
  const x = 2.726,
    z = -14.281;
  o.tocar(ave.name, '#6c4938', 0.495, 5.317, -13.21, 0.428, 0.144, 0.364);
  o.barra('#4e3827', [3.737, suelo(3.737, z + 0.046) - 0.388, z + 0.046], [3.315, 6.453, z - 0.136], 0.147);
  o.barra('#624932', [3.366, 6.139, z - 0.091], [2.329, 6.344, z + 0.071], 0.068);
  o.barra('#604932', [x - 0.188, 6.268, z], [x + 0.189, 6.268, z], 0.069);
  o.barra('#59432b', [3.315, 6.437, z - 0.136], [2.913, 6.923, z - 0.611], 0.063);
  for (let i = 0; i < 6; i++) penacho(o, 2.911 + i * 0.137, 6.881 - 0.079 * i, z - 0.636, 0.347, 11, 1 + (i % 4));
  const reloj = relojAnimal(POSTURAS);
  return (dt: number, reducir: boolean, mirar: Observacion) => {
    const t = reloj(dt, reducir, mirar);
    const v = vuelo(t),
      a = v.abierto;
    const impulso = r(v.u, 0, 0.11) - r(v.u, 0.126, 0.37),
      freno = r(v.u, 0.72, 0.926) - r(v.u, 0.933, 1);
    ave.position.set(v.x, v.y, v.z);
    ave.rotation.y = v.rumbo;
    cuerpo.rotation.z = 0.091 + 0.276 * impulso + 0.16 * (v.ida ? 1 : -1) * a + 0.312 * freno + 0.04 * sin(t * 4.76);
    cuerpo.position.y = 0.136 + 0.004 * sin(t * 6.27);
    cabeza.rotation.y = 0.095 * sin(t * 9.625) + 0.352 * sin(t * 3.47) - 0.252 * (1 - a);
    cabeza.rotation.z = -cuerpo.rotation.z * 0.673 + 0.178 * v.canto + 0.117 * sin(t * 8.15);
    pico.rotation.z = -0.584 * v.canto;
    cola.rotation.z = -0.036 - 0.43 * freno + 0.143 * sin(t * 5.79);
    cola.scale.z = 1 + 1.94 * freno + 0.24 * a;
    for (const { ala, punta, pie, l } of brazos) {
      const latido = v.u * PI * 12;
      ala.rotation.set(-l * a * (1.053 * cos(latido) + 0.22), l * (0.072 + 1.228 * a), 0.173 - 0.127 * a);
      punta.rotation.set(l * 0.281 * a * sin(latido), 0.107 * l * a, -0.14 + 0.168 * a);
      punta.scale.x = 0.497 + 0.682 * a;
      pie.rotation.z = -1.372 * (r(v.u, 0.117, 0.279) - r(v.u, 0.677, 0.826)) + 0.431 * freno;
    }
    if (mirar && !reducir) mirar.pose = v.pose;
    return { ...v, y: v.y + 0.162, t };
  };
}

import type { Obras } from '../sitios/pinar-taller';
import { SABINAR } from '../../data/dialogos';
import { CERCO, ALTO, LOMA } from '../sitios/sabinar-plano';
import { cota } from './dehesa';

type Par = [x: number, z: number];
type Punto = [x: number, y: number, z: number];
const { hypot, sin, min, cos, PI } = Math;
export function pista(o: Obras) {
  const { t, barra, bloque } = o;
  const {
    azar,
    pieza,
    formas: { esfera, caja },
  } = t;
  const piedra = ['#664a38', '#87644a', '#735852', '#4d4036', '#553d33', '#84654f', '#9a7962'];
  // Las hiladas de los lados no invaden el ancho de paso.
  function muro(a: Par, b: Par, hileras = 2) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = hypot(dx, dz),
      giro = Math.atan2(-dz, dx);
    for (let j = 0; j < hileras; j++) {
      for (let i = 0; i < l;) {
        const d = min(l - i, 0.391 + azar() * 0.466);
        const f = (i + 0.5 * d) / l,
          dcha = (azar() - 0.5) * 0.084;
        const x = a[0] + f * dx + dcha * sin(giro),
          z = a[1] + f * dz + dcha * cos(giro);
        const tipo = piedra[Math.floor(azar() * piedra.length)];
        const y = cota(x, z) + 0.048 + j * 0.19;
        pieza(
          esfera,
          tipo,
          x,
          y,
          z,
          0.756 * d,
          0.159 + 0.046 * azar(),
          0.26 + 0.066 * azar(),
          azar() * 0.3,
          giro,
          azar() * 0.14 - 0.07,
        );
        if (!j) pieza(caja, '#554234', x, y - 0.087, z, d + 0.028, 0.295, 0.377, 0, giro);
        i += d;
      }
    }
  }
  const h = CERCO;
  for (const [a, b, n] of [
    [[h, -h], [h, h], 1],
    [[-h, -h], [h, -h], 1],
    [[9.52, -9.41], [9.52, 5.51], 2],
    [[-3.356, -9.417], [9.52, -9.417], 2],
    [[-9.08, -13.21], [-13.581, -13.21], 1],
    [[5.416, 8.35], [5.416, 25.172], 2],
    [[10.372, 13.191], [10.372, 25.117], 2],
    [[10.478, 13.172], [17.819, 13.172], 2],
    [[17.865, 10.024], [17.865, 13.172], 2],
    [[12.42, 5.894], [15.48, 5.894], 1],
    [[15.521, 5.88], [15.521, 3.911], 1],
    [[17.05, 2.658], [17.05, -1.27], 1],
    [[20.837, 1.935], [20.837, 6.818], 2],
  ] as [Par, Par, number][])
    muro(a, b, n);
  const hoja = '#faf2d0',
    rama = '#775236';
  // Estacas de madera a alturas desiguales. Los cabos cuelgan entre
  // dos postes y nunca se desconectan en un giro de la cuerda.
  const estacas: Punto[] = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const a = j * i + estacas.length;
      const paso = h * (0.5 * j - 1) + (i === 1 && j === 2 ? -0.62 : 0);
      const x = [paso, h, -paso, -h][i],
        z = [-h, paso, h, -paso][i];
      const alto = 0.903 + (i < 2 ? 0.171 : 0) + 0.084 * cos(a);
      const q: Punto = [x + 0.069 * sin(a * 1.573), ALTO + alto, z + 0.059 * cos(a * 1.832)];
      barra(rama, [x, ALTO - 0.054, z], q, 0.107);
      if (i === 1 && j === 2) o.tocar(SABINAR.cuerda.nombre, '#71462b', x, ALTO + 0.558, z, 0.155, 1.115, 0.137);
      if ((i + j) % 3 === 1)
        barra('#8d6037', [x, ALTO + alto - 0.27, z], [x + 0.106, ALTO + alto + 0.047, z - 0.063], 0.063);
      const y = q[1] - 0.136;
      pieza(esfera, hoja, q[0], y, q[2], 0.085, 0.067, 0.086);
      estacas.push([q[0], y, q[2]]);
    }
  for (let i = 0; i < estacas.length; i++) {
    const p = estacas[i],
      q = estacas[(i + 1) % estacas.length];
    let antes = p;
    for (let j = 1; j <= 6; j++) {
      const a = j / 6;
      const s: Punto = [p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a - 0.159 * sin(a * PI), p[2] + (q[2] - p[2]) * a];
      barra(hoja, antes, s, 0.036);
      antes = s;
    }
  }
  // Señales de madera en los dos recodos. El pájaro camina al pie
  // del panel este, entre el camino y el bancal de la vaguada.
  const nombre = SABINAR.ave.nombre;
  for (const x of [11.871, 12.975]) {
    bloque(rama, x, ALTO + 1, 3.905, 0.106, 2, 0.135);
    bloque('#aa6234', x, ALTO + 0.447, 3.905, 0.165, 0.34, 0.193);
  }
  o.tocar(nombre, rama, 12.419, ALTO + 1.442, 3.912, 1.79, 1.021, 0.13);
  o.rotulo(nombre, nombre, 12.419, ALTO + 1.557, 3.99, 1.638, 0.229, '#41261a', '#f7d88e');
  for (const lado of [-1, 1])
    pieza(caja, '#75412b', 12.431, ALTO + 2.023, 3.894 + lado * 0.236, 2.06, 0.107, 0.547, lado * 0.417);
  for (let i = 0; i < 5; i++) {
    const x = 11.929 + 0.235 * i;
    pieza(caja, i === 3 ? '#ba9137' : '#6a7c43', x, ALTO + 1.245, 3.99, 0.243, 0.072, 0.062, 0, 0, i % 2 ? 0.28 : -0.28);
  }
  const m = SABINAR.mar.nombre;
  for (const z of [-8.141, -10.387, -12.611]) {
    o.tocar(m, '#815433', -23.279, LOMA + 0.365, z, 0.163, 1.188, 0.167);
    pieza(esfera, '#c19767', -23.279, LOMA + 0.948, z, 0.103, 0.057, 0.105);
  }
  for (const alto of [0.388, 0.823]) o.tocar(m, '#936333', -23.279, LOMA + alto, -10.418, 0.128, 0.139, 4.84);
  // Marca blanca y amarilla del sendero corto, sujeta al lado del camino.
  for (const [x, y, z] of [
    [9.731, ALTO, 5.763],
    [-7.141, ALTO, -13.24],
    [-17.315, LOMA, -9.014],
    [5.44, ALTO, 7.618],
  ]) {
    const n = x === -7.141 ? SABINAR.pastos.nombre : x === 5.44 ? SABINAR.sabina.nombre : undefined;
    if (n) o.tocar(n, rama, x, y + 0.615, z, 0.184, 1.331, 0.162);
    else bloque(rama, x, y + 0.615, z, 0.184, 1.331, 0.162);
    for (const [i, tinte] of [hoja, '#ffb216'].entries()) bloque(tinte, x, y + 1.171 - i * 0.106, z, 0.194, 0.089, 0.172);
  }
}

import * as T from 'three';
import { PENA } from '../../data/dialogos';
import { CASA, TERRAZA } from '../sitios/pena-plano';
import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from './basaltos';

const { abs, sin, cos, hypot, PI } = Math;
const madera = '#66341f',
  cedro = '#874426',
  alero = '#4c2b21';
const umbral = 10.496;
const fachada = [
  [-10.157, -3.117],
  [-10.254, -8.868],
  [-10.216, -10.856],
  [-8.336, -12.117],
  [-3.264, -14.072],
  [2.192, -14.347],
  [7.19, -13.163],
  [10.749, -11.096],
  [13.167, -8.617],
  [13.294, -2.14],
];

export function edificio(o: Obras, { muro, mapa }: Muros) {
  const { t, bloque } = o;
  const { caja, poste, esfera } = t.formas;
  // Los paños de la cristalera se tocan mirando desde el paseo bajo.
  function acristalar(nombre: string, panos: number[][], base: number, alto: number, ritmo: number) {
    const vertices: number[] = [],
      triangulos: number[] = [];
    for (let i = 1; i < panos.length; i++) {
      const [x, z] = panos[i - 1],
        [a, b] = panos[i],
        dx = a - x,
        dz = b - z;
      const largo = hypot(dx, dz),
        giro = -Math.atan2(dz, dx),
        n = Math.ceil(largo / ritmo);
      const ix = vertices.length / 3;
      vertices.push(x, base, z, a, base, b, a, base + alto, b, x, base + alto, z);
      triangulos.push(ix, ix + 1, ix + 2, ix, ix + 2, ix + 3);
      for (let j = 0; j <= n; j++) {
        const u = j / n;
        t.pieza(
          caja,
          j === 0 || j === n ? alero : madera,
          x + dx * u,
          base + alto * 0.5,
          z + dz * u,
          0.072,
          alto,
          0.092,
          0,
          giro,
        );
      }
      for (const h of [0.066, alto - 0.097])
        t.pieza(caja, madera, x + 0.5 * dx, base + h, z + 0.5 * dz, largo + 0.05, 0.119, 0.149, 0, giro);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.setIndex(triangulos);
    g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({
      color: '#69b3bb',
      emissive: '#123344',
      roughness: 0.245,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.367,
      depthWrite: false,
    });
    m.forceSinglePass = true;
    const ventanal = new T.Mesh(g, m);
    t.escena.add(ventanal);
    return o.marcar(nombre, ventanal);
  }
  // Salón bajo el jardín. La cubierta vuela sobre la línea del vidrio.
  for (const [subir, color] of [
    [-0.19, '#664c3d'],
    [3.246, '#58433d'],
    [3.683, '#302d30'],
  ] as const) {
    const radio = subir < 0 ? 0.46 : subir < 3.6 ? 0.51 : 0.74;
    const perfil = fachada.map(([x, z]) => new T.Vector2(x + Math.sign(x) * radio, -z + radio));
    const forma = new T.Shape(perfil);
    const g = new T.ExtrudeGeometry(forma, { depth: subir < 0 ? 0.188 : 0.435, bevelEnabled: false });
    g.rotateX(-PI / 2);
    g.translate(0, TERRAZA + subir, 0);
    o.anadir(g, color);
  }
  acristalar(PENA.cristalera.nombre, fachada, TERRAZA, 3.257, 1.796);
  o.cal(0, 1.814, -3.42, 22.047, 3.491, 0.374, '#ffdea6');
  for (const x of [-7, -2.8, 1.4, 5.6, 9.1]) {
    t.pieza(poste, '#645147', x, 1.84, -7.914, 0.419, 3.34, 0.419);
    t.pieza(poste, '#f29237', x, 2.833, -8.51, 0.445, 0.681, 0.445);
    t.pieza(poste, '#ffedab', x, 2.503, -8.51, 0.426, 0.16, 0.426);
    bloque(alero, x, 3.258, -8.51, 0.046, 0.446, 0.046);
  }
  for (const [x, z] of [
    [-9.118, -8.215],
    [-7.651, -10.342],
    [-4.292, -11.202],
    [-0.61, -12.154],
    [3.714, -11.731],
    [7.263, -10.848],
    [10.312, -8.793],
  ]) {
    t.pieza(poste, alero, x, 0.612, z, 0.197, 0.828, 0.197);
    t.pieza(poste, '#e8c592', x, 1.013, z, 1.416, 0.124, 1.416);
    t.pieza(poste, '#fff0c3', x, 1.082, z, 1.297, 0.051, 1.297);
    t.pieza(poste, '#317068', x, 1.222, z, 0.144, 0.247, 0.144);
    t.pieza(esfera, '#e65022', x, 1.397, z, 0.173, 0.166, 0.133);
    for (const lado of [-1, 1]) {
      bloque(cedro, x + lado * 0.829, 0.632, z, 0.434, 0.112, 0.482);
      bloque(madera, x + lado * 1.023, 0.848, z, 0.075, 0.723, 0.461);
      for (const a of [-0.161, 0.161]) bloque(cedro, x + lado * 0.712, 0.4, z + a, 0.067, 0.424, 0.08);
    }
  }
  // Nave a dos aguas. Los dos testeros oscuros pasan por encima
  // de las tejas y abrazan los porches.
  for (const lado of [-1, 1]) {
    muro([-9.046, CASA, 3.244 * lado], [9.046, CASA, 3.244 * lado], 2.926, 0.358, false, 1.695);
    for (const x of [-6.195, -1.593, 2.857, 6.672]) {
      bloque(madera, x, CASA + 1.452, 3.445 * lado, 1.436, 1.568, 0.126);
      bloque('#559196', x, CASA + 1.461, 3.512 * lado, 1.193, 1.295, 0.062);
      for (let j = -1; j < 2; j++) bloque('#97512f', x + j * 0.48, CASA + 1.461, 3.568 * lado, 0.071, 1.367, 0.079);
      bloque(cedro, x, CASA + 1.665, 3.565 * lado, 1.289, 0.078, 0.099);
      bloque('#bc895e', x, CASA + 0.627, 3.568 * lado, 1.537, 0.142, 0.437);
    }
    const x = 9.091 * lado;
    for (const z of [-2.814, 2.814]) muro([x, CASA, z - 0.61], [x, CASA, z + 0.61], 3.127, 0.442, false, 0.537);
    muro([x, CASA + 2.557, -2.314], [x, CASA + 2.557, 2.314], 1.012, 0.439, false, 0.17);
    for (let i = 0; i < 19; i++) {
      const z = (i - 9) * 0.365;
      muro(
        [x, CASA + 2.943, z - 0.183],
        [x, CASA + 2.943, z + 0.183],
        0.231 + 1.427 * (1 - abs(z) / 3.62),
        0.453,
        false,
        0.077,
      );
    }
    for (const z of [-3.515, 3.515]) {
      t.pieza(caja, '#453634', x, CASA + 3.839, z / 2, 0.511, 0.237, 3.882, -Math.sign(z) * -0.411, 0, 0);
    }
    bloque(madera, 9.815 * lado, CASA + 2.621, 0, 1.873, 0.38, 4.527);
    bloque('#553125', umbral * lado, CASA + 1.366, -2.143, 0.241, 2.728, 0.2);
    bloque('#553125', umbral * lado, CASA + 1.366, 2.143, 0.241, 2.728, 0.2);
    bloque('#ab815e', 9.871 * lado, CASA + 0.046, 0, 1.672, 0.124, 4.53);
    const frente = umbral * lado;
    acristalar(
      PENA.entrada.nombre,
      [
        [x, -2.092],
        [frente, -2.092],
        [frente, 2.092],
        [x, 2.092],
      ],
      CASA + 0.111,
      2.371,
      0.902,
    );
    for (const a of [-1, 1]) {
      bloque('#e1a340', (umbral + 0.081) * lado, CASA + 1.201, 0.289 * a, 0.084, 0.646, 0.054);
      bloque('#522b18', x, CASA + 1.291, 2.082 * a, 0.39, 2.716, 0.158);
    }
    o.cal(6.185 * lado, CASA + 1.346, 0, 0.341, 2.865, 6.441, '#fff3d4');
    bloque('#623923', 7.523 * lado, CASA + 0.012, 0, 3.824, 0.072, 6.382);
    for (const a of [-1, 1]) {
      t.pieza(poste, '#c67839', 7.565 * lado, CASA + 1.998, a * 1.311, 0.502, 0.677, 0.502);
      t.pieza(poste, '#ffe6a1', 7.565 * lado, CASA + 1.686, a * 1.311, 0.493, 0.122, 0.493);
    }
    for (let j = 0; j < 5; j++)
      bloque('#995133', lado * (6.521 + 0.416 * j), CASA + 0.096 * (5 - j), 0.393, 0.414, 0.16, 1.89);
  }
  o.tejado(0, CASA + 2.971, 0, 17.889, 7.351, 1.458, true, '#e9b181', PENA.tejas.nombre);
  // Los lomos de teja rompen el reflejo uniforme de la cubierta.
  for (let j = -25; j <= 25; j++)
    for (const lado of [-1, 1]) {
      o.barra(
        ['#a65332', '#cf6c39', '#be5528', '#af4628'][(j + 26) % 4],
        [j * 0.343, CASA + 2.974, lado * 3.674],
        [j * 0.343, CASA + 4.438, 0],
        0.118,
      );
    }
  for (const [x, z, h] of [
    [10.743, -5.738, 2.676],
    [-8.441, -6.217, 3.143],
  ]) {
    const forma = new T.CylinderGeometry(0.446, 0.888, h, 12);
    const m = new T.MeshStandardMaterial({ map: mapa, roughness: 0.964 });
    const chimenea = t.superficie(forma, m, x, CASA + h * 0.5 - 0.031, z, 1, 1, 1, 3.376);
    forma.dispose();
    o.marcar(PENA.cubierta.nombre, chimenea);
    bloque('#342b2b', x, CASA + h + 0.32, z, 1.057, 0.162, 1.076);
    for (let k = 0; k < 4; k++) {
      const a = PI * 0.25 + k * PI * 0.5;
      bloque('#50403c', x + cos(a) * 0.416, CASA + h + 0.098, z + sin(a) * 0.416, 0.15, 0.38, 0.15);
    }
  }
  const hoja = new T.MeshStandardMaterial({
    color: '#aae4e8',
    transparent: true,
    opacity: 0.091,
    depthWrite: false,
    roughness: 0.296,
  });
  o.recortables.push(hoja);
  return o.t.superficie(caja, hoja, umbral + 0.052, CASA + 1.224, 0, 0.064, 2.284, 1.976, 1);
}

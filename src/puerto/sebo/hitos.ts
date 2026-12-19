import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { RINCONES } from '../sitios/sebo-plano';
import { SEBO } from '../../data/dialogos';

const azul = '#176c92',
  madera = '#ae713d',
  blanco = '#fff5cf';

/** Secciones de una barquilla de madera. Los bancos apoyan en
 * las cuadernas. El remo pivota por fuera de la regala de estribor. */
export function barquilla(o: Obras, x: number, z: number, color: string) {
  const { t, barra, bloque } = o;
  const y = -z / 8,
    { esfera, poste, caja } = t.formas;
  const nombre = RINCONES[4].nombre;
  const secciones = [
    [-1.752, 0.403, 0.704],
    [-1.42, 0.51, 0.627],
    [-0.807, 0.595, 0.592],
    [0, 0.618, 0.566],
    [0.632, 0.562, 0.579],
    [1.167, 0.408, 0.657],
    [1.531, 0.224, 0.762],
    [1.781, 0.048, 0.848],
  ];
  const cara = (i: number, lado: number, s: number) => {
    const [u, r, h] = secciones[i];
    return [x + u * (0.884 + 0.116 * s), y + 0.019 + h * s, z + lado * r * (0.51 + 0.49 * s)];
  };
  for (const lado of [-1, 1]) {
    const bandas = [0, 0.36, 0.755, 0.927, 1];
    for (let k = 1; k < bandas.length; k++) {
      const vertices: number[] = [];
      for (let i = 0; i < secciones.length - 1; i++) {
        const a = cara(i, lado, bandas[k - 1]),
          b = cara(i + 1, lado, bandas[k - 1]);
        const c = cara(i, lado, bandas[k]),
          d = cara(i + 1, lado, bandas[k]);
        vertices.push(...a, ...b, ...c, ...c, ...b, ...d);
        if (k === bandas.length - 1) barra('#783b28', c, d, 0.082);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      g.computeVertexNormals();
      t.pieza(g, ['', '#912f24', blanco, color, '#fffdf0'][k], 0, 0, 0, 1, 1, 1);
      g.dispose();
    }
    for (const i of [1, 2, 4, 5, 6]) barra(madera, cara(i, lado * 0.881, 0), cara(i, lado * 0.962, 1), 0.061);
  }
  // Quilla y roda. La cuña delantera cierra el canto de las dos amuras.
  bloque('#905533', x - 0.115, y + 0.096, z, 2.788, 0.083, 0.696);
  barra('#693d29', cara(7, 0, 0), cara(7, 0, 1), 0.115);
  barra('#713520', cara(0, 0, 0), cara(7, 0, 0), 0.115);
  t.pieza(caja, color, x - 1.65, y + 0.37, z, 0.091, 0.726, 0.789, 0, 0, 0.257);
  for (const u of [-0.979, 0.137, 1.034]) {
    const w = Math.abs(u) > 0.71 ? 0.875 : 1.074;
    o.tocar(nombre, '#d59d59', x + u, y + 0.423, z, 0.26, 0.074, w);
    bloque('#fff4d2', x + u - 0.092, y + 0.47, z, 0.048, 0.029, w);
  }
  // Tolete, estrobo de dos vueltas y pala ensanchada.
  const px = x - 0.605,
    pz = z + 0.582;
  t.pieza(poste, '#793d21', px, y + 0.745, pz, 0.078, 0.405, 0.078);
  barra('#f3ba61', [x + 1.489, y + 0.272, z + 0.067], [x - 1.611, y + 0.881, z + 0.745], 0.088);
  t.pieza(caja, '#efac4b', x + 1.169, y + 0.341, z + 0.143, 0.71, 0.075, 0.195, 0.024, 0.219, -0.199);
  const aro = new T.TorusGeometry(0.098, 0.021, 7, 17);
  for (let i = 0; i < 2; i++) t.pieza(aro, '#f9e3ad', px, y + 0.734 + 0.038 * i, pz - 0.067, 0.783, 1.283, 1, 1.354, 0.11, 0.056);
  aro.dispose();
  const cabo = new T.TorusGeometry(0.199, 0.023, 6, 16);
  for (let i = 0; i < 3; i++) t.pieza(cabo, '#f7d8a2', x + 0.693, y + 0.177 + 0.035 * i, z - 0.142, 1, 1, 1, Math.PI / 2);
  cabo.dispose();
  t.pieza(esfera, '#e57533', x - 0.293, y + 0.221, z - 0.129, 0.155, 0.184, 0.146);
}

/** Azulejos enrasados. Toda la pieza admite el toque, incluida la cola. */
export function peces(o: Obras) {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#135577';
  ctx.fillRect(0, 0, 160, 160);
  ctx.fillStyle = '#fff4c9';
  ctx.fillRect(6, 6, 148, 148);
  ctx.strokeStyle = '#c3863a';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 136, 136);
  ctx.fillStyle = '#0786aa';
  ctx.beginPath();
  ctx.moveTo(46, 80);
  ctx.quadraticCurveTo(91, 24, 139, 80);
  ctx.quadraticCurveTo(96, 133, 46, 80);
  ctx.lineTo(23, 105);
  ctx.lineTo(23, 54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#15354e';
  ctx.beginPath();
  ctx.arc(110, 73, 6.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff5d4';
  ctx.beginPath();
  ctx.arc(111, 79, 22, 1.962, 4.389);
  ctx.stroke();
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new T.MeshStandardMaterial({ map, roughness: 0.543 });
  const pieza = new T.PlaneGeometry(1.088, 1.088);
  for (const [i, r] of RINCONES.entries()) {
    const m = new T.Mesh(pieza, material);
    const x = r.x,
      z = r.z;
    m.position.set(x, (i === 4 ? -z * 0.125 : i === 5 ? -0.368 : 0) + 0.017, z);
    m.rotation.set(-Math.PI / 2 + (i === 4 ? Math.atan(0.125) : 0), 0, [0, 1.587, -2.16, -1.59, 2.802, 0.007][i]);
    m.receiveShadow = true;
    m.userData.pez = i;
    o.t.escena.add(m);
    o.marcar(r.nombre, m);
  }
}
export function lonja(o: Obras) {
  const { t, cal, bloque, barra, rotulo } = o;
  const { esfera, poste, caja } = t.formas;
  const nombre = RINCONES[0].nombre;
  cal(16.737, 1.394, 5.067, 4.403, 2.818, 4.203);
  bloque('#fff9ec', 16.738, 2.851, 5.071, 4.677, 0.174, 4.404);
  bloque(azul, 16.737, 1.041, 7.218, 3.407, 2.073, 0.117);
  bloque('#1f4652', 16.737, 1.046, 7.314, 3.207, 1.918, 0.117);
  for (let i = 0; i < 9; i++) bloque('#1d6787', 15.243 + 0.365 * i, 1.844, 7.411, 0.184, 0.288, 0.198);
  rotulo(nombre, SEBO.lonja, 16.725, 2.376, 7.29, 2.521, 0.497, '#164d78', blanco);
  rotulo(nombre, SEBO.titulo, 16.728, 2.35, 2.932, 3.743, 0.51, blanco, '#196987', Math.PI);
  rotulo(nombre, SEBO.cofradia, 14.479, 2.07, 5.316, 3.113, 0.498, blanco, azul, -Math.PI / 2);
  // Cajas apiladas y pequeños lomos de pescado con iris muy oscuro.
  for (const [x, y, z] of [
    [15.735, 0.164, 7.498],
    [16.881, 0.169, 8.094],
    [17.987, 0.169, 8.104],
    [17.997, 0.476, 8.127],
  ]) {
    o.tocar(nombre, azul, x, y, z, 1.022, 0.297, 0.715);
    bloque('#7bc4c1', x, y + 0.161, z, 1.106, 0.084, 0.783);
    bloque('#4d8387', x, y + 0.209, z, 0.956, 0.041, 0.649);
    bloque('#124652', x, y + 0.045, z + 0.372, 0.318, 0.074, 0.04);
    for (let i = 0; i < 3; i++) {
      const k = z + (i - 1) * 0.172;
      t.pieza(esfera, '#bec9be', x, y + 0.238, k, 0.361, 0.107, 0.099);
      t.pieza(esfera, '#6a8e97', x, y + 0.29, k - 0.013, 0.307, 0.083, 0.082);
      t.pieza(caja, '#61848d', x - 0.349, y + 0.239, k, 0.114, 0.046, 0.169, 0, 0.116, 0.221);
      t.pieza(esfera, '#233a48', x + 0.231, y + 0.309, k + 0.04, 0.03, 0.027, 0.029);
    }
  }
  // Nasa de listones curvos y boca interior, delante de los cajones.
  const s = 15.012,
    z = 7.519;
  for (let j = 0; j < 12; j++) {
    const a = (Math.PI * j) / 6,
      dx = Math.sin(a),
      dz = Math.cos(a);
    barra(madera, [s + 0.391 * dx, 0.017, z + 0.357 * dz], [s + 0.28 * dx, 0.526, z + 0.268 * dz], 0.027);
    barra('#906028', [s + 0.28 * dx, 0.526, z + 0.268 * dz], [s + 0.128 * dx, 0.287, z + 0.13 * dz], 0.017);
  }
  for (let j = 0; j < 4; j++) {
    const a = new T.TorusGeometry(0.37 - j * 0.031, 0.027, 6, 12);
    t.pieza(a, '#956a3e', s, 0.039 + j * 0.159, z, 1, 0.953, 1, Math.PI / 2);
    a.dispose();
  }
  for (const x of [18.552, 14.967]) t.pieza(poste, '#ee8747', x, 2.193, 7.394, 0.238, 0.419, 0.247);
}

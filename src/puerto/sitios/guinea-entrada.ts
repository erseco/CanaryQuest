import * as T from 'three';
import { GUINEA } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import { murete } from './guinea-casas';
import { cotaGuinea } from './guinea-plano';

const { sin, cos, PI } = Math;

/** Cuatro paños con el borde de la driza fijo. Se mueven juntos
 * cuando llega la racha desde Las Puntas. */
function banderas(t: Taller) {
  const geo = new T.PlaneGeometry(1, 1, 10, 4);
  geo.translate(0.5, 0, 0);
  const p = geo.getAttribute('position') as T.BufferAttribute;
  p.setUsage(T.DynamicDrawUsage);
  const tela = ['#faefe0', '#e9b33a', '#41a6b0', '#397954'].map((color, i) => {
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, side: T.DoubleSide }));
    const x = -5.075 + 1.706 * i;
    const h = 4.211 + (i === 1 || i === 2 ? 0.396 : 0);
    t.pieza(t.formas.poste, '#eee9d9', x, 0.15 + h / 2, 15.401, 0.079, h, 0.079);
    t.pieza(t.formas.esfera, '#c19c53', x, h + 0.15, 15.401, 0.082, 0.094, 0.082);
    m.position.set(x, h - 0.47, 15.401);
    m.scale.set(1.528, 0.917, 1);
    t.escena.add(m);
    return m;
  });
  function ondear(tiempo: number) {
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), f = Math.floor(i / 11) * 0.25;
      p.setY(i, 0.5 - f - x * (0.281 + 0.119 * sin(tiempo * 2.26 - x * 3.1)));
      p.setZ(i, x * (0.229 * sin(tiempo * 4.641 - 8.27 * x - f * 1.41) + 0.084 * cos(tiempo * 2.3 - 13 * x)));
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
    for (let i = 0; i < tela.length; i++) tela[i].rotation.y = -0.247 + 0.168 * sin(tiempo + i);
  }
  return { ondear, telas: tela.map(m => m.material) };
}

function rotulo(t: Taller) {
  const { caja, poste } = t.formas;
  for (const x of [-3.675, -0.247]) t.pieza(poste, '#754631', x, 1.082, 15.12, 0.237, 2.216, 0.238);
  const lienzo = document.createElement('canvas');
  lienzo.width = 768;
  lienzo.height = 192;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = '#894425';
  c.fillRect(0, 0, 768, 192);
  c.fillStyle = '#a95229';
  c.fillRect(5, 6, 758, 180);
  c.fillStyle = '#f9d573';
  c.font = 'bold 61px sans-serif';
  c.textAlign = 'center';
  c.fillText(GUINEA.letrero, 384, 82, 722);
  c.fillStyle = '#ffeac5';
  c.font = 'bold 42px sans-serif';
  c.fillText(GUINEA.cartel, 387, 154, 528);
  for (const x of [49, 718]) {
    c.beginPath();
    c.arc(x, 138, 12, 0, 2 * PI);
    c.fill();
  }
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  const panel = new T.MeshStandardMaterial({ map: mapa });
  t.pieza(caja, '#61362c', -1.957, 1.511, 15.12, 4.277, 1.133, 0.258);
  for (const lado of [-1, 1]) {
    const placa = new T.Mesh(new T.PlaneGeometry(4.197, 1.051), panel);
    placa.rotation.y = lado === 1 ? 0 : PI;
    placa.position.set(-1.957, 1.511, 15.12 + lado * 0.131);
    t.escena.add(placa);
  }
  return panel;
}

export function pita(t: Taller, x: number, z: number, s: number) {
  const y = cotaGuinea(x, z);
  for (let j = 0; j < 11; j++) {
    const a = j * 2.399, r = (0.092 + (j % 4) * 0.104) * s;
    t.pieza(t.formas.esfera, ['#75965a', '#81a470', '#598369'][j % 3],
      x + r * sin(a), y + s * (0.46 - 0.064 * (j % 4)), z + r * cos(a),
      s * 0.146, s * 0.529, s * 0.116, 0, a, 0.334 + 0.298 * (j % 4));
  }
}

function coche(t: Taller, x: number, z: number, color: string) {
  const { caja, poste } = t.formas;
  const y = cotaGuinea(x, z);
  t.pieza(caja, '#41303c', x, y + 0.37, z, 3.041, 0.245, 1.435);
  t.pieza(caja, color, x, y + 0.629, z, 3.182, 0.519, 1.451);
  t.pieza(caja, '#355463', x - 0.16, y + 1.132, z, 1.876, 0.564, 1.386);
  t.pieza(caja, color, x - 0.184, y + 1.42, z, 1.976, 0.109, 1.407);
  for (const l of [-1, 1]) {
    t.pieza(caja, color, x - 0.173, y + 1.092, z + l * 0.693, 0.135, 0.563, 0.056);
    t.pieza(caja, '#fff0b9', x + 1.583, y + 0.711, z + l * 0.486, 0.056, 0.187, 0.322);
    t.pieza(caja, '#a93332', x - 1.589, y + 0.681, z + l * 0.549, 0.051, 0.24, 0.236);
    for (const dir of [-1, 1]) {
      const cx = x + dir * 1.072;
      t.pieza(poste, '#2d2834', cx, y + 0.321, z + l * 0.642, 0.698, 0.359, 0.698, PI / 2);
      t.pieza(poste, '#bdb3a3', cx, y + 0.321, z + l * 0.821, 0.384, 0.034, 0.384, PI / 2);
    }
  }
}

function explanada(t: Taller) {
  const { pieza, formas: { caja, esfera, poste }, madera } = t;
  // El paso de la carretera y el callejón del poblado interrumpen la cuerda.
  for (const [inicio, fin] of [[-11.19, 3.63], [10.426, 18.927]]) {
    const n = Math.round((fin - inicio) / 1.616), paso = (fin - inicio) / n;
    for (let i = 0; i <= n; i++) {
      const x = inicio + i * paso;
      pieza(poste, madera, x, 0.557, 15.728, 0.211, 0.996, 0.211);
      if (i === n) continue;
      for (let j = 0; j < 6; j++) {
        const a = (j + 0.5) / 6;
        pieza(caja, '#efe5c3', x + paso * a, 0.945 - sin(PI * a) * 0.283, 15.726,
          paso * 0.192, 0.041, 0.042, 0, 0, -0.521 * cos(PI * a));
      }
    }
  }
  for (const [x, z, s] of [[-3.874, 14.695, 1.151], [0.417, 14.944, 0.851], [1.357, 15.16, 0.645],
    [5.82, 10.161, 1.312], [6.823, 10.763, 0.672], [6.163, 11.081, 1.012], [12.87, 5.615, 1.574],
    [-6.87, 8.275, 1.152], [-8.27, 8.583, 1.494], [-5.929, 6.765, 1.276]]) pita(t, x, z, s);
  pieza(poste, '#767269', 6.15, 0.102, 10.672, 2.121, 0.427, 2.21);
  murete(t, -3.931, 6.431, -9.352, 6.041, 1.777);
  murete(t, -9.352, 6.041, -9.533, 15.398, 1.657);
  for (let i = 0; i < 38; i++) {
    const x = -4.45 - t.azar() * 4.91, z = 6.29 + t.azar() * 0.35;
    pieza(esfera, i % 2 ? '#52783b' : '#7b993f', x, 2.279 - t.azar() * 0.414, z, 0.487, 0.452, 0.355);
    if (i % 3 === 1) pieza(esfera, '#c13968', x, 2.361, z + 0.256, 0.292, 0.212, 0.267);
  }
  coche(t, -6.486, 10.874, '#f3e7d4');
  coche(t, -6.527, 13.016, '#e25639');
  coche(t, 13.357, 8.947, '#598da7');
  coche(t, 13.395, 11.524, '#f4e3bf');
  murete(t, 15.782, 3.458, 15.407, 15.118);
}

export function entradaGuinea(t: Taller) {
  const { pieza, formas: { caja, poste }, materiales: { basalto }, madera } = t;
  explanada(t);
  const panel = rotulo(t);
  const { ondear, telas } = banderas(t);
  const x = 4.118;
  const muro = t.superficie(caja, basalto, x, 1.548, 3.849, 4.773, 2.995, 3.436, 2.9);
  const techo = t.superficie(caja, basalto, x, 3.216, 3.843, 5.36, 0.218, 4.426, 2.21, 0.143);
  pieza(caja, '#512f28', x, 2.886, 5.923, 5.494, 0.195, 0.232);
  for (const dx of [-2.317, 2.317]) {
    pieza(poste, madera, x + dx, 1.619, 5.91, 0.231, 2.787, 0.237);
    pieza(caja, madera, x + dx * 0.877, 2.602, 5.906, 0.167, 0.915, 0.18, 0, 0, dx * 0.35);
  }
  pieza(caja, '#512f28', 2.627, 1.62, 5.611, 1.082, 2.258, 0.14);
  for (let i = 0; i < 5; i++) pieza(caja, '#844b33', 2.244 + 0.19 * i, 1.56, 5.692, 0.177, 2.098, 0.087);
  pieza(caja, '#432d28', 4.736, 1.947, 5.596, 2.259, 1.367, 0.245);
  t.ventanas.push([4.736, 1.977, 5.724, 2.037, 1.147, 0.112]);
  for (const dx of [-0.382, 0.382]) pieza(caja, madera, 4.736 + dx, 1.95, 5.828, 0.091, 1.224, 0.104);
  pieza(caja, '#a16e41', 4.736, 1.391, 5.879, 2.342, 0.134, 0.518);
  return { ondear, telas, panel, hito: { nombre: GUINEA.entrada.nombre, superficies: [muro, techo] } };
}

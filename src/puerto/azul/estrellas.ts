import * as T from 'three';
import { AZUL, PASEO_AZUL } from '../../data/dialogos';
import { ALTO } from '../sitios/azul-plano';
import type { Obras } from '../sitios/pinar-taller';
import { LAVA, type Colada } from './risco';
const { PI, cos, sin, tan, abs } = Math;

/** El panel y la lama orientada hacia el norte. La estrella destacada
 * se sitúa aproximadamente a la altura de la latitud del mirador. */
export function mirador(o: Obras, l: Colada) {
  const n = AZUL.polar.nombre,
    x = 22.37,
    y = ALTO + 1.489,
    z = 20.28;
  const lat = (27.761325 * PI) / 180;
  const {
    escena,
    azar,
    formas: { esfera, caja },
  } = o.t;
  o.tocar(n, '#774833', x, y - 0.745, z, 0.233, 1.658, 0.23);
  o.tocar(n, '#ffd979', x, y, z, 0.215, 0.105, 1.996).rotation.x = lat;
  o.tocar(n, '#c75e37', x, y + 0.847 * tan(lat), z - 0.847, 0.25, 0.135, 0.172).rotation.x = lat;
  o.tocar(n, '#8e653e', x, y + 0.071, z + 0.977, 0.759, 0.428, 0.128);
  o.rotulo(n, PASEO_AZUL.norte, x, y + 0.071, z + 1.045, 0.649, 0.384, '#ffecb6', '#833923');
  const cx = x + 2.35;
  for (const d of [-1, 1]) o.bloque('#6f4330', cx + d * 1.164, ALTO + 0.813, z - 0.094, 0.15, 1.841, 0.139);
  o.tocar(n, '#694633', cx, y - 0.24, z, 2.658, 1.635, 0.145);
  o.tocar(n, '#294462', cx, y - 0.24, z + 0.08, 2.47, 1.451, 0.037);
  o.rotulo(n, PASEO_AZUL.cielo, cx, y + 0.266, z + 0.11, 2.275, 0.326, '#ffe9b0', '#294462');
  const delta = [
    [0, 0],
    [0.261, -0.02],
    [0.488, -0.086],
    [0.621, -0.26],
    [1.013, -0.254],
    [1.02, -0.58],
    [0.628, -0.57],
    [0.621, -0.26],
  ];
  for (let i = 0; i < delta.length; i++) {
    const [u, v] = delta[i],
      a = cx - 0.711 + 1.324 * u,
      b = y - 0.103 + v;
    if (i > 0) {
      const [m, k] = delta[i - 1];
      o.barra('#87d2d7', [cx - 0.711 + 1.324 * m, y - 0.103 + k, z + 0.123], [a, b, z + 0.123], 0.022);
    }
    const r = i === 0 ? 0.077 : 0.047;
    o.t.pieza(esfera, i ? '#c5efff' : '#ffce72', a, b, z + 0.136, r, r, r);
  }
  for (const lado of [-1, 1]) o.t.pieza(caja, '#c69c58', cx + lado * 1.237, y + 0.576, z, 0.276, 0.112, 0.233);
  const a: number[] = [];
  let semilla = 4491;
  const real = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1831; i++) {
    const ang = real() * 2 * PI,
      altura = 0.083 + real() ** 1.43 * 1.269;
    if (abs(ang - PI) < 0.058 && abs(altura - lat) < 0.063) continue;
    a.push(x + 67 * sin(ang) * cos(altura), y + 67 * sin(altura), z + 67 * cos(ang) * cos(altura));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(a, 3));
  const estrellas = new T.PointsMaterial({
    color: '#d7edff',
    size: 1.55,
    transparent: true,
    sizeAttenuation: false,
    depthWrite: false,
    fog: false,
  });
  const fondo = new T.Points(geo, estrellas);
  // El cilindro de mar también es translúcido. Pintar el cielo después
  // para que su mitad superior no cubra el campo de estrellas.
  fondo.renderOrder = 2;
  escena.add(fondo);
  const puntas = new T.Shape();
  puntas.moveTo(0, 1.574);
  for (const [a, b] of [
    [-0.215, 0.235],
    [-1.192, 0],
    [-0.215, -0.235],
    [0, -1.574],
    [0.215, -0.235],
    [1.192, 0],
    [0.215, 0.235],
  ])
    puntas.lineTo(a, b);
  puntas.closePath();
  const estrella = new T.Mesh(
    new T.ShapeGeometry(puntas),
    new T.MeshBasicMaterial({ color: '#ffdd78', transparent: true, depthWrite: false, fog: false }),
  );
  estrella.position.set(x, y + 54 * sin(lat), z - 54 * cos(lat));
  estrella.rotation.x = -lat;
  estrella.material.side = T.DoubleSide;
  estrella.scale.setScalar(1.184);
  estrella.name = 'polar-del-mirador';
  estrella.renderOrder = 3;
  escena.add(estrella);
  // Quitamiedos bajo de piedra. El acceso a pie se abre por el oeste.
  for (let i = 0; i < 48; i++) {
    const u = 25.16 + i * 0.346;
    l.bloque(u, 21.185, ALTO - 1.42, ALTO + 0.435 + azar() * 0.051, 0.311, 0.268, i % 3 ? LAVA : ['#5b514e']);
  }
  l.fundir();
  return (t: number, reducir: boolean, noche: number) => {
    estrella.visible = fondo.visible = noche > 0.01;
    estrellas.opacity = noche * 0.824;
    estrella.material.opacity = noche * (reducir ? 1 : 0.911 + 0.089 * sin(t * 2.08));
  };
}

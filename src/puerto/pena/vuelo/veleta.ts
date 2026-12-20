import * as T from 'three';
import { cernicalo } from '../../julan/cernicalo';
import { tallerDePiezas, desmontarPiezas } from '../../piezas';
import type { Marco } from './camara';
const { min, max, sin, cos, PI } = Math;
const dorado = '#f9b645',
  cobre = '#d8763d',
  verde = '#23565d',
  oro = '#ffe08c';

function montar(base: T.Group, aguja: T.Group) {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const buje = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const anillo = new T.TorusGeometry(0.291, 0.012, 6, 36);
  const punta = new T.CylinderGeometry(0, 0.5, 1, 4).rotateY(PI / 4);
  for (const [color, y, d, h] of [
    [verde, -0.524, 0.677, 0.094],
    [cobre, -0.478, 0.693, 0.027],
    [dorado, -0.448, 0.647, 0.034],
    ['#45685c', -0.423, 0.602, 0.025],
    [cobre, -0.396, 0.192, 0.041],
    [oro, -0.341, 0.124, 0.084],
    [verde, -0.226, 0.074, 0.176],
    [cobre, -0.147, 0.106, 0.056],
    [oro, -0.116, 0.123, 0.021],
  ] as const)
    p(color, 0, y, 0, d, h, d, buje);
  p(oro, 0, -0.418, 0, 1, 1, 1, anillo, PI * 0.5);
  for (let i = 0; i < 16; i++) {
    const a = (PI * i) / 8,
      r = 0.242;
    p(i % 4 ? dorado : oro, r * sin(a), -0.404, r * cos(a), 0.018, 0.012, i % 2 ? 0.037 : 0.078, cubo, 0, a);
    if (i % 2 === 0)
      p(dorado, 0.145 * sin(a), -0.404, 0.145 * cos(a), 0.091, i % 4 ? 0.122 : 0.184, 0.017, punta, PI * 0.5, a);
  }
  reunir(base, false);
  p(verde, 0, -0.057, 0, 0.109, 0.123, 0.275);
  p(dorado, 0, -0.072, 0, 0.067, 1.574, 0.067, buje, PI * 0.5);
  p(oro, 0, -0.032, 0, 0.17, 0.069, 0.178, buje);
  p(cobre, 0, -0.072, 0.79, 0.087, 0.236, 0.396, punta, PI * 0.5);
  p(dorado, 0, -0.072, 0.791, 0.099, 0.218, 0.268, punta, PI * 0.5);
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      p(i === 1 ? oro : cobre, 0, -0.072 + lado * 0.061, -0.601 - 0.092 * i, 0.067, 0.173, 0.07, cubo, -lado * 0.454);
    p(verde, 0, -0.072, lado * 0.39, 0.115, 0.115, 0.115, bola);
  }
  reunir(aguja, false);
  for (const g of [cubo, bola, buje, anillo, punta]) g.dispose();
}

/** Recuerdo de sobremesa. El pie y la rosa de los vientos se quedan
 * en su sitio al girar la flecha. La bisagra abre y cierra las alas. */
export function veleta() {
  const escena = new T.Scene();
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 17);
  camara.position.z = 6.464;
  const base = new T.Group(),
    aguja = new T.Group();
  base.add(aguja);
  const sol = new T.DirectionalLight('#fff1cf', 2.564),
    lateral = new T.DirectionalLight('#9ff5fc', 1.64);
  sol.position.set(-4.3, 5.236, 6.11);
  lateral.position.set(1.7, 1.281, -3.69);
  escena.add(base, sol, lateral, new T.HemisphereLight('#fff5cc', '#b2d8e6', 1.792));
  escena.background = new T.Color('#194954');
  montar(base, aguja);
  const apoyo = new T.Mesh(new T.CylinderGeometry(0.021, 0.028, 1, 10), new T.MeshStandardMaterial({ color: dorado }));
  aguja.add(apoyo);
  const ave = cernicalo();
  aguja.add(ave.raiz);
  let ala = 0,
    freno = 0,
    t = 0,
    yaw = 0,
    inclinar = 0;
  function girar(x: number, y: number) {
    yaw += x;
    inclinar = max(-0.59, min(0.791, inclinar + y));
  }
  function centrar() {
    yaw = inclinar = 0;
  }
  function presentar(dt: number, postura: number, reducido: boolean, w: number, h: number, m: Marco) {
    const f = reducido ? 1 : 1 - Math.exp(-dt * 5.943);
    t = reducido ? 0 : t + dt;
    ala += f * (Number(postura > 0) - ala);
    freno += f * (Number(postura === 2) - freno);
    if (ala < 0.001) ala = 0;
    base.rotation.x = 0.313 + inclinar;
    aguja.rotation.y = yaw + 0.844 + 0.124 * sin(t * 1.52);
    apoyo.scale.y = 0.35 * ala + 0.072;
    apoyo.position.y = apoyo.scale.y * 0.5 - 0.042;
    ave.raiz.position.y = 0.35 * ala + 0.012;
    ave.colocar(t, {
      apertura: ala,
      batida: reducido ? 0 : 0.879 * freno,
      abanico: 0.187 * ala + 0.803 * freno,
      mirar: -0.331 + 0.168 * sin(t * 2.636),
      buscar: 0.789 * freno,
      freno,
      voz: 0,
    });
    const k = max(
      0.001,
      min(m.w / 2.016, m.h / max(1.648 + 0.714 * ala, 1.488 + 0.434 * Math.abs(sin(base.rotation.x)))),
    );
    const py = m.y + k * (0.017 + 0.347 * ala) * cos(base.rotation.x);
    camara.left = -m.x / k;
    camara.right = (w - m.x) / k;
    camara.top = py / k;
    camara.bottom = (py - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
  }
  return { escena, camara, presentar, girar, centrar, cerrar: () => desmontarPiezas(escena) };
}

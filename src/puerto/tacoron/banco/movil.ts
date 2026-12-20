import * as T from 'three';
import type { Marco } from './camara';
import { tallerDePiezas, desmontarPiezas } from '../../piezas';
const { sin, cos, min, PI, exp, max } = Math;
const hilo = '#ffd68a',
  laton = '#c3833b',
  madera = '#6e3728',
  claro = '#fff0c1',
  azul = '#173e55';
const colores = ['#57d6c6', '#f38769', '#f9b23c', '#4ec8ef', '#ed8679'];
const oscuros = ['#058878', '#be4e3b', '#ce7023', '#236fbb', '#b04356'];

/** Un carrillón de cinco gueldes de colores suspendidos de una vara.
 * Cada pez oscila desde el nudo y se puede tocar por separado. */
export function movil() {
  const escena = new T.Scene();
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 65);
  camara.position.set(0, 0, 9);
  escena.background = new T.Color('#123a50');
  const o = tallerDePiezas(),
    { pieza: p, bola, reunir } = o;
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    aro = new T.TorusGeometry(0.5, 0.066, 6, 24);
  const ovalo = new T.IcosahedronGeometry(0.5, 1);
  const soporte = new T.Group();
  escena.add(soporte);
  for (const l of [-1, 1]) {
    const a = Math.atan2(1.829, 0.78);
    p(hilo, l * 0.9145, 1.311, 0, 0.026, 1.988, 0.026, cilindro, 0, 0, l * a);
    p(laton, l * 1.829, 0.946, 0, 0.176, 0.173, 0.176, ovalo);
  }
  p(madera, 0, 0.931, 0, 0.168, 4.659, 0.168, cilindro, 0, 0, PI / 2);
  p('#bc7042', 0, 0.954, 0.054, 0.072, 4.637, 0.072, cilindro, 0, 0, PI / 2);
  p(laton, 0, 1.752, 0, 0.294, 0.294, 0.336, aro);
  p('#ec9a48', 0, 1.527, 0.018, 0.116, 0.22, 0.115, bola);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.889;
    for (let k = -2; k <= 2; k++)
      p(k % 2 ? hilo : laton, x + k * 0.049, 0.927, 0, 0.191, 0.042, 0.191, cilindro, 0, 0, PI / 2);
  }
  for (const l of [-1, 1]) {
    p(laton, l * 2.35, 0.931, 0, 0.127, 0.267, 0.218, ovalo);
    p(hilo, l * 2.388, 0.931, 0, 0.097, 0.083, 0.073, ovalo);
  }
  reunir(soporte, false);
  const peces = colores.map((c, i) => {
    const pez = new T.Group();
    pez.position.set((i - 2) * 0.889, 0.919, 0);
    escena.add(pez);
    const u = [0.726, 1.038, 1.347, 1.038, 0.726][i];
    const bajo = oscuros[i];
    p(hilo, 0, -u / 2, 0, 0.02, u, 0.02, cilindro);
    for (let k = 0; k < 3; k++) p(k === 1 ? bajo : hilo, 0, -u + 0.127 + k * 0.107, 0, 0.117, 0.127, 0.117, ovalo);
    p(laton, 0, -u + 0.026, 0, 0.177, 0.177, 0.191, aro);
    const y = -u - 0.533;
    p(bajo, 0, y + 0.021, 0, 0.556, 1.098, 0.35, ovalo, -0.031, 0, 0.018);
    p(c, 0, y + 0.079, 0.041, 0.538, 0.951, 0.332, ovalo);
    p('#fdf4d9', -0.019, y + 0.017, 0.181, 0.074, 0.915, 0.082, ovalo, 0, 0, 0.031);
    for (const l of [-1, 1]) {
      p(c, l * 0.118, y - 0.579, 0.013, 0.18, 0.513, 0.11, bola, 0, 0, l * 0.597);
      p(bajo, l * 0.238, y + 0.025, 0.02, 0.142, 0.369, 0.136, bola, 0, 0, l * 0.648);
      p(claro, l * 0.132, y + 0.286, 0.133, 0.123, 0.123, 0.061, ovalo);
      p(azul, l * 0.131, y + 0.292, 0.159, 0.076, 0.078, 0.042, ovalo);
      p('#fffcef', l * 0.13 - 0.011, y + 0.308, 0.182, 0.023, 0.023, 0.019, bola);
    }
    for (let k = 0; k <= i; k++) {
      const a = PI * 0.131 * (k - i / 2);
      p(claro, 0.272 * sin(a), y - 0.113 - 0.027 * k, 0.185 * cos(a), 0.048, 0.052, 0.04, bola);
    }
    p(laton, 0, y - 0.418, 0.091, 0.317, 0.086, 0.099, ovalo);
    p(hilo, 0, y - 0.698, 0, 0.017, 0.441, 0.017, cilindro);
    p(c, 0, y - 0.941, 0, 0.157, 0.239, 0.151, bola);
    p(hilo, 0, y - 0.827, 0, 0.153, 0.064, 0.148, ovalo);
    reunir(pez, false);
    const m = pez.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    m.material = m.material.clone();
    m.material.roughness = 0.38;
    m.material.metalness = 0.149;
    m.material.emissive.set(c);
    return { pez, m, u, t: -10 };
  });
  cilindro.dispose();
  aro.dispose();
  ovalo.dispose();
  const sol = new T.DirectionalLight('#fff0ce', 2.716),
    reflejo = new T.DirectionalLight('#ffe4a3', 1.133);
  sol.position.set(-5.141, 7.112, 6.998);
  reflejo.position.set(5.47, 1.344, -2.841);
  escena.add(sol, reflejo, new T.HemisphereLight('#fcf3df', '#abcecb', 2.226));
  let centro = 0,
    escala = 1,
    tiempo = 0;
  function presentar(t: number, reducido: boolean, w: number, h: number, m: Marco) {
    tiempo = t;
    escala = Math.max(1, min(m.w / 5.339, m.h / 4.235));
    centro = m.x;
    camara.left = -centro / escala;
    camara.right = (w - centro) / escala;
    camara.bottom = (m.y - h) / escala;
    camara.top = m.y / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    for (const [i, p] of peces.entries()) {
      const d = max(0, t - p.t);
      const batida = exp(-2.346 * d);
      const f = sin(d * (7.291 - p.u));
      p.pez.rotation.z = reducido ? 0 : 0.089 * batida * f + 0.021 * sin(t * 2.327 + 0.964 * i);
      p.pez.rotation.y = reducido ? 0 : 0.287 * batida * f + 0.153 * sin(t * 1.844 + 0.601 * i);
      p.m.material.emissiveIntensity = t < p.t ? 0 : 0.966 * exp(-5.731 * d);
    }
  }
  function tocar(x: number) {
    const k = Math.round((x - centro) / (0.889 * escala)) + 2;
    return k >= 0 && k < 5 ? k : undefined;
  }
  function nota(i: number) {
    if (peces[i]) peces[i].t = tiempo;
  }
  return { escena, camara, presentar, tocar, nota, cerrar: () => desmontarPiezas(escena) };
}

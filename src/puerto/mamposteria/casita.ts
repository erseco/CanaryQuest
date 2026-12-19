import * as T from 'three';
import { ANCHO, BASE, CORNISA, DINTEL, VERTICE } from '../../sistemas/Mamposteria';
import { tallerDePiezas } from '../piezas';
import { serin } from '../serin';
import { garganta } from '../sitios/trino';

const { PI, cos, sin } = Math;

/** Casa de planta rectangular. Se construye el hastial que mira al
 * jugador. En la otra fachada quedan el acceso y una pequeña ventana. */
export function casita() {
  const raiz = new T.Group(),
    casa = new T.Group();
  casa.position.set(0, -2.194, 2.361);
  raiz.add(casa);
  const bajo = new T.Mesh(
    new T.PlaneGeometry(8.742, 7.823),
    new T.MeshBasicMaterial({ color: '#022c2f', transparent: true, opacity: 0.47, depthWrite: false }),
  );
  bajo.rotation.x = -PI / 2;
  bajo.position.set(0.13, -3.04, 0.141);
  raiz.add(bajo);
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.46, 1, 16),
    aro = new T.TorusGeometry(0.469, 0.032, 5, 16);
  const madera = '#915936',
    sombra = '#4a2d2b',
    tea = '#ba7145',
    cal = '#fff0ce',
    hierro = '#264047';
  const azul = '#296d80',
    agua = '#59adb1',
    oro = '#ffc85a';
  const verde = ['#4b7e47', '#6e9745', '#93b354', '#439477'];
  // Base de madera con una cenefa y cuatro tacos redondeados.
  pieza('#684937', 0, -0.469, -2.361, 8.48, 0.426, 7.526);
  pieza(tea, 0, -0.307, -2.361, 8.556, 0.138, 7.603);
  pieza('#fdca7c', 0, -0.227, -2.361, 8.488, 0.066, 7.558);
  pieza('#998548', 0, -0.126, -2.361, 8.433, 0.151, 7.515);
  pieza('#94a955', 0, -0.043, -2.361, 8.434, 0.089, 7.514);
  for (const x of [-3.614, 3.614]) for (const z of [-5.46, 0.799]) pieza(sombra, x, -0.726, z, 0.65, 0.165, 0.567, disco);
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 2; j++) {
      const x = (i - 7) * 0.419;
      pieza(
        ['#b89464', '#d3ac74', '#d4b481'][(i + j * 2) % 3],
        x,
        0.024,
        0.195 + j * 0.423,
        0.408,
        0.06,
        0.408,
        cubo,
        0,
        0.018 * sin(i * 1.1),
      );
    }
  for (let i = 0; i < 4; i++) pieza('#d2b179', 3.619, 0.019, -1.249 - 0.594 * i, 0.981, 0.06, 0.584, cubo, 0, 0.021 * cos(i));
  // Arranques y remate trasero. El alzado delantero se rellena pieza por pieza.
  pieza('#71595a', 0, 0.095, -2.597, 5.984, 0.189, 4.421);
  for (const signo of [-1, 1]) {
    const x = signo * 2.841;
    pieza(cal, x, CORNISA / 2, -2.594, 0.311, CORNISA, 4.396);
    pieza('#766264', signo * 2.871, 0.226, -2.598, 0.321, 0.45, 4.408);
    pieza('#b18463', x, CORNISA - 0.139, -2.595, 0.361, 0.244, 4.444);
    for (let j = 0; j < 6; j++) {
      pieza(j % 2 ? '#945947' : '#b57652', x, 0.286 + 0.462 * j, -0.591, 0.381, 0.443, 0.461);
      pieza(j % 2 ? '#945947' : '#b57652', x, 0.286 + 0.462 * j, -4.589, 0.381, 0.443, 0.462);
    }
  }
  pieza('#ffebc6', 0, CORNISA / 2, -4.619, ANCHO, CORNISA, 0.34);
  const pico = new T.Shape([new T.Vector2(-3, 0), new T.Vector2(3, 0), new T.Vector2(0, VERTICE - CORNISA)]);
  const pared = new T.ExtrudeGeometry(pico, { depth: 0.346, bevelEnabled: false });
  pieza('#e1ad72', 0, CORNISA, -4.791, 1, 1, 1, pared);
  pared.dispose();
  for (let i = 0; i < 9; i++) {
    pieza(madera, -2.711 + 0.679 * i, CORNISA / 2, -4.363, 0.062, CORNISA, 0.096);
  }
  // Portada y carpintería. La piedra rojiza enmarca los dos huecos.
  pieza('#af6748', 3.032, 1.139, -1.821, 0.143, 2.271, 1.539);
  pieza(sombra, 3.119, 1.049, -1.821, 0.069, 2.096, 1.272);
  for (let j = 0; j < 5; j++) pieza(j % 2 ? azul : '#277785', 3.174, 1.047, -2.269 + 0.224 * j, 0.051, 1.967, 0.212);
  for (const h of [0.347, 1.742]) pieza('#205260', 3.203, h, -1.82, 0.055, 0.129, 1.123);
  pieza(oro, 3.25, 0.936, -1.456, 0.121, 0.133, 0.127, bola);
  pieza('#b68465', 3.338, 0.093, -1.826, 0.668, 0.18, 1.597);
  for (const s of [-1, 1]) {
    pieza('#ad634b', s * 3.018, 1.487, -3.479, 0.115, 1.238, 1.141);
    pieza(azul, s * 3.097, 1.496, -3.479, 0.059, 1.039, 0.932);
    for (const v of [-1, 1])
      for (const l of [-1, 1])
        pieza(l > 0 ? '#99cbc4' : '#48777c', s * 3.14, 1.499 + l * 0.227, -3.479 + v * 0.211, 0.045, 0.399, 0.346);
  }
  // La ventana del rompecabezas conserva luz y bastidor aun sin piedras.
  pieza(sombra, 0, (BASE + DINTEL) / 2, -0.474, 1.671, DINTEL - BASE, 0.218);
  pieza(azul, 0, 1.464, -0.321, 1.641, 1.008, 0.158);
  for (const s of [-1, 1])
    for (const j of [-1, 1]) pieza(j > 0 ? '#ffd373' : '#e98a41', s * 0.38, 1.456 + j * 0.212, -0.221, 0.682, 0.383, 0.097);
  pieza(tea, 0, 0.916, 0.057, 1.793, 0.133, 0.329);
  pieza('#f5bc73', 0, 0.951, 0.227, 1.755, 0.047, 0.046);
  // Vigas que sostendrán las tejas al cerrar la última hilada.
  pieza(sombra, 0, VERTICE - 0.136, -2.616, 0.183, 0.223, 4.449);
  const ladera = Math.atan2(VERTICE - CORNISA, 3);
  const luz = Math.hypot(3, VERTICE - CORNISA);
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const b = -0.634 - 1.024 * i;
      pieza(madera, s * 1.547, (VERTICE + CORNISA) / 2 - 0.098, b, luz + 0.16, 0.167, 0.178, cubo, 0, 0, -s * ladera);
    }
  // Un huerto y una jardinera de barro encima del zócalo.
  function ramo(a: number, b: number, c: number, tinte: string, h: number) {
    pieza('#ad5031', a, b + 0.269 * h, c, 0.614 * h, 0.526 * h, 0.62 * h, disco);
    pieza('#e1844f', a, b + 0.51 * h, c, 0.663 * h, 0.119 * h, 0.663 * h, disco);
    for (let j = 0; j < 9; j++) {
      const g = j * 2.4;
      pieza(
        verde[j % 4],
        a + h * 0.206 * cos(g),
        b + h * (0.692 + 0.108 * cos(g)),
        c + h * 0.176 * sin(g),
        0.286 * h,
        0.55 * h,
        0.217 * h,
        bola,
        0.28,
        g,
        cos(g),
      );
      if (j % 2)
        pieza(
          tinte,
          a + h * 0.295 * cos(g),
          b + h * (0.942 + 0.077 * cos(g)),
          c + h * 0.222 * sin(g),
          0.306 * h,
          0.247 * h,
          0.278 * h,
          bola,
        );
    }
  }
  ramo(3.553, 0, -0.53, '#f34567', 1.224);
  ramo(-3.393, 0, 0.065, '#ffd64e', 1.107);
  ramo(3.558, 0, -4.541, '#fff4c4', 0.914);
  for (let j = 0; j < 29; j++) {
    const a = sin(j * 2.71) * 3.776;
    pieza(verde[j % verde.length], a, 0.257, -5.527 + 0.173 * cos(j * 3), 0.979, 0.837 + 0.391 * sin(j * 4), 1.061, bola);
    if (j % 4 === 0) pieza('#e85f56', a, 0.736, -5.59, 0.316, 0.311, 0.329, bola);
  }
  for (let j = 0; j < 8; j++) {
    const c = -0.614 - j * 0.59;
    pieza(verde[j % 4], -3.639, 0.292, c, 0.926, 0.737, 0.809, bola);
    pieza(j % 2 ? '#ffe25f' : '#e8623e', -3.76, 0.624, c, 0.197, 0.261, 0.256, bola);
  }
  // Rosetas embutidas en el borde de la peana.
  for (const s of [-1, 1]) {
    pieza('#916344', s * 3.811, 0.043, 0.936, 0.519, 0.058, 0.452, disco);
    pieza(oro, s * 3.811, 0.087, 0.936, 0.342, 0.342, 0.342, aro, PI / 2);
  }
  reunir(casa);
  const contras = [-1, 1].map(s => {
    const g = new T.Group();
    g.position.set(s * 0.784, 1.454, 0.139);
    for (let j = 0; j < 4; j++) pieza(j % 2 ? azul : agua, -s * (0.116 + j * 0.181), 0, 0, 0.177, 0.936, 0.085);
    for (const h of [-0.322, 0.322]) pieza('#19566c', -s * 0.388, h, 0.057, 0.745, 0.104, 0.057);
    pieza(hierro, -s * 0.691, -0.023, 0.066, 0.059, 0.155, 0.066);
    reunir(g);
    casa.add(g);
    return g;
  });
  const cubierta = new T.Group();
  const tejas = ['#c15531', '#df6c35', '#b84d33', '#d96136', '#eb834d'];
  for (const s of [-1, 1]) {
    const a = s * 1.62,
      y = (VERTICE + CORNISA) / 2;
    pieza('#71372c', a, y - 0.032, -2.26, luz + 0.397, 0.114, 5.488, cubo, 0, 0, -s * ladera);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 13; j++) {
        const u = (i + 0.52) * 0.361;
        const q = VERTICE + 0.114 - u * Math.tan(ladera);
        const b = 0.267 - 0.424 * j;
        pieza(tejas[(i * 3 + j * 7 + 1) % 5], s * u, q, b, 0.464, 0.154, 0.414, cubo, 0, 0, -s * ladera);
        pieza('#e18753', s * u, q + 0.084, b - 0.128, 0.454, 0.037, 0.044, cubo, 0, 0, -s * ladera);
      }
    pieza('#fee6b1', s * 1.626, y - 0.042, 0.491, luz + 0.332, 0.15, 0.087, cubo, 0, 0, -s * ladera);
  }
  for (let i = 0; i < 12; i++)
    pieza(tejas[(i + 2) % 5], 0, VERTICE + 0.162, 0.284 - i * 0.459, 0.318, 0.475, 0.288, disco, PI / 2);
  reunir(cubierta);
  casa.add(cubierta);
  const ave = serin();
  casa.add(ave.raiz);
  ave.raiz.scale.setScalar(1.686);
  const v = ave.raiz;
  return {
    raiz,
    casa,
    terminar(t: number, reducir: boolean, canto: number) {
      const visible = t >= 0;
      cubierta.visible = visible;
      v.visible = visible;
      const u = reducir ? 1 : T.MathUtils.clamp(t / 0.768, 0, 1);
      cubierta.position.y = (1 - u) ** 2 * 2.119;
      cubierta.scale.setScalar(0.52 + 0.48 * T.MathUtils.smoothstep(u, 0, 0.879));
      const abrir = visible ? 1.713 * T.MathUtils.smoothstep(u, 0.128, 1) : 0;
      contras[0].rotation.y = -abrir;
      contras[1].rotation.y = abrir;
      if (!visible) return;
      const vuelo = reducir ? 1 : T.MathUtils.smoothstep(t, 0.358, 1.945);
      v.position.set(-4.923 * (1 - vuelo), VERTICE + 0.311 + 1.232 * (1 - vuelo) + 0.659 * sin(PI * vuelo), 1.262 - 1.12 * vuelo);
      v.rotation.y = 1.472 - 0.946 * vuelo;
      const alas = 1 - T.MathUtils.smoothstep(vuelo, 0.775, 1);
      ave.postura(
        reducir ? 0 : t,
        alas,
        0,
        reducir ? 0 : garganta(canto),
        reducir ? 0 : 0.316 * cos(t * 2.731),
        alas * vuelo * 0.646,
      );
    },
  };
}

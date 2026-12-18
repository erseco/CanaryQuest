import * as T from 'three';
import { AMARRE, EJE_PLUMA, FLETES, POLEA, RADIO_PLUMA, arcoPluma, type Pescante } from '../sistemas/Pescante';
import { falua, mercancia } from './falua';
import { muelleAntiguo } from './muelleAntiguo';
import { desmontarPiezas, tallerDePiezas } from './piezas';

/** Un solo pivote sobre la piedra. La pluma gira en profundidad mientras
 * la cuerda se tiende entre el centro de la roldana y la garganta del gancho. */
function aparejo(escena: T.Scene) {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const poste = new T.Group(), pluma = new T.Group(), gancho = new T.Group(), rueda = new T.Group();
  escena.add(poste, pluma, rueda, gancho);
  const hierro = '#243b41', sombra = '#173039', laton = '#d79038', luz = '#ffdb84', rojo = '#be4527';
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const arco = new T.TorusGeometry(0.149, 0.05, 8, 24, Math.PI * 1.53);
  const aro = new T.TorusGeometry(0.5, 0.064, 8, 32);
  poste.position.z = pluma.position.z = EJE_PLUMA;
  pieza('#574945', 0, 0.55, 0, 1.31, 1.46, 1.39);
  pieza('#bcb19b', 0, 1.21, 0, 1.42, 0.29, 1.45);
  pieza(sombra, 0, 1.39, 0, 1.16, 0.19, 1.24);
  pieza(hierro, 0, 3.74, 0, 0.49, 4.86, 0.49, tubo);
  for (const y of [1.73, 2.85, 3.46, 5.84, 6.05]) {
    pieza(laton, 0, y, 0, 0.61, 0.149, 0.61, tubo);
    pieza(luz, 0, y + 0.064, 0, 0.609, 0.039, 0.609, tubo);
  }
  for (const x of [-0.29, 0.29]) pieza(hierro, x, 2.26, 0.37, 0.13, 0.69, 0.88);
  reunir(poste);
  // Rueda del torno y manivela junto a la base.
  rueda.position.set(0, 2.28, EJE_PLUMA + 0.85);
  pieza(laton, 0, 0, 0, 1, 1, 1, aro);
  pieza(hierro, 0, 0, 0.02, 0.29, 0.22, 0.29, tubo, Math.PI / 2);
  for (let i = 0; i < 4; i++) pieza(laton, 0, 0, 0, 0.95, 0.062, 0.076, cubo, 0, 0, i * Math.PI / 4);
  pieza(rojo, 0.49, 0, 0.16, 0.141, 0.37, 0.141, tubo, Math.PI / 2);
  reunir(rueda);
  const R = RADIO_PLUMA;
  const barra = (y: number, z: number, v: number, w: number, grueso: number, color: string) =>
    pieza(color, 0, (v + y) / 2, (w + z) / 2, grueso, grueso, Math.hypot(w - z, v - y),
      cubo, Math.atan2(y - v, w - z));
  barra(3.2, 0, POLEA, R, 0.217, hierro);
  barra(3.38, 0, POLEA + 0.112, R, 0.061, laton);
  barra(6.11, 0, POLEA, R, 0.068, sombra);
  barra(1.86, 0, 4.69, R * 0.636, 0.146, hierro);
  barra(2.68, 0, 5.54, R, 0.058, laton);
  barra(6.12, 0, 4.33, R * 0.45, 0.052, hierro);
  for (const s of [-1, 1]) {
    pieza(rojo, 0.125 * s, POLEA, R, 0.59, 0.097, 0.59, tubo, 0, 0, Math.PI / 2);
    pieza(luz, 0.183 * s, POLEA, R, 0.285, 0.086, 0.285, tubo, 0, 0, Math.PI / 2);
  }
  pieza(hierro, 0, POLEA, R, 0.52, 0.22, 0.52, tubo, 0, 0, Math.PI / 2);
  reunir(pluma);

  pieza(hierro, 0, 0.167, 0, 1, 1, 1, arco, 0, 0, 1.53);
  pieza(luz, 0, 0.161, 0, 1.013, 1.01, 0.92, arco, 0, 0, 1.53);
  pieza(hierro, 0, 0.48, 0, 0.34, 0.36, 0.21);
  for (const x of [-0.19, 0.19]) pieza(rojo, x, 0.49, 0, 0.08, 0.39, 0.27);
  pieza(luz, 0, 0.523, 0.115, 0.347, 0.096, 0.024);
  pieza(laton, 0, 0.689, 0, 0.199, 0.127, 0.199, tubo);
  reunir(gancho);
  const cuerda = new T.Mesh(new T.CylinderGeometry(0.033, 0.033, 1, 8),
    new T.MeshStandardMaterial({ color: '#623923', roughness: 0.87 }));
  escena.add(cuerda);

  // Operario de gorra azul junto al torno.
  const operario = new T.Group(), brazo = new T.Group();
  operario.position.set(1.18, 0.94, -3.13);
  escena.add(operario);
  for (const x of [-0.166, 0.166]) {
    pieza('#473531', x - 0.05, 0.09, 0.058, 0.346, 0.214, 0.49, bola);
    pieza('#244655', x, 0.34, 0, 0.29, 0.56, 0.327);
  }
  pieza('#307480', 0, 0.798, 0, 0.77, 0.826, 0.586, bola);
  for (const y of [0.727, 0.863]) pieza('#fff2d6', 0, y, 0, 0.665, 0.061, 0.493, tubo);
  pieza(rojo, 0, 1.091, 0, 0.54, 0.163, 0.47, tubo);
  pieza('#623623', 0.034, 1.48, 0, 0.797, 0.84, 0.784, bola);
  pieza('#dc9057', -0.123, 1.435, 0.087, 0.779, 0.805, 0.733, bola);
  for (const x of [-0.37, -0.125]) pieza('#382625', x, 1.461, 0.39 + 0.34 * x, 0.074, 0.11, 0.072, bola);
  pieza('#f0b77e', -0.344, 1.392, 0.337, 0.18, 0.138, 0.2, bola);
  pieza('#264960', -0.064, 1.76, 0.02, 0.857, 0.391, 0.812, bola);
  pieza('#35647a', -0.319, 1.68, 0.24, 0.683, 0.097, 0.64, bola);
  pieza('#225a6a', 0.332, 0.775, -0.04, 0.291, 0.511, 0.329, bola);
  pieza('#e09c60', 0.326, 0.58, 0.034, 0.254, 0.269, 0.252, bola);
  reunir(operario);
  brazo.position.set(-0.253, 0.951, 0.05);
  pieza('#296470', -0.193, 0.071, 0.073, 0.496, 0.268, 0.309, bola);
  pieza('#df955b', -0.42, 0.155, 0.095, 0.386, 0.201, 0.216, bola);
  pieza('#e3ab6e', -0.578, 0.203, 0.09, 0.231, 0.216, 0.231, bola);
  reunir(brazo);
  operario.add(brazo);
  for (const g of [tubo, arco, aro]) g.dispose();

  const vertical = new T.Vector3(0, 1, 0), final = new T.Vector3(), direccion = new T.Vector3();
  return (grua: Pescante) => {
    pluma.rotation.y = Math.asin(grua.pluma / R);
    const g = grua.gancho;
    gancho.position.set(g.x, g.y, g.z);
    const anclaje = final.set(g.x, g.y + 0.637, g.z);
    direccion.set(grua.pluma, POLEA, arcoPluma(grua.pluma)).sub(anclaje);
    cuerda.scale.y = direccion.length();
    cuerda.position.copy(anclaje).addScaledVector(direccion, 0.5);
    cuerda.quaternion.setFromUnitVectors(vertical, direccion.normalize());
    rueda.rotation.z = (g.y - 3.54) * 4.91 + 0.58 * grua.pluma;
    brazo.rotation.z = -0.176 - 0.43 * Math.sin(rueda.rotation.z);
  };
}

/** El blanco lleva cuatro cantoneras en tierra o a bordo. La flecha
 * cambia a un rombo cuando se puede accionar el torno, también sin color. */
function marcas(escena: T.Scene) {
  const { pieza, cubo, reunir } = tallerDePiezas();
  const marco = new T.Group(), flecha = new T.Group(), centro = new T.Group(), linea = new T.Group();
  const oro = '#ffcf46', blanco = '#fff6b8', oscuro = '#6e411d';
  for (const x of [-0.56, 0.56]) for (const z of [-0.506, 0.506]) {
    pieza(oro, x * 0.743, 0, z, 0.364, 0.062, 0.112);
    pieza(oro, x, 0, z * 0.72, 0.084, 0.062, 0.36);
    pieza(blanco, x, 0, z, 0.128, 0.091, 0.139);
  }
  reunir(marco, false);
  for (const s of [-1, 1]) {
    pieza(oscuro, s * 0.151, 0, -0.043, 0.535, 0.216, 0.15, cubo, 0, 0, s * 0.736);
    pieza(oro, s * 0.151, 0.037, 0.051, 0.474, 0.124, 0.112, cubo, 0, 0, s * 0.736);
  }
  reunir(flecha, false);
  pieza('#114e4a', 0, 0, 0, 0.512, 0.512, 0.103, cubo, 0, 0, Math.PI / 4);
  pieza(blanco, 0, 0, 0.081, 0.37, 0.37, 0.074, cubo, 0, 0, Math.PI / 4);
  pieza('#168e65', 0, 0, 0.147, 0.253, 0.253, 0.077, cubo, 0, 0, Math.PI / 4);
  reunir(centro, false);
  for (let i = 0; i < 6; i++) pieza(blanco, 0, (i + 0.5) / 6, 0, 0.036, 0.068, 0.045);
  reunir(linea, false);
  escena.add(marco, flecha, centro, linea);
  return (m: Pescante, inicio: boolean) => {
    const objetivo = m.blanco, p = m.gancho;
    const listo = m.guia === 'centro', visible = m.libre && !inicio;
    marco.visible = visible;
    marco.position.set(objetivo.x, objetivo.y - AMARRE + 0.075, objetivo.z);
    flecha.visible = visible && !listo;
    centro.visible = visible && listo;
    const h = m.suspendido ? -0.46 : 0.519;
    flecha.position.set(objetivo.x, objetivo.y + h + (m.tranquilo ? 0 : 0.096 * Math.sin(m.tiempo * 4.7)), objetivo.z);
    centro.position.set(objetivo.x, objetivo.y + h, objetivo.z);
    linea.visible = visible;
    linea.position.set(p.x, objetivo.y - (m.suspendido ? AMARRE : 0), p.z + 0.07);
    linea.scale.y = p.y - objetivo.y;
  };
}

export function escenaPescante() {
  const escena = new T.Scene();
  escena.background = new T.Color('#f5b27b');
  escena.fog = new T.Fog('#f0c099', 35, 57);
  const camara = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 150);
  camara.position.set(0, 12.62, 29);
  camara.lookAt(0, 3.05, 0);
  const sol = new T.DirectionalLight('#fff0cb', 2.17);
  sol.position.set(-5.41, 9.83, 4.67);
  sol.castShadow = true;
  sol.shadow.mapSize.set(512, 512);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 33 });
  sol.shadow.normalBias = 0.016;
  sol.shadow.radius = 1.3;
  escena.add(sol, new T.HemisphereLight('#fff4da', '#cfabab', 1.71));
  const pintarCosta = muelleAntiguo(escena), moverPluma = aparejo(escena), senalar = marcas(escena);
  const barca = falua(), bultos = FLETES.map(f => mercancia(f.id));
  escena.add(barca, ...bultos);
  let escala = 1;
  function medir(w: number, h: number, techo: number, pie: number) {
    escala = Math.min(Math.max(1, w - 8) / 11.6, Math.max(h * 0.14, h - techo - pie) / 8.13);
    camara.left = -w / (2 * escala);
    camara.right = -camara.left;
    camara.top = (h + techo - pie) / (2 * escala);
    camara.bottom = camara.top - h / escala;
    camara.updateProjectionMatrix();
  }
  function pintar(m: Pescante, inicio: boolean) {
    const t = m.tranquilo ? 0 : m.tiempo;
    pintarCosta(t);
    moverPluma(m);
    senalar(m, inicio);
    const { x, y, z, giro, escora } = m.barca;
    barca.position.set(x, y, z);
    barca.rotation.set(0, giro, escora, 'YXZ');
    bultos.forEach((b, i) => {
      const colgado = i === m.entregas && m.suspendido;
      const aBordo = i >= m.entregas && !colgado;
      const p = i < m.entregas ? m.enTierra(i) : colgado ? m.gancho : m.sobreBarca(i);
      b.position.set(p.x, p.y, p.z);
      if (aBordo) b.rotation.copy(barca.rotation);
      else b.rotation.set(0, 0, colgado ? Math.asin((p.x - m.pluma) / (POLEA - p.y)) * 0.53 : 0);
    });
  }
  return {
    escena, camara, pintar, medir, abscisa: (x: number) => x / escala,
    destruir() { sol.shadow.dispose(); desmontarPiezas(escena); },
  };
}

import * as T from 'three';
import { anguloEspejo, type PuntoSol, type Reflejo } from '../../sistemas/Solana';
import { tallerDePiezas } from '../piezas';

const { sin, cos, PI, hypot } = Math;
const haz = 0.618;
const oro = '#ffcb5c';
const laton = '#d3882d';
const marfil = '#fff8c6';

function fibra(color: string) {
  return new T.MeshBasicMaterial({ color });
}

function aro(grupo: T.Group, r: number, ancho: number, y: number, color: string) {
  const anillo = new T.Mesh(new T.RingGeometry(r - ancho, r, 40), fibra(color));
  anillo.rotation.x = -PI / 2;
  anillo.position.y = y;
  grupo.add(anillo);
  return anillo;
}

export function espejo(escena: T.Scene, i: number) {
  const { pieza, reunir } = tallerDePiezas();
  const eje = new T.Group(), cara = new T.Group();
  const lat = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  eje.add(cara);
  escena.add(eje);
  pieza('#17294a', 0, 0.078, 0, 0.941, 0.115, 0.941, lat);
  pieza(laton, 0, 0.143, 0, 0.867, 0.041, 0.867, lat);
  pieza('#155063', 0, 0.18, 0, 0.791, 0.068, 0.791, lat);
  pieza(oro, 0, 0.289, 0, 0.241, 0.206, 0.241, lat);
  for (let k = 0; k < 8; k++) {
    const a = anguloEspejo(k);
    pieza(oro, 0.32 * cos(a), 0.221, 0.32 * sin(a), 0.114, 0.021, 0.041, undefined, 0, -a);
  }
  reunir(eje);
  // El canto blanco señala el plano que refleja. Cada extremo tiene
  // su propio pasador y el lomo lleva el número de puntos del espejo.
  pieza('#0453a1', 0, haz, 0, 1.014, 0.507, 0.172);
  for (const l of [-1, 1]) {
    pieza(oro, l * 0.502, haz, 0, 0.054, 0.542, 0.202);
    pieza('#41e5fa', 0, haz, l * 0.085, 0.95, 0.412, 0.021);
    pieza('#bffbf9', 0, haz, l * 0.092, 0.336, 0.383, 0.022, undefined, 0, 0, -0.371);
    pieza(marfil, 0.25, haz, l * 0.093, 0.056, 0.391, 0.024, undefined, 0, 0, -0.371);
    pieza(oro, 0, haz + l * 0.244, 0, 1.048, 0.045, 0.204);
  }
  pieza('#114277', 0, 0.902, 0, 0.951, 0.056, 0.171);
  for (let j = 0; j <= i; j++) {
    pieza('#fffbbf', (j - i / 2) * 0.186, 0.934, 0, 0.112, 0.017, 0.112, lat);
  }
  reunir(cara);
  const foco = aro(eje, 0.592, 0.056, 0.137, marfil);
  const luz = aro(eje, 0.395, 0.052, 0.229, oro);
  return { eje, cara, foco, luz };
}

export function lampara(escena: T.Scene) {
  const pie = new T.Group(), rueda = new T.Group();
  const { pieza, reunir } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 30);
  escena.add(pie);
  pie.add(rueda);
  pieza('#80372b', 0, 0.132, 0, 0.91, 0.219, 0.91, disco);
  pieza(laton, 0, 0.253, 0, 0.827, 0.063, 0.827, disco);
  pieza('#c3491e', 0, 0.405, 0, 0.642, 0.283, 0.642, disco);
  pieza('#eb7421', 0, haz, 0, 0.754, 0.291, 0.754, disco);
  pieza(marfil, 0, 0.742, 0, 0.719, 0.114, 0.719, disco);
  reunir(pie);
  for (let j = 0; j < 12; j++) {
    const a = j * PI / 6;
    pieza(j % 2 ? '#ff8b16' : oro, 0.426 * cos(a), 0.752, 0.426 * sin(a),
      j % 2 ? 0.278 : 0.356, 0.087, 0.131, undefined, 0, -a);
  }
  reunir(rueda);
  const luz = new T.Mesh(new T.SphereGeometry(0.32, 24, 12), fibra('#ffbe26'));
  luz.position.y = 0.804;
  luz.scale.y = 0.854;
  pie.add(luz);
  aro(pie, 0.276, 0.086, 1.031, '#fff3a5');
  return { pie, rueda };
}

export function diana(escena: T.Scene) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const laja = new T.Group(), iris = new T.Group(), flor = new T.Group();
  const disco = new T.CylinderGeometry(0.47, 0.5, 1, 12);
  escena.add(laja);
  laja.add(iris, flor);
  pieza('#332735', 0, 0.029, 0, 1.289, 0.026, 1.27, disco, 0, 0.263);
  pieza('#856052', 0, 0.045, 0, 1.151, 0.016, 1.142, disco);
  reunir(laja);
  pieza('#28405b', 0, 0.292, 0, 0.901, 0.534, 0.901, disco);
  pieza(laton, 0, 0.551, 0, 0.953, 0.085, 0.953, disco);
  pieza('#962f1f', 0, 0.626, 0, 0.902, 0.089, 0.902, disco);
  pieza(oro, 0, 0.712, 0, 0.716, 0.102, 0.716, disco);
  pieza('#af3021', 0, 0.77, 0, 0.505, 0.074, 0.505, disco);
  pieza(marfil, 0, 0.815, 0, 0.253, 0.05, 0.253, disco);
  reunir(iris);
  for (let i = 0; i < 10; i++) {
    const a = i * PI / 5;
    pieza(i % 2 ? oro : marfil, 0.331 * cos(a), 0.087, 0.331 * sin(a),
      0.467, 0.083, 0.266, bola, 0.25, -a);
  }
  pieza('#d45618', 0, 0.114, 0, 0.442, 0.105, 0.442, disco);
  reunir(flor);
  const brillo = aro(laja, 0.635, 0.045, 0.116, oro);
  return { laja, iris, flor, brillo };
}

/** Núcleo, halo y chispas que recorren todos los segmentos con
 * una sola fase, también a ambos lados de un espejo. */
export function rayos(escena: T.Scene) {
  const centro = fibra('#fffad0'), oroVivo = fibra('#ffb400'), aura = fibra('#ffc600');
  aura.transparent = true;
  aura.opacity = 0.318;
  aura.depthWrite = false;
  const barra = new T.CylinderGeometry(0.5, 0.5, 1, 8).rotateZ(PI / 2);
  const bola = new T.IcosahedronGeometry(0.5, 1);
  const tramos = Array.from({ length: 12 }, () => {
    const haz = new T.Group();
    haz.add(new T.Mesh(barra, centro));
    const borde = new T.Mesh(barra, oroVivo), halo = new T.Mesh(barra, aura);
    borde.position.y = -0.037;
    borde.scale.set(1, 1.91, 1.91);
    halo.scale.set(1, 3.28, 3.28);
    haz.add(borde, halo);
    const punto = new T.Mesh(bola, centro);
    escena.add(haz, punto);
    return { haz, punto };
  });
  const luces = Array.from({ length: 27 }, () => {
    const luz = new T.Mesh(bola, centro);
    escena.add(luz);
    return luz;
  });
  return (fuente: PuntoSol, camino: Reflejo[], fuerza: number, tiempo: number) => {
    let { x, z } = fuente;
    let s = tiempo * 2.162 % 0.917, k = 0;
    for (const [i, { haz: tramo, punto }] of tramos.entries()) {
      const p = camino[i];
      tramo.visible = punto.visible = fuerza > 0.004 && !!p;
      if (!tramo.visible) continue;
      const dx = p.x - x, dz = p.z - z, d = hypot(dx, dz);
      tramo.position.set(x + 0.5 * dx, haz, z + 0.5 * dz);
      tramo.rotation.y = -Math.atan2(dz, dx);
      tramo.scale.set(d + 0.009, fuerza * 0.072, fuerza * 0.072);
      punto.position.set(p.x, haz, p.z);
      punto.scale.setScalar(fuerza * (0.157 + 0.025 * sin(tiempo * 7)));
      for (; s < d && k < luces.length; s += 0.917) {
        const luz = luces[k++];
        luz.visible = true;
        luz.position.set(x + dx * s / d, haz + 0.067, z + dz * s / d);
        luz.scale.setScalar(0.123 * fuerza);
      }
      s -= d;
      x = p.x;
      z = p.z;
    }
    for (; k < luces.length; k++) luces[k].visible = false;
  };
}

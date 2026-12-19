import * as T from 'three';
import { PINAR } from '../../data/dialogos';
import { ATRIO, PUERTA, TORRE } from './pinar-plano';
import type { Obras } from './pinar-taller';
import { enjutas } from './virrey';

const cal = '#fff9ea', junta = '#efe4c9', piedra = '#817d7b', canteria = '#783e38';
const tea = '#753b26', hierro = '#42323a';
const { PI, cos, sin } = Math;

function relieve(forma: T.Shape, fondo: number) {
  return new T.ExtrudeGeometry(forma, { depth: fondo, bevelEnabled: false, curveSegments: 10 })
    .translate(0, 0, -fondo / 2);
}

function vano(r: number, alto: number, fondo: number) {
  const arco = new T.Shape();
  arco.moveTo(-r, 0);
  arco.lineTo(r, 0);
  arco.lineTo(r, alto);
  arco.absarc(0, alto, r, 0, PI, false);
  arco.closePath();
  return relieve(arco, fondo);
}

function ermita(o: Obras) {
  const { t, bloque, tocar, tejado, barra } = o;
  const { x, z } = PUERTA, y = ATRIO, gris = '#99918a';
  const base = y + 3.97;
  o.cal(23.535, y + 1.71, z, 14.11, 4.52, 6.28);
  tejado(21.54, base, z, 10.186, 6.67, 1.322, true);
  tejado(28.13, base, z, 5.144, 6.68, 1.346);
  o.cal(28.754, y + 1.356, 46.571, 3.371, 3.22, 1.36);
  tejado(28.754, y + 2.98, 46.571, 3.632, 1.548, 0.483);

  // La cornisa sigue la suave curva del hastial. El portón mira al
  // campanario y un hueco de arco redondo se abre al callejón lateral.
  const testero = new T.Shape();
  testero.moveTo(-3.16, -0.035);
  testero.lineTo(3.16, -0.035);
  testero.lineTo(3.16, 4.12);
  testero.bezierCurveTo(2.2, 4.15, 0.727, 5.548, 0, 5.513);
  testero.bezierCurveTo(-0.727, 5.548, -2.2, 4.15, -3.16, 4.12);
  testero.closePath();
  o.anadir(relieve(testero, 0.24).rotateY(-PI / 2).translate(x - 0.09, y, z), cal);
  for (const lado of [-1, 1]) {
    const borde = z + 3.078 * lado;
    bloque(junta, x - 0.15, y + 2.035, borde, 0.39, 4.12, 0.356);
    for (let k = 0; k < 10; k++)
      bloque(k % 2 ? gris : piedra, x - 0.159, y + 0.204 + 0.406 * k, borde, 0.407, 0.389, 0.374);
    bloque(cal, x - 0.18, y + 4.116, borde, 0.531, 0.154, 0.466);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++)
      bloque((i + k) % 4 ? gris : piedra, x - 0.234, y + 0.132 + 0.273 * k,
        z + lado * (1.406 + 0.604 * i), 0.085, 0.256, 0.584);
    bloque(gris, 23.552, y + 0.215, z + lado * 3.152, 14.056, 0.43, 0.037);
    bloque('#eee1ce', 21.57, base - 0.154, z + 3.152 * lado, 10.094, 0.117, 0.091);
    for (let k = 0; k < 38; k++) {
      const px = 16.659 + k * 0.264;
      t.pieza(t.formas.poste, k % 5 ? '#b55b38' : '#dd8149', px, base + 0.015,
        z + 3.257 * lado, 0.206, 0.248, 0.206, PI / 2 + lado * 0.303);
    }
  }
  tocar(PINAR.templo.nombre, piedra, x - 0.236, y, z, 1, 1, 1, vano(1.13, 2.276, 0.156).rotateY(-PI / 2));
  tocar(PINAR.templo.nombre, '#552922', x - 0.325, y, z, 1, 1, 1, vano(0.935, 2.277, 0.086).rotateY(-PI / 2));
  for (let i = 0; i < 14; i++) {
    const a = i * PI / 13;
    barra('#e5d4b8', [x - 0.325, y + 2.276 + 0.931 * sin(a), z + 0.931 * cos(a)],
      [x - 0.325, y + 2.276 + 1.13 * sin(a), z + 1.13 * cos(a)], 0.021);
  }
  for (let k = -2; k < 2; k++) {
    const lado = k + 0.5;
    for (let i = 0; i < 5; i++)
      bloque(i % 2 ? tea : '#85432b', x - 0.379, y + 0.334 + 0.427 * i, z + lado * 0.437, 0.038, 0.379, 0.392);
    const h = Math.sqrt(0.859 ** 2 - ((Math.abs(lado) + 0.416) * 0.417) ** 2);
    bloque(tea, x - 0.379, y + 2.302 + h / 2, z + lado * 0.416, 0.035, h, 0.392);
  }
  bloque('#b16437', x - 0.386, y + 1.55, z, 0.065, 3.021, 0.046);
  for (const s of [-1, 1]) t.pieza(t.formas.esfera, '#edb752', x - 0.439, y + 1.042, z + 0.137 * s, 0.064, 0.066, 0.064);
  bloque('#d1bda4', x - 0.548, y + 0.024, z, 0.531, 0.057, 2.31);
  for (const lado of [-1,1]) {
    const muro = z + lado * 3.138;
    tocar(PINAR.templo.nombre, gris, 21.11, y + 0.75, muro, 1, 1, 1, vano(0.723, 1.132, 0.166));
    t.pieza(vano(0.59, 1.037, 0.072), tea, 21.11, y + 0.879, muro + lado * 0.09, 1, 1, 1);
    for (const a of [-1,1]) for (const b of [0,1])
      t.ventanas.push([21.11 + a * 0.267, y + 1.225 + b * 0.535, muro + lado * 0.126, 0.467, 0.479, 0.052]);
    bloque(piedra, 21.11, y + 0.69, muro, 1.563, 0.133, 0.481);
  }
}

function campanas(o: Obras) {
  const { t, marcar } = o;
  const { x, z, y } = TORRE;
  const metal = new T.MeshStandardMaterial({ color: '#b6763b', roughness: 0.41, metalness: 0.28 });
  metal.side = T.DoubleSide;
  const piel = new T.LatheGeometry([
    [0.031,0.036], [0.135,0.029], [0.217,-0.05], [0.232,-0.14],
    [0.291,-0.377], [0.353,-0.485], [0.409,-0.513], [0.41,-0.571], [0.363,-0.571],
    [0.293,-0.495], [0.24,-0.373], [0.194,-0.117], [0.021,-0.042],
  ].map(p => new T.Vector2(p[0],p[1])), 18);
  const piezas = [1, 0.728].map((escala, i) => {
    const g = new T.Group();
    g.position.set(x, y + 9.327 - 0.921 * i, z);
    g.scale.setScalar(escala);
    t.escena.add(g);
    const campana = new T.Mesh(piel, metal);
    campana.castShadow = true;
    const aro = new T.Mesh(new T.TorusGeometry(0.319, 0.026, 5, 18), metal);
    aro.position.y = -0.417;
    aro.rotation.x = PI / 2;
    const badajo = new T.Group();
    const cabeza = new T.Mesh(new T.SphereGeometry(0.084, 8, 6), metal);
    cabeza.position.y = -0.623;
    const pendulo = new T.Mesh(new T.CylinderGeometry(0.02, 0.027, 0.6, 6), metal);
    pendulo.position.y = -0.301;
    badajo.add(cabeza, pendulo);
    g.add(campana, aro, badajo);
    marcar(PINAR.torre.nombre, campana);
    o.bloque(tea, x, g.position.y + 0.078, z, 1.916, 0.121, 0.155);
    return { g, badajo };
  });
  return (ritmo: number) => {
    piezas.forEach(({ g, badajo }, i) => {
      const t = ritmo - i * 0.374;
      const giro = t > 0 && t < 3 ? 0.519 * sin(7.23 * t) * (1 - t / 3) ** 2 : 0;
      g.rotation.x = giro;
      badajo.rotation.x = -1.383 * giro;
    });
  };
}

/** El campanario tiene su propio paso, a través del cuerpo bajo.
 * Los paños de la linterna dejan a la vista las dos campanas. */
export function sanAntonio(o: Obras) {
  const { t, tocar, bloque } = o;
  const { pieza, formas: { caja, poste } } = t;
  const { x, z, y } = TORRE, nombre = PINAR.torre.nombre;
  ermita(o);
  for (const s of [-1, 1]) {
    const cx = x + s * 1.595;
    tocar(nombre, junta, cx, y + 1.143, z, 0.873, 2.312, 3.502);
    for (let k = 0; k < 6; k++) {
      const cy = y + 0.188 + k * 0.372;
      for (let l = 0; l < 5; l++)
        bloque((k + 2 * l) % 4 ? canteria : '#854840', cx, cy, z + (l - 2) * 0.7,
          0.912, 0.35, 0.676);
      for (const a of [-1, 1]) bloque(canteria, cx, cy, z + a * 1.757, 0.912, 0.35, 0.056);
    }
    bloque(canteria, cx, y + 2.294, z, 1.018, 0.184, 3.691);
    bloque(cal, cx, y + 3.078, z, 0.91, 1.386, 3.518);
    for (const lado of [-1, 1])
      pieza(poste, '#904b43', cx + 0.497 * lado, y + 2.317, z, 0.175, 3.64, 0.175, PI / 2);
  }
  const arco = enjutas();
  pieza(arco, cal, x, y + 2.35, z, 1.147, 1.32, 3.516);
  for (const s of [-1,1]) for (let k = 0; k < 15; k++) {
    const a = PI * (k + 0.5) / 15;
    pieza(caja, k % 3 ? '#77483f' : '#714238', x + 1.144 * cos(a), y + 2.351 + 1.301 * sin(a),
      z + 1.779 * s, 0.174, 0.258, 0.071, 0, 0, a);
  }
  tocar(nombre, cal, x, y + 4.023, z, 4.094, 0.581, 3.527);
  bloque('#653d39', x, y + 4.35, z, 4.186, 0.167, 3.701);
  bloque(cal, x, y + 4.465, z, 4.247, 0.095, 3.801);
  tocar(nombre, cal, x, y + 5.984, z, 2.811, 2.944, 2.811);
  for (const a of [-1,1]) for (const b of [-1,1]) for (let k = 0; k < 8; k++) {
    const l = k % 2 ? 0.413 : 0.308;
    bloque(k % 3 ? '#713f35' : '#663b38', x + a * (1.435 - l / 2), y + 4.705 + k * 0.367,
      z + b * (1.435 - l / 2), l, 0.342, l);
  }
  bloque('#784038', x, y + 7.502, z, 3.027, 0.196, 3.027);
  const octogono = new T.CylinderGeometry(1.405, 1.405, 1, 8).rotateY(PI / 8);
  pieza(octogono, cal, x, y + 7.663, z, 1, 0.195, 1);
  for (let i = 0; i < 4; i++) {
    const a = PI / 2 * i;
    const px = (r: number) => x + r * sin(a), pz = (r: number) => z + r * cos(a);
    const esquina = a + PI / 4;
    pieza(caja, cal, x + 1.17 * sin(esquina), y + 8.871, z + 1.17 * cos(esquina),
      1.093, 2.326, 0.274, 0, esquina);
    pieza(arco, cal, px(1.163), y + 9.423, pz(1.163), 0.547, 0.622, 0.279, 0, a);
  }
  pieza(octogono, cal, x, y + 10.186, z, 1, 0.352, 1);
  pieza(octogono, canteria, x, y + 10.387, z, 1.055, 0.147, 1.055);
  const cupula = new T.LatheGeometry([[1.314,0], [1.046,0.258], [0.732,0.455], [0.376,0.571], [0,0.627]]
    .map(p => new T.Vector2(p[0],p[1])), 16);
  pieza(cupula, '#f3e8d1', x, y + 10.462, z, 1, 1, 1);
  pieza(poste, hierro, x, y + 11.667, z, 0.099, 1.571, 0.099);
  pieza(caja, hierro, x, y + 11.932, z, 0.119, 0.101, 1.112, 0, -0.578);
  // Escalera exterior, proyectada hacia el borde del atrio.
  for (let k = 0; k < 13; k++) {
    const h = (13 - k) * 0.236;
    bloque(cal, 11.471, y + h / 2, z - 1.721 + 0.291 * k, 1.069, h, 0.297);
    bloque('#a29786', 11.47, y + h, z - 1.721 + k * 0.291, 1.113, 0.069, 0.337);
  }
  for (const g of [arco, octogono, cupula]) g.dispose();
  return campanas(o);
}

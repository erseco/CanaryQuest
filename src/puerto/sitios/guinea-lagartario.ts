import * as T from 'three';
import { GUINEA } from '../../data/dialogos';
import { lagartoGigante } from '../guinea/lagarto';
import type { Taller } from '../maqueta';
import { LAGARTARIO } from './guinea-plano';

const { sin, cos, PI } = Math;

function edificio(t: Taller) {
  const { pieza, formas: { caja }, materiales: { cal, basalto }, madera } = t;
  // El pabellón se prolonga ladera arriba. Ante las salas queda
  // una banda de rocas al sol, separada del visitante por cristales.
  for (const [x, z, w, d] of [[-8.328, -10.359, 7.774, 3.185], [-2.829, -9.229, 3.426, 5.651]]) {
    t.superficie(caja, cal, x, 2.828, z, w, 3.581, d, 4.7);
    pieza(caja, '#69514c', x, 4.726, z, w + 0.573, 0.241, d + 0.671);
    for (let k = -1; k <= 1; k++) {
      const px = x + w * k * 0.301, pz = z + d / 2;
      pieza(caja, madera, px, 3.397, pz, w * 0.263, 1.611, 0.191);
      pieza(caja, '#364757', px, 3.411, pz + 0.087, w * 0.218, 1.35, 0.059);
      pieza(caja, madera, px, 3.411, pz + 0.182, 0.103, 1.47, 0.115);
    }
  }
  const x = LAGARTARIO.x;
  const base = t.superficie(caja, basalto, x, 1.924, -6.945, 5.463, 0.557, 3.694, 2.14);
  pieza(caja, '#b6996f', x, 2.197, -6.937, 5.414, 0.054, 3.624);
  const reflejo = new T.MeshStandardMaterial({ color: '#a3eced', transparent: true, opacity: 0.071, depthWrite: false });
  const vidrio = t.superficie(caja, reflejo, x, 2.955, -5.154, 5.451, 1.552, 0.054, 1);
  vidrio.castShadow = false;
  for (const l of [-1, 1]) {
    const px = x + 2.679 * l;
    pieza(caja, '#235d57', px, 3.076, -5.163, 0.142, 1.922, 0.143);
    pieza(caja, '#235d57', px, 3.749, -6.89, 0.137, 0.104, 3.633);
    const lado = t.superficie(caja, reflejo, px, 2.955, -6.926, 0.063, 1.56, 3.619, 1);
    lado.castShadow = false;
    for (const dx of [0.287, 0.52]) pieza(caja, '#c6e7dc', px - l * dx, 3.192, -5.136, 0.073,
      dx > 0.3 ? 0.349 : 0.72, 0.047, 0, 0, -0.566);
  }
  pieza(caja, '#235d57', x, 3.753, -5.153, 5.512, 0.087, 0.126);
  return [vidrio, base];
}

/** Laja de basalto con una costra más clara al sol. La cubierta
 * central es plana hasta el borde del recorrido del lagarto. */
function lajaSoleada(t: Taller) {
  const g = new T.PlaneGeometry(2, 2, 27, 24), p = g.getAttribute('position');
  const tonos = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const c = new T.Color(), veta = new T.Color('#ad876b');
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = -p.getY(i);
    const x = u * Math.sqrt(1 - 0.483 * v * v);
    const z = v * Math.sqrt(1 - 0.483 * u * u);
    const r = Math.hypot(x, z), borde = T.MathUtils.smoothstep(r, 0.722, 1);
    const variacion = 1 + borde * 0.091 * sin(7.174 * Math.atan2(x, z));
    p.setXYZ(i, x * 1.174 * variacion, -borde * (0.348 + 0.196 * t.azar()), z * 1.027 * variacion);
    const banda = sin(15 * x + 7 * z + 1.83 * cos(7 * z));
    c.set('#867579').lerp(veta, 0.466 + 0.289 * banda);
    c.multiplyScalar((0.923 + 0.181 * t.azar()) * (1 - 0.561 * borde));
    tonos.setXYZ(i, c.r, c.g, c.b);
  }
  g.setAttribute('color', tonos);
  g.computeVertexNormals();
  const piedra = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }));
  piedra.position.set(LAGARTARIO.x, 2.4765, LAGARTARIO.z);
  piedra.receiveShadow = piedra.castShadow = true;
  t.escena.add(piedra);
  return piedra;
}

export function lagartario(t: Taller) {
  const { pieza, escena, azar, formas: { caja, esfera } } = t;
  const { x, z } = LAGARTARIO;
  const superficies = edificio(t);
  superficies.push(lajaSoleada(t));
  for (let i = 0; i < 145; i++) {
    const px = -2.332 + azar() * 4.654, pz = -2.024 + azar() * 3.047;
    if (Math.hypot(px, pz) < 1.063) continue;
    const r = 0.052 + 0.253 * azar();
    pieza(esfera, ['#534643', '#836250', '#605055', '#634d49', '#965835'][i % 5],
      x + px, 2.236 + r * 0.097, z + pz, 1.29 * r, r, 1.13 * r, 0.827, i);
  }
  for (const [dx, dz, s] of [[-1.89, -0.152, 0.742], [1.672, 0.596, 0.653],
    [-0.87, -1.375, 0.884], [0.674, -1.358, 0.552], [2.03, -0.824, 0.89]]) {
    for (let i = 0; i < 15; i++) {
      const a = i * 2.399, r = (0.023 + i * 0.019) * s;
      pieza(esfera, ['#88ac53', '#537443', '#a8ad42'][i % 3], x + dx + r * sin(a),
        2.251 + (0.439 - 0.018 * i) * s, z + dz + r * cos(a),
        0.103 * s, 0.394 * s, 0.137 * s, 0.064, a, -0.071 * i);
    }
    pieza(caja, '#62924f', x + dx, 2.244 + s * 0.52, z + dz, 0.036, s * 1.07, 0.043);
    pieza(esfera, '#f59836', x + dx, 2.24 + 1.091 * s, z + dz, 0.071, 0.127, 0.081);
  }
  const { grupo, animar } = lagartoGigante();
  escena.add(grupo);
  grupo.scale.setScalar(0.414);
  grupo.traverse(m => {
    if (m instanceof T.Mesh) {
      // La sombra de la maqueta se hornea solo al moverse el viajero.
      m.castShadow = false;
      superficies.push(m);
    }
  });
  const apoyo = new T.Mesh(new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({ color: '#211827', transparent: true, opacity: 0.297, depthWrite: false }));
  apoyo.rotation.x = -PI / 2;
  apoyo.scale.set(0.222, 0.075, 1);
  escena.add(apoyo);
  // Unos pasos hacia la luz, se asoma y da la vuelta. La cabeza vuelve
  // a observar al visitante antes de iniciar la siguiente carrera.
  function actualizar(tiempo: number) {
    const f = tiempo % 18;
    const salir = T.MathUtils.smoothstep(f, 2.1, 4.37);
    const volver = T.MathUtils.smoothstep(f, 10.1, 12.37);
    const media = T.MathUtils.smoothstep(f, 6.43, 7.977);
    const vuelta = T.MathUtils.smoothstep(f, 14.42, 16.305);
    const a = (media + vuelta) * PI;
    const pasos = 4 * (salir + volver) + 2 * (media + vuelta);
    const ritmo = [salir, volver, media, vuelta].reduce((v, u) => v + 4 * u * (1 - u), 0);
    grupo.position.set(x - 0.116 + 0.232 * (salir - volver) + 0.116 * cos(a), 2.477, z - sin(a) * 0.116);
    grupo.rotation.y = a + 0.042 * ritmo * sin(pasos * PI);
    apoyo.position.copy(grupo.position);
    apoyo.rotation.z = grupo.rotation.y;
    animar(tiempo, pasos * PI, ritmo, -cos(a) * (0.638 + 0.27 * sin(tiempo * 1.515)));
  }
  return { actualizar, hito: { nombre: GUINEA.lagarto.nombre, superficies } };
}

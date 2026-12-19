import * as T from 'three';
import { SEBO } from '../../data/dialogos';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Cuña con la roda inclinada: proa de un casco que mira a +z. */
function proa() {
  const [a, b, c, d] = [
    [-1, -1, 0],
    [1, -1, 0],
    [1, 1, 0],
    [-1, 1, 0],
  ];
  const [e, f] = [
    [0, 1, 1],
    [0, -1, 0.45],
  ];
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute([d, c, e, a, f, b, b, c, e, b, e, f, a, e, d, a, f, e].flat(), 3),
  );
  return geo;
}

/** Trazos de cada letra del rótulo, de 0 a 1: u de izquierda a derecha y v de abajo arriba. */
const LETRAS: Record<string, [number, number, number, number][]> = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.24, 0.42, 0.76, 0.42],
  ],
  // La A con el acento grave del nombre de Baleària.
  À: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.24, 0.42, 0.76, 0.42],
    [0.3, 1.32, 0.55, 1.14],
  ],
  B: [
    [0, 0, 0, 1],
    [0, 1, 0.75, 1],
    [0.75, 1, 0.88, 0.76],
    [0.88, 0.76, 0.75, 0.52],
    [0, 0.52, 0.8, 0.52],
    [0.8, 0.52, 1, 0.26],
    [1, 0.26, 0.82, 0],
    [0.82, 0, 0, 0],
  ],
  D: [
    [0, 0, 0, 1],
    [0, 1, 0.6, 1],
    [0.6, 1, 1, 0.7],
    [1, 0.7, 1, 0.3],
    [1, 0.3, 0.6, 0],
    [0.6, 0, 0, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.8, 0.5],
    [0, 0, 1, 0],
  ],
  F: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.8, 0.5],
  ],
  I: [[0.5, 0, 0.5, 1]],
  Í: [[0.5, 0, 0.5, 1], [0.41, 1.18, 0.84, 1.53]],
  L: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  O: [
    [0.3, 0, 0.7, 0],
    [0.7, 0, 1, 0.3],
    [1, 0.3, 1, 0.7],
    [1, 0.7, 0.7, 1],
    [0.7, 1, 0.3, 1],
    [0.3, 1, 0, 0.7],
    [0, 0.7, 0, 0.3],
    [0, 0.3, 0.3, 0],
  ],
  P: [
    [0, 0, 0, 1],
    [0, 1, 0.9, 1],
    [0.9, 1, 0.9, 0.5],
    [0.9, 0.5, 0, 0.5],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 0.8, 1],
    [0.8, 1, 0.8, 0.5],
    [0, 0.5, 0.8, 0.5],
    [0.35, 0.5, 0.9, 0],
  ],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
  ],
  X: [
    [0, 0, 1, 1],
    [0, 1, 1, 0],
  ],
  '.': [[0.45, 0.06, 0.55, 0.06]],
};

/** Navieras con ferry propio en los puertos 3D. */
export type Naviera = 'balearia' | 'fred-olsen' | 'romero';

/**
 * Ferry amarrado en un puerto 3D, con la librea de su naviera. Va en un grupo propio porque cabecea;
 * se monta a lo largo de +z, de popa a proa, y la vista lo gira hacia `rumbo`.
 *
 * - `romero`: catamarán de pasaje de El Río, a escala del muelle de La Graciosa.
 * - `balearia`: el ro-ro Volcán de Tindaya que cruza de Playa Blanca a Corralejo, heredado de Naviera
 *   Armas, con la imagen de Baleària que ya lleva el Volcán de Tinamar: casco blanco, filetes y
 *   chimeneas verde azulado, el rótulo BALEÀRIA a toda la banda y la obra viva roja.
 * - `fred-olsen`: catamarán rápido de proa perforadora, como el Bentago o el Bencomo Express (y el
 *   trimarán Benchijigua Express): casco blanco con la proa oscura, flotación azul marino,
 *   superestructura amarilla con la cristalera negra corrida, «FRED. OLSEN» en azul, «EXPRESS» en rojo
 *   y la chimenea amarilla con la bandera roja de la casa.
 */
export function ferry(x: number, z: number, rumbo: number, naviera: Naviera): T.Group {
  const partes: T.BufferGeometry[] = [];
  const caja = new T.BoxGeometry(),
    esfera = new T.IcosahedronGeometry(1, 1),
    poste = new T.CylinderGeometry(0.48, 0.55, 1, 9),
    cuna = proa();
  function parte(
    forma: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    rz = 0,
  ) {
    const geo = forma.index ? forma.toNonIndexed() : forma.clone();
    geo.deleteAttribute('uv');
    geo.deleteAttribute('normal');
    geo.applyMatrix4(
      new T.Matrix4().compose(
        new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)),
        new T.Vector3(w, h, d),
      ),
    );
    const rgb = new T.Color(color);
    const colores = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colores.length; i += 3) rgb.toArray(colores, i);
    geo.setAttribute('color', new T.BufferAttribute(colores, 3));
    partes.push(geo);
  }
  /**
   * Rótulo en los dos costados (x = ±borde), centrado en `zc`, una letra cada `paso`. Cada trazo es
   * plano: u avanza hacia la derecha de quien lo mira desde fuera, que en estribor es hacia popa y en
   * babor hacia proa; así ninguna letra sale del revés.
   */
  function rotulo(texto: string, borde: number, zc: number, y0: number, alto: number, paso: number, grueso: number, color: string) {
    const letras = [...texto];
    for (const lado of [-1, 1])
      letras.forEach((letra, i) => {
        const centro = zc - lado * (i - (letras.length - 1) / 2) * paso,
          ancho = alto * 0.75;
        for (const [u0, v0, u1, v1] of LETRAS[letra] ?? []) {
          const za = centro - lado * (u0 - 0.5) * ancho,
            zb = centro - lado * (u1 - 0.5) * ancho;
          const ya = y0 + v0 * alto,
            yb = y0 + v1 * alto;
          const dz = zb - za,
            dy = yb - ya;
          parte(caja, color, lado * borde, (ya + yb) / 2, (za + zb) / 2, 0.03, grueso, Math.hypot(dz, dy) + grueso, Math.atan2(-dy, dz));
        }
      });
  }

  /** Ro-ro de Baleària Canarias (antes de Naviera Armas), con la rampa de popa levantada. */
  function balearia() {
    const casco = '#f4f3ee',
      verde = '#1f7c86',
      oscuro = '#17606a',
      cristal = '#22303d';
    // --- Casco: del agua (y = 0,19) a la cubierta principal, con la proa afilada ---
    parte(caja, casco, 0, 0.62, -1.75, 3.6, 2.15, 12.5);
    parte(cuna, casco, 0, 0.62, 4.5, 1.8, 1.075, 3.5);
    // Obra viva roja asomando en la flotación.
    parte(caja, '#9e2a24', 0, 0.16, -1.75, 3.64, 0.22, 12.5);
    parte(cuna, '#9e2a24', 0, 0.16, 4.5, 1.84, 0.11, 2.2);
    // Filete verde azulado a lo largo de los costados, bajo la cubierta.
    for (const lado of [-1, 1]) parte(caja, verde, lado * 1.81, 1.55, -1.75, 0.04, 0.07, 12.4);
    // El rótulo BALEÀRIA en grandes letras verde azulado, legible en los dos costados.
    rotulo('BALEÀRIA', 1.815, -1.2, 0.4, 0.78, 1.08, 0.13, oscuro);
    // Rampa de popa levantada, con sus nervios y los dos paneles verdes, entre las dos aletas.
    parte(caja, casco, 0, 1.45, -8.06, 2.5, 2.1, 0.1);
    for (const dx of [-1.25, -0.42, 0.42, 1.25]) parte(caja, '#dcdad3', dx, 1.35, -8.12, 0.06, 1.9, 0.04);
    for (const dx of [-0.66, 0.66]) parte(caja, '#2f5d3a', dx, 2.2, -8.14, 1.12, 0.42, 0.04);
    for (const lado of [-1, 1]) parte(caja, casco, lado * 1.55, 2.2, -7.75, 0.5, 1.1, 0.6);

    // --- Cubierta de pasaje, con su franja de ventanas y el filete de la casa en lo alto ---
    parte(caja, casco, 0, 2.22, -1.3, 3.3, 1.05, 10.3);
    for (const lado of [-1, 1]) {
      parte(caja, cristal, lado * 1.66, 2.22, -0.9, 0.04, 0.42, 8.6);
      parte(caja, verde, lado * 1.66, 2.66, -1.3, 0.04, 0.06, 10.3);
    }
    parte(caja, cristal, 0, 2.22, 3.81, 2.8, 0.42, 0.04);
    // Barandilla blanca de la cubierta abierta de popa.
    for (const lado of [-1, 1]) parte(caja, '#ffffff', lado * 1.6, 3.05, -4.2, 0.05, 0.05, 4.5);
    parte(caja, '#ffffff', 0, 3.05, -6.4, 3.2, 0.05, 0.05);
    // Puente de mando blanco a proa, con ventanales corridos y alerones.
    parte(caja, casco, 0, 3.15, 0.85, 2.9, 0.8, 4.7);
    parte(caja, cristal, 0, 3.27, 3.21, 2.5, 0.34, 0.04);
    for (const lado of [-1, 1]) {
      parte(caja, cristal, lado * 1.46, 3.27, 1.4, 0.04, 0.34, 3);
      parte(caja, casco, lado * 1.7, 3.42, 2.85, 0.6, 0.14, 0.5);
    }
    parte(caja, casco, 0, 3.75, 0.2, 1.8, 0.4, 2);
    // Palo de radar: antena a lo ancho y la cúpula blanca encima, que no parezca una cruz.
    parte(poste, '#e9e6de', 0, 4.4, 0.4, 0.1, 1, 0.1);
    parte(caja, '#59636b', 0, 4.55, 0.4, 0.9, 0.06, 0.12);
    parte(esfera, '#ffffff', 0, 4.95, 0.4, 0.2, 0.2, 0.2);
    // Balsas y botes salvavidas naranjas en los costados.
    for (const lado of [-1, 1])
      for (const zb of [-3.9, -2.4]) parte(esfera, '#e8742a', lado * 1.5, 2.92, zb, 0.2, 0.17, 0.5);

    // --- Dos torres de chimenea a popa, blancas con la parte alta verde azulado y el disco blanco ---
    for (const lado of [-1, 1]) {
      const tx = lado * 1.12,
        tz = -6.35;
      parte(caja, casco, tx, 3.6, tz, 0.78, 1.7, 1.15);
      parte(caja, verde, tx, 4.72, tz, 0.8, 0.55, 1.17);
      for (const dz of [-0.22, 0.22]) parte(poste, '#1f1d1c', tx, 5.15, tz + dz, 0.16, 0.5, 0.16);
      parte(poste, '#ffffff', lado * 1.525, 4.72, tz, 0.3, 0.02, 0.3, 0, Math.PI / 2);
    }
  }

  /** Catamarán rápido de Fred. Olsen Express, con la rampa de popa entre los dos cascos. */
  function fredOlsen() {
    const casco = '#f6f6f2',
      amarillo = '#f2c21b',
      azul = '#1b3a7a',
      rojo = '#cf2232',
      cristal = '#1c2630';
    // --- Cascos: los dos patines blancos con la flotación azul marino y el túnel oscuro entre ellos ---
    for (const lado of [-1, 1]) {
      parte(caja, casco, lado * 1.3, 0.3, -2.5, 1, 0.5, 11);
      parte(caja, azul, lado * 1.3, 0.12, -2.5, 1.04, 0.16, 11.02);
      parte(cuna, casco, lado * 1.3, 0.3, 3, 0.5, 0.25, 2.6);
      parte(cuna, azul, lado * 1.3, 0.12, 3, 0.52, 0.08, 2.2);
    }
    parte(caja, '#2a3138', 0, 0.35, -2.5, 1.6, 0.5, 10.9);
    // Puente alto y blanco entre los cascos, y la proa perforadora oscura que corta las olas.
    parte(caja, casco, 0, 1.15, -2.5, 3.6, 1.2, 11);
    parte(cuna, casco, 0, 1.33, 3, 1.8, 0.42, 4.4);
    parte(cuna, '#30363d', 0, 0.72, 3, 1.5, 0.45, 3.6);
    // Filete azul de flotación a lo largo del puente, como en las fotos.
    for (const lado of [-1, 1]) parte(caja, azul, lado * 1.81, 0.6, -2.5, 0.04, 0.08, 11);
    // FRED. OLSEN en azul en el centro y EXPRESS en rojo hacia popa.
    rotulo('FRED. OLSEN', 1.815, -0.4, 0.85, 0.58, 0.56, 0.12, azul);
    rotulo('EXPRESS', 1.815, -5.6, 0.92, 0.42, 0.4, 0.09, rojo);
    // Rampa de popa levantada entre los dos cascos.
    parte(caja, casco, 0, 1.4, -8.04, 2.2, 1.4, 0.1);
    for (const dx of [-0.8, 0, 0.8]) parte(caja, '#dcdad3', dx, 1.4, -8.1, 0.06, 1.3, 0.04);

    // --- Superestructura amarilla en dos alturas, con la cristalera negra corrida ---
    parte(caja, amarillo, 0, 2.15, -2.1, 3.4, 0.8, 10);
    for (const lado of [-1, 1]) parte(caja, cristal, lado * 1.71, 2.2, -1.8, 0.04, 0.36, 9.2);
    parte(caja, cristal, 0, 2.2, 2.91, 3, 0.36, 0.04);
    parte(caja, amarillo, 0, 2.9, -0.3, 2.6, 0.7, 4.6);
    for (const lado of [-1, 1]) parte(caja, cristal, lado * 1.31, 2.95, -0.1, 0.04, 0.3, 3.8);
    parte(caja, cristal, 0, 2.95, 1.96, 2.3, 0.3, 0.04);
    // Puente de mando en lo alto, con su palo de radar.
    parte(caja, amarillo, 0, 3.45, 0.9, 1.6, 0.4, 1.3);
    parte(caja, cristal, 0, 3.48, 1.56, 1.4, 0.2, 0.04);
    parte(poste, '#e9e6de', 0, 4.05, 0.6, 0.08, 0.8, 0.08);
    parte(caja, '#59636b', 0, 4.15, 0.6, 0.8, 0.05, 0.1);
    parte(esfera, '#ffffff', 0, 4.5, 0.6, 0.18, 0.18, 0.18);
    // Balsas salvavidas blancas en sus contenedores, sobre la cubierta.
    for (const lado of [-1, 1])
      for (const zb of [-4.6, -3.7, -2.8]) parte(poste, '#e6e6e0', lado * 1.45, 2.68, zb, 0.32, 0.5, 0.32, Math.PI / 2);

    // --- Chimenea amarilla a popa, con la bandera roja de la casa y los escapes ---
    parte(caja, amarillo, 0, 3.05, -5.8, 2.4, 1, 1.6);
    for (const lado of [-1, 1]) {
      parte(caja, rojo, lado * 1.215, 3.15, -5.8, 0.02, 0.5, 0.7);
      parte(caja, amarillo, lado * 1.225, 3.15, -5.8, 0.02, 0.08, 0.8, Math.atan2(0.5, 0.7));
      parte(poste, '#1f1d1c', lado * 0.5, 3.75, -6.1, 0.18, 0.5, 0.18);
    }
  }

  /** Dos cascos estrechos dejan ver el agua bajo el salón. En la
   * cubierta de arriba, dos bandas de asientos al aire libre. */
  function catamaran() {
    const blanco = '#fffefa',
      azul = '#125896',
      cristal = '#174763',
      franja = '#1da5c2';
    for (const lado of [-1, 1]) {
      const x = 1.187 * lado;
      parte(caja, blanco, x, 0.346, -0.946, 0.836, 1.012, 8.19);
      parte(cuna, blanco, x, 0.346, 3.142, 0.418, 0.506, 2.163);
      parte(caja, azul, x, 0.281, -0.945, 0.858, 0.24, 8.211);
      parte(cuna, azul, x, 0.283, 3.135, 0.43, 0.122, 1.755);
      for (let i = 0; i < 7; i++) parte(caja, cristal, lado * 1.61, 0.597, -3.237 + i * 0.749, 0.022, 0.178, 0.486);
      for (let i = 0; i < 8; i++) {
        const pos = -3.633 + i * 0.923;
        parte(caja, cristal, lado * 1.526, 1.487, pos, 0.026, 0.479, 0.852);
        parte(caja, '#378698', lado * 1.543, 1.351, pos, 0.017, 0.14, 0.806);
      }
      parte(caja, franja, lado * 1.59, 1.044, -0.68, 0.067, 0.092, 8.65);
      parte(caja, azul, lado * 1.619, 1.88, -0.596, 0.044, 0.122, 8.116);
      // El pasamanos de popa se corta a la altura de la escala.
      for (let i = 0; i < 9; i++) parte(poste, blanco, lado * 1.502, 2.266, -4.426 + i * 0.71, 0.05, 0.562, 0.05);
      for (const y of [2.251, 2.532]) parte(caja, blanco, lado * 1.505, y, -1.636, 0.055, 0.061, 5.722);
      for (let i = 0; i < 5; i++) {
        const z = 0.593 - i * 0.93;
        parte(caja, azul, lado * 0.806, 2.161, z, 0.971, 0.211, 0.423);
        parte(caja, franja, lado * 0.806, 2.345, z - 0.236, 0.973, 0.401, 0.08, -0.189);
      }
      for (const z of [-4.103, 2.803]) {
        parte(poste, '#233240', lado * 1.68, 0.935, z, 0.206, 0.771, 0.204);
        parte(poste, '#809297', lado * 1.68, 0.763, z, 0.215, 0.069, 0.212);
      }
      parte(caja, cristal, lado * 1.342, 2.767, 2.287, 0.031, 0.5, 1.851);
      parte(esfera, lado > 0 ? '#3db06f' : '#f64a25', lado * 1.32, 3.23, 2.852, 0.117, 0.092, 0.114);
    }
    parte(caja, blanco, 0, 0.899, -0.581, 3.219, 0.492, 9.034);
    parte(cuna, blanco, 0, 0.938, 3.914, 1.604, 0.205, 1.281);
    parte(caja, blanco, 0, 1.483, -0.428, 3.035, 0.797, 7.961);
    parte(caja, cristal, 0, 1.504, 3.556, 2.764, 0.48, 0.047);
    parte(caja, blanco, 0, 1.964, -0.426, 3.226, 0.21, 8.578);
    parte(caja, blanco, 0, 2.563, 2.255, 2.674, 1.021, 2.14);
    parte(caja, cristal, 0, 2.804, 3.364, 2.645, 0.494, 0.117, 0.187);
    for (const x of [-0.724, 0, 0.724]) parte(caja, blanco, x, 2.821, 3.433, 0.048, 0.507, 0.05, 0.187);
    parte(caja, azul, 0, 3.106, 2.36, 2.866, 0.132, 2.462);
    parte(poste, blanco, 0, 3.725, 2.031, 0.094, 1.174, 0.094);
    parte(caja, cristal, 0, 3.826, 2.041, 0.946, 0.074, 0.146);
    parte(esfera, blanco, 0, 4.322, 2.044, 0.149, 0.151, 0.15);
    rotulo(SEBO.rio, 1.345, 2.192, 2.145, 0.214, 0.244, 0.045, azul);
  }
  if (naviera === 'romero') catamaran();
  else if (naviera === 'fred-olsen') fredOlsen();
  else balearia();

  const malla = new T.Mesh(
    mergeGeometries(partes),
    new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.75 }),
  );
  for (const geo of [...partes, caja, esfera, poste, cuna]) geo.dispose();
  malla.castShadow = malla.receiveShadow = true;
  const grupo = new T.Group();
  grupo.add(malla);
  grupo.position.set(x, -1.03, z);
  // Más alto que las casas del pueblo, como se ve desde el paseo.
  if (naviera !== 'romero') grupo.scale.y = 1.25;
  grupo.userData.rumbo = rumbo;
  return grupo;
}

import * as T from 'three';
import type { Taller } from '../maqueta';
import { JOAPIRA } from '../../data/dialogos';
import { toqueDeBronce } from '../correo/campana';
import { tallerDePiezas } from '../piezas';
import { CIMA, TORRE } from '../sitios/joapira-plano';

const { PI, sin, cos } = Math;
const cal = '#fff5e3',
  rojo = '#be4c32',
  ocre = '#ad6841',
  hierro = '#4b3b38';

// El bronce y el badajo cuelgan de ejes distintos. Los golpes y la luz
// se producen juntos, aunque se salte un fotograma al cambiar de vista.
export function bronce(t: Pick<Taller, 'escena' | 'audio'>) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const eje = new T.Group(),
    badajo = new T.Group();
  eje.position.set(TORRE.x, CIMA + 6.864, TORRE.z);
  t.escena.add(eje);
  const molde = new T.LatheGeometry(
    [
      [0.012, -0.11],
      [0.168, -0.16],
      [0.27, -0.54],
      [0.46, -0.781],
      [0.49, -0.766],
      [0.49, -0.689],
      [0.32, -0.511],
      [0.246, -0.107],
      [0.148, -0.025],
      [0.012, 0],
    ].map(([x, y]) => new T.Vector2(x, y)),
    24,
  );
  const aro = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  pieza('#cb8937', 0, 0, 0, 1, 1, 1, molde);
  pieza('#f7c764', 0, -0.653, 0, 0.933, 0.042, 0.933, aro);
  pieza('#f5be59', 0, -0.19, 0, 0.489, 0.037, 0.489, aro);
  reunir(eje, false);
  pieza(hierro, 0, -0.385, 0, 0.063, 0.804, 0.062);
  pieza('#774830', 0, -0.809, 0, 0.183, 0.212, 0.183, bola);
  reunir(badajo, false);
  eje.add(badajo);
  molde.dispose();
  aro.dispose();
  const cuerpo = eje.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const m = (cuerpo.material = cuerpo.material.clone());
  m.emissive.set('#ff9f21');
  m.emissiveIntensity = 0;
  let sonidos: (() => void)[] = [];
  let fase = -1;
  function callar() {
    sonidos.forEach(fin => fin());
    sonidos = [];
    fase = -1;
    eje.rotation.z = badajo.rotation.z = m.emissiveIntensity = 0;
  }
  function actualizar(dt: number, activo: boolean, reducir: boolean) {
    if (!activo) {
      if (fase >= 0) callar();
      return;
    }
    const previo = fase;
    fase = Math.max(0, fase) + dt;
    const paso = 0.866,
      retardo = reducir ? 0 : 0.496;
    const i = Math.min(2, Math.floor((fase - retardo) / paso));
    const ahora = retardo + i * paso;
    if (i >= 0 && previo < ahora) {
      const apagar = toqueDeBronce(t.audio?.(), 413, 1.856);
      if (apagar) sonidos.push(apagar);
    }
    m.emissiveIntensity = i < 0 ? 0 : 0.572 * Math.exp(-5 * (fase - ahora));
    const giro = (PI * (fase - retardo)) / paso;
    const impulso = reducir ? 0 : T.MathUtils.smoothstep(fase, 0, 0.461) * Math.exp(-2.358 * Math.max(0, fase - 2.215));
    eje.rotation.z = 0.502 * cos(giro) * impulso;
    badajo.rotation.z = -0.426 * cos(giro - 0.084) * impulso;
  }
  return { cuerpo, actualizar, callar, metal: m };
}

export function campanario(t: Taller) {
  const {
    pieza,
    superficie,
    formas: { caja, poste },
    ventanas,
  } = t;
  const { x, z } = TORRE;
  const son = bronce(t);
  const base = superficie(caja, t.materiales.cal, x, CIMA + 1.251, z, 3.271, 2.502, 4.423, 2.828);
  const cruz = superficie(caja, t.materiales.cal, x, CIMA + 1.243, z, 4.423, 2.486, 3.272, 2.828);
  const cubo = superficie(caja, t.materiales.cal, x, CIMA + 3.979, z, 2.934, 2.568, 2.934, 2.227);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    const bloque = (c: string, u: number, v: number, h: number, w: number, b: number, d: number) =>
      pieza(caja, c, x + cos(a) * u + sin(a) * v, CIMA + h, z - sin(a) * u + cos(a) * v, w, b, d, 0, a);
    bloque(ocre, 0, 2.232, 0.189, 3.272, 0.378, 0.087);
    for (const l of [-1, 1]) {
      for (let k = 0; k < 8; k++) {
        const ancho = k % 2 ? 0.207 : 0.344;
        bloque(k % 4 ? ocre : '#cb8856', l * (1.654 - ancho / 2), 2.133, 0.163 + k * 0.31, ancho, 0.294, 0.218);
        bloque(k % 3 ? ocre : '#bf8159', l * (1.479 - ancho / 2), 1.417, 2.868 + k * 0.316, ancho, 0.293, 0.154);
      }
      bloque(ocre, l * 0.426, 1.5, 4.027, 0.179, 1.036, 0.123);
    }
    bloque(ocre, 0, 1.502, 4.565, 1.045, 0.168, 0.132);
    bloque(ocre, 0, 1.502, 3.496, 1.045, 0.174, 0.132);
    bloque('#393442', 0, 1.484, 4.027, 0.796, 0.871, 0.079);
    for (let k = -2; k <= 2; k++) bloque('#91704d', k * 0.127, 1.534, 4.027, 0.054, 0.886, 0.076);
    if (!i) {
      bloque(ocre, 0, 2.235, 1.034, 1.496, 2.068, 0.165);
      bloque('#563b30', 0, 2.316, 0.988, 1.189, 1.974, 0.044);
      for (let j = 0; j < 7; j++) bloque('#885439', 0.163 * (j - 3), 2.345, 0.98, 0.15, 1.926, 0.03);
    } else {
      bloque(ocre, 0, 2.24, 1.388, 1.201, 1.476, 0.117);
      bloque('#335151', 0, 2.29, 1.388, 0.994, 1.22, 0.079);
      ventanas.push([
        x + sin(a) * 2.343,
        CIMA + 1.396,
        z + cos(a) * 2.343,
        i % 2 ? 0.032 : 0.833,
        1.046,
        i % 2 ? 0.833 : 0.032,
      ]);
      for (let k = -2; k <= 2; k++) bloque(hierro, 0.173 * k, 2.395, 1.37, 0.041, 1.253, 0.038);
    }
    bloque(rojo, 0, 2.033, 2.56, 3.698, 0.171, 0.673);
    bloque('#de784b', 0, 1.649, 2.683, 3.52, 0.144, 0.281);
  }

  pieza(caja, rojo, x, CIMA + 5.262, z, 3.319, 0.148, 3.319);
  pieza(caja, '#e58659', x, CIMA + 5.386, z, 3.106, 0.094, 3.106);
  const octogono = new T.CylinderGeometry(1, 1, 1, 8).rotateY(PI / 8);
  const tejado = new T.ConeGeometry(1, 1, 8).rotateY(PI / 8);
  pieza(octogono, cal, x, CIMA + 5.576, z, 1.306, 0.366, 1.306);
  pieza(octogono, rojo, x, CIMA + 5.751, z, 1.335, 0.109, 1.335);
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2;
    const px = x + sin(a) * 1.047,
      pz = z + cos(a) * 1.047;
    pieza(caja, cal, px, CIMA + 6.531, pz, 0.16, 1.59, 0.189, 0, a);
    pieza(caja, ocre, px, CIMA + 7.186, pz, 0.25, 0.233, 0.247, 0, a);
  }
  pieza(caja, hierro, x, CIMA + 6.96, z, 1.958, 0.157, 0.148);
  pieza(octogono, cal, x, CIMA + 7.353, z, 1.204, 0.208, 1.204);
  pieza(octogono, rojo, x, CIMA + 7.473, z, 1.357, 0.146, 1.357);
  pieza(tejado, '#d15431', x, CIMA + 7.988, z, 1.396, 0.965, 1.396);
  pieza(poste, hierro, x, CIMA + 8.737, z, 0.066, 0.963, 0.066);
  pieza(caja, hierro, x, CIMA + 8.938, z, 0.538, 0.065, 0.064);
  octogono.dispose();
  tejado.dispose();
  return { ...son, hito: { nombre: JOAPIRA.esquinas.nombre, superficies: [base, cruz, cubo, son.cuerpo] } };
}

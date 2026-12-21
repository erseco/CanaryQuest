import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { TIMIJIRAQUE as t, PASEO_TIMIJIRAQUE as s } from '../../data/dialogos';
import { MESA, PLAZA } from '../sitios/timijiraque-plano';
import { persona } from '../persona';
import { tallerDePiezas } from '../piezas';
const { sin, cos, hypot } = Math;
const madera = '#a4592d',
  cal = '#f1d49a',
  laton = '#f7b755',
  piedra = '#785347';
export function salinas(o: Obras) {
  const { x, z } = MESA,
    y = PLAZA + 0.783;
  const nombre = t.salina.nombre;
  const nela = persona(x - 1.765, z - 0.303, false, 'vecina');
  nela.position.y = PLAZA;
  nela.scale.setScalar(1.087);
  nela.name = t.pozo.nombre;
  o.t.escena.add(nela);
  nela.traverse(a => {
    if (a instanceof T.Mesh) o.marcar(nela.name, a);
  });
  for (const i of [-1, 1])
    for (const j of [-1, 1]) o.bloque('#6f3a24', x + i * 1.081, y - 0.419, z + j * 0.512, 0.117, 0.752, 0.117);
  o.tocar(nombre, madera, x, y - 0.086, z, 2.471, 0.172, 1.381);
  o.rotulo(nombre, s.salinas, x, y - 0.159, z + 0.699, 1.373, 0.236, '#fff1c8', '#6d3021');
  o.tocar(nombre, '#b5865c', x, y + 0.065, z, 2.362, 0.13, 1.272);
  // El canal de mar queda al oeste de la mesa. Las dos bombas llevan
  // el agua hacia el cocedero y la gravedad alimenta los cuatro tajos.
  function vaso(a: number, b: number, w: number, d: number, h: number, tinte: string) {
    o.bloque(piedra, x + a, y + h * 0.5, z + b, w, h, d);
    o.tocar(nombre, tinte, x + a, y + h + 0.006, z + b, w - 0.057, 0.019, d - 0.061);
    for (const i of [-1, 1]) {
      o.bloque(cal, x + a + (i * (w - 0.027)) / 2, y + h + 0.017, z + b, 0.028, 0.051, d);
      o.bloque(cal, x + a, y + h + 0.019, z + b + (i * (d - 0.032)) / 2, w, 0.052, 0.033);
    }
  }
  vaso(-0.955, 0, 0.387, 1.182, 0.157, '#0c8cb5');
  vaso(-0.436, 0.115, 0.484, 0.897, 0.266, '#39bbbc');
  vaso(0.114, -0.216, 0.565, 0.686, 0.387, '#78cab2');
  for (const [a, b] of [
    [0.639, -0.304],
    [0.964, -0.304],
    [0.639, 0.273],
    [0.964, 0.273],
  ])
    vaso(a, b, 0.302, 0.548, 0.224, '#e8c299');
  const { pieza, bola, reunir } = tallerDePiezas();
  for (let j = 0; j < 20; j++) {
    const u = 0.659 + (j % 2) * 0.311 + 0.061 * cos(2.42 * j),
      v = 0.249 + sin(5.142 * j) * 0.143;
    o.t.pieza(o.t.formas.esfera, j % 3 ? '#fffad7' : '#fff7ef', x + u, y + 0.247, z + v, 0.039, 0.037, 0.048);
  }
  const palancas = [
    [-0.734, 0.079, 0.337],
    [-0.177, -0.168, 0.447],
  ].map(([a, b, h]) => {
    const grupo = new T.Group();
    grupo.position.set(x + a, y + h + 0.076, z + b);
    o.t.escena.add(grupo);
    o.bloque(madera, x + a, y + h - 0.037, z + b, 0.054, 0.283, 0.063);
    o.bloque(laton, x + a + 0.067, y + h - 0.037, z + b, 0.183, 0.034, 0.045);
    pieza('#623324', 0, 0, 0, 0.229, 0.031, 0.038);
    pieza(laton, 0.113, 0, 0, 0.045, 0.045, 0.079, bola);
    pieza('#bb8e55', -0.089, -0.077, 0, 0.031, 0.161, 0.032);
    reunir(grupo, false);
    return grupo;
  });
  let tiempo = 0;
  return (dt: number, reducir: boolean, p: T.Vector3, ver: boolean) => {
    if (!reducir) tiempo += dt;
    const f = reducir ? 1 : tiempo;
    const cerca = ver ? 1 : 1 - T.MathUtils.smoothstep(hypot(p.x - x, p.z - z), 2, 5);
    nela.caminar(0, 0, 0, f);
    nela.rotation.y = 1.151 - cerca * 0.344;
    nela.senalar(1, cerca * (0.429 + 0.137 * sin(f * 2.36)));
    nela.cabeza.rotation.y = 0.071 - 0.136 * cos(f * 1.931);
    nela.cabeza.rotation.x = 0.056 + 0.112 * sin(f * 1.876);
    for (const [i, m] of palancas.entries()) m.rotation.z = 0.503 * sin(f * 3.579 + i * 3.14);
  };
}

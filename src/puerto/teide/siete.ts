import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AGUJA } from '../../data/dialogos';
import { LUCES, sieteLuces } from '../../sistemas/AgujaTeide';
import type { IslaId } from '../../data/islas';
import { BRUJULA, MESA } from '../sitios/teide-plano';
import type { Obras } from '../sitios/pinar-taller';
import { desmontarPiezas, tallerDePiezas } from '../piezas';
import { rueda } from './rueda';

/** En el paseo la mesa entera requiere dos mallas. En una quedan
 * los colores fijos y en la otra, las joyas que dependen de la partida. */
export function mesaDeRumbo(o: Obras) {
  const { x, z, y } = MESA;
  const disco = rueda(true);
  const soporte = new T.Group();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  const { pieza: p, reunir } = tallerDePiezas();
  const base = (color: string, h: number, d: number, a: number) => p(color, 0, h, 0, d, a, d, poste);
  base('#312735', -0.277, 2.411, 1.467);
  base('#543232', 0.512, 2.273, 0.163);
  base('#cc8537', 0.659, 2.012, 0.154);
  base('#074461', 0.875, 1.68, 0.342);
  base('#b8682a', 0.952, 2.419, 0.121);
  reunir(soporte, false);
  poste.dispose();
  disco.g.position.y = y;
  disco.g.scale.setScalar(0.231);
  soporte.add(disco.g);
  soporte.updateMatrixWorld(true);
  const fijas: T.BufferGeometry[] = [],
    gemas: T.BufferGeometry[] = [];
  const tramos: { inicio: number; fin: number; pieza: number }[] = [];
  let cursor = 0;
  soporte.traverse(m => {
    if (!(m instanceof T.Mesh)) return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    if (g.attributes.color) {
      fijas.push(g);
      return;
    }
    const pieza = disco.piezas.findIndex(v => m === v.joya || m === v.aro);
    const n = g.attributes.position.count;
    tramos.push({ inicio: cursor, fin: cursor + n, pieza });
    cursor += n;
    gemas.push(g);
  });
  const cuerpo = new T.Mesh(mergeGeometries(fijas), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.832 }));
  const luces = new T.Mesh(mergeGeometries(gemas), new T.MeshBasicMaterial({ vertexColors: true }));
  const color = new T.BufferAttribute(new Float32Array(cursor * 3), 3);
  luces.geometry.setAttribute('color', color);
  for (const m of [cuerpo, luces]) {
    m.position.set(x, 0, z);
    o.t.escena.add(m);
    o.marcar(BRUJULA.nombre, m);
  }
  desmontarPiezas(soporte);
  for (const g of [...fijas, ...gemas]) g.dispose();
  for (const d of [0, Math.PI]) {
    o.rotulo(BRUJULA.nombre, AGUJA.rotulo, x, 0.639, z + Math.cos(d) * 1.177, 1.574, 0.472, '#ffe9b6', '#164052', d);
  }
  function iluminar(simbolos: readonly IslaId[]) {
    const tono = new T.Color();
    for (const { inicio, fin, pieza } of tramos) {
      const encendida = pieza === -1 ? sieteLuces(simbolos) : simbolos.includes(LUCES[pieza].isla);
      tono.set(encendida ? '#ffeb71' : pieza === -1 ? '#692738' : '#2e6675');
      for (let i = inicio; i < fin; i++) color.setXYZ(i, tono.r, tono.g, tono.b);
    }
    color.needsUpdate = true;
  }
  iluminar([]);
  return iluminar;
}

import * as T from 'three';
import type { Taller } from '../maqueta';
import { HITO, HUECO, TORRE } from './orchilla-plano';

/** El monumento es una losa con un hueco. Los meridianos del globo
 * se reúnen en dos polos inclinados. Por el hueco se ve la torre. */
export function monumento(t: Taller) {
  const { PI, sin, cos } = Math;
  const { x, y, z } = HITO;
  const giro = Math.atan2(TORRE.x - x, TORRE.z - z);
  const placa = new T.Shape();
  placa.moveTo(-0.963, 0);
  placa.lineTo(-0.963, 3.42);
  placa.lineTo(0.963, 3.42);
  placa.lineTo(0.963, 0);
  placa.closePath();
  const circulo = new T.Path();
  circulo.absarc(0, HUECO.centro, HUECO.radio, 0, PI * 2, false);
  placa.holes.push(circulo);
  const forma = new T.ExtrudeGeometry(placa, { depth: 0.37, bevelEnabled: false, curveSegments: 22 });
  forma.translate(0, 0, -0.185);
  const piedra = t.materiales.cal.clone();
  piedra.color.set('#d7ccc1');
  const muro = t.superficie(forma, piedra, x, y, z, 1, 1, 1, 3.1);
  muro.rotation.y = giro;
  forma.dispose();
  const hierro = new T.MeshStandardMaterial({ color: '#596165', roughness: 0.49, metalness: 0.26 });
  const aros = new T.Group();
  aros.position.set(x, y + HUECO.centro, z);
  aros.rotation.set(0, giro, -1.087, 'YXZ');
  t.escena.add(aros);
  const partes: T.Mesh[] = [muro];
  const ecuador = new T.TorusGeometry(0.636, 0.019, 6, 32);
  for (let k = 0; k < 5; k++) {
    const aro = new T.Mesh(ecuador, hierro);
    aro.rotation.y = k * PI / 5;
    aros.add(aro);
    partes.push(aro);
  }
  for (const k of [-1, 0, 1]) {
    const aro = new T.Mesh(ecuador, hierro);
    aro.rotation.x = PI / 2;
    aro.scale.setScalar(k ? 0.867 : 1);
    aro.position.y = k * 0.318;
    aros.add(aro);
    partes.push(aro);
  }
  for (const lado of [-1, 1]) {
    const u = sin(giro) * lado, v = cos(giro) * lado;
    t.pieza(t.formas.caja, '#343741', x + u * 0.19, y + 0.54, z + v * 0.19, 1.091, 0.71, 0.047, 0, giro);
    const cero = new T.TorusGeometry(0.18, 0.031, 5, 16);
    t.pieza(cero, '#f4c27a', x + u * 0.248, y + 0.54, z + v * 0.248, 0.76, 1, 1, 0, giro);
    t.pieza(cero, '#f4c27a', x + u * 0.248 + v * 0.25, y + 0.698, z + v * 0.248 - u * 0.25, 0.31, 0.31, 0.725, 0, giro);
    cero.dispose();
  }
  return { piedra, partes };
}

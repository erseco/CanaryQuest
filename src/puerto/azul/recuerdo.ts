import * as T from 'three';
import { tallerDePiezas } from '../piezas';

/** Versión ligera para el paseo. El origen coincide con la palma, en lo alto
 * del asa, para que el mismo modelo se pueda dejar sobre el banco. */
export function cestoDeMano(acabado = true) {
  const g = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const vara = new T.CylinderGeometry(0.5, 0.53, 1, 6);
  const anillo = new T.CylinderGeometry(0.52, 0.495, 1, 16, 1, true);
  const asa = new T.TorusGeometry(0.181, 0.017, 6, 16, Math.PI);
  const tira = anillo.getAttribute('position');
  const cuadrar = (x: number) => 0.5 * Math.sign(x) * Math.abs(x * 2) ** 0.54;
  for (let i = 0; i < tira.count; i++) tira.setXYZ(i, cuadrar(tira.getX(i)), tira.getY(i), cuadrar(tira.getZ(i)));
  anillo.computeVertexNormals();
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.069;
    p('#d17634', x, -0.378, 0, 0.062, 0.015, 0.296);
    p('#df9a4f', 0, -0.372, x, 0.296, 0.014, 0.059);
    const altura = acabado ? 0.194 : 0.253;
    for (const s of [-1, 1]) {
      const z = s * (acabado ? 0.162 : 0.171);
      p('#95491f', x, -0.372 + altura / 2, z, 0.028, altura, 0.023, vara, 0.194 * s);
      p('#9d552b', z, -0.372 + altura / 2, x, 0.023, altura, 0.027, vara, 0, 0, -0.194 * s);
    }
  }
  for (let i = 0; i < (acabado ? 8 : 4); i++) {
    const d = 0.317 + 0.009 * i;
    p(
      ['#b65d29', '#ef9442', '#d98440', '#ecaa58', '#edbc71', '#fbd88c', '#efac5b', '#9c4725'][i],
      0,
      -0.356 + 0.024 * i,
      0,
      d,
      0.023,
      d,
      anillo,
    );
  }
  if (acabado) {
    p('#ed994a', 0, -0.181, 0, 1, 1, 1, asa);
    for (const s of [-1, 1]) p('#07a7a3', 0.181 * s, -0.183, 0, 0.062, 0.052, 0.065, vara);
  }
  reunir(g);
  vara.dispose();
  asa.dispose();
  anillo.dispose();
  const m = g.children[0] as T.Mesh;
  (m.material as T.Material).side = T.DoubleSide;
  return g;
}

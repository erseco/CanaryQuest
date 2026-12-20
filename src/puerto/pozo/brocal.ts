import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { BROCAL, ESCALON } from '../sitios/pozo-plano';
import { POZO } from '../../data/dialogos';
const { PI, sin, cos } = Math;

/** El cubo ya no cuelga del madero. Solo queda la polea. */
export function brocal(o: Obras) {
  const { t, bloque, barra } = o;
  const { esfera, poste } = t.formas;
  const x = 10.74,
    y = BROCAL,
    z = -2.082;
  const boca = POZO.brocal.nombre;
  o.tocar(boca, '#883d2a', x, y + 0.36, z, 1.52, 0.678, 1.43);
  for (let h = 0; h < 2; h++)
    for (let j = 0; j < 3; j++) {
      const a = (j - 1) * 0.501,
        b = y + 0.203 + 0.322 * h;
      const color = ['#a9573e', '#9d4937', '#b45c44'][(h + j) % 3];
      for (const s of [-1, 1]) {
        bloque(color, x + a, b, z + s * 0.722, 0.489, 0.312, 0.061);
        bloque(color, x + s * 0.779, b, z + a * 0.934, 0.056, 0.312, 0.456);
      }
    }
  bloque('#fff4d4', x, y + 0.714, z, 1.679, 0.104, 1.578);
  for (let k = 0; k < 6; k++)
    bloque(k % 3 ? '#b4824a' : '#c5965e', x + (k - 2.5) * 0.212, y + 0.78, z, 0.207, 0.061, 1.306);
  for (const s of [-1, 1]) {
    bloque('#efc792', x + 0.49 * s, y + 0.828, z, 0.096, 0.049, 1.226);
    for (const a of [-1, 1]) bloque('#493c37', x + 0.479 * s, y + 0.856, z + 0.586 * a, 0.085, 0.027, 0.207);
    const p = x + s * 0.939;
    const f = s < 0 ? '#ab8669' : '#d7b98e';
    barra(f, [p, y, z + 0.078], [p - s * 0.055, y + 1.414, z - 0.044], 0.197);
    barra(f, [p - s * 0.055, y + 1.362, z - 0.044], [p + s * 0.047, y + 2.812, z], 0.178);
    barra('#e0c599', [p + s * 0.047, y + 2.798, z], [p + s * 0.12, y + 3.173, z + 0.064], 0.089);
    barra('#ab8569', [p + s * 0.047, y + 2.782, z], [p - s * 0.174, y + 3.106, z - 0.023], 0.127);
    for (let j = 0; j < 3; j++)
      t.pieza(
        esfera,
        '#866850',
        p + 0.021 * s,
        y + 0.645 + j * 0.641,
        z - 0.086,
        0.074,
        0.129,
        0.054,
        0.03,
        0,
        s * 0.381,
      );
    bloque('#635449', p, y + 0.07, z, 0.297, 0.102, 0.308);
  }
  const lintel = o.tocar(boca, '#d7bc94', x, y + 2.821, z, 2.382, 0.19, 0.211);
  lintel.rotation.z = 0.049;
  barra('#a7876b', [x - 1.11, y + 2.734, z + 0.059], [x + 0.494, y + 2.814, z + 0.136], 0.086);
  barra('#f3d9ac', [x + 0.296, y + 2.829, z], [x + 1.31, y + 2.924, z], 0.159);
  barra('#ebcfa7', [x + 1.24, y + 2.919, z], [x + 1.49, y + 3.265, z + 0.072], 0.146);
  for (let j = -2; j <= 2; j++)
    t.pieza(poste, '#78614a', x + j * 0.054, y + 2.818, z, 0.277, 0.038, 0.262, 0, 0, PI / 2);
  // La polea oscila alrededor del anclaje del madero. Su cuerda
  // forma un lazo a un lado de la roldana de madera.
  const polea = new T.Group();
  t.escena.add(polea);
  polea.position.set(x, y + 2.786, z);
  const madera = new T.MeshStandardMaterial({ color: '#934d23', roughness: 0.74 });
  const metal = new T.MeshStandardMaterial({ color: '#f8c770', metalness: 0.262, roughness: 0.56 });
  const cuerda = new T.MeshStandardMaterial({ color: '#7a4e34' });
  for (const s of [-1, 1]) {
    const mejilla = new T.Mesh(new T.BoxGeometry(0.091, 0.416, 0.047), madera);
    mejilla.position.set(0, -0.256, s * 0.084);
    polea.add(mejilla);
  }
  const rueda = new T.Mesh(new T.CylinderGeometry(0.151, 0.151, 0.142, 16), metal);
  rueda.rotation.x = PI / 2;
  rueda.position.y = -0.428;
  polea.add(rueda);
  const eje = new T.Mesh(new T.CylinderGeometry(0.041, 0.041, 0.242, 9), cuerda);
  eje.rotation.x = PI / 2;
  eje.position.y = -0.428;
  polea.add(eje);
  const lazo = new T.Mesh(new T.TorusGeometry(0.144, 0.018, 5, 21), cuerda);
  lazo.position.y = -0.549;
  lazo.scale.y = 1.871;
  polea.add(lazo);
  // La roca con oquedad a la izquierda al mirar desde el mar.
  const a = ESCALON;
  o.tocar(POZO.abrigo.nombre, '#231d24', 14.286, a + 0.819, -0.093, 3.682, 2.295, 0.807, esfera);
  for (let j = 0; j < 11; j++) {
    const k = j * 0.289 + 0.14;
    t.pieza(
      esfera,
      j % 3 ? '#443941' : '#624c4b',
      14.315 + 2.053 * cos(k),
      a + 0.147 + 1.873 * sin(k),
      -0.204,
      0.68 + 0.23 * t.azar(),
      0.746,
      0.617 + t.azar() * 0.286,
      0,
      0.097,
      -k,
    );
  }
  for (let i = 0; i < 4; i++) bloque('#88715b', 13.142 + i * 0.352, a + 0.39, -1.274, 0.339, 0.099, 0.472);
  for (const u of [13.235, 14.043]) bloque('#635449', u, a + 0.156, -1.264, 0.167, 0.381, 0.251);
  for (let k = 0; k < 3; k++) {
    const b = 8.24 + 0.232 * k;
    bloque('#765941', b, a + 0.316, -7.684, 0.117, 0.764, 0.089);
  }
  for (const s of [-1, 1]) bloque('#b78c5d', 8.472, a + 0.368 + 0.221 * s, -7.677, 0.974, 0.09, 0.116);
  return (tiempo: number, reducir: boolean) => {
    polea.rotation.z = reducir ? 0 : 0.094 * sin(3.617 * tiempo) + 0.065 * sin(4.173 * tiempo);
    polea.rotation.y = reducir ? -0.16 : -0.16 + 0.255 * cos(tiempo * 1.516);
  };
}

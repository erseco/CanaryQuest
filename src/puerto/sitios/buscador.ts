import * as T from 'three';
import { SELENE } from '../../data/dialogos';
import { PUEBLOS } from '../../data/pueblos';
import { ORION } from '../../sistemas/Buscador';
import { tallerDePiezas } from '../piezas';

/** Estuche de campo. La carta queda por dentro de la tapa al abrir las bisagras. */
export function maletin(escena: T.Group) {
  const punto = PUEBLOS['roque-de-los-muchachos'].rincones.find(r => r.detalle?.tema === 'buscador')!.detalle!;
  const mesa = new T.Group(),
    tapa = new T.Group();
  mesa.position.set(punto.x, punto.y, punto.z);
  mesa.rotation.y = -Math.PI * 0.5;
  escena.add(mesa);
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const noche = '#12437e',
    piel = '#2173ad',
    oro = '#e99a42',
    luz = '#ffe29a',
    borde = '#14253d',
    madera = '#96513b';
  for (const l of [-1, 1]) {
    for (const z of [-1, 1]) {
      pieza('#51464c', l * 0.732, -0.964, z * 0.301, 0.081, 1.406, 0.081);
      pieza('#cd8651', l * 0.732, -0.617, z * 0.301, 0.087, 0.148, 0.087);
    }
    pieza('#c88b52', l * 0.729, -0.529, 0, 0.056, 0.127, 0.887, cubo, -0.555, 0);
    pieza(madera, l * 0.722, -0.292, 0, 0.16, 0.17, 0.785);
  }
  pieza(madera, 0, -0.214, 0, 1.905, 0.117, 0.923);
  pieza('#df9855', 0, -0.159, 0, 1.923, 0.034, 0.946);
  pieza(noche, 0, -0.07, 0, 1.669, 0.155, 0.744);
  pieza(borde, 0, 0.013, 0, 1.575, 0.045, 0.684);
  for (const l of [-1, 1]) {
    pieza(piel, 0, 0.016, l * 0.35, 1.651, 0.16, 0.05);
    pieza(piel, l * 0.809, 0.016, 0, 0.052, 0.163, 0.746);
    pieza(oro, l * 0.775, -0.023, 0.357, 0.122, 0.22, 0.059);
    pieza(luz, l * 0.5, 0.04, 0.388, 0.096, 0.102, 0.035);
    pieza(oro, l * 0.222, -0.023, 0.43, 0.042, 0.068, 0.142);
  }
  pieza('#55261b', 0, -0.024, 0.51, 0.475, 0.071, 0.061);
  // Anteojo con dos abrazaderas, un ocular y una segunda lente en su alojamiento.
  for (const [x, r, a, c] of [
    [-0.204, 0.21, 0.948, '#dcd5bc'],
    [-0.651, 0.275, 0.154, oro],
    [-0.743, 0.241, 0.039, '#32cfff'],
    [-0.534, 0.235, 0.034, borde],
    [0.117, 0.244, 0.065, noche],
    [0.291, 0.181, 0.22, borde],
    [0.409, 0.198, 0.054, oro],
    [0.452, 0.092, 0.043, '#17bcee'],
  ] as const)
    pieza(c, x, 0.146, -0.015, r, a, r, disco, 0, 0, Math.PI * 0.5);
  for (const x of [-0.414, -0.017]) {
    pieza(oro, x, 0.146, -0.015, 0.25, 0.055, 0.25, disco, 0, 0, Math.PI * 0.5);
    pieza(madera, x, 0.055, -0.015, 0.069, 0.094, 0.291);
  }
  pieza('#383341', 0.647, 0.072, 0.054, 0.264, 0.092, 0.264, disco);
  pieza('#65b8cc', 0.647, 0.121, 0.054, 0.205, 0.016, 0.205, disco);
  pieza('#d8fff6', 0.681, 0.134, 0.096, 0.061, 0.012, 0.046, bola);
  reunir(mesa);
  tapa.position.set(0, 0.098, -0.355);
  mesa.add(tapa);
  // La tapa cerrada crece en +z. El lado inferior pasa a mirar a quien abre.
  pieza(noche, 0, 0.165, 0.357, 1.663, 0.16, 0.737);
  pieza('#091b3a', 0, 0.073, 0.357, 1.56, 0.061, 0.663);
  for (const s of [-1, 1]) {
    pieza(oro, 0.786 * s, 0.146, 0.36, 0.078, 0.21, 0.747);
    pieza(luz, 0.495 * s, 0.159, 0.733, 0.119, 0.172, 0.037);
    pieza('#406386', s * 0.452, 0.035, 0.347, 0.461, 0.015, 0.466);
    pieza('#151f39', s * 0.452, 0.021, 0.347, 0.431, 0.016, 0.438);
    for (let i = 0; i < 4; i++) pieza('#90aec4', s * 0.452, 0.006, 0.326 - i * 0.055, 0.28 - 0.025 * i, 0.011, 0.014);
    pieza(oro, s * 0.452, 0.004, 0.474, 0.211, 0.014, 0.021);
  }
  for (const p of Object.values(ORION)) {
    const r = p === ORION.nebulosa ? 0.061 : 0.027;
    pieza(p === ORION.betelgeuse ? '#ff8b45' : luz, 0.0245 * p.x, 0.028, 0.32 + 0.029 * p.y, r, 0.024, r, bola);
  }
  for (const n of [0, Math.PI * 0.5, 0.785, -0.785])
    pieza(luz, 0, 0.265, 0.368, 0.053, 0.041, n === 0 ? 0.524 : 0.385, cubo, 0, n);
  pieza('#62dfef', 0, 0.287, 0.368, 0.173, 0.06, 0.182, bola);
  reunir(tapa);
  const superficies: T.Mesh[] = [];
  mesa.traverse(o => {
    if (o instanceof T.Mesh) superficies.push(o);
  });
  let a = 0;
  return {
    hito: { nombre: SELENE.maletin.nombre, superficies },
    material: (superficies[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material,
    actualizar(dt: number, abierto: boolean, reducir: boolean) {
      a = T.MathUtils.clamp(a + (abierto ? 1 : -1) * (reducir ? 1 : dt * 1.963), 0, 1);
      tapa.rotation.x = -1.689 * T.MathUtils.smoothstep(a, 0, 1);
    },
  };
}

import * as T from 'three';
import { tallerDePiezas } from '../piezas';

/** Ada espera en la boca del sendero. Sostiene el cuaderno con la izquierda
 * y marca la subida y la pausa del dibujo con la mano derecha. */
export function maestraDelSilbo(escena: T.Group) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const falda = new T.CylinderGeometry(0.37, 0.53, 1, 12);
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  const cuerpo = new T.Group(), cabeza = new T.Group(), mano = new T.Group(), ojos = new T.Group();
  const piel = '#de9e6d', pelo = '#663b36', lino = '#ffeac5', verde = '#28695e', mostaza = '#ffae36';
  cuerpo.name = 'Ada';
  cuerpo.position.set(-23.6, 0, -7.4);
  cuerpo.rotation.y = Math.PI / 4;
  escena.add(cuerpo);
  for (const s of [-1, 1]) pieza('#603a28', s * 0.138, 0.097, 0.039, 0.224, 0.197, 0.327, redondo);
  pieza('#92323a', 0, 0.407, 0, 0.705, 0.553, 0.63, falda);
  pieza('#d65b38', 0, 0.464, 0, 0.676, 0.458, 0.602, falda);
  pieza('#ffd084', 0, 0.229, 0, 0.71, 0.037, 0.635, falda);
  pieza(verde, 0, 0.836, 0, 0.568, 0.523, 0.452, cilindro);
  pieza('#193e45', 0, 0.645, 0, 0.6, 0.093, 0.493, cilindro);
  pieza('#307869', 0, 1.028, 0, 0.676, 0.313, 0.493, redondo);
  pieza(mostaza, 0, 1.126, 0.016, 0.57, 0.104, 0.495, cilindro);
  pieza('#ea8735', 0.18, 1, 0.218, 0.129, 0.303, 0.063, undefined, -0.07, 0, 0.3);
  pieza(mostaza, 0.15, 1.072, 0.242, 0.156, 0.138, 0.11, bola);
  for (const s of [-1, 1]) {
    pieza(lino, s * 0.301, 0.958, 0.054, 0.196, 0.333, 0.221, redondo, -0.4);
    pieza('#e5b671', s * 0.307, 0.841, 0.129, 0.173, 0.078, 0.176, cilindro, -0.53);
  }
  pieza(piel, 0.304, 0.845, 0.224, 0.14, 0.144, 0.235, redondo);
  pieza(piel, 0.242, 0.858, 0.334, 0.177, 0.159, 0.18, redondo);
  // Lomo, dos tapas y hojas abiertas con una curva dividida en dos soplos.
  for (const s of [-1, 1]) {
    const x = 0.078 + 0.146 * s;
    pieza('#783e2f', x, 0.922, 0.377, 0.31, 0.061, 0.329, undefined, -0.34, 0, s * 0.161);
    pieza(lino, x, 0.959, 0.367, 0.284, 0.041, 0.296, undefined, -0.34, 0, s * 0.161);
    for (let i = 0; i < 5; i++) {
      const z = Math.cos(i * 1.08) * s * 0.047;
      pieza('#14614e', x + (i - 2) * 0.048, 0.986 + (i - 2) * 0.008 * s + z * 0.35,
        0.35 + z, 0.033, 0.017, 0.033, bola);
    }
  }
  reunir(cuerpo);
  cabeza.position.set(0, 1.363, 0.006);
  pieza(pelo, 0, 0, -0.076, 0.599, 0.622, 0.534, redondo);
  pieza(piel, 0, -0.039, 0.061, 0.546, 0.514, 0.492, redondo);
  pieza(pelo, -0.091, 0.163, 0.145, 0.39, 0.151, 0.244, redondo, 0.12, -0.28, 0.24);
  for (const s of [-1, 1]) {
    pieza(pelo, s * 0.236, -0.036, -0.001, 0.137, 0.399, 0.269, redondo, 0.41);
    pieza(mostaza, s * 0.252, -0.13, 0.091, 0.081, 0.131, 0.095, bola);
    pieza('#ee8969', s * 0.154, -0.091, 0.235, 0.082, 0.041, 0.034, redondo, 0, s * 0.44);
  }
  pieza('#8c3d37', 0, -0.136, 0.28, 0.079, 0.018, 0.024, redondo);
  pieza('#eeb95f', 0, 0.217, -0.026, 0.783, 0.056, 0.738, cilindro);
  pieza('#ffd584', 0, 0.304, -0.027, 0.507, 0.161, 0.482, falda);
  pieza(verde, 0, 0.267, -0.026, 0.524, 0.048, 0.499, cilindro);
  reunir(cabeza);
  ojos.position.set(0, -0.037, 0.28);
  for (const s of [-1, 1]) {
    pieza('#302333', s * 0.098, 0, 0, 0.056, 0.096, 0.044, redondo);
    pieza('#fff3cd', s * 0.102, 0.022, 0.018, 0.019, 0.021, 0.017, bola);
  }
  reunir(ojos);
  cabeza.add(ojos);
  mano.position.set(-0.299, 0.861, 0.128);
  pieza(piel, 0, 0, 0.131, 0.135, 0.133, 0.28, redondo);
  pieza(piel, 0.012, 0.018, 0.264, 0.17, 0.169, 0.161, redondo);
  pieza(piel, 0.04, 0.075, 0.34, 0.067, 0.077, 0.121, redondo, -0.4);
  reunir(mano);
  cuerpo.add(cabeza, mano);
  redondo.dispose();
  falda.dispose();
  cilindro.dispose();
  let atencion = 0;
  return (dt: number, t: number, pos: T.Vector3, dialogo: boolean, reducir: boolean) => {
    const dx = pos.x - cuerpo.position.x, dz = pos.z - cuerpo.position.z;
    const cerca = Math.hypot(dx, dz) < 3.2;
    const gesto = cerca && dialogo;
    atencion = T.MathUtils.damp(atencion, cerca ? 1 : 0, 5, dt);
    const giro = T.MathUtils.clamp(Math.atan2(dx, dz) - cuerpo.rotation.y, -0.7, 0.7);
    cabeza.rotation.set(0.27 * (1 - atencion) + 0.071 * Math.sin(t * (gesto ? 5 : 1.6)),
      giro * atencion, -0.044 * Math.sin(t * 1.45), 'YXZ');
    ojos.scale.y = reducir ? 1 : 1 - 0.97 * Math.max(0, 1 - Math.abs(t % 4.7 - 3.5) * 11);
    mano.rotation.set(-0.37 - (gesto ? 0.86 : 0.15) * (1 + Math.sin(t * 3.51)) / 2,
      0.46 + 0.16 * Math.cos(t * 2.73), 0.12, 'YXZ');
  };
}

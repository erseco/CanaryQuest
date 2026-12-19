import * as T from 'three';
import { ribera, type Remolque } from '../../sistemas/Remolque';
import { tallerDePiezas } from '../piezas';
const { sin, cos, PI } = Math;
const { lerp } = T.MathUtils;
/** El viajero cambia la mochila por el traje de baño. Los dos ciclos de
 * crol están desfasados media vuelta. Los codos salen antes que las manos
 * y los pies baten dos veces por ciclo. */
export function nadador() {
  const { pieza, reunir, bola, cubo } = tallerDePiezas();
  const piel = '#e6a370',
    naranja = '#ff9434',
    oro = '#ffcd62',
    mar = '#10576b',
    azul = '#168897',
    tinta = '#1c3749';
  const suave = new T.IcosahedronGeometry(0.5, 1);
  const anillo = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const raiz = new T.Group(),
    cuerpo = new T.Group(),
    cabeza = new T.Group();
  raiz.add(cuerpo, cabeza);
  pieza(mar, 0, -0.041, -0.136, 0.247, 0.155, 0.289, suave, -0.32);
  pieza(azul, 0, -0.012, -0.093, 0.31, 0.169, 0.207, suave, -0.32);
  pieza(naranja, 0, -0.059, -0.186, 0.232, 0.147, 0.053, anillo, PI / 2 - 0.28);
  pieza(tinta, 0, -0.082, -0.226, 0.229, 0.147, 0.136, suave);
  pieza(naranja, 0, 0.074, -0.068, 0.235, 0.098, 0.058, suave);
  reunir(cuerpo);
  pieza(piel, 0, 0, 0, 0.336, 0.316, 0.329, suave);
  pieza('#4a2d23', 0, 0.066, -0.028, 0.393, 0.293, 0.386, suave);
  pieza('#653420', -0.058, 0.132, 0.069, 0.271, 0.157, 0.194, bola, 0.18, 0.16, 0.29);
  pieza('#854226', -0.021, 0.195, 0.037, 0.193, 0.096, 0.137, bola, 0.136, 0.07, 0.39);
  pieza('#73381e', 0.093, 0.115, 0.109, 0.197, 0.137, 0.129, bola, 0.152, 0, -0.54);
  pieza(naranja, 0, 0.02, -0.015, 0.399, 0.054, 0.394, anillo);
  pieza(tinta, 0, 0.011, 0.158, 0.285, 0.051, 0.041);
  pieza(piel, 0, -0.039, 0.151, 0.059, 0.046, 0.057, bola);
  for (const s of [-1, 1]) {
    pieza(piel, s * 0.169, -0.022, 0.028, 0.064, 0.071, 0.056, bola);
    pieza(oro, s * 0.077, 0.017, 0.157, 0.163, 0.131, 0.091, suave);
    pieza(tinta, s * 0.077, 0.017, 0.172, 0.143, 0.112, 0.084, suave);
    pieza('#5ad2e8', s * 0.077, 0.017, 0.19, 0.114, 0.089, 0.057, suave);
    pieza('#f2ffff', s * 0.077 - 0.021, 0.032, 0.215, 0.041, 0.018, 0.011, bola, 0, 0, 0.47);
  }
  reunir(cabeza);
  const extremidades = [-1, 1].map(s => {
    const brazo = new T.Group(),
      antebrazo = new T.Group(),
      muslo = new T.Group(),
      pierna = new T.Group();
    cuerpo.add(brazo, antebrazo, muslo, pierna);
    brazo.position.set(s * 0.115, 0.001, -0.07);
    pieza(azul, 0, 0.063, 0, 0.108, 0.186, 0.099, suave);
    pieza(naranja, 0, 0.111, 0, 0.098, 0.029, 0.099, anillo);
    reunir(brazo);
    pieza(mar, 0, 0.058, 0, 0.083, 0.162, 0.083, suave);
    pieza(piel, 0, 0.141, 0, 0.087, 0.094, 0.069, suave);
    reunir(antebrazo);
    muslo.position.set(s * 0.062, -0.074, -0.22);
    pieza(tinta, 0, 0.046, 0, 0.112, 0.149, 0.106, suave);
    reunir(muslo);
    pieza(mar, 0, 0.048, 0, 0.076, 0.133, 0.079, suave);
    pieza(oro, 0, 0.118, 0, 0.093, 0.092, 0.057, cubo);
    reunir(pierna);
    return { s, brazo, antebrazo, muslo, pierna };
  });
  anillo.dispose();
  suave.dispose();
  const direccion = new T.Vector3(),
    eje = new T.Vector3(0, 1, 0);
  function orientar(n: T.Group, x: number, y: number, z: number, fin?: T.Group, largo = 0) {
    direccion.set(x, y, z).normalize();
    n.quaternion.setFromUnitVectors(eje, direccion);
    if (fin) fin.position.copy(n.position).addScaledVector(direccion, largo);
  }
  function colocar(j: Remolque, y: number, t: number) {
    const { nadador: p, barco: b, brazada: fase } = j;
    const e = j.piscina.escala;
    const dx = p.x - b.x,
      dz = p.z - b.z;
    const d = Math.hypot(dx, dz) / e;
    // En el último palmo el nadador recoge los brazos, baja los pies
    // y saca la cabeza. El pecho cede ante la proa sin alterar la
    // distancia del enganche ni la tensión que resuelve Remolque.
    const pared = ribera(j.piscina.vaso, p.x, p.z).d / e;
    const cerca = 1 - Math.min(T.MathUtils.smoothstep(d, 0.762, 1.137), T.MathUtils.smoothstep(pared, 0.463, 0.697));
    const ceder = d > 0 ? Math.max(0, 0.739 - d) / d : 0;
    raiz.position.set(p.x + dx * ceder, y, p.z + dz * ceder);
    raiz.rotation.y = p.giro;
    raiz.scale.setScalar(e);
    const ritmo = j.empuje * (1 - cerca);
    const descanso = sin(2.46 * t);
    const lado = sin(fase);
    cabeza.position.set(
      0.007 * lado * ritmo,
      0.151 + 0.067 * cerca - 0.056 * ritmo + 0.014 * descanso - 0.013 * ritmo * cos(2 * fase),
      0.036 + 0.018 * ritmo - 0.027 * cerca,
    );
    cabeza.rotation.set(-0.187 + 0.438 * ritmo, 0.414 * lado * ritmo, 0.052 * descanso + 0.131 * lado * ritmo);
    cuerpo.rotation.set(-0.818 * cerca, 0, 0.256 * ritmo * lado);
    cuerpo.position.y = 0.078 * cerca;
    for (const { s, brazo, antebrazo, muslo, pierna } of extremidades) {
      const f = fase + (s > 0 ? PI : 0);
      const pala = f - 0.416;
      orientar(
        brazo,
        s * lerp(0.841 - 0.547 * cerca, 0.629 - 0.276 * cos(f), ritmo),
        lerp(-0.34 + 0.174 * descanso - 0.391 * cerca, -sin(f), ritmo),
        lerp(-0.227 - 0.334 * cerca, 0.936 * cos(f), ritmo),
        antebrazo,
        0.137,
      );
      orientar(
        antebrazo,
        s * lerp(0.627 - 0.562 * cerca, 0.228 + 0.28 * sin(pala), ritmo),
        lerp(-0.115 - 0.757 * cerca, -sin(pala) - 0.387, ritmo),
        lerp(0.814 + 0.28 * descanso - 1.354 * cerca, cos(pala), ritmo),
      );
      const batir = 2 * fase + (s * PI) / 2;
      orientar(muslo, s * 0.061, lerp(-0.835, -0.03 + 0.43 * sin(batir), ritmo), lerp(-0.431, -1, ritmo), pierna, 0.106);
      orientar(pierna, s * 0.101, lerp(-0.803, 0.271 + 0.458 * sin(batir - 0.846), ritmo), lerp(-0.602, -1, ritmo));
    }
  }
  return { raiz, cabeza, colocar };
}

import * as T from 'three';
import { ABRIR, type Lectura } from '../../sistemas/Libro';
import { tallerDePiezas } from '../piezas';
import { punto } from './caminos';

const { PI, sin, cos } = Math;

/** Una pluma recortada en dos papeles con una varilla de madera. */
export function pluma() {
  const grupo = new T.Group();
  const { pieza, reunir } = tallerDePiezas();
  for (const s of [-1, 1]) {
    const f = new T.Shape();
    f.moveTo(0, -0.362);
    f.quadraticCurveTo(s * 0.234, -0.319, s * 0.247, -0.097);
    f.lineTo(s * 0.077, -0.154);
    f.lineTo(s * 0.245, -0.021);
    f.quadraticCurveTo(s * 0.219, 0.213, s * 0.153, 0.29);
    f.lineTo(s * 0.068, 0.188);
    f.lineTo(s * 0.131, 0.337);
    f.quadraticCurveTo(s * 0.091, 0.466, 0, 0.582);
    f.closePath();
    const recorte = new T.ExtrudeGeometry(f, { depth: 0.039, bevelEnabled: false, curveSegments: 7 });
    pieza('#0b4253', 0, 0, -0.055, 1.253, 1.117, 1, recorte);
    pieza(s === 1 ? '#14bcca' : '#9af3df', 0, 0, 0, 1.021, 1, 1, recorte);
    recorte.dispose();
    for (let k = 0; k < 3; k++)
      pieza('#fff6de', 0.073 * s, -0.045 + 0.101 * k, 0.046, 0.171, 0.032, 0.026, undefined, 0, 0, 0.597 * s);
  }
  pieza('#ac4b2d', 0, -0.128, 0.058, 0.082, 1.041, 0.046);
  pieza('#ffdf86', 0, -0.102, 0.088, 0.035, 1.043, 0.041);
  reunir(grupo);
  return grupo;
}

/** Dos huellas alternas por puente y una corona en el destino.
 * Quedan sobre el dibujo de la bisagra incluso en la calle en pendiente. */
export function marcas() {
  const grupo = new T.Group();
  const base = new T.Shape();
  base.ellipse(0, 0, 0.076, 0.109, 0, PI * 2, false, 0);
  const cuna = new T.ExtrudeGeometry(base, { depth: 0.025, bevelEnabled: false, curveSegments: 6 }).rotateX(-PI / 2);
  const huellas = new T.InstancedMesh(cuna, new T.MeshBasicMaterial({ color: '#fff391' }), 120);
  const giro = new T.Object3D();
  const { pieza, reunir } = tallerDePiezas();
  const corona = new T.Group();
  for (let i = 0; i < 22; i++) {
    const a = (PI * i) / 11;
    pieza(i % 2 ? '#f18726' : '#fff18b', 0.761 * sin(a), 0, 0.761 * cos(a), 0.212, 0.084, 0.092, undefined, 0, a);
  }
  reunir(corona, false);
  grupo.add(huellas, corona);
  let anterior = '';
  function indicar(j: Lectura, ruta: readonly number[], tiempo: number, separacion: number) {
    grupo.visible = ruta.length > 0;
    if (!grupo.visible) return;
    corona.rotation.y = 0.577 * tiempo;
    const clave = [separacion, j.pagina, j.lugar, ...ruta].join('/');
    if (clave === anterior) return;
    anterior = clave;
    let a = punto(j.pagina, j.lugar, separacion),
      k = 0;
    for (const i of ruta) {
      if (i === ABRIR) break;
      const b = punto(j.pagina, i, separacion);
      const h = Math.atan2(b.x - a.x, b.z - a.z);
      const pasos = Math.round(a.distanceTo(b) * 1.44) * 2;
      for (let n = 0; n < pasos; n++) {
        const s = n % 2 === 0 ? -1 : 1;
        const u = (n + 1.5) / (pasos + 2);
        giro.position.lerpVectors(a, b, u);
        giro.position.x += s * 0.076 * cos(h);
        giro.position.z -= s * 0.076 * sin(h);
        giro.position.y += 0.169;
        giro.rotation.y = h + 0.148 * s;
        giro.scale.set(1, 1, 1);
        giro.updateMatrix();
        huellas.setMatrixAt(k++, giro.matrix);
      }
      a = b;
    }
    huellas.count = k;
    huellas.visible = k > 0;
    huellas.instanceMatrix.needsUpdate = true;
    huellas.computeBoundingSphere();
    corona.position.copy(a);
    corona.position.y += 0.147;
  }
  return { grupo, indicar };
}

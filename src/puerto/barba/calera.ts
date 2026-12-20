import * as T from 'three';
import { mato } from './mato';
import { tallerDePiezas } from '../piezas';
import type { Obras } from '../sitios/pinar-taller';
import { BARBA, PASEO_BARBA } from '../../data/dialogos';
import { BOCA, HORNO, POZO, perfilSenda } from '../sitios/barba-plano';
const { sin, cos, PI } = Math;
const piedras = ['#715a51', '#8e6e5c', '#514649', '#c49879', '#ad8b75'];

function horno(o: Obras, x: number, z: number, r: number, altura: number, entero = false) {
  const {
    t: { pieza, formas, azar },
    anadir,
    bloque,
  } = o;
  const id = BARBA.calera.nombre;
  // Paramento tronco-cónico hueco, con el tizne adherido a la boca.
  const g = new T.CylinderGeometry(0.867 * r, r * 1.216, 1.46 * r, 23, 1, true, PI * 0.118, PI * 1.764);
  anadir(g.translate(x, altura + 0.643 * r, z), '#6b4c42');
  pieza(formas.poste, '#382c2c', x, altura + 0.154, z, 1.931 * r, 0.254, 1.931 * r);
  for (let j = 0; j < 6; j++) {
    const radio = (1.174 - j * 0.056) * r,
      n = 19 - j;
    for (let i = 0; i < n; i++) {
      if (!entero && j >= 3 && sin(i * 0.67 + j) > 0.12) continue;
      const a = ((i + (j % 2) * 0.5) * 2 * PI) / n;
      if (cos(a) > 0.916 && j < 3) continue;
      const y = altura + (j * 0.243 + 0.071) * r + (azar() - 0.5) * 0.043;
      pieza(
        formas.caja,
        piedras[(i + 2 * j) % 5],
        x + radio * sin(a),
        y,
        z + radio * cos(a),
        (6.589 * radio) / n,
        0.248 * r,
        0.398 * r,
        0.127,
        a,
        0.061 * sin(i * 1.277),
      );
      if (j === 5)
        pieza(
          formas.esfera,
          i % 3 ? '#ece0c6' : '#bfa58e',
          x + radio * sin(a),
          y + 0.113 * r,
          z + radio * cos(a),
          r * 0.258,
          r * 0.117,
          r * 0.208,
          0.082,
          a,
          0.046,
        );
    }
  }
  bloque('#382c2e', x, altura + 0.357 * r, z + 0.739 * r, 0.847 * r, 0.681 * r, 0.267 * r);
  if (entero) {
    o.tocar(id, '#675047', x, altura + 0.762 * r, z + 1.086 * r, 1.179 * r, 0.261 * r, 0.632 * r);
    for (const a of [-1, 1])
      o.tocar(id, '#956f58', x + a * 0.607 * r, altura + 0.386 * r, z + 1.029 * r, 0.277 * r, 0.852 * r, 0.52 * r);
    o.rotulo(id, PASEO_BARBA.cal, x, 0.533, z + 1.704, 0.982, 0.254, '#fde3ab', '#4a3835');
    o.bloque('#4f392d', x, 0.216, z + 1.647, 0.126, 0.461, 0.11);
  }
}

export function caleras(o: Obras) {
  horno(o, HORNO.x, HORNO.z, 1.186, 0.071, true);
  for (const [x, z, r] of [
    [-69.34, -9.084, 0.887],
    [-55.72, -8.512, 0.737],
  ])
    horno(o, x, z, r, perfilSenda(x).y + 0.205);
}

export function aljibe(o: Obras) {
  const {
    t: { formas, pieza },
    cal,
    bloque,
    barra,
    tocar,
  } = o;
  const { x, z } = BOCA,
    id = BARBA.aljibe.nombre;
  cal(x, 0.286, z - 1.189, 4.29, 0.58, 3.718, '#bd9868');
  cal(x, 0.597, z - 1.189, 4.157, 0.102, 3.643, '#f3d9b2');
  for (const lado of [-1, 1]) {
    cal(x + lado * 1.986, 0.717, z - 1.189, 0.136, 0.207, 3.61, '#eed0a6');
    cal(x + lado * 1.442, 0.683, z + 0.549, 1.127, 0.16, 0.173, '#ecd3a4');
    const dx = x + lado * 0.43;
    // La zahorra bajo la canal llega hasta la tapa del aljibe.
    const canal = new T.BoxGeometry(0.792, 1.389, 5.17);
    canal.rotateX(0.13);
    canal.rotateY(-0.346 * lado);
    o.anadir(canal.translate(dx + lado * 0.84, 0.242, z - 4.872), '#c3a47d');
    for (let i = 0; i < 5; i++) {
      const u = dx + (i + 0.5) * lado * 0.339;
      const g = new T.BoxGeometry(0.529, 0.103, 1.016);
      g.rotateX(0.13);
      g.rotateY(-0.336 * lado);
      o.anadir(g.translate(u, 0.721 + 0.131 * i, z - 2.945 - i * 0.937), i % 2 ? '#e4be8b' : '#e6c691');
    }
    barra('#775239', [dx, 0.757, z - 0.246], [dx, 2.127, z - 0.246], 0.134);
    barra('#56432e', [dx, 1.9, z - 0.246], [dx + lado * 0.461, 0.846, z - 0.196], 0.074);
  }
  const cuello = new T.CylinderGeometry(0.688, 0.766, 0.603, 16, 1, true);
  o.anadir(cuello.translate(x, 0.947, z - 0.22), '#dfc191');
  const aro = new T.TorusGeometry(0.663, 0.095, 6, 23);
  o.anadir(aro.rotateX(-PI * 0.5).translate(x, 1.253, z - 0.22), '#f8ead2');
  tocar(id, '#163b44', x, 0.883, z - 0.22, 1.259, 0.174, 1.247, formas.poste);
  tocar(id, '#43686b', x, 0.288, z + 0.675, 1.579, 0.469, 0.074);
  o.rotulo(id, PASEO_BARBA.aljibe, x, 0.305, z + 0.721, 1.48, 0.416, '#f9edcc', '#365e63');
  barra('#603921', [x - 0.744, 2.024, z - 0.242], [x + 0.857, 2.024, z - 0.242], 0.161);
  for (let i = 0; i < 7; i++)
    pieza(formas.poste, '#d7ad62', x + i * 0.047 - 0.164, 2.024, z - 0.24, 0.258, 0.047, 0.258, 0, 0, PI / 2);
  barra('#483930', [x + 0.835, 2.029, z - 0.245], [x + 0.837, 1.776, z - 0.263], 0.078);
  bloque('#be6b38', x + 0.942, 1.774, z - 0.265, 0.281, 0.076, 0.083);
  for (let i = 0; i < 3; i++)
    bloque('#a4825f', x, 0.099 + i * 0.116, z + 1.086 - 0.182 * i, 1.43, 0.2 + 0.094 * i, 0.184);
  const t = tallerDePiezas(), modelo = new T.Group();
  mato(t);
  t.reunir(modelo);
  const macetas = [[-1.482, -0.084], [1.476, -0.131], [-1.422, -1.32]].map(([u, v], i) => {
    tocar(id, '#bf5f32', x + u, 0.79, z + v, 0.46, 0.291, 0.46, formas.poste);
    pieza(formas.poste, '#ffcea1', x + u, 0.911, z + v, 0.503, 0.089, 0.503);
    pieza(formas.poste, '#724232', x + u, 0.962, z + v, 0.387, 0.029, 0.387);
    const brote = modelo.clone();
    brote.position.set(x + u, 0.941, z + v);
    brote.rotation.y = 2.393 * i;
    brote.name = 'Mato del aljibe';
    brote.scale.setScalar(0.657);
    brote.visible = false;
    o.t.escena.add(brote);
    return brote;
  });
  return (n: number) => macetas.forEach((m, i) => { m.visible = i < n; });
}

export function pozo(o: Obras) {
  const { x, z } = POZO,
    id = BARBA.pozo.nombre;
  const {
    t: { formas, azar, pieza },
  } = o;
  o.tocar(id, '#375350', x, -1.246, z, 0.876, 0.041, 0.88, formas.poste);
  const g = new T.TorusGeometry(0.452, 0.12, 7, 23);
  g.rotateX(PI / 2);
  o.marcar(id, o.t.superficie(g, new T.MeshStandardMaterial({ color: '#937f69' }), x, -1.172, z, 1, 1, 1, 1));
  g.dispose();
  for (let i = 0; i < 53; i++) {
    const a = azar() * 6.283,
      r = 0.637 + 0.789 * azar();
    pieza(formas.esfera, piedras[i % 5], x + cos(a) * r, -1.286, z + sin(a) * r, 0.104, 0.083, 0.086, 0.36, a);
  }
  // Burbujas de agua que asoman por el brocal en bajamar.
  const gotas = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({ color: '#adf4e3', roughness: 0.38 }),
    14,
  );
  const m = new T.Matrix4();
  gotas.name = 'Agua del Aguardiente';
  gotas.position.set(x, -1.255, z);
  gotas.frustumCulled = false;
  o.t.escena.add(gotas);
  return (reloj: number, reducir: boolean, cerca: boolean) => {
    gotas.visible = cerca;
    if (!cerca) return;
    for (let i = 0; i < 14; i++) {
      const f = ((reducir ? 0 : reloj) * 1.321 + i * 0.713) % 1;
      const a = 2.399 * i,
        r = 0.041 + 0.298 * f,
        tamano = 0.061 * (1 - 0.832 * f);
      m.makeScale(tamano, tamano * 0.966, tamano).setPosition(cos(a) * r, 0.239 * 4 * f * (1 - f), sin(a) * r);
      gotas.setMatrixAt(i, m);
    }
    gotas.instanceMatrix.needsUpdate = true;
  };
}

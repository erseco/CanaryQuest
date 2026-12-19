import * as T from 'three';
import type { Taller } from '../maqueta';

/** El depósito del Pilar Nuevo, en la trasera de la catedral, y las
 * conchas de la fuente cubierta del Espíritu Santo. */
export function labrarFuentes(t: Taller) {
  const {
    pieza: p,
    materiales: { cal },
    formas: { poste, esfera },
    superficie,
  } = t;
  const piedra = cal.clone();
  piedra.color.set('#aca391');
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const copa = new T.CylinderGeometry(0.5, 0.31, 1, 18);
  const aro = new T.TorusGeometry(0.5, 0.042, 6, 24).rotateX(-Math.PI / 2);
  const losa = '#857f78',
    perfil = '#b8b2a7',
    gris = '#a6a092';
  const x = 40.5,
    z = 5.5;
  const pilar = [superficie(disco, piedra, x, 0.347, z, 1.459, 0.369, 1.459, 1.524)];
  for (const [h, a] of [
    [0.055, 1.861],
    [0.164, 1.644],
  ]) {
    p(disco, perfil, x, h, z, a, 0.113, a);
    p(disco, losa, x, h + 0.035, z, a + 0.015, 0.021, a + 0.015);
  }
  p(aro, perfil, x, 0.539, z, 1.409, 1.067, 1.409);
  p(disco, '#40878b', x, 0.535, z, 1.371, 0.049, 1.371);
  p(copa, losa, x, 0.677, z, 0.292, 0.356, 0.292, Math.PI);
  pilar.push(superficie(disco, piedra, x, 1.124, z, 0.193, 0.862, 0.193, 1.468));
  for (const h of [0.803, 1.319, 1.415]) p(disco, perfil, x, h, z, 0.273, 0.072, 0.273);
  p(copa, gris, x, 1.49, z, 0.468, 0.181, 0.468);
  p(aro, perfil, x, 1.591, z, 0.468, 1, 0.468);
  p(esfera, losa, x, 1.649, z, 0.158, 0.17, 0.158);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    p(esfera, perfil, x + 0.191 * Math.sin(a), 1.497, z + 0.191 * Math.cos(a), 0.045, 0.074, 0.042);
    p(disco, gris, x + 0.105 * Math.sin(a), 1.08, z + 0.105 * Math.cos(a), 0.021, 0.39, 0.021);
  }
  p(poste, '#92754a', x, 1.205, z + 0.115, 0.09, 0.151, 0.093, Math.PI / 2);
  p(disco, '#54402f', x, 1.2, z + 0.19, 0.065, 0.037, 0.065, Math.PI / 2);

  const tx = -32.5,
    tz = 13;
  p(disco, '#bdb5a8', tx, 0.143, tz, 2.567, 0.289, 2.567);
  const fuente = [superficie(disco, piedra, tx, 0.528, tz, 1.805, 0.512, 1.805, 1.235)];
  p(aro, perfil, tx, 0.757, tz, 1.748, 1.185, 1.748);
  p(disco, '#428489', tx, 0.776, tz, 1.724, 0.048, 1.724);
  p(copa, gris, tx, 1.116, tz, 0.336, 0.772, 0.336, Math.PI);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    p(copa, '#c7c1af', tx + 0.212 * Math.sin(a), 1.392, tz + 0.212 * Math.cos(a), 0.341, 0.152, 0.351);
    for (let j = -2; j <= 2; j++) {
      const b = a + j * 0.249;
      p(esfera, perfil, tx + 0.346 * Math.sin(b), 1.456, tz + 0.346 * Math.cos(b), 0.06, 0.042, 0.065);
    }
  }
  p(esfera, '#d7c8b7', tx, 1.576, tz, 0.124, 0.19, 0.124);
  disco.dispose();
  copa.dispose();
  aro.dispose();
  return { pilar, fuente, piedra };
}

/** Un solo grupo de gotas y ondas sirve a las dos fuentes. Si el viajero
 * está en la otra punta del barrio, no hay que actualizar sus matrices. */
export function aguaFuente(escena: T.Group) {
  const material = new T.MeshBasicMaterial({ color: '#b8eeef' });
  const gota = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), material, 17);
  const ondas = new T.InstancedMesh(new T.TorusGeometry(0.105, 0.008, 4, 16).rotateX(-Math.PI / 2), material, 3);
  gota.frustumCulled = ondas.frustumCulled = false;
  gota.visible = ondas.visible = false;
  escena.add(gota, ondas);
  const cambio = new T.Matrix4();
  return (tiempo: number, pos: T.Vector3, reducir: boolean) => {
    const pilar = Math.abs(pos.x - 40.5) < 14;
    const cerca = pilar || Math.abs(pos.x + 32.5) < 13;
    if (!cerca) {
      gota.visible = ondas.visible = false;
      return;
    }
    if (reducir && gota.visible && gota.position.x === (pilar ? 40.5 : -32.5) && !ondas.visible) return;
    gota.visible = true;
    ondas.visible = !reducir;
    gota.position.set(pilar ? 40.5 : -32.5, pilar ? 0.562 : 0.802, pilar ? 5.5 : 13);
    ondas.position.copy(gota.position);
    const paso = reducir ? 0 : tiempo * 2.661;
    for (let i = 0; i < 17; i++) {
      const d = (i + ((paso * 17) % 1)) / 17;
      const z = pilar ? 0.19 + 0.263 * d : 0.363 + 0.189 * d;
      const y = (pilar ? 0.643 : 0.636) * (1 - d * d);
      const r = (0.023 - 0.008 * d) * (1 + 0.084 * Math.sin(i + paso));
      cambio.makeScale(r, r + d * 0.033, r).setPosition(0, y, z);
      gota.setMatrixAt(i, cambio);
    }
    gota.instanceMatrix.needsUpdate = true;
    if (reducir) return;
    for (let i = 0; i < 3; i++) {
      const f = ((i + paso * 0.946) % 3) / 3;
      const r = 0.079 + 1.692 * f;
      cambio.makeScale(r, 1 - f, r).setPosition(0, 0.006 + 0.007 * (1 - f), pilar ? 0.451 : 0.552);
      ondas.setMatrixAt(i, cambio);
    }
    ondas.instanceMatrix.needsUpdate = true;
  };
}

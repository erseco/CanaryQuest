import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { ESTACA as t } from '../../data/dialogos';
import { ROJA, VERDE, GRANDE, BOYA } from '../sitios/estaca-plano';
import { NIVEL_MAR } from '../oleaje';

type Punto = { x: number; z: number };
const { PI, cos, sin } = Math;
// Dos grupos de luces diferentes. En el puerto pesquero dos guiños
// cada siete segundos y, a la entrada principal, uno cada cinco.
export function destello(t: number, pesquero: boolean) {
  const s = t % (pesquero ? 7 : 5);
  const u = pesquero && s > 1 ? s - 1.44 : s;
  return T.MathUtils.smoothstep(u, 0, 0.136) * (1 - T.MathUtils.smoothstep(u, 0.414, 0.716));
}
export function balizas(o: Obras) {
  const {
    t: {
      pieza,
      formas: { poste },
      escena,
    },
  } = o;
  const verde = '#0a9566',
    rojo = '#cc3922';
  function torre(p: Punto, color: string, nombre: string, altura: number) {
    const { x, z } = p;
    const ancho = 0.434;
    o.tocar(nombre, color, x, 0.419, z, 0.925, 0.48, 0.935);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const a = [x + i * ancho, 0.521, z + j * ancho],
          b = [x + i * 0.195, altura, z + j * 0.195];
        o.barra(color, a, b, 0.084);
        o.barra(color, a, [x - i * 0.195, altura, z + j * 0.195], 0.043);
        o.barra(color, a, [x + i * 0.195, altura, z - j * 0.195], 0.043);
      }
    pieza(poste, color, x, altura, z, 0.967, 0.158, 0.967);
    o.tocar(nombre, color, x, altura + 0.183, z, 0.457, 0.302, 0.457, poste);
    pieza(poste, '#faf4ce', x, altura + 0.313, z, 0.371, 0.095, 0.371);
    pieza(poste, color, x, altura + 0.645, z, 0.386, 0.088, 0.386);
    for (let i = 0; i < 8; i++) {
      const u = (i * PI) / 4;
      o.barra(
        color,
        [x + 0.405 * cos(u), altura, z + 0.405 * sin(u)],
        [x + 0.405 * cos(u), altura + 0.249, z + 0.405 * sin(u)],
        0.037,
      );
      o.barra(
        color,
        [x + 0.405 * cos(u), altura + 0.249, z + 0.405 * sin(u)],
        [x + 0.405 * cos(u + PI / 4), altura + 0.249, z + 0.405 * sin(u + PI / 4)],
        0.032,
      );
    }
    return altura + 0.481;
  }
  const yRoja = torre(ROJA, rojo, t.abrigo.nombre, 2.275);
  const yVerde = torre(VERDE, verde, t.luces.nombre, 2.345);
  const ySur = torre(GRANDE, verde, t.luces.nombre, 3.546);
  const b = new T.Group();
  escena.add(b);
  const forma = new T.CylinderGeometry(0.679, 0.521, 0.551, 12);
  const mate = new T.MeshStandardMaterial({ color: rojo });
  const flotador = new T.Mesh(forma, mate);
  const asta = new T.Mesh(new T.CylinderGeometry(0.107, 0.126, 1.467, 8), mate);
  asta.position.y = 0.991;
  b.add(flotador, asta);
  const focos = [
    [ROJA, yRoja],
    [VERDE, yVerde],
    [GRANDE, ySur],
    [BOYA, NIVEL_MAR + 1.909],
  ] as const;
  const luces = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), 4);
  const halos = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.215, depthWrite: false, blending: T.AdditiveBlending }),
    4,
  );
  const p = new T.Object3D(),
    color = new T.Color();
  for (const grupo of [luces, halos]) {
    grupo.frustumCulled = false;
    grupo.instanceMatrix.setUsage(T.DynamicDrawUsage);
    escena.add(grupo);
  }
  const tintes = focos.map((_, i) => new T.Color(i === 1 || i === 2 ? '#71ff99' : '#ff6238'));
  tintes.forEach((v, i) => halos.setColorAt(i, v));
  return (tiempo: number, noche: number, reducir: boolean) => {
    const ola = reducir ? 0 : 0.087 * sin(tiempo * 1.721);
    b.position.set(BOYA.x, NIVEL_MAR + 0.032 + ola, BOYA.z);
    b.rotation.x = ola;
    for (let i = 0; i < focos.length; i++) {
      const [v, y] = focos[i];
      const luz = reducir ? 0.71 : destello(tiempo, i < 2);
      p.position.set(v.x, y + (i === 3 ? ola : 0), v.z + (i === 3 ? ola * 1.871 : 0));
      p.scale.setScalar(0.142 + 0.087 * luz);
      p.updateMatrix();
      luces.setMatrixAt(i, p.matrix);
      luces.setColorAt(i, color.copy(tintes[i]).multiplyScalar(0.279 + 1.347 * luz));
      p.scale.setScalar(0.126 + luz * (0.387 + 0.486 * noche));
      p.updateMatrix();
      halos.setMatrixAt(i, p.matrix);
    }
    luces.instanceColor!.needsUpdate = true;
    luces.instanceMatrix.needsUpdate = halos.instanceMatrix.needsUpdate = true;
  };
}

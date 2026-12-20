import * as T from 'three';
import { modeloGaviota } from '../../gaviotas';
import { BAJAS } from '../../../sistemas/LanchaCaletera';
import { onda } from './olas';

const { sin, cos, abs, atan2, hypot } = Math;
function planeo(ave: T.Group, centro: number, largo: number, d: number) {
  const cuello = ave.getObjectByName('Cabeza')!;
  const patas = ave.getObjectByName('Patas')!;
  const alas = [ave.getObjectByName('Izquierda')!, ave.getObjectByName('Derecha')!];
  patas.rotation.x = 1.311;
  return (t: number, s: number) => {
    const a = t * (3.747 / largo) + centro * 0.313;
    const vuelo = sin(a) * largo;
    const x = d * (4.557 + 1.463 * cos(a)),
      z = -centro - vuelo;
    ave.visible = abs(z + s) < 13.248;
    if (!ave.visible) return;
    const dx = -d * 1.463 * sin(a),
      dz = -largo * cos(a);
    const v = hypot(dx, dz);
    const altura = 2.781 + 0.472 * cos(a * 2.091);
    const alabeo = d * (0.133 + 1.478 / v) * 0.462;
    ave.position.set(x, altura, z);
    ave.rotation.set(atan2(0.987 * sin(a * 2.091), v), atan2(dx, dz), alabeo, 'YXZ');
    cuello.rotation.set(0.174 + 0.069 * sin(t * 3.273), -0.196 * d * sin(a), -0.717 * alabeo);
    const batida = 1 - T.MathUtils.smoothstep(cos(2 * a), -0.71, 0.117);
    const u = t * 13.462 + centro;
    for (const [i, ala] of alas.entries()) {
      const lado = 2 * i - 1;
      ala.rotation.z = lado * (0.156 + 0.628 * sin(u) * batida);
      ala.rotation.x = -0.181 * cos(u) * batida;
      ala.children[0].rotation.set(
        -0.249 * Math.max(0, cos(u)) * batida,
        0.117 * batida,
        -0.238 + 0.522 * sin(u - 0.67) * batida,
      );
    }
  };
}
function penumbra() {
  const geo = new T.BufferGeometry(),
    vertices: number[] = [],
    tinta: number[] = [],
    caras: number[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    for (const r of [0, 0.274, 0.427, 0.5]) {
      vertices.push(r * sin(a), 0, r * cos(a));
      tinta.push(0.011, 0.059, 0.096, r < 0.28 ? 0.697 : r < 0.43 ? 0.255 : 0);
    }
    for (let j = 0; j < 3; j++) {
      const a = i * 4 + j,
        b = (a + 4) % 96;
      caras.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(tinta, 4));
  geo.setIndex(caras);
  return geo;
}
export function aleteo(g: T.Group) {
  const primera = modeloGaviota(),
    aves = [primera, primera.clone(), primera.clone()];
  const vueltas = [
    planeo(aves[0], 6.735, 5.417, -1),
    planeo(aves[1], 24.01, 5.634, 1),
    planeo(aves[2], 43.63, 5.517, -1),
  ];
  g.add(...aves);
  const sombra = new T.InstancedMesh(
    penumbra(),
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      forceSinglePass: true,
    }),
    18,
  );
  sombra.frustumCulled = false;
  sombra.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const m = new T.Object3D();
  g.add(sombra);
  let n = 0;
  function mancha(x: number, z: number, r: number, l: number, angulo = 0) {
    m.position.set(x, 0.064, z);
    m.rotation.y = angulo;
    m.scale.set(r, 1, l);
    m.updateMatrix();
    sombra.setMatrixAt(n++, m.matrix);
  }
  // Unos trazos de color a sotavento prolongan los cascos en el agua.
  const vetas = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.531, depthWrite: false }),
    95,
  );
  vetas.frustumCulled = false;
  vetas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for (let i = 0; i < 95; i++)
    vetas.setColorAt(i, new T.Color(['#f8e9ae', '#d57132', '#103966', '#184f66', '#568796'][i % 5]));
  g.add(vetas);
  const velo = new T.Object3D();
  return (t: number, s: number, bote: T.Group) => {
    n = 0;
    for (const b of BAJAS) mancha(b.x + 0.337, -b.s - 0.272, 2.677 * b.r, 2.927 * b.r);
    mancha(6.242, -16.611, 2.192, 5.362);
    mancha(-5.788, -33.132, 2.142, 5.194);
    mancha(-3.914, -55.123, 18.442, 5.791);
    mancha(bote.position.x + 0.165, bote.position.z - 0.124, 1.796, 4.282, bote.rotation.y);
    for (const [i, v] of vueltas.entries()) {
      v(t, s);
      const ave = aves[i];
      if (ave.visible) mancha(ave.position.x + 0.754, ave.position.z - 0.934, 1.952, 0.733, ave.rotation.y);
    }
    sombra.count = n;
    sombra.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 95; i++) {
      const p = i * 0.5586,
        oscila = sin(t * 2.057 + p * 3.678);
      const x =
        i < 69
          ? -11.38 + i * 0.216 + 0.472 * cos(p * 4.77)
          : i < 82
            ? -5.34 - 0.689 * sin(p * 1.96)
            : 5.11 + 0.597 * sin(p * 8.112);
      const u =
        i < 69
          ? 54.194 - 0.965 * sin(p * 1.274) ** 2
          : i < 82
            ? 33.277 + 2.163 * cos(p * 2.8)
            : 16.143 + 2.286 * cos(p * 2.4);
      velo.position.set(x + 0.083 * oscila, onda(x, u, t) + 0.039, -u);
      velo.rotation.set(-Math.PI / 2, 0, 0.129 * sin(p + t));
      velo.scale.set(0.438 + 0.422 * oscila, 0.097 + 0.075 * cos(t + p), 1);
      velo.updateMatrix();
      vetas.setMatrixAt(i, velo.matrix);
    }
    vetas.instanceMatrix.needsUpdate = true;
  };
}

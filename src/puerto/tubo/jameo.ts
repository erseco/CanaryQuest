import * as T from 'three';
import { cotaTubo, ejeTubo } from '../../sistemas/TuboGuinea';
import { tallerDePiezas } from '../piezas';
import { roca, semillaTubo } from './galeria';

const { sin, cos, PI } = Math;

export function jameo(escena: T.Scene) {
  const bosque = new T.Group(), { pieza, bola, reunir } = tallerDePiezas();
  const madera = new T.CylinderGeometry(0.371, 0.583, 1, 8);
  const frutos: T.Vector3[] = [];
  const azar = semillaTubo(89);
  const eje = new T.Vector3(0, 1, 0);
  const s = 27.137, pie = new T.Vector3(ejeTubo(s) - 0.508, cotaTubo(s), -s);
  const nudillo = pie.clone().add(new T.Vector3(0.153, 1.281, -0.027));
  const verde = ['#76a631', '#659432', '#c2d841', '#448349', '#a8be35'];
  function rama(a: T.Vector3, b: T.Vector3, r: number, tono: string) {
    const dir = b.clone().sub(a);
    const giro = new T.Quaternion().setFromUnitVectors(eje, dir.clone().normalize());
    const p = a.clone().lerp(b, 0.5);
    const geo = madera.clone().scale(r, dir.length() + r * 0.27, r).applyQuaternion(giro);
    pieza(tono, p.x, p.y, p.z, 1, 1, 1, geo);
  }
  function hojas(p: T.Vector3, r: number) {
    for (let k = 0; k < 8; k++) {
      const a = k * 2.393 + p.y, u = azar() * 0.204 + 0.093;
      const x = p.x + r * u * cos(a), z = p.z + r * u * sin(a);
      const y = p.y + (0.157 - k * 0.047) * r;
      const c = verde[(k + Math.floor(azar() * 2)) % verde.length];
      for (let i = -1; i <= 1; i++) {
        const d = a + i * 0.743;
        pieza(c, x + 0.111 * r * cos(d), y, z + 0.111 * r * sin(d),
          r * (i ? 0.376 : 0.533), r * 0.106, r * 0.235, bola, 0.236 + i * 0.278, -d, k * 0.173);
      }
    }
  }
  // El tronco retorcido se abre en una copa baja, justo bajo la luz.
  rama(pie, nudillo, 0.527, '#9d6d49');
  for (let i = 0; i < 10; i++) {
    const a = i * 2.397;
    const raiz = pie.clone().add(new T.Vector3(0.62 * cos(a), 0.03, 0.6 * sin(a)));
    rama(raiz, pie.clone().add(new T.Vector3(0, 0.357, 0)), 0.127, '#946448');
    const p = nudillo.clone().add(new T.Vector3(0.746 * cos(a), 0.64 + 0.688 * azar(), 0.952 * sin(a) - 0.031));
    rama(nudillo, p, 0.174, i % 2 ? '#855033' : '#9d6c48');
    for (const l of [-1, 1]) {
      const q = p.clone().add(new T.Vector3(0.692 * cos(a + l * 0.503),
        0.741 + 0.527 * azar(), 0.728 * sin(a + l * 0.503)));
      rama(p, q, 0.088, '#aa7950');
      hojas(q, 1.17);
    }
  }
  for (const [x, y, z] of [[-1.189, 2.382, 1.071], [0.09, 2.746, 1.31], [1.029, 1.891, 0.767]]) {
    const higo = pie.clone().add(new T.Vector3(x, y, z));
    const punta = higo.clone().add(new T.Vector3(0, 0.327, 0));
    const codo = nudillo.clone().lerp(punta, 0.554);
    codo.y += 0.227;
    rama(nudillo, codo, 0.159, '#a47146');
    rama(codo, punta, 0.096, '#9b6b48');
    rama(punta, higo, 0.049, '#90a823');
    hojas(punta, 0.746);
    pieza('#732556', higo.x, higo.y, higo.z, 0.262, 0.298, 0.262, new T.IcosahedronGeometry(0.5, 1));
    pieza('#a65466', higo.x, higo.y + 0.121, higo.z, 0.139, 0.151, 0.139, bola);
    pieza('#ffbc80', higo.x - 0.052, higo.y + 0.024, higo.z + 0.104, 0.037, 0.076, 0.036, bola);
    frutos.push(higo.clone().add(new T.Vector3(0, 0, 0.151)));
  }
  // Escalera de metal al fondo. La visita termina ante el árbol.
  for (let i = 0; i < 17; i++) {
    const x = 1.763 - i * 0.047, y = 0.101 + 0.217 * i, z = -25.387 - i * 0.238;
    pieza('#454b56', x, y, z, 1.139, 0.096, 0.292);
    pieza('#c59942', x, y + 0.016, z + 0.139, 1.125, 0.051, 0.027);
    for (const l of [-1, 1]) {
      if (!(i % 4)) pieza('#596273', x + l * 0.498, y + 0.425, z, 0.056, 0.918, 0.056);
      pieza('#889494', x + 0.505 * l, y + 0.896, z, 0.064, 0.072, 0.367, undefined, 0.739, 0.193);
    }
  }
  for (let i = 0; i < 36; i++) {
    const a = i * PI / 18;
    const p = roca(27.5 + 2.45 * sin(a), PI * (0.49 + 0.223 * cos(a)));
    if (i % 2) hojas(p, 0.827);
    pieza('#a97950', p.x, p.y + 0.124, p.z, 1.049, 0.717, 0.923, bola, 0.394, i);
  }
  reunir(bosque, false);
  escena.add(bosque);

  const forma = new T.CylinderGeometry(0.262, 0.868, 6.764, 16, 1, true);
  const material = new T.MeshBasicMaterial({
    color: '#fff3bb', opacity: 0.053, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  });
  const rayos = new T.Group();
  for (const [x, z, r] of [[-0.607, -26.488, 0.958], [0.325, -27.317, 0.521], [-1.4, -26.164, 0.339]]) {
    const m = new T.Mesh(forma, material);
    m.position.set(x, 2.967, z);
    m.rotation.z = -0.242;
    m.scale.set(r, 1, r);
    rayos.add(m);
  }
  const polvo = new T.InstancedMesh(new T.IcosahedronGeometry(0.014), new T.MeshBasicMaterial({ color: '#fff8c4' }), 43);
  const matriz = new T.Matrix4();
  polvo.frustumCulled = false;
  rayos.add(polvo);
  escena.add(rayos);
  function actualizar(t: number, s: number) {
    bosque.visible = s > 4;
    rayos.visible = s > 15;
    if (!rayos.visible) return;
    for (let i = 0; i < polvo.count; i++) {
      const y = (i * 3.662 + 0.087 * t) % 4.12;
      const x = -1.019 + 0.905 * sin(i * 0.827) + 0.165 * sin(t * 0.7 + i) + 0.196 * y;
      matriz.makeTranslation(x, y + 0.376, -26.36 + 0.408 * sin(i * 1.37 + 0.237 * t));
      polvo.setMatrixAt(i, matriz);
    }
    polvo.instanceMatrix.needsUpdate = true;
  }
  return { frutos, actualizar };
}

import * as T from 'three';
import { BAJAS, type LanchaCaletera } from '../../../sistemas/LanchaCaletera';
import type { TallerSalon } from '../../pena/madera';
const { sin, cos, min, hypot, sqrt, PI } = Math;
const fase = (x: number, s: number, t: number) => 0.586 * x + 1.223 * s + 2.446 * t;
const brisa = (x: number, s: number, t: number) => 2.168 * x - 0.773 * s + 1.829 * t;
export function onda(x: number, s: number, t: number) {
  return 0.061 * sin(fase(x, s, t)) + 0.036 * cos(brisa(x, s, t));
}
export function aFlote(g: T.Group, x: number, s: number, t: number, amplitud = 1, rumbo = 0) {
  g.position.set(x, amplitud * onda(x, s, t), -s);
  g.rotation.set(
    amplitud * (onda(x, s + 0.5, t) - onda(x, s - 0.5, t)),
    rumbo,
    amplitud * (onda(x + 0.5, s, t) - onda(x - 0.5, s, t)),
    'YXZ',
  );
}

function superficie(padre: T.Group) {
  // Se conserva una retícula fija. El azul de los fondos y el cambio
  // de color al pie de las bajas no se desplazan con las olas.
  const ancho = 76,
    fondo = 114;
  const g = new T.PlaneGeometry(ancho, fondo, 88, 144).rotateX(-PI / 2).translate(0, 0, -29);
  const a = g.getAttribute('position') as T.BufferAttribute;
  a.setUsage(T.DynamicDrawUsage);
  const luz = new T.Color('#168fae'),
    costa = new T.Color('#54dabb');
  const hondo = new T.Color('#114079'),
    col = new T.Color();
  const c = new T.BufferAttribute(new Float32Array(a.count * 3), 3);
  g.setAttribute('color', c);
  const aa = new Float32Array(a.count),
    bb = new Float32Array(a.count);
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      s = -a.getZ(i);
    const v = 0.12 * sin(x * 0.979 + s * 0.361) + 0.059 * cos(s * 2.7 + x * 0.213) + 0.039 * sin(x * 3.189);
    let dist = min((s + 2) * 0.559, 10.451 - Math.abs(x) + 0.496 * sin(s * 1.164));
    for (const b of BAJAS) dist = min(dist, hypot(x - b.x, s - b.s) - b.r);
    const playa = 1 - T.MathUtils.smoothstep(dist + v * 2.26, 0.322, 3.519);
    const azul = T.MathUtils.clamp(s * 0.0147 + v, 0, 1);
    col
      .copy(luz)
      .lerp(hondo, azul)
      .lerp(costa, 0.791 * playa)
      .multiplyScalar(1 + v);
    c.setXYZ(i, col.r, col.g, col.b);
    aa[i] = fase(x, s, 0);
    bb[i] = brisa(x, s, 0);
  }
  const m = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.378, metalness: 0.061, flatShading: true }),
  );
  padre.add(m);
  return (t: number) => {
    for (let i = 0; i < a.count; i++) a.setY(i, 0.061 * sin(aa[i] + 2.446 * t) + 0.036 * cos(bb[i] + 1.829 * t));
    a.needsUpdate = true;
  };
}
function lentejuelas(o: TallerSalon, g: T.Group) {
  const puntos = Array.from({ length: 816 }, () => ({
    x: o.azar() * 31 - 15.5,
    s: o.azar() * 72 - 5,
    r: 0.088 + o.azar() * 0.553,
    f: o.azar() * 2 * PI,
  }));
  const chispa = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    puntos.length,
  );
  chispa.frustumCulled = false;
  chispa.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const m = new T.Object3D();
  const colores = puntos.map(
    (_, i) => new T.Color(i % 9 === 1 ? '#fff5b9' : i % 3 === 0 ? '#84e7ee' : i % 2 ? '#26a9ca' : '#549cbc'),
  );
  chispa.setColorAt(0, colores[0]);
  g.add(chispa);
  return (t: number, s0: number) => {
    let n = 0;
    for (let i = 0; i < puntos.length; i++) {
      const p = puntos[i];
      if (Math.abs(p.s - s0) > 26) continue;
      const k = sin(p.f + t * 2.377);
      const x = p.x + 0.127 * k,
        s = p.s + 0.227 * cos(p.f + t * 1.447),
        r = p.r * (0.623 + 0.477 * k);
      m.rotation.set(-PI / 2, 0.016, 0.281 * sin(p.f + t * 0.422));
      m.position.set(x, onda(x, s, t) + 0.025, -s);
      m.scale.set(r, 0.021 + 0.057 * r, 1);
      m.updateMatrix();
      chispa.setColorAt(n, colores[i]);
      chispa.setMatrixAt(n++, m.matrix);
    }
    chispa.count = n;
    chispa.instanceMatrix.needsUpdate = true;
    chispa.instanceColor!.needsUpdate = true;
  };
}
export function espuma(o: TallerSalon, g: T.Group) {
  const mar = superficie(g),
    destellos = lentejuelas(o, g);
  const agua = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 0),
    new T.MeshBasicMaterial({ color: '#c6fff7' }),
    420,
  );
  agua.frustumCulled = false;
  agua.instanceMatrix.setUsage(T.DynamicDrawUsage);
  g.add(agua);
  const m = new T.Object3D();
  let n = 0;
  function gota(x: number, s: number, t: number, d: number, h = 0, ancho = 1) {
    m.position.set(x, onda(x, s, t) + 0.056 + h, -s);
    m.scale.set(d * ancho, d * 0.385, d);
    m.updateMatrix();
    agua.setMatrixAt(n++, m.matrix);
  }
  const cola = Array.from({ length: 36 }, () => ({ x: 0, s: 0, a: 0, t: -8 }));
  let reloj = -1,
    indice = 0;
  function pintar(j: LanchaCaletera, t: number, barca: T.Group, extremos: T.Vector3[]) {
    mar(t);
    destellos(t, j.s);
    n = 0;
    for (const b of BAJAS) {
      if (Math.abs(b.s - j.s) > 17) continue;
      for (let k = 0; k < 32; k++) {
        const a = 0.19635 * k + 0.15 * sin(t * 0.534 + k);
        const r = b.r + 0.193 + 0.137 * sin(a * 3 + 2.316 * t);
        const x = b.x + r * cos(a),
          s = b.s + r * sin(a);
        gota(x, s, t, 0.101 + 0.083 * sin(k * 2.531 + t * 4.631), 0, 1.235);
      }
    }
    if (!j.reducido) {
      if (j.s + 1 < cola[indice].s || j.fase === 'muelle') for (const q of cola) q.t = -8;
      if (j.t - reloj > 0.054 && hypot(j.vx, j.avance) > 0.346) {
        reloj = j.t;
        indice = (indice + 1) % cola.length;
        const q = cola[indice];
        q.x = j.x;
        q.s = j.s;
        q.a = j.rumbo;
        q.t = j.t;
      }
      for (const q of cola) {
        const edad = j.t - q.t;
        if (edad >= 1.914) continue;
        for (const d of [-1, 1]) {
          const x = q.x - 0.954 * sin(q.a) + d * (0.371 + 0.643 * edad);
          const s = q.s - 0.954 * cos(q.a) + 0.087 * sin(7.71 * edad + d);
          gota(x, s, t, 0.203 * (1 - edad / 1.914), 0, 1.441);
        }
      }
      barca.updateWorldMatrix(true, false);
      for (const [i, p] of extremos.entries()) {
        m.position.copy(p).applyMatrix4(barca.matrixWorld);
        const { x, y, z } = m.position;
        if (y - onda(x, -z, t) > 0.088) continue;
        for (let k = 0; k < 14; k++) {
          const u = (t * 2.714 + k / 14) % 1,
            r = 0.412 * sqrt(u);
          gota(x + r * cos(k * 2.329 + i), -z + r * sin(k * 0.914), t, 0.097 * (1 - u), 0.326 * sin(PI * u));
        }
      }
    }
    agua.count = n;
    agua.instanceMatrix.needsUpdate = true;
  }
  return pintar;
}

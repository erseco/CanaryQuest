import * as T from 'three';
import type { Remolque } from '../../sistemas/Remolque';
import { tallerDePiezas } from '../piezas';
const { PI, sin, cos, hypot } = Math;

export function boyas(grupo: T.Group) {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const boya = new T.Group(),
    flecha = new T.Group(),
    gancho = new T.Group();
  const acierto = new T.Group();
  const corona = new T.TorusGeometry(0.672, 0.034, 6, 48);
  pieza('#fff3bc', 0, 0, 0, 1, 1, 1, corona, PI / 2);
  corona.dispose();
  for (let i = 0; i < 12; i++) {
    const a = (2 * PI * i) / 12;
    pieza(i % 3 ? '#fb762d' : '#cc392b', 0.671 * sin(a), 0.009, 0.671 * cos(a), 0.192, 0.101, 0.105, bola, 0, a);
    if (!(i % 3)) {
      pieza('#ffbc33', 0.671 * sin(a), 0.074, 0.671 * cos(a), 0.126, 0.165, 0.126, bola);
      pieza('#fff7dc', 0.671 * sin(a), 0.119, 0.671 * cos(a), 0.109, 0.047, 0.108);
    }
  }
  reunir(boya, false);
  for (const s of [-1, 1]) {
    pieza('#9d4713', s * 0.095, 0.014, 0, 0.341, 0.17, 0.07, cubo, 0, 0, s * 0.724);
    pieza('#ffed86', s * 0.095, 0.052, 0.045, 0.276, 0.106, 0.045, cubo, 0, 0, s * 0.724);
    pieza('#ff8721', s * 0.074, 0.184, 0.023, 0.274, 0.087, 0.047, cubo, 0, 0, s * 0.724);
  }
  reunir(flecha, false);
  const anzuelo = new T.TorusGeometry(0.471, 0.018, 5, 36);
  pieza('#faf197', 0, 0, 0, 1, 1, 1, anzuelo, PI / 2);
  anzuelo.dispose();
  reunir(gancho, false);
  for (let i = 0; i < 11; i++) {
    const a = (2 * PI * i) / 11;
    pieza(i % 2 ? '#fff5b4' : '#ffd051', 0.66 * sin(a), 0.074, 0.66 * cos(a), 0.071, 0.068, 0.168, bola, 0, a);
  }
  reunir(acierto, false);
  grupo.add(boya, flecha, gancho, acierto);
  let ultima = -1,
    t0 = 0;
  function marcar(j: Remolque, y: number, t: number, quieto: boolean, camara: T.Camera) {
    const e = j.piscina.escala,
      [x, z] = j.objetivo;
    if (ultima !== j.marca) {
      if (ultima >= 0 && j.remolcando) {
        const prev = j.aro > 0 ? j.piscina.aros[j.aro - 1] : j.piscina.bote;
        acierto.position.set(prev[0], y + 0.042, prev[1]);
        t0 = t;
      } else t0 = -2;
      ultima = j.marca;
    }
    const dt = t - t0;
    acierto.visible = !quieto && dt >= 0 && dt < 0.55;
    acierto.scale.setScalar(e * (0.36 + 1.23 * Math.min(0.55, dt)));
    acierto.position.y = y + 0.057 + 0.346 * sin((PI * Math.min(0.55, dt)) / 0.55);
    boya.visible = j.remolcando;
    gancho.visible = !j.remolcando;
    boya.position.set(x, y + 0.037 + 0.012 * cos(2 * t), z);
    boya.rotation.y = t * 0.121;
    boya.scale.setScalar(e);
    gancho.position.set(x, y + 0.033, z);
    gancho.scale.setScalar(e * (1 + 0.07 * sin(5.1 * t)));
    flecha.visible = !j.atracado;
    flecha.position.set(x, y + 0.115, z);
    flecha.quaternion.copy(camara.quaternion);
    flecha.translateY(e * ((j.remolcando ? 0.922 : 0.644) + 0.048 * sin(5.771 * t)));
    flecha.scale.setScalar(e);
  }
  return { marcar, flecha };
}

/** El seno del cabo descansa en el agua. Al tirar se endereza y se
 * levanta desde el cinturón del nadador hasta la proa. */
export function cabo(grupo: T.Group) {
  const n = 14;
  const hilo = new T.InstancedMesh(new T.CylinderGeometry(0.019, 0.019, 1, 6), new T.MeshStandardMaterial({ roughness: 0.7 }), n);
  const o = new T.Object3D(),
    arriba = new T.Vector3(0, 1, 0),
    a = new T.Vector3(),
    b = new T.Vector3(),
    d = new T.Vector3();
  for (let i = 0; i < n; i++) hilo.setColorAt(i, new T.Color(i % 3 ? '#ffe89c' : '#d28832'));
  hilo.instanceMatrix.setUsage(T.DynamicDrawUsage);
  hilo.frustumCulled = false;
  grupo.add(hilo);
  return (j: Remolque, y: number, pecho: T.Vector3) => {
    hilo.visible = j.remolcando;
    if (!hilo.visible) return;
    const p = j.nadador,
      m = j.barco,
      e = j.piscina.escala;
    const longitud = hypot(m.x - p.x, m.z - p.z);
    const seno = Math.max(0, j.piscina.largo * e - longitud) * (0.36 - 0.32 * Math.min(1, j.tiron * 3));
    const dx = pecho.x - 0.061 * e * sin(p.giro),
      dz = pecho.z - 0.061 * e * cos(p.giro);
    const bx = m.x + e * (0.235 + j.tramo * 0.038) * sin(m.giro),
      bz = m.z + e * (0.235 + j.tramo * 0.038) * cos(m.giro);
    a.set(dx, y + 0.046 * e, dz);
    for (let i = 0; i < n; i++) {
      const u = (i + 1) / n,
        q = sin(PI * u);
      const flex = q * seno;
      b.set(
        dx + (bx - dx) * u + flex * cos(m.giro),
        y + e * (0.046 + 0.079 * u - 0.051 * q),
        dz + (bz - dz) * u - flex * sin(m.giro),
      );
      o.position.lerpVectors(a, b, 0.5);
      d.subVectors(b, a);
      o.scale.set(e, d.length() + 0.01, e);
      o.quaternion.setFromUnitVectors(arriba, d.normalize());
      o.updateMatrix();
      hilo.setMatrixAt(i, o.matrix);
      a.copy(b);
    }
    hilo.instanceMatrix.needsUpdate = true;
  };
}

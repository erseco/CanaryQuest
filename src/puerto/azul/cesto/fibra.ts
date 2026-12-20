import * as T from 'three';
const { PI, cos, sin } = Math;
const N = 8;
const coseno = Array.from({ length: N }, (_, i) => cos((2 * PI * i) / N));
const seno = Array.from({ length: N }, (_, i) => sin((2 * PI * i) / N));
type Recorrido = (p: T.Vector3, t: number) => void;

/** Un solo buffer para todas las varas. Una sección elíptica permite estrechar
 * el mimbre y aplanar la caña sin deformar la iluminación de los cantos. */
export function fibras(grupo: T.Group) {
  const maximo = 4608 * N;
  const buffer = () => new T.BufferAttribute(new Float32Array(maximo * 3), 3).setUsage(T.DynamicDrawUsage);
  const pos = buffer(),
    normal = buffer(),
    color = buffer();
  const indices = new T.BufferAttribute(new Uint16Array(maximo * 6), 1).setUsage(T.DynamicDrawUsage);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', pos);
  geo.setAttribute('normal', normal);
  geo.setAttribute('color', color);
  geo.setIndex(indices);
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.694 }));
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  grupo.add(m);
  const puntos = Array.from({ length: 321 }, () => new T.Vector3());
  const tono = new T.Color(),
    d = new T.Vector3(),
    v = new T.Vector3(),
    u = new T.Vector3(),
    r = new T.Vector3();
  const ejes = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)];
  let n = 0,
    f = 0;
  function cara(i: number, j: number, k: number) {
    indices.array[f++] = i;
    indices.array[f++] = j;
    indices.array[f++] = k;
  }

  function hebra(tinte: string, eje: 0 | 1 | 2, ancho: number, radio: number, anillos: number, recorrido: Recorrido) {
    const segmentos = Math.max(2, Math.ceil(anillos));
    for (let i = 0; i <= segmentos; i++) recorrido(puntos[i], i / segmentos);
    const primero = n;
    tono.set(tinte);
    for (let i = 0; i <= segmentos; i++) {
      const p = puntos[i];
      d.subVectors(puntos[Math.min(i + 1, segmentos)], puntos[Math.max(0, i - 1)]).normalize();
      v.crossVectors(d, ejes[eje]).normalize();
      u.crossVectors(v, d);
      const luz = 1 + 0.069 * sin(i * 0.81) + 0.026 * cos(i * 2.347);
      for (let j = 0; j < N; j++, n++) {
        const a = coseno[j],
          b = seno[j];
        r.copy(p)
          .addScaledVector(u, a * ancho)
          .addScaledVector(v, b * radio);
        pos.setXYZ(n, r.x, r.y, r.z);
        r.copy(u)
          .multiplyScalar(a * radio)
          .addScaledVector(v, b * ancho)
          .normalize();
        normal.setXYZ(n, r.x, r.y, r.z);
        const k = (j === 1 ? 0.841 : j === 5 ? 0.925 : 1) * luz;
        color.setXYZ(n, k * tono.r, k * tono.g, k * tono.b);
        if (!i) continue;
        const otro = j === N - 1 ? n - j : n + 1;
        cara(n - N, otro - N, n);
        cara(n, otro - N, otro);
      }
    }
    const ultimo = n - N;
    for (let i = 1; i < N - 1; i++) {
      cara(primero, primero + i + 1, primero + i);
      cara(ultimo, ultimo + i, ultimo + i + 1);
    }
  }
  function subir() {
    geo.setDrawRange(0, f);
    for (const a of [pos, normal, color, indices]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, a === indices ? f : n * 3);
      a.needsUpdate = true;
    }
    n = f = 0;
  }
  return { hebra, subir };
}

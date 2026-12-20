import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
const { min, max, cos, sin, hypot } = Math;

/** Lajas irregulares en el suelo y piedra más apaisada en los muros.
 * Distancia a las bisectrices de las piedras vecinas para recortar las
 * juntas. La misma semilla se repite al otro lado de cada borde. */
export function canteria(azar: () => number, oscura = false) {
  const b = document.createElement('canvas');
  const ancho = (b.width = b.height = 512),
    c = b.getContext('2d')!;
  c.fillStyle = oscura ? '#262128' : '#756c67';
  c.fillRect(0, 0, ancho, ancho);
  const gris = oscura
    ? ['#554744', '#584c49', '#403b3b', '#71625a', '#594a42', '#4d4547', '#847463']
    : ['#c8bda8', '#b9ac9c', '#c6b7a3', '#b7ab9f', '#cdc6b9', '#d0bfa6', '#b6a398'];
  const n = oscura ? 10 : 12,
    s = ancho / n;
  const sitios = Array.from({ length: n * n }, () => [azar() * 0.874, azar() * 0.91, Math.floor(azar() * gris.length)]);
  function centro(i: number, j: number) {
    const [u, v, k] = sitios[((j + n) % n) * n + ((i + n) % n)];
    return [(i + u + 0.47 * (j % 2 !== 0 ? 1 : 0)) * s, (j + v) * s, k];
  }
  for (let i = -2; i <= n; i++)
    for (let j = -1; j <= n; j++) {
      const [x, z, k] = centro(i, j);
      let contorno = [
        [-s, -s],
        [s, -s],
        [s, s],
        [-s, s],
      ];
      for (let a = -2; a <= 2; a++)
        for (let d = -2; d <= 2; d++) {
          if (a === 0 && d === 0) continue;
          const [u, v] = centro(i + a, j + d),
            dx = u - x,
            dz = v - z;
          const limite = (dx * dx + dz * dz) / 2;
          if (limite > 4 * s * s) continue;
          const recorte: number[][] = [];
          let p = contorno[contorno.length - 1],
            r = p[0] * dx + p[1] * dz - limite;
          for (const q of contorno) {
            const t = q[0] * dx + q[1] * dz - limite;
            if (r < 0 !== t < 0)
              recorte.push([p[0] + ((q[0] - p[0]) * r) / (r - t), p[1] + ((q[1] - p[1]) * r) / (r - t)]);
            if (t < 0) recorte.push(q);
            p = q;
            r = t;
          }
          contorno = recorte;
        }
      const encoger = oscura ? 0.957 : 0.975;
      c.beginPath();
      for (const [u, v] of contorno) c.lineTo(x + u * encoger, z + v * encoger);
      c.closePath();
      c.fillStyle = gris[k];
      c.fill();
      c.strokeStyle = oscura ? '#c3aea249' : '#ffedd586';
      c.lineJoin = 'round';
      c.lineWidth = 1.27;
      c.stroke();
    }
  // Motas de picón y pequeñas colonias de líquenes.
  for (let i = 0; i < 7800; i++) {
    c.fillStyle = i % 3 ? '#1e193116' : '#ffe6c129';
    c.fillRect(azar() * ancho, azar() * ancho, 1 + 2 * azar(), 1.37);
  }
  if (oscura)
    for (let i = 0; i < 55; i++) {
      const x = azar() * ancho,
        z = azar() * ancho;
      c.fillStyle = i % 4 ? '#ebdcb993' : '#f79938c8';
      for (let k = 0; k < 8; k++) {
        c.beginPath();
        c.arc(x + azar() * 7, z + azar() * 9, azar() * 2.13, 0, Math.PI * 2);
        c.fill();
      }
    }
  const map = new T.CanvasTexture(b);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

/** Agrupar los muros en un solo envío. La veta sigue el giro de cada
 * paño. La tapa irregular sobresale de la base de mampostería. */
export function paredones(o: Obras) {
  const { azar, escena } = o.t;
  const mapa = canteria(azar, true);
  const vertices: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const cristales: number[] = [],
    caras: number[] = [];
  function cara(p: number[], q: number[], r: number[], s: number[], w: number, h: number) {
    const k = vertices.length / 3;
    vertices.push(...p, ...q, ...r, ...s);
    uv.push(0, 0, w / 3.65, 0, w / 3.65, h / 2.42, 0, h / 2.42);
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  /** Cada extremo da x, altura al pie, z. La base penetra en el
   * talud incluso en el lado bajo de un bancal. */
  function muro(p: number[], q: number[], h = 0.527, fondo = 0.437, vidrio = false, base = 0.692) {
    const [x, y, z] = p,
      [a, b, d] = q,
      dx = a - x,
      dz = d - z,
      dy = b - y;
    const w = hypot(dx, dz),
      nx = -dz / w,
      nz = dx / w;
    const punto = (u: number, v: number, l = 0) => [x + dx * u + nx * l, y + dy * u + v, z + dz * u + nz * l];
    const radio = fondo * 0.5;
    for (const r of [-radio, radio]) {
      cara(punto(0, -base, r), punto(1, -base, r), punto(1, h, r), punto(0, h, r), w, h + base);
    }
    for (const u of [0, 1])
      cara(punto(u, -base, -radio), punto(u, -base, radio), punto(u, h, radio), punto(u, h, -radio), fondo, h + base);
    cara(punto(0, h, -radio), punto(1, h, -radio), punto(1, h, radio), punto(0, h, radio), w, fondo);
    const n = Math.ceil(w / 0.492);
    if (fondo < 0.68)
      for (let k = 0; k < n; k++) {
        const [px, py, pz] = punto((k + 0.5) / n, h - 0.017);
        o.t.pieza(
          o.t.formas.esfera,
          azar() > 0.5 ? '#60504a' : '#473f3f',
          px,
          py,
          pz,
          (w / n) * (0.62 + azar() * 0.16),
          0.081 + 0.058 * azar(),
          radio * 1.21,
          0.11,
          -Math.atan2(dz, dx),
          dy / w,
        );
      }
    if (!vidrio) return;
    const marcos = Math.ceil(w / 1.716);
    for (let i = 0; i <= marcos; i++) {
      const u = i / marcos;
      const [px, py, pz] = punto(u, h + 0.417);
      o.bloque('#874324', px, py, pz, 0.106, 0.875, 0.106);
      o.bloque('#452c26', px, py - 0.262, pz, 0.136, 0.107, 0.136);
    }
    const k = cristales.length / 3;
    cristales.push(...punto(0, h + 0.103), ...punto(1, h + 0.103), ...punto(1, h + 0.802), ...punto(0, h + 0.802));
    caras.push(k, k + 1, k + 2, k, k + 2, k + 3);
    const u = punto(0.5, h + 0.853);
    const espacio = Math.hypot(w, dy);
    o.t.pieza(
      o.t.formas.caja,
      '#ae5c26',
      u[0],
      u[1],
      u[2],
      espacio + 0.09,
      0.121,
      0.147,
      0,
      -Math.atan2(dz, dx),
      Math.atan2(dy, w),
    );
    o.barra('#efae63', punto(0, h + 0.913), punto(1, h + 0.913), 0.045);
    o.barra('#ddf2eb', punto(0, h + 0.181), punto(1, h + 0.181), 0.028);
  }
  function cerrar() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({ map: mapa, side: T.DoubleSide, roughness: 0.966 });
    o.recortables.push(m);
    const muro = new T.Mesh(g, m);
    muro.castShadow = muro.receiveShadow = true;
    escena.add(muro);
    if (!caras.length) return;
    const v = new T.BufferGeometry();
    v.setAttribute('position', new T.Float32BufferAttribute(cristales, 3));
    v.setIndex(caras);
    v.computeVertexNormals();
    const vidrio = new T.MeshStandardMaterial({
      transparent: true,
      opacity: 0.163,
      color: '#91dadb',
      side: T.DoubleSide,
      depthWrite: false,
      roughness: 0.254,
    });
    vidrio.forceSinglePass = true;
    o.recortables.push(vidrio);
    escena.add(new T.Mesh(v, vidrio));
  }
  function arco(x: number, y: number, z: number, r: number, a: number, b: number, h: number, fondo: number) {
    const n = max(3, Math.ceil(min(22, r * 1.47) * (b - a) * 0.53));
    const punto = (t: number) => [x + r * cos(t), y, z + r * sin(t)];
    for (let i = 0; i < n; i++) muro(punto(a + ((b - a) * i) / n), punto(a + ((b - a) * (i + 1)) / n), h, fondo);
  }
  return { muro, arco, cerrar, mapa };
}
export type Muros = ReturnType<typeof paredones>;

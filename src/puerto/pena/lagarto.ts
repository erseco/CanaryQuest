import * as T from 'three';
import { grupo, type TallerSalon } from './madera';

const cobalto = '#194557',
  verde = '#1b8884',
  teja = '#d45426',
  amarillo = '#ffc340';
/** Relieve propio de cerámica. Las teselas se orientan según la
 * tangente de la cola y cada pata deja cinco dedos sobre la cal. */
export function lagarto(o: TallerSalon, padre: T.Group) {
  const fondo = grupo(padre, -1.936, 4.531, 0.503);
  fondo.rotation.y = Math.PI / 2;
  const { p, bola, taza, rama, viga } = o;
  function azulejo(c: string, x: number, y: number, d: number, h: number, z: number, giro: number, grueso = 0.076) {
    p(c, x, y, z, d, h, grueso, taza, 0, 0, giro);
  }
  for (const s of [-1, 1])
    for (const a of [-1, 1]) {
      const p0 = [0.369 * a - 0.014, 0.132 * s, 0.079];
      const p1 = [0.477 * a - 0.012, 0.323 * s, 0.061];
      const p2 = [0.738 * a - 0.063, 0.279 * s, 0.052];
      viga(cobalto, p0, p1, 0.124, 0.104, rama);
      viga(verde, p1, p2, 0.098, 0.083, rama);
      azulejo(teja, p1[0], p1[1], 0.126, 0.133, 0.097, s * 0.21);
      azulejo(amarillo, p2[0], p2[1], 0.124, 0.122, 0.092, a * 0.5);
      for (let i = 0; i < 5; i++) {
        const u = (i - 2) * 0.516;
        const x = p2[0] + a * Math.sin(u) * 0.115,
          y = p2[1] + s * Math.cos(u) * (0.145 + 0.041 * Math.cos(u));
        viga(cobalto, p2, [x, y, 0.042], 0.027, 0.023, rama);
        p(i % 2 ? verde : teja, x, y, 0.048, 0.045, 0.045, 0.043, bola);
      }
    }
  const curva = new T.CatmullRomCurve3([
    new T.Vector3(-0.337, 0, 0),
    new T.Vector3(-0.682, -0.041, 0),
    new T.Vector3(-1.014, 0.236, 0),
    new T.Vector3(-1.326, 0.154, 0),
    new T.Vector3(-1.248, -0.217, 0),
    new T.Vector3(-1.012, -0.384, 0),
    new T.Vector3(-1.049, -0.544, 0),
  ]);
  let anterior = curva.getPoint(0);
  for (let i = 1; i <= 27; i++) {
    const v = i / 27,
      q = curva.getPoint(v);
    const giro = Math.atan2(q.y - anterior.y, q.x - anterior.x);
    const d = q.distanceTo(anterior),
      r = 0.223 - 0.188 * v;
    const x = (q.x + anterior.x) / 2,
      y = (q.y + anterior.y) / 2;
    azulejo(cobalto, x, y, d * 1.714, r, 0.048, giro);
    azulejo([teja, verde, amarillo, verde][i % 4], x, y, d * 0.889, r * 0.831, 0.089, giro, 0.031);
    anterior = q;
  }
  azulejo(cobalto, 0.093, 0.017, 1.176, 0.494, 0.103, 0.071, 0.188);
  azulejo(verde, 0.086, 0.038, 1.063, 0.417, 0.141, 0.075, 0.15);
  for (let j = 0; j < 7; j++) {
    const u = j / 6,
      x = -0.347 + 0.851 * u;
    const r = 0.079 + 0.079 * Math.sin(u * Math.PI);
    p(j % 2 ? '#f8882f' : '#eec951', x, 0.027 + 0.045 * u, 0.229, 0.093, r, 0.046, bola, 0, 0, -0.256);
    for (const s of [-1, 1]) {
      const y = 0.019 + 0.052 * u + s * r * 0.914;
      azulejo(s > 0 ? '#84ceb5' : '#de512e', x, y, 0.092, 0.073, 0.207, 0.19 * s, 0.057);
      azulejo(s > 0 ? cobalto : '#ffe769', x, y, 0.044, 0.035, 0.244, 0, 0.022);
    }
  }
  azulejo(cobalto, 0.741, 0.079, 0.519, 0.334, 0.125, 0.11, 0.203);
  azulejo('#3b9c68', 0.758, 0.088, 0.479, 0.259, 0.166, 0.11, 0.161);
  for (const s of [-1, 1]) {
    azulejo(amarillo, 0.759, 0.093 + s * 0.112, 0.087, 0.086, 0.213, 0.066, 0.103);
    azulejo('#132f3d', 0.768, 0.099 + s * 0.114, 0.043, 0.045, 0.268, 0, 0.035);
  }
  viga(teja, [0.966, 0.109, 0.124], [1.113, 0.13, 0.087], 0.023, 0.024);
  for (const s of [-1, 1]) viga(teja, [1.11, 0.13, 0.087], [1.171, 0.143 + s * 0.034, 0.074], 0.012);
  const arte = o.unir(fondo);
  arte.material = arte.material.clone();
  arte.material.roughness = 0.298;
  return fondo;
}

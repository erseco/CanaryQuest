import * as T from 'three';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { PISOS, EJES, TAJOS, GIRO, RAMPA, ZANJA, suave, desvio, girar } from '../../../sistemas/PasosDeSal';
import { grupo, cal, nogal, caoba, junco } from '../../pena/madera';
import { type Salero, coral, laton, verde, basalto } from './rocas';
const { PI, sin, cos, hypot } = Math;
const eje = EJES.map(x => x + GIRO);
const z = -ZANJA,
  y = PISOS[2];
const curva = (lado: number, k: number) => (lado === 0 ? 0 : lado === 2 || k === 1 ? -PI : -PI / 2);
// Una compuerta de tres salidas y otra de dos. La flecha se mueve
// al mismo tiempo que el tapón y el agua sigue el canal que queda libre.
function rueda(o: Salero, g: T.Group, k: number) {
  const { p, cilindro, taza, aro, canto, unir } = o;
  const x = eje[k],
    base = grupo(g, x, y, z);
  base.scale.setScalar(0.87);
  base.name = 'Compuerta ' + (k + 1);
  p(basalto, 0, 0.041, 0, 1.016, 0.611, 1.016, cilindro);
  p(laton, 0, 0.228, 0, 1.035, 0.151, 1.035, cilindro);
  p(caoba, 0, 0.362, 0, 1.114, 0.187, 1.114, cilindro);
  p(verde, 0, 0.411, 0, 1.098, 0.091, 1.098, cilindro);
  p(junco, 0, 0.463, 0, 1.069, 1.069, 1.069, aro, PI / 2);
  for (const a of k ? [0, PI] : [0, PI * 0.5, PI]) {
    p(caoba, 0.612 * sin(a), 0.367, -0.612 * cos(a), 0.249, 0.199, 0.277, canto);
    p('#fbad42', 0.622 * sin(a), 0.471, -0.622 * cos(a), 0.159, 0.151, 0.146, taza);
  }
  unir(base);
  const tapa = grupo(base, 0, 0.48);
  p(coral, 0, 0.038, 0, 0.952, 0.121, 0.952, cilindro);
  p('#702a24', 0, 0.119, 0, 0.207, 0.049, 0.677, canto);
  p(cal, 0, 0.146, 0, 0.146, 0.039, 0.614, canto);
  for (const d of [-1, 1]) {
    p(cal, d * 0.141, 0.153, -0.211, 0.426, 0.053, 0.133, canto, 0, -d * 0.744);
    p(nogal, d * 0.499, 0.019, 0, 0.165, 0.141, 0.184, taza);
  }
  unir(tapa);
  return (j: AguaQueSube) => {
    const anterior = curva(j.llaves[k], k);
    const siguiente = curva(girar(j.llaves, k)[k], k);
    const r = siguiente - anterior > PI ? siguiente - 2 * PI : siguiente;
    tapa.rotation.y = anterior + (r - anterior) * (j.fase === 'llave' && j.activo === k ? suave(j.u) : 0);
  };
}
export function repartidor(o: Salero, g: T.Group) {
  const { p, unir } = o;
  const ruedas = [rueda(o, g, 0), rueda(o, g, 1)];
  type Tramo = { x: number; z: number; y: number; u: number; v: number; h: number; destino: number; n: number };
  const canales: Tramo[] = [];
  function tramo(x: number, a: number, u: number, b: number, h: number, l: number, destino: number) {
    const n = hypot(u - x, b - a);
    const vertical = x === u;
    const dx = vertical ? 1 : 0,
      dz = 1 - dx;
    const w = vertical ? 0.133 : n + 0.067,
      d = vertical ? n + 0.067 : 0.133;
    p('#53332c', (x + u) / 2, h - 0.082, (a + b) / 2, w + 0.237, 0.107, d + 0.237);
    for (const lado of [-1, 1])
      p(
        '#b4522a',
        (x + u) / 2 + dx * 0.166 * lado,
        h - 0.011,
        (a + b) / 2 + dz * 0.166 * lado,
        w - dx * 0.053,
        0.114,
        d - dz * 0.053,
      );
    canales.push({ x, y: h, z: a, u, v: b, h: l, destino, n });
  }
  tramo(RAMPA - 0.833, z, eje[0], z, y + 0.013, y + 0.009, -2);
  tramo(eje[0], z, eje[1], z, y - 0.022, y - 0.043, -1);
  for (const q of TAJOS) {
    const x = eje[q.id >> 1];
    tramo(x, z, x, q.z, y - 0.032, y - 0.059, q.id);
    tramo(x, q.z, q.x - 0.746, q.z, y - 0.082, y - 0.104, q.id);
  }
  unir(g);
  const maximo = canales.reduce((n, a) => n + Math.ceil(a.n * 10), 0);
  const corriente = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), maximo);
  corriente.instanceMatrix.setUsage(T.DynamicDrawUsage);
  corriente.frustumCulled = false;
  g.add(corriente);
  const tmp = new T.Matrix4(),
    tono = new T.Color();
  const copos = Array.from({ length: 12 }, (_, i) =>
    new T.Color().lerpColors(new T.Color('#0098b0'), new T.Color('#dffff8'), i / 11),
  );
  return (j: AguaQueSube, t: number) => {
    for (const rueda of ruedas) rueda(j);
    const actual = desvio(j.llaves);
    let l = 0;
    if (j.cruce === 2) {
      for (const a of canales) {
        const llega = a.destino === -2 || (a.destino === -1 && actual > 1) || actual === a.destino;
        if (!llega) continue;
        const n = Math.ceil(a.n * 10);
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n;
          const x = a.x + (a.u - a.x) * u,
            b = a.z + (a.v - a.z) * u;
          const h = a.y + (a.h - a.y) * u;
          const aforo = 0.5 + 0.5 * cos(0.734 * i - 7.268 * t);
          tmp
            .makeScale(a.x === a.u ? 0.257 : 0.118, 0.057 + 0.024 * aforo, a.v === a.z ? 0.258 : 0.118)
            .setPosition(x, h + 0.014, b);
          corriente.setMatrixAt(l, tmp);
          const c = copos[Math.floor(2.4 + aforo * 9)];
          corriente.setColorAt(l++, j.abierto ? c : tono.set('#447378'));
        }
      }
    }
    corriente.count = l;
    if (l) {
      corriente.instanceMatrix.needsUpdate = true;
      corriente.instanceColor!.needsUpdate = true;
    }
  };
}

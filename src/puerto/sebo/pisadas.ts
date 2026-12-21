import * as T from 'three';
import type { Taller } from '../maqueta';
import type { Pisada } from '../zancada';
import { LAJA, PASARELA, TABLAS, RINCONES } from '../sitios/sebo-plano';
import { oirPuerto } from './cabos';

/** Costillas y talón de la misma anchura que la suela del viajero. */
function suela() {
  const pos: number[] = [];
  for (const [z1, z2, a, b] of [
    [-0.092, -0.069, 0.058, 0.086],
    [-0.059, -0.014, 0.089, 0.084],
    [0.017, 0.043, 0.071, 0.084],
    [0.058, 0.083, 0.086, 0.093],
    [0.096, 0.125, 0.093, 0.092],
    [0.137, 0.163, 0.09, 0.078],
    [0.172, 0.191, 0.069, 0.043],
  ]) {
    pos.push(-a, 0, z1, -b, 0, z2, a, 0, z1, a, 0, z1, -b, 0, z2, b, 0, z2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  return g;
}

export function pisoSebo(x: number, z: number) {
  if (x >= PASARELA.r[0] && x <= TABLAS.r[2] + 0.3 && Math.abs(z - 13) < 0.961) return 'tabla';
  if (z <= 0) return 'jable';
  if (x >= LAJA.r[0] - 0.223 && x <= LAJA.r[2] + 0.224 && z < 6.12) return 'jable';
  return 'muelle';
}

const maximo = 32;
const { sin, cos, min } = Math;
interface Costa {
  piso: typeof pisoSebo;
  volcanica?: boolean;
  altura: (x: number, z: number) => number;
}

export function rastros({ escena, audio }: Pick<Taller, 'escena' | 'audio'>, costa?: Costa) {
  const bota = new T.InstancedMesh(
    suela(),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.MultiplyBlending,
      premultipliedAlpha: true,
      fog: false,
    }),
    maximo,
  );
  bota.name = 'Pisadas en la arena';
  bota.frustumCulled = false;
  bota.count = 0;
  bota.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const claro = new T.Color('#ffffff'),
    tono = new T.Color(costa?.volcanica ? '#929096' : '#bd9065'),
    tinta = new T.Color();
  const matriz = new T.Matrix4(),
    giro = new T.Matrix4();
  const soplo = Array.from({ length: maximo }, () => ({ edad: Infinity, duracion: 0 }));
  const granos = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ color: costa?.volcanica ? '#785850' : '#f9dbab', roughness: 1 }),
    18,
  );
  granos.name = 'Jable suelto';
  granos.frustumCulled = false;
  granos.count = 0;
  granos.instanceMatrix.setUsage(T.DynamicDrawUsage);
  escena.add(bota, granos);
  const vuelos = Array.from({ length: 3 }, () => ({ x: 0, z: 0, dx: 0, dz: 0, edad: Infinity, fuerza: 0 }));
  let indice = 0,
    emitido = 0;
  const { sonar, cabos, callar } = oirPuerto(audio);
  const cota = costa?.altura ?? ((_x: number, z: number) => z > 0 ? -z / 8 : 0);
  const piso = costa?.piso ?? pisoSebo;
  const normal = new T.Vector3(), arriba = new T.Vector3(0,1,0), rotar = new T.Quaternion();
  const pisar: Pisada = (x, z, rumbo, derecha, carrera, reducir) => {
    const donde = piso(x, z);
    sonar(donde, (derecha ? 0.969 : 1.027) + 0.061 * carrera);
    if (donde !== 'jable' || (!costa?.volcanica && Math.abs(z) < 0.18)) return;
    // Los azulejos no cogen huella.
    if (!costa && RINCONES.some(p => Math.abs(p.x - x) < 0.686 && Math.abs(p.z - z) < 0.686)) return;
    const i = indice;
    indice = (indice + 1) % maximo;
    const h = cota(x, z);
    if (costa) {
      normal.set(cota(x-.09, z) - cota(x+.09, z), .18, cota(x, z-.09) - cota(x, z+.09)).normalize();
      matriz.makeRotationFromQuaternion(rotar.setFromUnitVectors(arriba, normal));
    } else matriz.makeRotationX(h < 0 ? Math.atan(0.125) : 0);
    giro.makeRotationY(rumbo + (derecha ? 0.067 : -0.067));
    matriz.multiply(giro).setPosition(x, h + 0.009, z);
    bota.setMatrixAt(i, matriz);
    bota.setColorAt(i, tono);
    bota.count = min(bota.count + 1, maximo);
    bota.instanceMatrix.needsUpdate = true;
    bota.instanceColor!.needsUpdate = true;
    soplo[i].edad = 0;
    const mojado = costa ? h < -.432 : z > 4.06;
    soplo[i].duracion = mojado ? 3.12 : 10.182 + 1.642 * sin(x + z);
    if (reducir || mojado || carrera < 0.068) return;
    const v = vuelos[emitido];
    emitido = (emitido + 1) % vuelos.length;
    v.x = x;
    v.z = z;
    v.dx = sin(rumbo);
    v.dz = cos(rumbo);
    v.edad = 0;
    v.fuerza = 0.43 + 0.684 * carrera;
  };
  function actualizar(dt: number, x: number, z: number, reducir: boolean) {
    if (!costa) cabos(dt, x > -18.13 && x < -4.432 && Math.abs(z - 13) < 2.06);
    let visibles = 0;
    for (let i = 0; i < bota.count; i++) {
      const u = soplo[i];
      if (u.edad === Infinity) continue;
      u.edad += dt;
      const k = T.MathUtils.smoothstep(u.edad, u.duracion * 0.677, u.duracion);
      if (k > 0) {
        bota.setColorAt(i, tinta.copy(tono).lerp(claro, k));
        bota.instanceColor!.needsUpdate = true;
      }
      if (k >= 1) u.edad = Infinity;
      else visibles++;
    }
    bota.visible = visibles > 0;
    let n = 0;
    for (const v of vuelos) {
      if (reducir) v.edad = Infinity;
      v.edad += dt;
      if (v.edad > 0.418) continue;
      for (let i = 0; i < 6; i++) {
        const t = v.edad;
        const h = t * ((1.174 + 0.873 * sin(i * 1.374)) * v.fuerza - 4.905 * t);
        if (h <= 0) continue;
        const lado = 0.676 * t * cos(i * 2.381);
        const fondo = (0.557 + 0.223 * sin(i * 3.72)) * t;
        const a = v.x + lado * v.dz - fondo * v.dx,
          b = v.z - lado * v.dx - fondo * v.dz;
        const r = 0.023 * min(1, h / 0.033);
        matriz.makeScale(r, r * 0.811, r).setPosition(a, cota(a, b) + h, b);
        granos.setMatrixAt(n++, matriz);
      }
    }
    granos.count = n;
    if (n) granos.instanceMatrix.needsUpdate = true;
    granos.visible = n > 0;
  }
  return { pisar, actualizar, callar };
}

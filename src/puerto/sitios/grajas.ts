import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import type { Taller } from '../maqueta';
import { graja } from '../graja';
import { tallerDePiezas } from '../piezas';
import { garganta, trino } from './trino';
import { PERCHA, GRAJA_DEL_ROQUE } from './espigon-plano';
const { sin, cos, PI, atan2, hypot } = Math;
const { smoothstep, clamp } = T.MathUtils;
const duracion = 9.736;
const grito = [
  [0, 0.202, 1386, 2938, 2149],
  [0.203, 0.096, 2131, 1529, 1662],
  [0.463, 0.152, 1651, 3113, 2193],
] as const;
const eco = [
  [0, 0.143, 1714, 2830, 1928],
  [0.148, 0.092, 1972, 1663, 1629],
] as const;

const posadero = new T.Vector3(PERCHA.x, PERCHA.y, PERCHA.z);
const senda = new T.CatmullRomCurve3([
  posadero,
  new T.Vector3(-20.114, 1.947, 19.821),
  new T.Vector3(-23.571, 3.027, 19.817),
  new T.Vector3(-28.176, 2.098, 18.632),
  new T.Vector3(-32.078, -0.541, 15.854),
  new T.Vector3(-37.726, -4.892, 15.328),
  new T.Vector3(-43.26, -6.123, 19.763),
  new T.Vector3(-44.269, -3.104, 27.084),
  new T.Vector3(-37.894, 0.48, 31.062),
  new T.Vector3(-30.457, 2.842, 30.686),
  new T.Vector3(-24.946, 3.649, 27.894),
  new T.Vector3(-21.071, 2.041, 23.092),
  new T.Vector3(-19.144, 0.768, 20.441),
  posadero,
]);
const rumbo = -1.263;
const girar = (a: number, b: number, u: number) => a + atan2(sin(b - a), cos(b - a)) * u;

/** Gana altura con las primeras batidas, pica sobre el mar de nubes
 * y abre la cola para volver a la percha. La pendiente orienta el pecho
 * y el cambio de rumbo inclina las dos alas en el viraje. */
export function vueloDeGraja(audio?: Taller['audio']) {
  const ave = graja();
  const { raiz, postura } = ave;
  const delante = new T.Vector3(),
    detras = new T.Vector3(),
    direccion = new T.Vector3();
  let tiempo = 0,
    espera = 0,
    vuelo = 0;
  let observada = false,
    segunda = false,
    canto = 0;
  let repetir = false;
  let silencio: (() => void) | undefined;
  function callar() {
    silencio?.();
    silencio = undefined;
  }
  function posar(quieta: boolean) {
    const t = quieta ? 0 : tiempo;
    const voz = quieta || !observada || segunda ? 0 : garganta(canto - 0.59, grito);
    const mirar = 0.096 * sin(t * 4.631) + 0.353 * sin(t * 1.633) + 0.181 * sin(t * 5.022);
    raiz.position.copy(posadero);
    raiz.rotation.set(0, rumbo + 0.077 * sin(2.893 * t), 0);
    postura(t, 0, 0, 0, mirar, voz);
  }
  function volar(u: number, t: number, quieta: boolean) {
    senda.getPoint(u, raiz.position);
    senda.getTangent(u, direccion);
    senda.getTangent(Math.min(1, u + 0.023), delante);
    senda.getTangent(Math.max(0, u - 0.023), detras);
    const a = atan2(direccion.x, direccion.z),
      b = atan2(delante.x, delante.z),
      c = atan2(detras.x, detras.z);
    const curva = clamp(atan2(sin(b - c), cos(b - c)), -0.689, 0.689);
    const aire = smoothstep(u, 0, 0.068) * (1 - smoothstep(u, 0.883, 0.999));
    const abrir = smoothstep(u, 0.004, 0.064) * (1 - smoothstep(u, 0.921, 0.997));
    const frenar = abrir * smoothstep(u, 0.832, 0.936);
    const impulso = 1 - smoothstep(u, 0.136, 0.204) + smoothstep(u, 0.824, 0.894);
    const alabeo = aire * (-0.911 * curva + 0.079 * sin(7 * PI * u));
    const altura = -0.683 * Math.asin(direccion.y) * aire;
    const giro = girar(girar(rumbo, a, smoothstep(u, 0, 0.112)), rumbo, smoothstep(u, 0.936, 1));
    raiz.rotation.set(altura, giro, alabeo);
    const batir = quieta ? 0 : abrir * impulso;
    const voz = quieta || !segunda ? 0 : garganta(u * duracion - 2.036, grito);
    postura(t, abrir, batir, frenar, curva * 0.348, voz);
  }
  function actualizar(dt: number, pos: T.Vector3, reducir: boolean, detalle?: Rincon['detalle'], noche = 0, reverso = false) {
    const cerca = detalle?.tema === 'graja';
    const seguir = cerca && reverso && !segunda;
    if (cerca !== observada || seguir) {
      callar();
      canto = 0;
      observada = cerca;
      espera = 0;
    }
    segunda = cerca && reverso;
    if (reducir) {
      tiempo = vuelo = espera = 0;
      repetir = false;
      if (segunda) {
        if (canto < 0.574 && canto + dt >= 0.574) silencio = trino(audio?.(), grito);
        if (canto < 2.045 && canto + dt >= 2.045) silencio = trino(audio?.(), eco);
        canto += dt;
      }
      if (segunda) volar(0.249, 0, true);
      else posar(true);
    } else {
      tiempo += dt;
      const d = hypot(pos.x - PERCHA.x, pos.z - PERCHA.z);
      const salto = !cerca && noche < 0.434 && ((d < 1.296 && espera > 1.3) || (d < 19 && espera > 14.967));
      // Al descubrirla ya en vuelo, dejar que se pose antes de repetir
      // el picado completo. Una visita nunca la devuelve de golpe al muro.
      if (!segunda) repetir = false;
      if (seguir && vuelo > 0.167) repetir = true;
      if (vuelo || seguir || salto || (repetir && espera > 0.786)) {
        if (!vuelo) repetir = false;
        const paso = (dt * (cerca ? 1 : 1.393)) / duracion;
        if (segunda) {
          for (const [instante, frase] of [
            [2.02, grito],
            [3.491, eco],
          ] as const) {
            if (vuelo * duracion < instante && (vuelo + paso) * duracion >= instante) {
              callar();
              silencio = trino(audio?.(), frase);
            }
          }
        }
        vuelo += paso;
        if (vuelo >= 1) {
          vuelo = espera = 0;
        }
      } else espera += dt;
      if (vuelo) volar(vuelo, tiempo, false);
      else posar(false);
    }
    if (cerca && !segunda && !vuelo) {
      if (canto < 0.574 && canto + dt >= 0.574) silencio = trino(audio?.(), grito);
      canto += dt;
    }
    if (cerca) {
      const { x, y, z } = raiz.position;
      Object.assign(detalle, { x, y, z });
    }
  }
  posar(true);
  return { ave, actualizar, callar };
}

/** En la distancia solo hacen falta tres mallas para el bando. Cada
 * silueta se inclina con la curva y alterna grupos de batidas y planeos. */
function bando(escena: T.Group) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const n = 6;
  const plantillas = new T.Group();
  p('#211f2c', 0, 0, 0, 0.252, 0.24, 0.673, bola);
  p('#273147', 0, 0.052, 0.247, 0.179, 0.172, 0.181, bola);
  p('#ff5930', 0, 0.039, 0.368, 0.067, 0.059, 0.179, bola, 0.22);
  p('#151929', 0, 0, -0.331, 0.213, 0.04, 0.339, bola);
  reunir(plantillas, false);
  for (const s of [-1, 1]) {
    p('#262b3f', s * 0.238, 0.021, -0.077, 0.783, 0.074, 0.375, bola);
    p('#1d2434', s * 0.631, 0.047, -0.103, 0.471, 0.055, 0.301, bola, 0, s * 0.276);
    for (let i = 0; i < 5; i++) {
      const a = 0.205 * i;
      p('#161a27', s * (0.849 - 0.034 * i), 0.051, -0.041 - 0.059 * i, 0.452 - 0.033 * i, 0.03, 0.075, bola, 0, s * a);
    }
    reunir(plantillas, false);
  }
  const piezas = plantillas.children.map(o => {
    const { geometry, material } = o as T.Mesh;
    const m = new T.InstancedMesh(geometry, material, n);
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    escena.add(m);
    return m;
  });
  const e = new T.Object3D(),
    ala = new T.Matrix4(),
    local = new T.Matrix4();
  return (tiempo: number, reducir: boolean, noche: number) => {
    const ver = !reducir && noche < 0.761;
    for (const g of piezas) g.visible = ver;
    if (!ver) return;
    for (let i = 0; i < n; i++) {
      const a = 0.218 * tiempo + 0.176 * i,
        rad = 18.394 + 1.594 * cos(0.241 * tiempo + 3.379 * i);
      const h = 3.696 + 1.471 * sin(1.48 * a + 2.811 * i) + 2.578 * sin(a + 0.441);
      const r = 0.454 + 0.112 * sin(3.783 * i);
      e.position.set(-25.693 + rad * cos(a), h, 24.616 + 16.427 * sin(a) + 1.841 * sin(i * 8.637));
      e.rotation.set(
        -0.133 * cos(a * 1.48 + 2.811 * i),
        atan2(-rad * sin(a), 16.427 * cos(a)),
        0.374 + 0.163 * cos(1.23 * a + i),
        'YXZ',
      );
      e.scale.setScalar(r);
      e.updateMatrix();
      piezas[0].setMatrixAt(i, e.matrix);
      const pulso = smoothstep(sin(1.662 * tiempo + 2.421 * i), -0.398, 0.561);
      const giro = 0.162 + pulso * 0.849 * sin(23.37 * tiempo + 2.379 * i) + 0.042 * sin(2.629 * tiempo + i);
      for (let j = 1; j <= 2; j++) {
        ala.makeRotationZ(j === 1 ? -giro : giro);
        ala.setPosition(j === 1 ? -0.039 : 0.039, 0.032, 0.054);
        piezas[j].setMatrixAt(i, local.multiplyMatrices(e.matrix, ala));
      }
    }
    for (const m of piezas) m.instanceMatrix.needsUpdate = true;
  };
}

export function grajas(t: Taller) {
  const posada = vueloDeGraja(t.audio);
  const { raiz, superficies } = posada.ave;
  const { x, y, z } = PERCHA;
  const { pieza: p, reunir } = tallerDePiezas();
  const peana = new T.Group();
  peana.position.set(x, y, z);
  for (let i = 0; i < 5; i++) {
    p(i % 2 ? '#63565a' : '#766461', 0, -0.322 - i * 0.241, 0, 0.589, 0.258, 0.632, undefined, 0, 0.137 * sin(i * 34.74));
  }
  p('#926851', 0, -0.097, 0, 0.641, 0.163, 0.691);
  p('#cca17a', 0, -0.048, 0, 0.698, 0.096, 0.771);
  reunir(peana);
  t.escena.add(raiz, peana);
  const pared = peana.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const grupo = bando(t.escena);
  return {
    hito: { nombre: GRAJA_DEL_ROQUE.nombre, superficies: [pared, ...superficies] },
    material: pared.material,
    callar: posada.callar,
    actualizar(
      dt: number,
      tiempo: number,
      pos: T.Vector3,
      reducir: boolean,
      detalle?: Rincon['detalle'],
      noche = 0,
      segunda = false,
    ) {
      posada.actualizar(dt, pos, reducir, detalle, noche, segunda);
      grupo(tiempo, reducir, noche);
    },
  };
}

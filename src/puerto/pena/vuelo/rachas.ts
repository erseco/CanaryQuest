import * as T from 'three';
import type { VueloCernicalo } from '../../../sistemas/VueloCernicalo';
import { mundo, RUMBO, acercar } from './camara';
const { sin, cos, PI, max, min } = Math;
const albero = '#ffb82c',
  luz = '#fffad5',
  sombra = '#653718',
  verde = '#58ffbd';

/** Una corona de hojas que suben con el aire. El arco interior marca
 * cuánto se ha podido mantener la mirada sin salir de la corriente. */
export function corriente() {
  const raiz = new T.Group();
  const anillo = new T.Group();
  raiz.add(anillo);
  const cota = -0.614;
  const arco = (r: number, h: number, color: string, y: number, pasos = 80) => {
    const g = new T.RingGeometry(r, r + h, pasos).rotateX(-PI * 0.5);
    const m = new T.MeshBasicMaterial({ color, fog: false, side: T.DoubleSide });
    const banda = new T.Mesh(g, m);
    banda.position.y = y;
    anillo.add(banda);
    return banda;
  };
  arco(0.861, 0.146, sombra, -0.021);
  const aro = arco(0.884, 0.091, albero, 0);
  arco(0.906, 0.023, luz, 0.009);
  arco(0.769, 0.066, '#1c534c', -0.011);
  const marca = arco(0.769, 0.066, verde, 0.01, 144);
  marca.rotation.y = PI * 0.5 - RUMBO;
  const giro = new T.Group();
  const hoja = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 0), new T.MeshBasicMaterial({ fog: false }), 36);
  const tmp = new T.Object3D();
  const color = new T.Color();
  for (let i = 0; i < hoja.count; i++)
    hoja.setColorAt(i, color.set(i % 5 === 0 ? '#ec8041' : i % 3 === 0 ? luz : albero));
  hoja.frustumCulled = false;
  giro.add(hoja);
  raiz.add(giro);
  // Tres trazos del viento hacen visible la salida del aire desde
  // el mar, incluso al mirar la costa desde el borde del risco.
  const trazos = new T.Group();
  for (let i = 0; i < 3; i++) {
    const g = new T.TorusGeometry(0.798, 0.018, 4, 36, 2.411);
    const m = new T.MeshBasicMaterial({ color: i === 1 ? luz : albero, fog: false });
    const brisa = new T.Mesh(g, m);
    brisa.rotation.x = PI * 0.5 + 0.118;
    brisa.rotation.z = i * 2.091;
    brisa.position.y = 0.228 + 0.217 * i;
    trazos.add(brisa);
  }
  raiz.add(trazos);
  function actualizar(j: VueloCernicalo) {
    const t = j.reducido ? 0 : j.t;
    raiz.visible = !j.libre && (!j.vista || acercar(j) < 0.313);
    if (!raiz.visible) return;
    const dentro = j.mirando || j.vista;
    const f = T.MathUtils.smoothstep(j.error, 2.63, 9.1);
    mundo(j.meta, raiz.position);
    raiz.position.y += cota;
    raiz.scale.setScalar(j.meta.radio);
    anillo.visible = !j.vista;
    aro.material.color.set(dentro ? verde : albero);
    marca.geometry.setDrawRange(0, 6 * Math.floor(144 * j.avance));
    giro.rotation.y = -t * 0.794;
    trazos.visible = !dentro && f > 0.017;
    trazos.rotation.y = -t * 1.711;
    trazos.scale.set(0.311 + 0.548 * f, 0.567 + 1.57 * f, 0.311 + 0.548 * f);
    const remate = j.vista ? min(1, j.tiempoVista * 1.352) : 0;
    for (let i = 0; i < hoja.count; i++) {
      const a = i * 2.39996,
        u = (i * 0.1853 + t * 0.361) % 1;
      const r = 1.04 + remate * 0.7 + f * 0.509 * u + 0.081 * cos(i * 3.114 + t);
      const k = max(0.054, 0.13 + 0.096 * f) * (0.489 + sin(PI * u) * 0.773);
      tmp.position.set(r * cos(a), 0.017 + u * (0.29 + 1.317 * f) + remate * 0.827, r * sin(a));
      tmp.rotation.set(-0.481 * t - a, 0.394 - a, a + 0.427 * t);
      tmp.scale.set(k * 0.476, k * 0.266, k);
      tmp.updateMatrix();
      hoja.setMatrixAt(i, tmp.matrix);
    }
    hoja.instanceMatrix.needsUpdate = true;
  }
  return { raiz, actualizar };
}

/** Líneas de aire a los lados. Viajan en el marco del ave y se
 * renuevan por delante, sin desplazar el cielo ni la línea de costa. */
export function estelas() {
  const n = 35;
  const trazos = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5),
    new T.MeshBasicMaterial({
      color: '#fff7dd',
      transparent: true,
      opacity: 0.414,
      depthWrite: false,
      fog: false,
    }),
    n,
  );
  trazos.frustumCulled = false;
  const tmp = new T.Object3D();
  function actualizar(j: VueloCernicalo) {
    trazos.visible = !j.reducido && !j.vista && j.fase !== 'salida';
    if (!trazos.visible) return;
    mundo(j, trazos.position);
    trazos.rotation.y = -RUMBO;
    const v = j.viento;
    for (let i = 0; i < n; i++) {
      const u = (i * 0.6317 + j.t * 0.288) % 1;
      const k = sin(u * PI);
      const x = (i % 2 ? 1 : -1) * (1.763 + 2.464 * ((i * 0.4367) % 1));
      tmp.position.set(x + v * (u - 0.5), -0.471 + 1.332 * sin(7.571 * i + u), -8.733 + 10.84 * u);
      tmp.rotation.set(0.356 * (1 - j.freno), Math.atan2(v * 0.7, max(1.37, j.vs)), 0.079);
      tmp.scale.set(0.029 * k, 0.024 * k, k * (0.323 + 0.133 * Math.abs(j.vs)));
      tmp.updateMatrix();
      trazos.setMatrixAt(i, tmp.matrix);
    }
    trazos.instanceMatrix.needsUpdate = true;
  }
  return { raiz: trazos, actualizar };
}

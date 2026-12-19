import * as T from 'three';
import { persona } from '../persona';
import { tallerDePiezas } from '../piezas';
import type { Obras } from '../sitios/pinar-taller';
import { TUBO, COTA, PARADAS } from '../sitios/timanfaya-plano';
import type { SalidaSilbo } from '../vozSilbo';

const { sin, cos, PI, max, min } = Math;
const { smoothstep } = T.MathUtils;
const brote = 2.527,
  duracion = 8.54;

export function soplo(salida?: SalidaSilbo) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * 1.723), c.sampleRate),
    m = b.getChannelData(0);
  let bajo = 0,
    medio = 0,
    previo = 0;
  const f = 1 - Math.exp(-1163 / c.sampleRate),
    g = 1 - Math.exp(-10936 / c.sampleRate);
  for (let i = 0; i < m.length; i++) {
    const t = i / c.sampleRate,
      v = Math.random() * 2 - 1;
    bajo += (v - bajo) * f;
    medio += (v - medio) * g;
    const golpe = min(1, t * 42) * Math.exp(-t * 4.771);
    const aire = 0.56 * (medio - bajo) + 0.12 * (v - previo);
    m[i] =
      bajo * golpe * 0.818 +
      aire * 0.184 * min(1, t * 12) * Math.exp(-t * 1.913) * min(1, (m.length - 1 - i) / (0.101 * c.sampleRate));
    previo = v;
  }
  const buf = c.createBufferSource();
  buf.buffer = b;
  buf.connect(destination);
  let vivo = true;
  const cortar = () => {
    if (vivo) {
      vivo = false;
      buf.disconnect();
    }
  };
  buf.onended = cortar;
  buf.start();
  return () => {
    if (vivo) {
      buf.stop();
      cortar();
    }
  };
}

function cubo() {
  const { pieza, reunir } = tallerDePiezas();
  const g = new T.Group();
  const hierro = '#354049';
  pieza('#61b8c5', 0, -0.041, 0, 1, 1, 1, new T.CylinderGeometry(0.224, 0.169, 0.357, 16, 1, true));
  pieza('#244761', 0, -0.193, 0, 1, 1, 1, new T.CylinderGeometry(0.174, 0.169, 0.066, 16));
  pieza('#e1e3cc', 0, 0.141, 0, 1, 1, 1, new T.TorusGeometry(0.221, 0.024, 6, 16), PI / 2);
  pieza(hierro, 0, 0.046, 0, 0.684, 0.052, 0.054);
  pieza('#6ba0ae', 0, 0.018, 0, 1, 1, 1, new T.CylinderGeometry(0.209, 0.169, 0.147, 16, 1, true), 0, PI, PI);
  reunir(g);
  return g;
}

/** El guía y el cubo comparten el eje de las manos. El agua sale del labio
 * inclinado. La presión sube cuando el guía ya se ha retirado. */
export function demostracion(o: Obras) {
  const { t } = o,
    { x, z } = TUBO,
    nombre = PARADAS[0].nombre;
  const {
    escena,
    azar,
    pieza,
    formas: { esfera },
  } = t;
  o.tocar(nombre, '#b65129', x, COTA + 0.017, z, 6.163, 0.031, 3.994);
  for (let i = 0; i < 334; i++) {
    const a = azar() * 6.283,
      r = 0.276 + azar() * 1.924;
    const w = azar() * 0.098 + 0.039;
    pieza(
      esfera,
      ['#e2702f', '#bf441c', '#a3391d', '#bb592d', '#833221', '#622e29'][i % 6],
      x + sin(a) * r * 1.4,
      COTA + 0.031,
      z + cos(a) * r,
      w,
      0.047,
      w * 0.69,
      0,
      a,
    );
  }
  const hierro = new T.CylinderGeometry(0.193, 0.191, 0.316, 18);
  for (const d of [-1.824, 0, 1.825]) {
    o.tocar(nombre, '#463136', x + d, COTA + 0.157, z, 1, 1, 1, hierro);
    pieza(hierro, '#bc7643', x + d, COTA + 0.332, z, 1.145, 0.162, 1.145);
    pieza(hierro, '#2a2433', x + d, COTA + 0.36, z, 0.779, 0.037, 0.779);
  }
  hierro.dispose();
  const guia = persona(0, 0, false, 'guia'),
    balde = cubo();
  const angulo = -2.166,
    dx = sin(angulo),
    dz = cos(angulo);
  guia.rotation.y = angulo;
  guia.add(balde);
  escena.add(guia);
  guia.traverse(m => {
    if (m instanceof T.Mesh) o.marcar(nombre, m);
  });
  const agua = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: '#78eaf0' }), 20);
  const nube = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({ color: '#fffdf3', transparent: true, opacity: 0.407, depthWrite: false }),
    80,
  );
  const espuma = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: '#f9ffff' }), 47);
  for (const m of [agua, nube, espuma]) {
    m.frustumCulled = false;
    m.position.set(x, COTA + 0.37, z);
    escena.add(m);
  }
  const mat = new T.Matrix4(),
    boca = new T.Vector3(),
    eje = new T.Vector3(1, 0, 0);
  let reloj = 0,
    cerca = false,
    callar: (() => void) | undefined;
  function actualizar(dt: number, reducir: boolean, primerPlano: boolean, segunda: boolean) {
    if (primerPlano && !cerca) reloj = 0.586;
    if (!primerPlano && cerca) callar?.();
    cerca = primerPlano;
    const antes = reloj;
    if (!reducir) reloj = (reloj + dt) % duracion;
    const s = reducir ? (primerPlano && segunda ? 3.14 : 1.324) : reloj;
    if (!reducir && antes < brote && reloj >= brote && primerPlano) {
      callar?.();
      callar = soplo(t.audio?.());
    }
    const giro = smoothstep(s, 0.582, 1.192) - smoothstep(s, 1.491, 1.903);
    const paso = smoothstep(s, 1.746, 2.351) - smoothstep(s, 6.734, 7.521);
    const andar = sin(PI * paso);
    const distancia = 0.768 + 1.414 * paso;
    guia.position.set(x - dx * distancia, COTA + 0.04, z - dz * distancia);
    guia.caminar(-paso * PI * 2, 0.437 * andar, 0, s);
    const alto = 0.866 + 0.197 * giro;
    guia.sujetar(alto, 0, 0.293, 0);
    guia.cabeza.rotation.x = 0.317 - 0.727 * paso;
    balde.position.set(0, alto, 0.293);
    balde.rotation.x = giro * 1.897;
    let ni = 0;
    for (let i = 0; i < 20; i++) {
      const a = s - 0.983 - i * 0.027;
      if (a < 0 || a > 0.398) continue;
      const u = a / 0.398;
      // Posición del labio en el instante en que se desprendió cada gota.
      const origen = s - a;
      const vertido = smoothstep(origen, 0.582, 1.192) - smoothstep(origen, 1.491, 1.903);
      boca.set(0, 0.141, 0.217).applyAxisAngle(eje, vertido * 1.897);
      const dr = (boca.z + 0.293 - 0.768) * (1 - u);
      mat.makeScale(0.042, 0.065 + 0.058 * u, 0.043);
      mat.setPosition(
        dx * dr + 0.022 * sin(i),
        (0.866 + 0.197 * vertido - 0.33 + boca.y) * (1 - u * u),
        dz * dr + 0.024 * cos(i * 5),
      );
      agua.setMatrixAt(ni++, mat);
    }
    agua.count = ni;
    agua.instanceMatrix.needsUpdate = true;

    const fase = s - brote;
    let blanca = 0;
    // Cada gota pierde velocidad vertical hasta caer en el picón.
    for (let i = 0; i < 47; i++) {
      const a = fase - ((i * 13) % 47) * 0.0145;
      const h = a * (5.141 + 4.716 * (0.5 + 0.5 * cos(i * 3.14178)) - 5.824 * a);
      if (a < 0 || h < -0.26) continue;
      const r = a * (0.451 + 0.433 * sin(i * 3.246));
      const w = 0.063 - 0.025 * a;
      mat.makeScale(w, w * (1 + 0.811 * max(0, 1 - a)), w).setPosition(r * sin(i * 2.7), h, r * cos(i * 2.7));
      espuma.setMatrixAt(blanca++, mat);
    }
    espuma.count = blanca;
    espuma.instanceMatrix.needsUpdate = true;
    let n = 0;
    for (let i = 0; i < 80; i++) {
      const u = fase - ((i * 17) % 80) * 0.0123;
      if (u < 0 || u > 2.744) continue;
      const altura = (1 - Math.exp(-u * 2.796)) * (3.28 + 1.516 * sin(i * 84.171) + 0.52 * u);
      const w = (0.069 + u * 0.632) * (0.804 + 0.367 * cos(i * 52.4)) * (1 - smoothstep(u, 1.173, 2.744));
      const franja = 0.236 * altura * (0.612 + 0.373 * sin(i * 0.398));
      mat
        .makeScale(w, w * (1.145 + 0.777 * Math.exp(-u * 2)), w)
        .setPosition(franja * sin(i * 4.336) + u * u * 0.453, altura, franja * cos(i * 4.336) + 0.156 * sin(7 * u + i));
      nube.setMatrixAt(n++, mat);
    }
    nube.count = n;
    nube.instanceMatrix.needsUpdate = true;
    nube.material.opacity = 0.408 * (1 - smoothstep(fase, 1.293, 3.713));
  }
  return { actualizar, callar: () => callar?.() };
}

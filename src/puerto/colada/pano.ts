import * as T from 'three';
import { type Colada, ANCHO, FONDO, OJALES, POZO, NUDOS, RADIO, CORDON } from '../../sistemas/Colada';
import { persona } from '../persona';
import { tallerDePiezas } from '../piezas';
import { bordado } from './bordado';

const { PI, min, hypot, sin, cos, atan, exp, sqrt } = Math;

function canica(escena: T.Scene) {
  const cristal = new T.SphereGeometry(RADIO, 32, 24);
  const pos = cristal.getAttribute('position');
  const colores = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  const color = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const n = cos(4 * Math.atan2(pos.getZ(i), pos.getX(i)) + 4.7 * pos.getY(i) / RADIO);
    color.set(n > 0.62 ? '#ffe180' : n < -0.78 ? '#ad1927' : '#fc4a05');
    colores.setXYZ(i, color.r, color.g, color.b);
  }
  cristal.setAttribute('color', colores);
  const bola = new T.Mesh(cristal, new T.MeshStandardMaterial({ roughness: 0.161, vertexColors: true }));
  bola.castShadow = true;
  const brillo = new T.Mesh(new T.IcosahedronGeometry(0.022, 1), new T.MeshBasicMaterial({ color: '#fffce1' }));
  const sombra = new T.Mesh(new T.CircleGeometry(RADIO * 1.18, 24),
    new T.MeshBasicMaterial({ color: '#331126', transparent: true, opacity: 0.68, depthWrite: false }));
  sombra.rotation.x = -PI / 2;
  escena.add(bola, brillo, sombra);
  const eje = new T.Vector3(), q = new T.Quaternion();
  return (j: Colada, y: number) => {
    const dx = j.x - bola.position.x, dz = j.z - bola.position.z, d = hypot(dx, dz);
    if (d > 0.00001) {
      eje.set(dz / d, 0, -dx / d);
      bola.quaternion.premultiply(q.setFromAxisAngle(eje, d / RADIO)).normalize();
    }
    bola.position.set(j.x, y + RADIO, j.z);
    brillo.position.copy(bola.position);
    brillo.position.x -= 0.037;
    brillo.position.y += 0.072;
    brillo.position.z += 0.029;
    sombra.position.set(j.x, y + 0.026, j.z + 0.004);
  };
}

function vara(mango: number) {
  const grupo = new T.Group(), { pieza, reunir } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  pieza('#ac552b', 0, 0, 0, 0.089, 3.238, 0.089, poste, 0, 0, PI / 2);
  for (const lado of [-1, 1]) {
    if (mango) {
      pieza('#88432f', lado * 0.295, 0, mango / 2, 0.076, mango, 0.076, poste, PI / 2);
      pieza('#da833f', lado * 0.295, 0, mango, 0.106, 0.339, 0.106, poste, 0, 0, PI / 2);
      for (const extremo of [-1, 1])
        pieza('#ffe69b', lado * 0.295 + extremo * 0.147, 0, mango, 0.115, 0.035, 0.115, poste, 0, 0, PI / 2);
    }
    pieza('#733133', lado * 1.576, 0, 0, 0.125, 0.144, 0.125, poste, 0, 0, PI / 2);
    pieza('#ffd167', lado * 1.573, 0, 0, 0.134, 0.044, 0.134, poste, 0, 0, PI / 2);
    for (let i = 0; i < 7; i++)
      pieza('#ffdeb0', lado * (0.079 + i * 0.22), 0, 0, 0.099, 0.048, 0.099, poste, 0, 0, PI / 2);
  }
  reunir(grupo);
  poste.dispose();
  return grupo;
}

function hilos(escena: T.Scene) {
  const puntos: { x: number; z: number; angulo: number }[] = [];
  for (const [a, b] of NUDOS) {
    const dx = b.x - a.x, dz = b.z - a.z, angulo = Math.atan2(-dz, dx);
    const n = Math.round(hypot(dx, dz) / 0.045);
    for (let i = 0; i <= n; i++) puntos.push({ x: a.x + dx * i / n, z: a.z + dz * i / n, angulo });
  }
  const hebras = new T.InstancedMesh(new T.IcosahedronGeometry(CORDON, 1),
    new T.MeshStandardMaterial(), puntos.length);
  hebras.frustumCulled = false;
  hebras.castShadow = true;
  const m = new T.Object3D();
  for (let i = 0; i < puntos.length; i++) hebras.setColorAt(i, new T.Color(i % 2 ? '#763355' : '#412955'));
  escena.add(hebras);
  return (altura: (x: number, z: number) => number) => {
    for (const [i, { x, z, angulo }] of puntos.entries()) {
      m.position.set(x, altura(x, z) + CORDON * 0.66, z);
      m.scale.set(0.92, 1.22, 1.15);
      m.rotation.set(0, angulo, -0.443);
      m.updateMatrix();
      hebras.setMatrixAt(i, m.matrix);
    }
    hebras.instanceMatrix.needsUpdate = true;
  };
}

function ojales(escena: T.Scene) {
  const aro = new T.TorusGeometry(0.19, 0.017, 6, 32);
  const aros = [...OJALES, POZO].map(p => {
    const m = new T.Mesh(aro, new T.MeshBasicMaterial({ color: '#ffe271' }));
    m.rotation.x = -PI / 2;
    escena.add(m);
    return { m, p, hecho: false, desde: 0 };
  });
  const tapa = new T.Group(), { pieza, reunir } = tallerDePiezas();
  const tabla = new T.CylinderGeometry(0.172, 0.172, 0.032, 18);
  pieza('#9d5553', 0, 0, 0.18, 1, 1, 1, tabla);
  for (let i = -1; i <= 1; i++) pieza('#653a4d', i * 0.076, 0.016, 0.18, 0.011, 0.006, i ? 0.288 : 0.345);
  pieza('#ffc36e', 0, 0.022, 0.18, 0.304, 0.014, 0.046);
  reunir(tapa);
  tabla.dispose();
  escena.add(tapa);
  let levantar = 0;
  return (j: Colada, altura: (x: number, z: number) => number, t: number, dt: number, quieto: boolean) => {
    for (const [i, o] of aros.entries()) {
      const { m, p } = o;
      const pozo = i === OJALES.length;
      const hecho = pozo ? j.fin : j.puntadas.includes(i);
      if (hecho && !o.hecho) o.desde = t;
      o.hecho = hecho;
      const f = hecho ? min(1, (t - o.desde) / 0.528) : 0;
      m.visible = (pozo ? j.alPozo : true) && (!hecho || !quieto && f < 1);
      const pulso = quieto ? 0 : 0.021 * (sin(4 * t - i) + 1);
      m.position.set(p.x, altura(p.x, p.z) + 0.042 + pulso + f * 0.369, p.z);
      m.scale.setScalar(1 - f * f + pulso * 2);
      m.material.color.set(hecho ? '#beffab' : pozo ? '#fff186' : '#ffcc3b');
    }
    levantar = quieto ? Number(j.alPozo) : T.MathUtils.damp(levantar, Number(j.alPozo), 10, dt);
    tapa.position.set(POZO.x, altura(POZO.x, POZO.z) + 0.048, POZO.z - 0.18);
    tapa.rotation.x = -levantar * 1.777;
  };
}

export function pano(escena: T.Scene) {
  const dibujo = bordado(768);
  const g = new T.PlaneGeometry(ANCHO * 2, FONDO * 2, 44, 48);
  g.rotateX(-PI / 2);
  const pos = g.getAttribute('position') as T.BufferAttribute;
  pos.setUsage(T.DynamicDrawUsage);
  (g.getAttribute('normal') as T.BufferAttribute).setUsage(T.DynamicDrawUsage);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.83, 0), 2.4);
  const pano = new T.Mesh(g, new T.MeshStandardMaterial({ map: dibujo.mapa, side: T.DoubleSide }));
  pano.receiveShadow = pano.castShadow = true;
  escena.add(pano);

  const agarre = 0.285;
  const parejas = [-1, 1].map(lado => {
    const mango = lado > 0 ? 0.465 : 0;
    const actor = persona(0, lado * (FONDO + agarre + mango), false, lado < 0 ? 'bordadora' : undefined);
    actor.rotation.y = lado < 0 ? 0 : PI;
    const palo = vara(mango);
    escena.add(palo, actor);
    return { actor, palo, lado };
  });
  const nudos = hilos(escena), canicaEn = canica(escena), anillas = ojales(escena);

  function pintar(j: Colada, t: number, dt: number, quieto: boolean) {
    dibujo.pintar(j.puntadas, j.fin);
    const base = 0.872 + sin(t * 2.09) * 0.009;
    const sx = -0.137 * j.inclinacionX, sz = -0.099 * j.inclinacionZ;
    const altura = (x: number, z: number) => {
      const peso = 0.049 * exp(-30 * ((j.x - x) ** 2 + (j.z - z) ** 2));
      const aire = 0.018 * sin(t * 3.73 - x * 4.7 + z * 2.39) + 0.008 * cos(t * 2.16 - x * 10.321);
      return base + sx * x + sz * z + (1 - (z / FONDO) ** 2) * (aire - peso - 0.062);
    };
    for (const { actor, palo, lado } of parejas) {
      const z = lado * FONDO, y = altura(0, z);
      palo.position.set(0, y, z);
      palo.rotation.z = atan(sx);
      palo.scale.x = sqrt(1 + sx * sx);
      actor.sujetar(y, -lado * sx, agarre, -lado * j.x);
    }
    for (let i = 0; i < pos.count; i++) pos.setY(i, altura(pos.getX(i), pos.getZ(i)));
    pos.needsUpdate = true;
    g.computeVertexNormals();
    nudos(altura);
    anillas(j, altura, t, dt, quieto);
    canicaEn(j, altura(j.x, j.z));
  }
  return { pintar, tela: pano, destruir: () => dibujo.mapa.dispose() };
}

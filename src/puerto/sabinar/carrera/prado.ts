import * as T from 'three';
import { ANCHO, FONDO, RASTROS, type Caminero } from '../../../sistemas/Caminero';

const { sin, cos, hypot, max, min, abs, PI, floor } = Math;
const rampa = T.MathUtils.smoothstep;
type Piedras = Caminero['piedras'];

/** El borde lo dibuja el terreno. Dentro del claro el suelo es llano.
 * Las lomas de los laterales permiten girar el prado en vertical. */
function loma(x: number, z: number) {
  const r = max(abs(x) - ANCHO, abs(z) - FONDO);
  return rampa(r, 0.288, 3.994) * (0.937 + 0.361 * sin(1.358 * x + z * 0.331) + 0.452 * sin(z * 0.912 + x * 0.715));
}
function claro(grupo: T.Group, i: number, piedras: Piedras, azar: () => number) {
  const puntos: number[] = [],
    tintes: number[] = [],
    indices: number[] = [];
  const base = new T.Color(['#c6af5a', '#c88854', '#9ba34f'][i]),
    verde = new T.Color(['#809738', '#a18144', '#59903e'][i]);
  const sombra = new T.Color('#37452e'),
    pista = new T.Color(['#f8cb7d', '#ecb267', '#e5c565'][i]),
    color = new T.Color();
  const eje = (n: number) => [
    -39,
    -18,
    -13,
    -10,
    -8,
    ...Array.from({ length: 2 * n + 1 }, (_, i) => ((i - n) * 7) / n),
    8,
    10,
    13,
    18,
    39,
  ];
  const ejeX = eje(55),
    ejeZ = eje(48);
  for (const [j, z] of ejeZ.entries())
    for (const [k, x] of ejeX.entries()) {
      const a = x + (azar() - 0.5) * 0.084,
        b = z + (azar() - 0.5) * 0.084;
      const d = max(abs(x) - ANCHO, abs(z) - FONDO);
      const matiz =
        0.41 +
        0.242 * sin(a * 2.013 - b * 1.443) +
        0.189 * cos(a * 3.25 + b * 0.818) +
        0.108 * cos(6.055 * b) +
        0.113 * azar();
      const paso = i === 1 ? cos(a * 0.763) * 1.75 : sin(a * 1.24 + 0.187) * 1.728;
      const senda = 1 - rampa(abs(b - paso) + 0.147 * sin(4.128 * a) + 0.154 * azar(), 0.287, 1.446);
      color
        .copy(base)
        .lerp(verde, rampa(matiz, 0.264, 0.833))
        .lerp(pista, senda * 0.764 + 0.111);
      color.lerp(verde, rampa(d, -0.701, 0.081) * 0.72);
      color.lerp(sombra, rampa(d, -0.157, 3.646) * 0.922);
      let oscuridad = 1;
      for (const roca of piedras) {
        const o = hypot(a - roca.x - 0.079, b - roca.z + 0.058) - roca.r;
        oscuridad = min(oscuridad, 0.232 + 0.768 * rampa(o, -0.183, 0.213));
      }
      color.multiplyScalar((0.941 + 0.119 * azar()) * oscuridad);
      puntos.push(a, loma(a, b), b);
      tintes.push(color.r, color.g, color.b);
      if (k && j) {
        const q = j * ejeX.length + k,
          p = q - ejeX.length;
        indices.push(p - 1, q - 1, p, q - 1, q, p);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
  geo.computeVertexNormals();
  const superficie = new T.Mesh(geo, new T.MeshStandardMaterial({ roughness: 1, vertexColors: true }));
  grupo.add(superficie);
}

interface Pieza {
  matriz: T.Matrix4;
  color: T.Color;
}
function lote(grupo: T.Group, geometria: T.BufferGeometry) {
  const lista: Pieza[] = [];
  const obj = new T.Object3D();
  function pieza(tinte: string, x: number, y: number, z: number, a: number, h: number, b: number, rx = 0, ry = 0, rz = 0) {
    obj.position.set(x, y, z);
    obj.scale.set(a, h, b);
    obj.rotation.set(rx, ry, rz);
    obj.updateMatrix();
    lista.push({ matriz: obj.matrix.clone(), color: new T.Color(tinte) });
  }
  function cerrar(viento?: { value: number }) {
    const material = new T.MeshStandardMaterial({ roughness: 1 });
    if (viento)
      material.onBeforeCompile = s => {
        s.uniforms.uViento = viento;
        s.vertexShader = s.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
       uniform float uViento;`,
          )
          .replace(
            '#include <project_vertex>',
            `vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
       float t=dot(instanceMatrix[3].xz,vec2(-.83,.937))-uViento*3.8;
       float altura=length(instanceMatrix[1].xyz)*(.5+position.y);
       mvPosition.xyz+=vec3(-.061,-.036,.049)*altura*(.67+sin(t)+.36*sin(4.083*t));
       mvPosition=modelViewMatrix*mvPosition;
       gl_Position=projectionMatrix*mvPosition;`,
          );
      };
    const m = new T.InstancedMesh(geometria, material, lista.length);
    lista.forEach(({ matriz, color }, i) => {
      m.setMatrixAt(i, matriz);
      m.setColorAt(i, color);
    });
    m.computeBoundingSphere();
    if (viento && m.boundingSphere) m.boundingSphere.radius += 0.42;
    grupo.add(m);
    lista.length = 0;
  }
  return { pieza, cerrar };
}

export function montarPrado(i: number, piedras: Piedras) {
  const grupo = new T.Group();
  let n = 934929 + i * 531;
  const azar = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  const tonos = ['#523b39', '#734b37', '#63443b', '#8b6255', '#584141', '#784730'];
  const verdes = ['#3c692f', '#628439', '#5b762f', '#51743b', '#799a36', '#97aa3c'];
  const flor = ['#fff2cd', '#ffad54', '#f7a6bb'][i];
  const elegir = (a: string[]) => a[floor(azar() * a.length)];
  const bloques = lote(grupo, new T.IcosahedronGeometry(0.5, 0)),
    p = bloques.pieza;
  const caras = lote(grupo, new T.IcosahedronGeometry(0.5, 1));
  const hojas = lote(grupo, new T.OctahedronGeometry(0.5));
  const tallos = lote(grupo, new T.ConeGeometry(0.5, 1, 4));
  claro(grupo, i, piedras, azar);
  // Cada roca que impide el paso tiene un lomo claro identificable.
  for (const { x, z, r } of piedras) {
    caras.pieza(
      i === 1 ? '#39303a' : i === 2 ? '#54423f' : '#4a3836',
      x,
      0.04,
      z,
      2.1 * r,
      1.385 * r,
      2.11 * r,
      -0.167,
      azar() * PI,
      0.109,
    );
    p(
      i === 1 ? '#674847' : i === 2 ? '#7e7252' : '#916652',
      x - 0.065 * r,
      0.344 * r,
      z - 0.06 * r,
      1.969 * r,
      1.119 * r,
      1.854 * r,
      0.05,
      azar() * PI,
      0.213,
    );
    for (let j = 0; j < 7; j++) {
      const a = j * 2.39,
        b = 0.594 + azar() * 0.486;
      const u = x + r * b * cos(a),
        v = z + r * b * sin(a);
      p(j % 2 ? '#b79260' : '#a0ab46', u, 0.388 * r, v, r * 0.462, r * 0.437, r * 0.497, -0.181, a, 0.149);
    }
  }
  if (i === 1)
    for (const { x, z } of RASTROS[1]) {
      caras.pieza('#603426', x, 0, z, 0.645, 0.056, 0.552);
      caras.pieza('#271a26', x, 0.031, z, 0.454, 0.03, 0.325);
      for (let j = 0; j < 11; j++) {
        const a = (j * PI * 2) / 11,
          r = 0.283 + azar() * 0.051;
        p(j % 2 ? '#9b5836' : '#b87645', x + cos(a) * r, 0.042, z + sin(a) * r * 0.907, 0.181, 0.114, 0.138, 0, -a);
      }
    }
  // Piedras de cerramiento, siempre más allá de la zona de paso.
  for (let lado = 0; lado < 4; lado++) {
    const signo = lado < 2 ? -1 : 1;
    const vertical = lado % 2 === 0;
    let u = vertical ? -FONDO - 0.584 : -ANCHO;
    for (; u < (vertical ? FONDO + 0.531 : ANCHO);) {
      const largo = 0.379 + azar() * 0.536;
      const v = 0.685 + 0.093 * sin(6.299 * u) + azar() * 0.175;
      const x = vertical ? signo * (ANCHO + v) : u + largo * 0.5,
        z = vertical ? u + largo * 0.5 : signo * (FONDO + v);
      const h = (0.499 + 0.401 * azar()) * (z > 3 || x < -4 ? 0.739 : 1.324);
      p(elegir(tonos), x, 0.069, z, largo * 1.615, h, 0.707, 0.054, vertical ? PI * 0.5 : 0.022, 0.172 * azar());
      if (i === 1 || azar() < 0.441) {
        p(elegir(tonos), x, 0.347 * h, z, largo * 1.283, 0.737 * h, 0.597, 0.186, vertical ? PI * 0.5 : 0.089, 0.071);
      }
      u += largo;
    }
  }
  for (let j = 0; j < 712; j++) {
    const x = azar() * 17.36 - 8.68,
      z = azar() * 15.9 - 7.95;
    const d = max(abs(x) - ANCHO, abs(z) - FONDO);
    if (d < 0.322) continue;
    const h = (0.174 + 0.62 * azar()) * (d < 1.084 ? 0.586 : min(1.83, d * 0.723));
    const y = loma(x, z) - 0.06;
    if (j % 4 === 0) {
      p(elegir(tonos), x, y, z, h * 1.872, h * 1.43, h * 1.474, 0.136, azar() * PI, 0.207);
    } else {
      p('#355c36', x, y, z, h * 1.92, h * 1.38, h * 1.661);
      for (let k = 0; k < 4; k++) {
        const a = k * 1.571 + j;
        p(
          elegir(verdes),
          x + cos(a) * h * 0.593,
          y + h * 0.47,
          z + sin(a) * h * 0.62,
          h * 1.059,
          h * 0.831,
          h * 1.129,
          0.105,
          a,
          0.321,
        );
      }
    }
  }
  // Rosetas y flores entre piedras. Las del interior quedan a ras del suelo.
  for (let j = 0; j < 148; j++) {
    const x = azar() * 11.29 - 5.644,
      z = azar() * 9.59 - 4.795;
    const d = max(abs(x) - ANCHO, abs(z) - FONDO);
    if (d < -0.48 && j % 6) continue;
    if (piedras.some(p => hypot(x - p.x, z - p.z) < p.r + 0.066)) continue;
    const r = (0.212 + 0.261 * azar()) * (d < -0.038 ? 0.418 : 1);
    const y = loma(x, z) + 0.024;
    p('#69833c', x, y, z, 1.618 * r, 0.163 * r, 1.641 * r);
    for (let k = 0; k < 10; k++) {
      const a = k * 2.399 + j,
        f = k / 10;
      hojas.pieza(
        elegir(verdes),
        x + r * (0.66 - 0.439 * f) * sin(a),
        y + r * (0.191 + 0.376 * f),
        z + r * (0.66 - 0.439 * f) * cos(a),
        r * (0.469 - 0.17 * f),
        r * (1.025 - 0.381 * f),
        r * 0.273,
        (1.292 - 0.791 * f) * cos(a),
        0,
        -(1.292 - 0.791 * f) * sin(a),
      );
    }
    if (j % 4 === 0) continue;
    const h = r * (0.653 + 0.479 * azar()),
      tono = j % 5 ? flor : '#ffbb4e';
    tallos.pieza('#476727', x, y + h * 0.432, z, 0.046, h * 1.13, 0.052);
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3;
      p(tono, x + r * 0.237 * sin(a), y + h, z + r * 0.237 * cos(a), r * 0.227, r * 0.156, r * 0.444, 0.241, a);
    }
    p('#f99633', x, y + h + 0.038, z, 0.328 * r, 0.242 * r, 0.329 * r);
  }
  // Mechones y diminutas motas de picón sobre el sendero.
  for (let j = 0; j < 787; j++) {
    const x = azar() * 11.92 - 5.96,
      z = azar() * 9.929 - 4.965;
    const d = max(abs(x) - ANCHO, abs(z) - FONDO);
    const y = loma(x, z);
    if (d < -0.638 && j % 6) {
      const u = 0.027 + 0.04 * azar();
      p(j % 2 ? '#e7b767' : '#ae7745', x, y + 0.01, z, u, 0.017, u * 1.474, 0, j);
      continue;
    }
    const h = (0.273 + azar() * 0.467) * (d < -0.049 ? 0.232 : 1);
    const matiz = azar() < 0.423 ? elegir(verdes) : i === 1 ? '#eaa849' : '#b3b336';
    for (let k = 0; k < 5; k++) {
      const ang = j + k;
      tallos.pieza(
        matiz,
        x + 0.103 * sin(ang),
        y + h * 0.331,
        z + 0.105 * cos(ang),
        0.063 + h * 0.127,
        h * (0.667 + azar() * 0.536),
        0.052 + h * 0.074,
        0.195 + 0.416 * cos(ang),
        0,
        0.317 + 0.344 * sin(ang),
      );
    }
  }
  const viento = { value: 0 };
  bloques.cerrar();
  caras.cerrar();
  hojas.cerrar(viento);
  tallos.cerrar(viento);
  return { grupo, viento };
}

import * as T from 'three';
import { A_PUNTO, PASADA, SECTORES, QUESO, AGUACATE, type TurnoArepas } from '../../sistemas/Arepas';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos, sqrt } = Math;
const { lerp, smoothstep } = T.MathUtils;
const tau = 2 * PI;
export const RADIO = 1.956;

/** Los dos discos comparten un perfil abombado, pero se tuestan y se
 * levantan por separado. La costura central se abre para el relleno. */
function mitad(semilla: number) {
  const g = new T.BufferGeometry();
  const lon = 48;
  const perfil = [
    [0, 0.284],
    [0.267, 0.282],
    [0.458, 0.279],
    [0.628, 0.271],
    [0.783, 0.264],
    [0.871, 0.251],
    [0.936, 0.218],
    [0.977, 0.163],
    [0.996, 0.088],
    [1, 0.041],
    [1, 0],
    [0.947, -0.002],
    [0, -0.002],
  ];
  const n = lon * perfil.length;
  const pos = new T.BufferAttribute(new Float32Array(3 * n), 3);
  const color = new T.BufferAttribute(new Float32Array(3 * n), 3);
  const ind: number[] = [];
  const tintas: number[] = [];
  const clara = new T.Color('#ffe3a2'),
    cruda = new T.Color('#ffefbf'),
    corteza = new T.Color('#dc8328'),
    quemada = new T.Color('#58301f');
  for (let i = 0; i < perfil.length; i++)
    for (let j = 0; j < lon; j++) {
      const k = i * lon + j,
        l = i * lon + ((j + 1) % lon);
      if (i < perfil.length - 1) {
        if (i < perfil.length - 2) ind.push(k, k + lon, l + lon);
        if (i > 0) ind.push(k, l + lon, l);
      }
      tintas[k] = 0.5 + 0.33 * sin((i ? j : 1) * 1.858 + semilla + i * 0.463) + 0.142 * cos(i * 11.843 + j * 4.186);
    }
  g.setIndex(ind);
  g.setAttribute('position', pos);
  g.setAttribute('color', color);
  // La cara de arriba y el canto tienen colores de tueste distintos.
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.972 }));
  m.receiveShadow = true;
  m.castShadow = true;
  const { pieza: p, bola, reunir } = tallerDePiezas();
  const pecas = new T.Group();
  for (let i = 0; i < 46; i++) {
    const a = 2.399963 * i + semilla,
      d = 0.259 * sqrt(i + 0.43),
      u = 0.083 + 0.134 * (1 + sin(a * 8.46));
    p(
      i % 3 ? '#ac5725' : '#d68428',
      d * sin(a),
      0.284 - 0.034 * (d / RADIO) ** 3,
      d * cos(a),
      u,
      0.018 + 0.022 * (1 + sin(i)),
      u * (0.779 + 0.245 * cos(i)),
      bola,
      0,
      a,
    );
  }
  reunir(pecas, false);
  m.add(pecas);
  const c = new T.Color();
  let actual = -1,
    anterior = '',
    pulso = -1;
  function cambiar(borde: readonly number[], calor: number, golpe: number) {
    const marca = borde.join();
    if (anterior !== marca || golpe !== pulso) {
      let media = 0;
      for (const n of borde) media += n / SECTORES;
      for (let j = 0; j < lon; j++) {
        const a = (j * tau) / lon;
        const k = (j * SECTORES) / lon;
        const primero = Math.floor(k);
        const local = lerp(borde[primero], borde[(primero + 1) % SECTORES], smoothstep(k - primero, 0, 1));
        const r =
          lerp(1.194, RADIO, 0.19 * media + 0.81 * local) * (1 + 0.013 * cos(a * 7) + 0.008 * sin(a * 13) + 0.043 * golpe);
        const abombado = 1 - 0.51 * local - 0.49 * media;
        for (let i = 0; i < perfil.length; i++) {
          const [u, h] = perfil[i];
          const y = (h + lerp(1 - media, abombado, u) * h * 1.952 * sqrt(1 - u * u)) * (1 - 0.111 * golpe);
          pos.setXYZ(i * lon + j, r * u * sin(a), y, r * u * cos(a));
        }
      }
      pos.needsUpdate = true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
      anterior = marca;
      pulso = golpe;
    }
    if (calor === actual) return;
    actual = calor;
    const seco = smoothstep(calor, 0.04, 1.37),
      oscuro = smoothstep(calor, 1.28, PASADA);
    for (let i = 0; i < n; i++) {
      const canto = i >= 7 * lon && i < 11 * lon;
      const t = tintas[i];
      c.copy(cruda)
        .lerp(clara, 0.43 * t + 0.55 * seco)
        .lerp(corteza, seco * (0.31 + t * 0.419 + (canto ? 0.291 : 0)))
        .lerp(quemada, oscuro * (0.674 + 0.321 * t));
      if (i >= 11 * lon) c.copy(cruda).lerp(clara, 0.39 + 0.11 * t);
      color.setXYZ(i, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
    pecas.visible = calor > 0.515;
    if (pecas.visible) {
      const f = smoothstep(calor, 0.515, A_PUNTO);
      pecas.scale.y = 0.854 + 0.17 * f;
    }
  }
  return { m, cambiar };
}

export function ingredientes(tipo: number) {
  const g = new T.Group(),
    { pieza: p, cubo, bola, reunir } = tallerDePiezas();
  if (tipo === QUESO) {
    for (let i = -1; i <= 1; i++) {
      const a = 0.331 * i;
      p(i ? '#ffcd58' : '#ffb934', 0.725 * i, 0.101, 0, 0.853, 0.204, 2.079, cubo, 0, a);
      p(i ? '#ffe891' : '#ffdd72', 0.725 * i, 0.228, 0, 0.843, 0.097, 2.083, cubo, 0, a);
      for (let k = 0; k < 4; k++) {
        const x = 0.173 * cos(i + k + 1),
          z = (k - 1.5) * 0.436;
        p(
          '#de872c',
          0.725 * i + x * cos(a) + z * sin(a),
          0.278,
          z * cos(a) - x * sin(a),
          0.152 + 0.063 * sin(k),
          0.027,
          0.158,
          bola,
        );
      }
    }
  } else {
    const pulpa = new T.SphereGeometry(0.5, 12, 8);
    for (let i = -1; i <= 1; i++) {
      const a = i * 0.533 - 0.17;
      const x = 0.773 * i;
      p('#548030', x, 0.154, 0.038, 0.857, 0.354, 2.485, pulpa, 0, a);
      p('#9bbb46', x, 0.208, 0.016, 0.831, 0.36, 2.467, pulpa, 0, a);
      p('#d7df58', x - 0.086 * cos(a), 0.275, 0.034, 0.64, 0.292, 2.356, pulpa, 0, a);
      p('#f0e275', x - 0.132 * cos(a), 0.346, 0.159, 0.372, 0.197, 1.73, pulpa, 0, a);
    }
    pulpa.dispose();
  }
  reunir(g);
  return g;
}

export function masa() {
  const grupo = new T.Group(),
    base = mitad(0.774),
    tapa = mitad(1.459);
  base.m.scale.y = -1;
  base.m.position.y = 0.004;
  const queso = ingredientes(QUESO),
    aguacate = ingredientes(AGUACATE);
  grupo.add(base.m, tapa.m, queso, aguacate);
  const puntos = Array<number>(SECTORES).fill(0);
  function disponer(
    t: TurnoArepas,
    dt: number,
    quieto: boolean,
    apertura: number,
    golpear: number,
    vuelo: number,
    entrada: number,
  ) {
    let suma = 0;
    for (let i = 0; i < SECTORES; i++) {
      const meta = t.borde & (1 << i) ? 1 : 0;
      puntos[i] = quieto ? meta : T.MathUtils.clamp(meta, puntos[i] - dt * 6.7, puntos[i] + dt * 6.7);
      suma += puntos[i] / SECTORES;
    }
    base.cambiar(puntos, t.calor[0], golpear);
    tapa.cambiar(puntos, t.calor[1], golpear);
    tapa.m.rotation.x = -0.579 * apertura;
    tapa.m.position.set(0, 0.874 * apertura - 0.004, -0.394 * apertura);
    queso.visible = !!(t.relleno & QUESO);
    aguacate.visible = !!(t.relleno & AGUACATE);
    queso.position.set(0, entrada === QUESO ? vuelo : 0, 0.623);
    aguacate.position.set(0, (queso.visible ? 0.279 : 0) + (entrada === AGUACATE ? vuelo : 0), 0.648);
    return lerp(0.839, 0.284, suma) * (1 - 0.111 * golpear);
  }
  return { grupo, disponer };
}

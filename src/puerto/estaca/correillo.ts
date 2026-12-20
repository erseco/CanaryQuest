import * as T from 'three';
import { grupo, type TallerSalon } from '../pena/madera';
const { PI, sin } = Math;
const casco = '#242936',
  rojo = '#a03828',
  hueso = '#fff1cc',
  oro = '#ebb33a',
  teca = '#bc7640',
  alquitran = '#262731';
// Secciones de popa a proa. La manga se estrecha en ambas extremidades.
// El plano de flotación es y=0. Los dos botes cuelgan de los pescantes.
const secciones = [
  [-6.91, 0.013, 0.807],
  [-6.655, 0.597, 0.704],
  [-6.038, 0.947, 0.641],
  [-4.596, 1.128, 0.558],
  [-2.74, 1.18, 0.498],
  [-0.78, 1.18, 0.462],
  [1.874, 1.156, 0.471],
  [3.823, 1.103, 0.53],
  [4.971, 0.947, 0.583],
  [5.752, 0.717, 0.638],
  [6.274, 0.467, 0.731],
  [6.915, 0.016, 0.983],
];
function forro(g: T.Group) {
  const puntos: number[] = [],
    indices: number[] = [],
    color: number[] = [];
  const colores = [rojo, casco, hueso, teca, hueso, casco, rojo];
  for (let i = 0; i < secciones.length; i++) {
    const [x, w, h] = secciones[i];
    const f = x > 5.7 ? 1 : x < -6 ? -1 : 0;
    const perfil = [
      [x - f * 0.237, -0.34, -w * 0.663],
      [x - f * 0.078, 0.098, -w * 0.913],
      [x, h, -w],
      [x, h + 0.067, -w],
      [x, h + 0.067, w],
      [x, h, w],
      [x - f * 0.078, 0.098, w * 0.913],
      [x - f * 0.237, -0.34, w * 0.663],
    ];
    for (let k = 0; k < 7; k++) {
      const c = new T.Color(colores[k]);
      puntos.push(...perfil[k], ...perfil[k + 1]);
      color.push(c.r, c.g, c.b, c.r, c.g, c.b);
      const b = puntos.length / 3 - 1;
      if (i) indices.push(b - 15, b - 14, b - 1, b - 14, b, b - 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.846, flatShading: true }),
  );
  m.castShadow = m.receiveShadow = true;
  g.add(m);
}
export function correillo(o: TallerSalon, padre: T.Group) {
  const { p, cilindro, bola, taza, viga, unir } = o;
  const g = grupo(padre);
  forro(g);
  p(hueso, -0.26, 0.905, 0, 6.037, 0.783, 2.066);
  p('#8c5130', -0.264, 1.31, 0, 6.612, 0.112, 2.367);
  p(hueso, -0.264, 1.282, 0, 6.69, 0.097, 2.41);
  p('#a55432', -6.006, 0.897, 0, 1.016, 0.373, 1.531);
  p('#e7c39a', -6.008, 1.093, 0, 1.145, 0.077, 1.595);
  p(hueso, -0.431, 1.544, 0, 3.911, 0.388, 1.266);
  p('#a25b33', 1.927, 1.691, 0, 1.055, 0.691, 1.607);
  p('#465165', 1.944, 1.832, 0, 1.062, 0.276, 1.63);
  p(hueso, 1.876, 2.031, 0, 1.773, 0.121, 2.221);
  p('#a66a3c', 1.886, 2.097, 0, 1.739, 0.066, 2.188);
  // Puente descubierto, cristales, ventiladores de caperuza y ojos de buey.
  for (const d of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const x = -2.977 + i * 0.445;
      p('#23506a', x, 0.936, 1.041 * d, 0.263, 0.328, 0.04);
      p('#ddba89', x, 0.769, d * 1.058, 0.329, 0.038, 0.058);
    }
    for (let i = 0; i < 10; i++) {
      const x = -3.749 + i * 0.795;
      p(oro, x, 0.294, d * 1.178, 0.157, 0.052, 0.157, cilindro, PI / 2);
      p('#133244', x, 0.293, d * 1.208, 0.113, 0.035, 0.113, cilindro, PI / 2);
    }
    for (let i = 0; i < 19; i++) p(hueso, -3.503 + i * 0.357, 1.529, d * 1.148, 0.035, 0.391, 0.038);
    p('#c59252', -0.29, 1.736, d * 1.148, 6.509, 0.047, 0.051);
    for (let i = 0; i < 4; i++) p(hueso, 1.419 + i * 0.342, 1.839, d * 0.832, 0.044, 0.329, 0.063);
    for (const x of [-4.56, 4.123]) {
      p(hueso, x, 0.689, 0.517 * d, 1.254, 0.319, 0.721);
      p('#815434', x, 0.865, 0.517 * d, 1.295, 0.06, 0.801);
    }
    // Botes caleteros apoyados fuera de la cubierta.
    for (const x of [-2.089, -0.667]) {
      viga(hueso, [x, 1.379, 0.981 * d], [x, 2.174, 1.194 * d], 0.059);
      viga(hueso, [x, 2.174, 1.194 * d], [x, 2.174, 1.416 * d], 0.062);
      p(alquitran, x, 1.987, d * 1.372, 0.023, 0.383, 0.023);
    }
    p(hueso, -1.379, 1.774, d * 1.379, 2.311, 0.511, 0.617, taza);
    p('#974b27', -1.379, 1.904, d * 1.379, 2.024, 0.311, 0.558, taza);
    p('#d7ba82', -1.379, 1.981, d * 1.379, 1.93, 0.176, 0.535, taza);
    for (const x of [0.502, -1.837]) {
      p(oro, x, 2.018, d * 0.361, 0.172, 0.623, 0.172, cilindro);
      p(oro, x + 0.067, 2.339, d * 0.361, 0.325, 0.267, 0.267, taza);
      p('#9b3b22', x + 0.19, 2.339, d * 0.361, 0.241, 0.091, 0.241, cilindro, 0, 0, PI / 2);
    }
  }
  for (const [x, h] of [
    [-4.467, 3.114],
    [4.168, 3.956],
  ]) {
    viga(teca, [x, 0.656, 0], [x - 0.291, h, 0], 0.078, 0.078, cilindro);
    p(hueso, x - 0.23, h - 0.093, 0, 0.104, 0.325, 0.104, cilindro);
    p('#785138', x - 0.193, h * 0.81, 0, 0.076, 0.073, 1.827);
    for (const d of [-1, 1]) viga('#61423b', [x - 0.248, h - 0.29, 0], [x + 0.211, 0.667, d * 0.938], 0.021);
    viga('#4c3b39', [x - 0.247, h - 0.197, 0], [x > 0 ? 6.762 : -6.638, 0.928, 0], 0.023);
    viga(oro, [x, 0.92, 0.123], [x + (x > 0 ? 1.39 : -1.295), 1.838, 0.17], 0.079);
  }
  viga('#43333b', [-4.726, 3.093, 0], [3.88, 3.927, 0], 0.021);
  // La chimenea se inclina hacia la popa.
  p('#db941a', -0.573, 2.369, 0, 0.749, 1.667, 0.74, cilindro, 0, 0, 0.131);
  p(casco, -0.678, 3.106, 0, 0.781, 0.319, 0.776, cilindro, 0, 0, 0.131);
  p('#b87524', -0.651, 2.961, 0, 0.803, 0.037, 0.786, cilindro, 0, 0, 0.131);
  unir(g);
  const penacho = grupo(g, -0.719, 3.279, 0);
  const nube = new T.Mesh(
    new T.IcosahedronGeometry(0.5, 0),
    new T.MeshStandardMaterial({
      color: '#989095',
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
      flatShading: true,
    }),
  );
  const humo = Array.from({ length: 6 }, (_, i) => {
    const a = i ? nube.clone() : nube;
    penacho.add(a);
    return a;
  });
  const bandera = grupo(g, -4.76, 3.06, 0);
  for (const d of [-1, 1]) p('#b63729', -0.391, d * 0.161, 0, 0.785, 0.109, 0.032);
  p('#ffcb5c', -0.391, 0, 0, 0.785, 0.217, 0.032);
  p(oro, 0, 0.251, 0, 0.121, 0.121, 0.121, bola);
  unir(bandera);
  function avanzar(t: number) {
    bandera.rotation.y = 0.24 * sin(t * 4.523) + 0.114 * sin(t * 9.144);
    bandera.rotation.z = 0.116 * sin(t * 2.841);
    for (const [i, a] of humo.entries()) {
      const u = (i / 6 + t * 0.247) % 1;
      const r = (0.254 + 0.641 * u) * Math.min(1, (1 - u) * 4.522, u * 11.863);
      a.position.set(-0.22 * u - 2.116 * u * u, 0.273 + 1.106 * u, 0.13 * sin(i * 1.964 + u * 6));
      a.scale.set(r * 1.446, r, r);
      a.rotation.z = u * 2.426 + i * 3;
    }
  }
  avanzar(0.242);
  return { casco: g, avanzar };
}

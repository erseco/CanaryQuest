import * as T from 'three';
import { grupo, type TallerSalon, cal, caoba, carbon, cedro, nogal, tea, junco } from './madera';
import { PORCHE, ESCALERA, RELLANO, escalera } from './comedor-plano';
const { PI, cos, sin, hypot } = Math;
const perfil = [
  [-9.571, -5.151],
  [-9.571, -9.736],
  [-8.574, -11.829],
  [-5.31, -13.737],
  [-1.88, -14.319],
  [2.067, -14.317],
  [5.65, -13.667],
  [8.572, -11.881],
  [9.422, -9.758],
  [9.422, -5.151],
];

/** El suelo y el artesonado siguen el mismo quiebro del ventanal. */
function entarimado(o: TallerSalon, g: T.Group) {
  const forma = new T.Shape(perfil.map(([x, z]) => new T.Vector2(x, -z)));
  const geo = new T.ShapeGeometry(forma).rotateX(-PI * 0.5);
  const uv = geo.attributes.uv,
    v = geo.attributes.position;
  for (let i = 0; i < v.count; i++) uv.setXY(i, v.getX(i) / 4.715, v.getZ(i) / 4.715);
  const b = document.createElement('canvas'),
    n = (b.width = b.height = 512),
    c = b.getContext('2d')!;
  c.fillStyle = '#77462d';
  c.fillRect(0, 0, n, n);
  const tonos = ['#c37c45', '#b97040', '#bc7c53', '#bd7140', '#b5633f', '#c6804c', '#d08a50'];
  for (let j = 0; j < 20; j++)
    for (let i = -1; i < 4; i++) {
      const x = j * 25.6,
        y = i * 128 + 41 * (j % 3);
      c.fillStyle = tonos[Math.floor(o.azar() * tonos.length)];
      c.fillRect(x + 0.49, y + 0.61, 24.825, 127.336);
      c.fillStyle = '#ffe2a236';
      c.fillRect(x + 0.67, y + 0.64, 0.971, 126.113);
      for (let k = 0; k < 15; k++) {
        c.fillStyle = k % 2 ? '#78402132' : '#ffce821f';
        c.fillRect(x + o.azar() * 24, y + o.azar() * 103, 1.116, o.azar() * 26);
      }
      if (o.azar() < 0.19) {
        c.fillStyle = '#66301963';
        c.beginPath();
        c.ellipse(x + 12, y + 36, 1.673, 5.483, 0.136, 0, PI * 2);
        c.fill();
      }
    }
  const map = new T.CanvasTexture(b);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  const suelo = new T.Mesh(geo, new T.MeshStandardMaterial({ map, roughness: 0.65, side: T.DoubleSide }));
  suelo.receiveShadow = true;
  g.add(suelo);
  const cielo = grupo(g);
  const techo = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#6e3c28', side: T.BackSide, roughness: 0.777 }));
  techo.position.y = 4.307;
  cielo.add(techo);
  for (let j = -10; j <= 10; j++) {
    const x = j * 0.858,
      d = 9.261 - 0.039 * x * x;
    o.p(j % 2 ? nogal : caoba, x, 4.117, -5.195 - 0.5 * d, 0.156, 0.293, d);
    for (let i = 0; i < 4; i++) o.p(cedro, x, 4.237, -5.751 - i * 1.548, 0.832, 0.126, 0.108);
  }
  for (const z of [-6.148, -9.16, -11.473]) o.p('#49271f', 0, 3.978, z, 19 - 0.087 * (z + 6.03) ** 2, 0.35, 0.297);
  o.unir(cielo);
  return cielo;
}

function huecos(o: TallerSalon, salon: T.Group) {
  const vidrio = grupo(salon);
  const v: number[] = [],
    tri: number[] = [];
  for (let i = 1; i < perfil.length; i++) {
    const [x, z] = perfil[i - 1],
      [a, b] = perfil[i];
    const l = hypot(a - x, b - z),
      n = Math.ceil(l / 2.424),
      giro = -Math.atan2(b - z, a - x);
    const horizontal = (color: string, y: number, h: number, d: number) =>
      o.p(color, (x + a) / 2, y, (z + b) / 2, l + 0.057, h, d, o.cubo, 0, giro);
    horizontal(nogal, 0.201, 0.424, 0.273);
    horizontal(cedro, 0.458, 0.128, 0.362);
    horizontal(caoba, 4.038, 0.533, 0.32);
    horizontal(tea, 3.754, 0.089, 0.256);
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      o.p(
        k === 0 ? caoba : nogal,
        x + u * (a - x),
        2.103,
        z + u * (b - z),
        k === 0 ? 0.139 : 0.076,
        3.849,
        0.171,
        o.cubo,
        0,
        giro,
      );
    }
    const p = v.length / 3;
    v.push(x, 0.448, z, a, 0.448, b, a, 3.799, b, x, 3.799, z);
    tri.push(p, p + 1, p + 2, p, p + 2, p + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setIndex(tri);
  g.computeVertexNormals();
  const cristal = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.115,
      roughness: 0.113,
      color: '#a2e3e1',
      depthWrite: false,
    }),
  );
  cristal.material.forceSinglePass = true;
  vidrio.add(cristal);
  o.unir(vidrio);
  for (let i = -5; i <= 5; i++) {
    const z = -14.017 + 0.069 * i * i;
    o.p('#743925', i * 1.491, 0.019, z + 0.371, 1.416, 0.025, 0.075, o.cubo, 0, -0.093 * i);
  }
  o.unir(salon);
  return vidrio;
}

function bajada(o: TallerSalon, sala: T.Group) {
  const { p, unir, viga } = o;
  const rellano = grupo(sala),
    fondo = grupo(sala);
  const { n, huella, inicio } = ESCALERA;
  p(cedro, 0, PORCHE - 0.119, 2.426, 4.261, 0.237, 2.522);
  for (let k = 0; k < 11; k++) p(k % 2 ? tea : cedro, 0, PORCHE + 0.003, 1.217 + k * 0.238, 4.249, 0.013, 0.231);
  for (let i = 0; i < n; i++) {
    const z = inicio - huella * (i + 0.5),
      y = escalera(z);
    p(nogal, 0, y - 0.136, z, 2.593, 0.246, huella + 0.04);
    p(i % 3 ? tea : cedro, 0, y - 0.024, z, 2.631, 0.048, huella + 0.012);
    p(junco, 0, y - 0.017, z - huella * 0.48, 2.625, 0.022, 0.021);
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j <= 7; j++) {
      const z = RELLANO + ((inicio - RELLANO) * j) / 7;
      p(caoba, s * 1.246, escalera(z) + 0.319, z, 0.125, 1.342, 0.127);
    }
    viga(cedro, [s * 1.246, 0.977, RELLANO], [s * 1.246, PORCHE + 0.977, inicio], 0.168, 0.147);
    viga(nogal, [s * 1.246, 0.17, RELLANO], [s * 1.246, PORCHE + 0.17, inicio], 0.121);
    viga('#e2a56a', [s * 1.246, 1.044, RELLANO], [s * 1.246, PORCHE + 1.044, inicio], 0.114, 0.062);
    p(nogal, s * 1.247, PORCHE + 0.966, 1.776, 0.158, 0.146, 1.245);
    p(caoba, s * 1.247, PORCHE + 0.417, 2.357, 0.166, 1.095, 0.163);
  }
  unir(rellano);
  for (const lado of [-1, 1]) {
    p(cal, lado * 2.109, 3.461, 0.83, 0.317, 6.731, 5.329);
    p(nogal, lado * 1.919, PORCHE + 0.107, 1.95, 0.069, 0.214, 2.798);
    p(tea, lado * 1.857, 6.492, 0.827, 0.25, 0.198, 5.441);
    o.basalto(fondo, lado * 2.063, 2.698, -1.882, 0.564, 5.397, 0.558);
    p(cal, lado * 5.944, 1.994, -4.973, 7.633, 4.236, 0.266);
    for (let k = 0; k < 5; k++) p(cedro, lado * (2.832 + 1.421 * k), 2.013, -5.133, 0.148, 4.12, 0.121);
  }
  unir(fondo);
  return { lateral: fondo, escalones: rellano };
}

/** Helechos de hojas arqueadas y rosetas altas al pie de la escalera. */
function matas(o: TallerSalon, sala: T.Group) {
  const { p, azar, viga, bola, rama } = o;
  const macizos = grupo(sala);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const z = -2.56 - j * 1.289,
        h = escalera(z) + 0.25;
      o.basalto(macizos, s * 2.476, h * 0.5, z, 1.904, h, 1.31);
      p('#564436', s * 2.481, h + 0.013, z, 1.755, 0.057, 1.185);
      for (let k = 0; k < 14; k++) {
        const a = k * 2.391,
          x = s * (2.423 + 0.172 * sin(3 * a)),
          d = z + 0.231 * cos(2 * a);
        const l = 0.431 + azar() * 0.314,
          r = 0.238 + azar() * 0.456;
        const u = x + l * cos(a),
          v = d + l * sin(a);
        const y = h + r;
        const color = ['#336e36', '#92b345', '#327147', '#658e34', '#497e52'][k % 5];
        viga(color, [x, h, d], [u, y, v], 0.191, 0.096, rama);
        const f = 0.267 + 0.147 * azar();
        p(color, u + 0.153 * cos(a), y, v + 0.153 * sin(a), 0.272, 0.134, f + 0.329, bola, 0, PI * 0.5 - a, 0.087);
        if (k % 3 === 0) p(j % 2 ? '#f6502d' : '#fff0ad', u, y + 0.111, v, 0.112, 0.166, 0.119, bola, 0, a, 0.284);
      }
    }
  }
  o.unir(macizos);
  return macizos;
}

function pilares(o: TallerSalon, sala: T.Group) {
  const fustes = grupo(sala);
  for (const [x, centro] of [
    [-3.097, -8.843],
    [3.169, -10.274],
  ]) {
    o.basalto(fustes, x, 2.009, centro, 0.754, 4.197, 0.743);
    o.sombra(x, centro, 1.319, 0.986);
    for (let i = 0; i < 32; i++) {
      const a = i % 2 ? -1 : 1;
      const y = 0.161 + o.azar() * 3.719,
        z = centro + 0.604 * (o.azar() - 0.5);
      o.p(i % 3 ? '#617040' : '#899141', x + a * 0.377, y, z, 0.057, 0.118, 0.185, o.bola, 0, 0, i);
      if (i % 3 === 0) o.p('#7a8a47', x + 0.693 * (o.azar() - 0.5), y, centro + 0.387, 0.227, 0.157, 0.056, o.bola);
    }
    o.p(nogal, x, 3.753, centro, 0.92, 0.123, 0.932);
  }
  const aros = grupo(sala);
  const luz = grupo(sala);
  const lamparas = [
    [-2.056, -9.427],
    [1.493, -11.477],
    [-4.562, -11.449],
    [6.863, -8.528],
    [-7.119, -9.036],
    [4.863, -11.472],
  ];
  for (const [x, z] of lamparas) {
    o.p(carbon, x, 3.511, z, 0.037, 1.222, 0.037);
    o.p('#513731', x, 2.924, z, 0.525, 0.716, 0.525, o.cilindro);
    for (let j = 0; j < 69; j++) {
      const a = j * 2.414;
      o.p(
        j % 3 ? '#473c37' : '#695348',
        x + 0.267 * sin(a),
        2.618 + j * 0.009,
        z + 0.267 * cos(a),
        0.165,
        0.115,
        0.133,
        o.bola,
        0,
        a,
        0.26,
      );
    }
    o.p(junco, x, 2.539, z, 0.579, 0.055, 0.579, o.cilindro);
    o.p(junco, x, 3.294, z, 0.578, 0.042, 0.578, o.cilindro);
  }
  o.unir(aros);
  for (const [x, z] of lamparas) {
    o.p('#ffcf7e', x, 2.474, z, 0.537, 0.111, 0.537, o.cilindro);
  }
  const brillo = o.unir(luz);
  brillo.material = brillo.material.clone();
  brillo.material.emissive.set('#ff9f3c');
  return { fustes, aros, luz: brillo };
}

export function salon(o: TallerSalon, sala: T.Group) {
  const techo = entarimado(o, sala),
    ventana = huecos(o, sala),
    { lateral, escalones } = bajada(o, sala);
  const jardineras = matas(o, sala),
    piedra = pilares(o, sala);
  return { techo, ventana, lateral, escalones, jardineras, ...piedra };
}

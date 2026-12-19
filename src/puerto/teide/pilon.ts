import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { CIMA, CRATER, MESA, senda } from '../sitios/teide-plano';

const { sin, cos, hypot, atan2, PI, min, max, exp, abs } = Math;
const { smoothstep, lerp } = T.MathUtils;
/** Desde la estación se mira al sureste por el cable. Al oeste
 * las islas asoman en tres planos por encima de la inversión. */
export function horizonteTeide() {
  const lienzo = document.createElement('canvas'),
    w = (lienzo.width = 3072),
    h = (lienzo.height = 1024);
  const c = lienzo.getContext('2d')!;
  const luz = c.createLinearGradient(0, 0, 0, h);
  for (const [f, v] of [
    [0, '#2e6aaa'],
    [0.151, '#448ac6'],
    [0.335, '#86c6e7'],
    [0.414, '#d7e1da'],
    [0.467, '#ffdea6'],
    [0.517, '#b9d1da'],
    [0.667, '#7eb0d2'],
    [1, '#a8c1d9'],
  ] as const)
    luz.addColorStop(f, v);
  c.fillStyle = luz;
  c.fillRect(0, 0, w, h);
  const sol = c.createRadialGradient(2049, 466, 28, 2049, 466, 571);
  sol.addColorStop(0, '#fff6b8eb');
  sol.addColorStop(0.38, '#ffb06b4d');
  sol.addColorStop(1, '#ffc98600');
  c.fillStyle = sol;
  c.fillRect(1434, 0, 1214, 845);
  const ovalo = (x: number, y: number, a: number, b: number) => {
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, 2 * PI);
    c.fill();
  };
  for (let i = 0; i < 115; i++) {
    const x = (i * 1643.526) % w,
      y = 230 + 123 * sin(i * 0.578) + 21 * cos(i * 3.71);
    c.fillStyle = '#fffded45';
    for (let n = 0; n < 6; n++)
      for (const d of [-w, 0, w])
        ovalo(x + d + 21 * n, y + cos(i + n) * 4, 21 + 13 * cos(i * 4 + n), 1.925 + 1.316 * sin(i * 8 + n));
  }
  for (const [u, base, tamano, alto] of [
    [0.594, 502, 78, 38],
    [0.724, 506, 46, 16],
    [0.684, 518, 89, 29],
  ]) {
    for (let capa = 0; capa < 3; capa++) {
      c.beginPath();
      for (let j = -1; j <= 1.002; j += 0.0125) {
        const cota = alto * (1 - j * j) * (0.76 + 0.25 * cos(j * 4.743 + capa) + 0.14 * sin(j * 9) + 0.06 * cos(j * 32));
        c.lineTo(u * w + j * tamano, base - cota * (1 - 0.261 * capa));
      }
      c.closePath();
      c.fillStyle = ['#7b7185', '#827d95', '#847f96'][capa];
      c.fill();
    }
  }
  // Las capas encajan por la cresta de la anterior. Al sur queda
  // una banda de océano lejana entre el circo y el cielo.
  for (let n = 0; n < 11; n++) {
    c.fillStyle = ['#faf4e1', '#d8e6e9', '#bfcfe0', '#d3e2e8', '#fbf3de'][n % 5];
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 3) {
      const a = (2 * PI * x) / w;
      const bruma = 52 * cos(2 * a + 0.713) + 22 * sin(5 * a) + 8 * sin(27 * a) + 5 * sin(71 * a + n);
      c.lineTo(x, 585 + n * 17 + bruma - 57 * sin(a) + 7 * cos(38 * a + n) + 2 * cos(93 * a + n));
    }
    c.lineTo(w, h);
    c.fill();
  }
  for (let i = 0; i < 475; i++) {
    const x = (i * 1497.86) % w,
      y =
        606 +
        53 * cos((4 * PI * x) / w + 0.713) -
        57 * sin((2 * PI * x) / w) +
        23.633 * cos(i * 0.46) +
        162 * (i / 475) +
        21 * sin((10 * PI * x) / w);
    const a = 26 + 13 * cos(i * 2.166);
    for (const d of [-w, 0, w]) {
      c.fillStyle = '#93a9bf52';
      ovalo(x + d, y + 5, a * 1.24, 16);
      c.fillStyle = '#dfeced86';
      ovalo(x + d, y, a, 10);
      ovalo(x + d + 10, y - 4, a * 0.436, 12);
      c.fillStyle = '#fff4de9b';
      ovalo(x + d - 4, y - 8, a * 0.759, 6 + 3 * sin(i));
    }
  }
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  textura.wrapS = T.RepeatWrapping;
  return textura;
}

const ocre = new T.Color('#ad6638'),
  azabache = new T.Color('#302938'),
  luz = new T.Color('#fff1bd'),
  cobre = new T.Color('#d28c55'),
  sal = new T.Color('#e3c88a'),
  bosque = new T.Color('#326356'),
  roca = new T.Color('#574046'),
  roja = new T.Color('#923125');
function topografia(x: number, z: number) {
  const { d, y } = senda(x, z);
  const dx = x - CIMA.x,
    dz = z - CIMA.z;
  const a = atan2(dz, dx),
    r = hypot(dx, dz * 0.933);
  const sur = sin(a - 0.234) * 0.533 + 0.5;
  const surcos = 0.56 * cos(a * 12 + r * 0.23) + 0.37 * sin(a * 29 - 0.22 * r) + 0.141 * cos(a * 68 + r * 0.334);
  const pilon = 1 - smoothstep(r, 1.764, 21.532);
  const cresta = smoothstep(r, 0, 1.69);
  const cima = pilon * (0.634 + 0.366 * cresta) * CIMA.y * (0.985 + 0.067 * surcos + 0.055 * sin(a * 4));
  const onda = sin(0.627 * x - 0.233 * z + 0.77 * cos(z * 0.454)) + 0.491 * sin(x * 0.335 + z * 0.776);
  const ruido = onda * 0.48 + 0.26 * cos(x * 2.249 - z * 1.627) + 0.16 * sin(x * 1.774 + z * 2.843);
  const lava = smoothstep(surcos + 0.39 * onda, -0.589, 0.607);
  const ladera = max(-37.871, -0.688 * max(0, hypot((x + 3.173) * 0.927, z + 10.446) - 20.625));
  const canadas = smoothstep(z, 28, 56);
  const norte = smoothstep(x - 0.943 * z, 40, 89);
  const muro = exp(-(((hypot(x + 6, z + 5) - 108) / 8.62) ** 2)) * (13.873 + 3.628 * sin(7 * a) + 1.407 * onda);
  const llanura = exp(-(((x + 18) / 21) ** 2 + ((z - 72) / 10.451) ** 2));
  const tosca = canadas * llanura;
  let alto = cima + ladera + ruido * (1 - 0.94 * tosca) + muro;
  const color = roca
    .clone()
    .lerp(ocre, 0.38 + 0.197 * onda)
    .lerp(azabache, lava * 0.72);
  color
    .lerp(cobre, max(0, sur) * pilon * 0.94)
    .lerp(sal, pilon * (1 - 0.72 * lava))
    .lerp(luz, 0.702 * smoothstep(pilon, 0.87, 1));
  color.lerp(bosque, norte * (0.851 + 0.076 * onda)).lerp(sal, tosca * 0.867);
  // Lenguas negras más jóvenes sobre el material claro del Pilón.
  const colada =
    smoothstep(sin(14.381 * a + sin(r * 0.681) * 0.331) + 0.43 * sin(35 * a + r * 0.196), 0.39, 0.921) *
    smoothstep(r, 3.535, 7.618) *
    (1 - smoothstep(r, 16.851, 23.387));
  color.lerp(azabache, 0.915 * colada);
  alto += colada * 0.273;
  // En el flanco norte las crestas verdes se asoman sobre las nubes.
  const divisoria =
    exp(-(((x + z * 0.183 - 27.227) / 9.665) ** 2)) + 0.725 * exp(-(((x + z * 0.134 - 57.453) / 7.986) ** 2));
  const lomo = divisoria * smoothstep(-z, 32, 63) * (1 - smoothstep(-z, 66, 104));
  alto += lomo * (17.541 + onda * 0.733);
  color.lerp(bosque, min(1, lomo));
  if (x < -33) {
    const u = x - CRATER.x,
      v = z - CRATER.z;
    const ang = atan2(v, u),
      b = hypot(u, v * 0.83);
    const borde = 12.65 + sin(3 * ang) * 1.544 + 0.68 * cos(6 * ang);
    const mezcla = 1 - smoothstep(b, 15.872, 33);
    const pared = smoothstep(b, 4.257, borde);
    const corte = 1 - 0.537 * exp((cos(ang - 0.21) - 1) * 6.32);
    const anillo = 1 - smoothstep(b, borde, 26.345);
    const h = CRATER.y - 3.654 + 8.974 * pared * anillo * corte + onda * 0.416 + 1.924 * cos(ang * 3) * pared;
    alto = lerp(alto, h, mezcla);
    color
      .lerp(roja, 0.731 * mezcla)
      .lerp(cobre, mezcla * max(0, 0.35 + 0.341 * cos(ang * 4) + 0.169 * sin(b * 2.225)))
      .lerp(azabache, mezcla * (1 - pared) * 0.937);
  }
  const cornisa = 1 - smoothstep(d, 0.534, 4.687);
  alto = lerp(alto, y - 0.287 + 0.083 * ruido, cornisa);
  // Garganta tallada para la línea aérea. Los cables cruzan por encima
  // de la ladera sin rayar la punta de las rocas del andén.
  const via = 1 - smoothstep(abs(x + 2.9), 4.772, 11);
  const paso = min(alto, max(-37.411, -0.416 - 0.691 * max(0, z - 2.117)));
  if (z > -2.88) alto = lerp(alto, paso, via);
  // La terminal de abajo apoya en una explanada, en lugar de quedar
  // en el aire en los puntos donde se abre el valle.
  const plataforma = 1 - smoothstep(Math.hypot((x + 2.9) * 0.74, z - 84), 6, 13);
  alto = lerp(alto, -35.063, plataforma);
  return { alto, color, d };
}

function muestras(a: number, b: number) {
  const salida = [];
  for (let x = -128; x <= 128; x += x < a || x > b ? 3.991 : x < -42 ? 1.641 : 0.844) salida.push(x);
  return salida;
}
export function pilon(o: Obras) {
  const { t } = o;
  const xs = muestras(-91, 26),
    zs = muestras(-52, 21);
  const puntos: number[] = [],
    tinta: number[] = [],
    caras: number[] = [];
  for (const z of zs)
    for (const x of xs) {
      const u = x + 0.296 * (t.azar() - 0.5),
        v = z + 0.284 * (t.azar() - 0.5);
      const a = topografia(u, v);
      const k = puntos.length / 3,
        m = xs.length;
      puntos.push(u, a.alto, v);
      const c = a.color.multiplyScalar(0.905 + t.azar() * 0.166);
      tinta.push(c.r, c.g, c.b);
      if (k >= m && k % m) caras.push(k - m - 1, k - 1, k, k - m - 1, k, k - m);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tinta, 3));
  g.setIndex(caras);
  g.computeVertexNormals();
  const ladera = new T.Mesh(g, new T.MeshStandardMaterial({ roughness: 0.984, vertexColors: true, flatShading: true }));
  ladera.receiveShadow = true;
  t.escena.add(ladera);
  const piedras = ['#392c33', '#523330', '#50383b', '#6c4637', '#3a2f3c', '#884731', '#312937'];
  const matriz = new T.Object3D();
  const bloques = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshStandardMaterial({ roughness: 0.98 }),
    2282,
  );
  const c = new T.Color();
  let n = 0;
  for (let i = 0; i < 2282; i++) {
    const x = t.azar() * 64.917 - 39.421,
      z = -43.732 + t.azar() * 59.714;
    if (z > -4 && x > -7.371 && x < 2.1) continue;
    const p = topografia(x, z);
    if (p.d < 0.833 || p.alto > 8.937) continue;
    const r = min((0.171 + 0.923 * t.azar() ** 1.63) * (1 - 0.626 * smoothstep(p.alto, 3, 7)), (p.d - 0.459) * 0.563);
    const color = p.alto > 7 && i % 3 ? '#d18a52' : piedras[i % piedras.length];
    matriz.position.set(x, p.alto - 0.144, z);
    matriz.scale.set(r, r * (0.42 + 0.691 * t.azar()), r * (0.73 + 0.54 * t.azar()));
    matriz.rotation.set(t.azar(), t.azar() * PI, t.azar());
    if (hypot(x-MESA.x, z-MESA.z) < 1.105 + r) continue;
    matriz.updateMatrix();
    bloques.setMatrixAt(n, matriz.matrix);
    bloques.setColorAt(n++, c.set(color));
  }
  bloques.count = n;
  bloques.receiveShadow = true;
  t.escena.add(bloques);
  return nubes(o);
}
function nubes({ t }: Obras) {
  const material = new T.MeshLambertMaterial({ color: '#fffbed', emissive: '#87a1c8', emissiveIntensity: 0.39 });
  const bruma = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), material, 117);
  const forma = new T.Object3D(),
    c = new T.Color();
  const puntos = Array.from({ length: bruma.count }, (_, i) => {
    const a = t.azar(),
      b = t.azar(),
      d = t.azar();
    bruma.setColorAt(i, c.set(i % 4 ? '#fff5df' : '#ccdeef'));
    return { x: 21.51 + 71.47 * a, y: -25.633 + 3.662 * d, z: -99.14 + 51.381 * b, ancho: 4.076 + 5.841 * d };
  });
  bruma.frustumCulled = false;
  t.escena.add(bruma);
  let anterior = -1;
  return (s: number, luz: number) => {
    material.emissiveIntensity = 0.274 * (1 - luz * 0.881);
    if (s === anterior) return;
    anterior = s;
    puntos.forEach(({ x, y, z, ancho }, i) => {
      forma.position.set(
        x + 4.43 * sin(s * 0.093 + i * 0.317),
        y + 0.416 * cos(s * 0.288 + i),
        z + 1.764 * cos(s * 0.144 + i * 0.327),
      );
      forma.scale.set(ancho, ancho * 0.362, ancho * 0.8);
      forma.rotation.y = i * 0.521;
      forma.updateMatrix();
      bruma.setMatrixAt(i, forma.matrix);
    });
    bruma.instanceMatrix.needsUpdate = true;
  };
}

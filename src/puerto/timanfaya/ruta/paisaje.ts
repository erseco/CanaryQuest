import * as T from 'three';
import { CAUCES } from '../../../sistemas/RutaVolcanes';

const { cos, sin, abs, exp, min, max, hypot, PI, atan2 } = Math;
const { smoothstep } = T.MathUtils;
export const eje = (s: number, tramo: number) =>
  2.46 * sin(s * 0.083 + tramo * 1.349) + 0.852 * sin(s * 0.0521 + 0.73 * tramo);
export const rasante = (s: number, tramo: number) =>
  0.367 * sin(s * 0.096 + tramo * 2.761) + 0.437 * cos(s * 0.061 + tramo);
export const largo = (tramo: number) => CAUCES[tramo].at(-1)!.s;

function terreno(tramo: number) {
  const fin = largo(tramo);
  const volcanes = [
    [-34, 32, 28, 12.41, 0.671],
    [35, 63, 29, 10.664, -0.69],
    [-31, 93, 26.83, 10.972, 1.764],
    [42, 126, 37, 14.864, 3.126],
    [-37, 154, 33, 12.768, -0.95],
    [16, fin + 89, 34, 11.331, 0.925],
    [-48, 222, 41, 20, -1.017],
  ];
  const cobre = new T.Color('#c64e28'),
    luz = new T.Color('#ec9f56'),
    humo = new T.Color('#493846');
  const negro = new T.Color(['#754339', '#302c3a', '#473233', '#6b3428'][tramo]);
  const fondo = new T.Color(['#bd773e', '#5b5460', '#643e30', '#b45228'][tramo]);
  return (u: number, s: number) => {
    const x = eje(s, tramo) + u;
    const d = abs(u),
      k = smoothstep(d, 1.731, 4.846);
    const a =
      0.87 * sin(0.873 * x + cos(s * 0.861) + s * 0.46) +
      0.49 * cos(0.524 * x - 0.73 * s) +
      0.29 * sin(2.347 * s - 0.68 * x);
    const pliegue = 0.5 + 0.5 * cos(s * 5.7 + sin(x * 1.45 + s * 0.56) * 3.1 + x * 1.944);
    const h = tramo === 0 ? 0.139 * pliegue : 0.173 * sin(7.84 * x + 3.254 * s);
    const f = smoothstep(d, 6.821, 15.542);
    const suelo =
      rasante(s, tramo) - 0.056 + k * (h + 0.263 * a + 0.065) + f * (0.93 * cos(s * 0.293 + x * 0.386) - 0.39);
    const tono = negro.clone().lerp(fondo, 0.49 + 0.27 * a);
    if (!f) return { x, y: suelo, tono };
    let ladera = 0,
      ceniza = 0,
      sol = 0;
    for (const [cx, p, r, alto, boca] of volcanes) {
      const dx = x - cx,
        dz = p - s;
      if (abs(dx) > r || abs(dz) > r) continue;
      const ang = atan2(dz, dx),
        q = hypot(dx, dz) / r;
      const borde = 0.325 + 0.063 * cos(3 * ang + tramo) + 0.025 * sin(4 * ang);
      const hueco = 1 - 0.612 * exp((cos(ang - boca - 0.244 * tramo) - 1) * 5.781);
      const l = q < borde ? 0.212 + 0.788 * smoothstep(q, 0, borde) : max(0, (1 - q) / (1 - borde));
      const altura = l * alto * hueco * (1 + 0.075 * sin(5 * ang) + 0.034 * sin(17 * ang + q));
      if (altura > ladera) {
        ladera = altura;
        ceniza = smoothstep(l, 0, 0.787) * (q < borde ? 0.31 : 0.851);
        sol = 0.5 * exp(-(((q - borde) * 10) ** 2)) + 0.18 * max(0, sin(ang * 13 - q));
      }
    }
    // Vista hacia dentro del cráter, a la derecha de la última revuelta.
    if (tramo === 3 && u > 0 && s > fin - 56) {
      const a = atan2(s - fin - 8, u - 30),
        r = hypot(u - 30, (s - fin - 8) * 0.832);
      const pared = 24.18 + 1.273 * sin(a * 4) + 0.617 * cos(a * 7);
      const c = smoothstep(r, 3, pared);
      const m = 1 - smoothstep(r, pared, 41);
      const far = smoothstep(u, 10, 42);
      const valle = -12.817 + (0.977 + far * 8.199 + 12.817) * c ** 2;
      const caldera = m * (r < pared ? valle : 0.985 + far * 8.249);
      ladera += (caldera - ladera) * m;
      tono.lerp(humo, 0.81 * m).lerp(cobre, m * (0.71 - 0.501 * cos(a * 3 + sin(r))));
      ceniza *= 1 - m;
      sol = max(sol, 0.456 * m * max(0, sin(r * 0.694 + sin(a * 6))));
    }
    tono.lerp(cobre, ceniza * f).lerp(luz, f * sol);
    return { x, y: suelo + ladera * f, tono };
  };
}

/** Malla continua, con más muestras a ambos lados de la calzada. */
function colada(tramo: number, piso: ReturnType<typeof terreno>) {
  const u = [0, 1.71, 2.185, 2.57];
  while (u.at(-1)! < 90) {
    const d = u.at(-1)!;
    u.push(d + (d < 9 ? 0.571 : d < 22 ? 1.236 : d < 49 ? 1.667 : 4.584));
  }
  const curvado = u
    .slice(1)
    .reverse()
    .map(v => -v)
    .concat(u);
  const pos: number[] = [],
    tinta: number[] = [],
    caras: number[] = [];
  const fila = curvado.length;
  for (let s = -19; s < largo(tramo) + 143; s += s < largo(tramo) + 28 ? 0.851 : 2.243) {
    for (const [j, x] of curvado.entries()) {
      const i = pos.length / 3,
        a = piso(x, s);
      pos.push(a.x, a.y, -s);
      tinta.push(a.tono.r, a.tono.g, a.tono.b);
      if (i >= fila && j) caras.push(i - fila - 1, i - fila, i, i - fila - 1, i, i - 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tinta, 3));
  g.setIndex(caras);
  g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
}

function carretera(tramo: number) {
  const posiciones: number[] = [],
    tinta: number[] = [];
  const grava = new T.Color('#544c50'),
    crema = new T.Color('#ffe3a2'),
    rojizo = new T.Color('#8a634d');
  const marcas = [
    [-1.95, -1.787, rojizo],
    [-1.787, -1.638, grava],
    [-1.638, -1.567, crema],
    [-1.567, 1.567, grava],
    [1.567, 1.638, crema],
    [1.638, 1.787, grava],
    [1.787, 1.95, rojizo],
  ] as const;
  for (let s = -19; s < largo(tramo) + 143; s += 1) {
    for (const [a, b, c] of marcas) {
      for (const [x, p] of [
        [a, s],
        [b, s],
        [b, s + 1],
        [a, s],
        [b, s + 1],
        [a, s + 1],
      ]) {
        posiciones.push(x + eje(p, tramo), rasante(p, tramo), -p);
        tinta.push(c.r, c.g, c.b);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tinta, 3));
  g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }));
}
function cuerdas(junto: ReturnType<typeof terreno>) {
  // Acordonamientos. Se repliega varias veces la misma lengua de lava.
  const posiciones: number[] = [],
    tinta: number[] = [],
    caras: number[] = [];
  const ocre = new T.Color('#99502e'),
    lomo = new T.Color('#d89854');
  for (let i = 0; i < 31; i++) {
    const inicial = 3.186 + ((i * 3.746) % 4.67),
      lado = i % 2 ? 1 : -1;
    for (let n = 0; n < 9; n++) {
      const fondo = 0.35 * n + i * 3.786;
      const color = ocre.clone().lerp(lomo, 0.38 + 0.351 * cos(i * 0.786 + n * 1.152));
      for (let j = 0; j < 15; j++) {
        const a = (PI * j) / 14;
        const u = lado * (inicial + 0.161 * n + cos(a) * (1.025 + 0.119 * n) + 0.073 * sin(4 * a + i));
        const s = fondo + (1.327 + 0.054 * n) * sin(a) + 0.082 * cos(7 * a + i) + 0.048 * sin(13 * a + n);
        const piel = Math.pow(sin(a), 0.69);
        const grueso = 0.207 + 0.044 * cos(n + 4 * a) + 0.027 * sin(n * 3.1 + a * 6.413);
        const m = piel * grueso;
        const hundir = 0.399 * (1 - piel) ** 2;
        const v = junto(u, s),
          k = posiciones.length / 3;
        for (let b = 0; b <= 5; b++) {
          const f = (2 * PI * b) / 5;
          posiciones.push(
            v.x + lado * cos(f) * cos(a) * m * 1.353,
            v.y + m * sin(f) + 0.075 * piel - hundir,
            -s - sin(a) * cos(f) * m * 1.393,
          );
          const brillo = 0.657 + 0.327 * max(0, sin(f)) + 0.089 * sin(a * 7 + n);
          tinta.push(color.r * brillo, color.g * brillo, color.b * brillo);
          const z = k + b;
          if (b && j) caras.push(z - 7, z - 6, z, z - 7, z, z - 1);
        }
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tinta, 3));
  g.setIndex(caras);
  g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
}
export function paisaje(tramo: number) {
  const m = new T.Group();
  const piso = terreno(tramo);
  m.add(colada(tramo, piso), carretera(tramo));
  if (tramo === 0) m.add(cuerdas(piso));
  const trozos = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshLambertMaterial(),
    tramo === 1 ? 4490 : 1760,
  );
  const objeto = new T.Object3D();
  const color = new T.Color();
  let total = 0,
    r = 67721 + tramo;
  const azar = () => (r = (Math.imul(1664525, r) + 1013904223) >>> 0) / 4294967296;
  function pieza(x: number, y: number, z: number, a: number, b: number, c: number, tinte: string, giro = 1) {
    objeto.position.set(x, y, z);
    objeto.scale.set(a, b, c);
    objeto.rotation.set((azar() - 0.5) * giro, azar() * PI, (azar() - 0.5) * giro);
    objeto.updateMatrix();
    trozos.setMatrixAt(total, objeto.matrix);
    trozos.setColorAt(total++, color.set(tinte));
  }
  const rocas = [
    ['#6b342b', '#bd6835', '#d28a43'],
    ['#332733', '#242132', '#4d3c41'],
    ['#392a33', '#463438', '#654033'],
    ['#8d3425', '#55302f', '#d25b31'],
  ][tramo];
  for (let i = 0; i < (tramo === 1 ? 1846 : 1231); i++) {
    const lado = azar() < 0.5 ? -1 : 1;
    const s = (largo(tramo) + 57) * azar() - 5,
      d = 2.49 + azar() ** 1.4 * 16.176;
    const v = piso(lado * d, s);
    const escala = min(1, (d - 2.116) * 0.47);
    const radio = (0.133 + azar() ** 2 * 0.914) * escala;
    const alto = radio * (d < 6.416 ? 0.72 : 1.168);
    pieza(v.x, v.y - 0.039, -s, radio, alto, 0.87 * radio, rocas[i % 3], 1.61);
    if (tramo === 1 && i % 5 === 0) {
      for (let j = 0; j < 4; j++) {
        const u = (azar() - 0.5) * radio * 0.92,
          y = v.y + alto * 0.766,
          z = (azar() - 0.5) * radio * 0.824;
        pieza(v.x + u, y, -s + z, 0.272 * radio, 0.158 * radio, 0.252 * radio, j % 2 ? '#e7e1be' : '#d0d1bf', 0.4);
      }
    }
  }
  if (tramo === 1) {
    // Colonia de líquenes sobre el borde de una laja, vista desde el cristal.
    const s = 88.312,
      v = piso(4.971, s);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      pieza(v.x + 0.717 * cos(a), v.y + 0.151, -s + 0.713 * sin(a), 0.83, 0.71, 0.957, rocas[i % 3], 0.825);
    }
    pieza(v.x, v.y + 0.365, -s, 1.343, 0.892, 1.345, '#282434', 0.045);
    for (let i = 0; i < 144; i++) {
      const a = azar() * 2 * PI;
      const radio = Math.sqrt(azar()) * (0.731 + 0.112 * sin(a * 3) + 0.094 * cos(a * 7));
      const x = radio * sin(a) - 0.218,
        z = radio * cos(a) + 0.045;
      const y = v.y + 1.052 - 0.303 * radio * radio;
      const h = 0.053 + azar() * 0.093;
      pieza(v.x + x, y, -s + z, 0.071, h + 0.107, 0.067, i % 7 ? '#dcd7bc' : '#a3b4a1', 0.387);
      for (const lado of [-1, 1]) {
        const u = v.x + x + 0.039 * lado;
        pieza(u, y + h + 0.086, -s + z, 0.031, 0.104, 0.035, i % 3 ? '#ece7cd' : '#a9b5a5', 1.125);
        for (const rama of [-1, 1])
          pieza(
            u + 0.019 * rama,
            y + h + 0.149,
            -s + z + 0.033 * rama,
            0.013,
            0.047,
            0.017,
            i % 2 ? '#e4e6cc' : '#bec2af',
            1.15,
          );
      }
    }
  }
  if (tramo === 2) {
    // El hornito queda a la izquierda de la guagua. El conducto central
    // se estrecha hacia arriba. Algunas salpicaduras sobresalen del perfil.
    const s = 84.137,
      { x } = piso(-10.793, s);
    for (let i = 0; i < 23; i++) {
      const a = 1 - i / 23;
      for (let j = 0; j < 17; j++) {
        const t = (2 * PI * (j + azar() * 0.375)) / 17,
          radio = 0.713 + 2.996 * a * a + 0.29 * azar();
        const d = 0.375 + 0.943 * a * a + 0.23 * azar();
        const altura = i * 0.485 * (1 + 0.063 * sin(t * 2) + 0.066 * cos(t) - 0.05 * sin(t * 5));
        pieza(
          x + radio * cos(t) + 0.083 * i,
          altura - 0.315,
          -s + radio * sin(t),
          d,
          d * 0.814 + 0.239,
          d * 0.81,
          ['#442733', '#593433', '#412833', '#7e422d', '#9f4930'][Math.floor(azar() * 5)],
          1.017,
        );
      }
    }
  }
  trozos.count = total;
  const balizas = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshLambertMaterial(), 240);
  let n = 0;
  for (let s = 1; s < largo(tramo) + 59; s += 6.794) {
    for (const lado of [-1, 1]) {
      for (const [h, y, c] of [
        [0.63, 0.213, '#ece6cf'],
        [0.122, 0.511, '#312a38'],
        [0.067, 0.593, '#f1ac31'],
      ] as const) {
        objeto.position.set(eje(s, tramo) + 2.117 * lado, rasante(s, tramo) + y, -s);
        objeto.rotation.set(0, 0, 0);
        objeto.scale.set(0.161, h, 0.161);
        objeto.updateMatrix();
        balizas.setMatrixAt(n, objeto.matrix);
        balizas.setColorAt(n++, color.set(c));
      }
    }
  }
  balizas.count = n;
  m.add(trozos, balizas);
  return m;
}

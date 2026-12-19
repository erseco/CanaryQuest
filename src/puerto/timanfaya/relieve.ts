import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';

const { sin, cos, PI, max, exp, abs, hypot } = Math;
const { smoothstep } = T.MathUtils;

/** Perfil lejano. Los bordes se cosen al completar una vuelta. */
export function cieloDeFuego() {
  const lienzo = document.createElement('canvas'),
    w = (lienzo.width = 2048),
    h = (lienzo.height = 512),
    c = lienzo.getContext('2d')!;
  const luz = c.createLinearGradient(0, 0, 0, 333);
  for (const [f, v] of [
    [0, '#4993bc'],
    [0.438, '#9ccfd5'],
    [0.638, '#ffdea6'],
    [0.883, '#ec9878'],
    [1, '#ad6450'],
  ] as const)
    luz.addColorStop(f, v);
  c.fillStyle = luz;
  c.fillRect(0, 0, w, h);
  // Nubes estiradas por el viento por encima de la calima
  for (let i = 0; i < 38; i++) {
    const x = (1701.451 * i) % w,
      y = 85 + 112 * (0.5 + 0.5 * cos(i * 67.631));
    for (let n = 0; n < 6; n++)
      for (const d of [-w, 0, w]) {
        c.fillStyle = 'rgba(255,244,218,.31)';
        c.beginPath();
        c.ellipse(
          x + d + 13 * n,
          y + 3.4 * sin(n + 2 * i),
          11 + 9 * sin(i + 2 * n) + n * 2,
          1.3 + 4.4 * (0.5 + 0.5 * cos(i + n)),
          0.024,
          0,
          PI * 2,
        );
        c.fill();
      }
  }
  for (let i = 0; i < 5; i++) {
    c.fillStyle = ['#dd9b74', '#c67d61', '#9f5552', '#814448', '#553342'][i];
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 2) {
      const a = (PI * 2 * x) / w;
      const cresta = sin(7 * a + i * 1.993) + 0.42 * cos(17 * a + i) + 0.153 * sin(38 * a - i) + 0.037 * sin(a * 94);
      c.lineTo(x, 224 + i * 16 - 14 * cresta + 2.613 * abs(sin(a * 61 - i)));
    }
    c.lineTo(w, h);
    c.fill();
  }
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  textura.wrapS = T.RepeatWrapping;
  return textura;
}

// Conos, bocas abiertas y pequeños cráteres secundarios sobre el campo de lavas.
// Se comprime el relieve alrededor del anfiteatro central del islote.
const CONOS = [
  [-62, -5, 33, 11.772, 0.175, 1],
  [-61, -33, 26, 13.9, 0.263, 0.83],
  [-45, 37, 26, 10.316, 0.427, 0.562],
  [-27, -58, 35, 14.29, 1.34, 0.938],
  [17, -48, 32, 11.23, 0.793, 0.417],
  [55, -34, 24.36, 12.06, 1.53, 0.58],
  [56, 1, 23.28, 12.56, 2.89, 0.289],
  [43, 48, 31.131, 12.143, 2.98, 0.65],
  [-3.772, 63, 35, 14.38, -1.019, 0.84],
];
function cota(x: number, z: number) {
  const u = hypot(max(0, abs(x - 1.6) - 20.6), max(0, abs(z + 1.92) - 10.36));
  const ladera = smoothstep(u, 0, 16);
  const aspereza = 0.204 * sin(1.37 * x - z * 0.32) + 0.158 * cos(1.93 * z + 0.328 * x) + 0.105 * cos(4.541 * x + z * 2.636);
  let alto = 0,
    rojo = 0,
    polvo = 0;
  for (const [cx, cz, radio, h, tajo, oxido] of CONOS) {
    const dx = x - cx,
      dz = (z - cz) * 1.153;
    if (abs(dx) > radio * 1.37 || abs(dz) > radio * 1.37) continue;
    const a = Math.atan2(dz, dx);
    const distancia = hypot(dx, dz) / radio;
    const r =
      distancia *
      (1 + 0.064 * sin(3 * a + cx) + 0.028 * cos(7 * a + cz) + 0.026 * sin(14 * a + 4 * distancia) + 0.009 * cos(42 * a));
    const cresta = 0.332 + 0.043 * sin(2 * a + 0.76) + 0.041 * sin(3 * a + cz);
    const cara = 1 - smoothstep(r, cresta, 1.168);
    const rotura = exp((cos(a - tajo) - 1) * 6.62);
    const cima = (1 - 0.615 * rotura) * (0.98 + 0.104 * sin(a + cx) + 0.031 * sin(6 * a - cz));
    const pared = r < cresta ? 0.318 + 0.682 * smoothstep(r, 0, cresta) : Math.pow(max(0, 1 - (r - cresta) * 1.244), 1.157);
    const y = h * pared * cima * (0.982 + 0.026 * sin(39 * a - r * 4));
    if (y > alto) {
      alto = y;
      rojo = oxido * max(0.31, cara) * (r < cresta ? 0.548 : 1);
      polvo = exp(-(((r - cresta) * 12) ** 2)) * 0.41 + max(0, 0.27 * sin(a * 8 + cz));
    }
  }
  const mantel = sin(0.177 * x - 0.371 * z + 0.77 * sin(0.42 * x + z * 0.218)) + 0.492 * sin(0.323 * x + 0.184 * z);
  return { x, z, y: -0.54 + ladera * (-4.61 + aspereza + alto + mantel * 0.447), rojo, polvo, mantel };
}
export function coladas(o: Obras) {
  const {
    t: {
      azar,
      escena,
      pieza,
      formas: { esfera },
    },
  } = o;
  const vertices: number[] = [],
    colores: number[] = [];
  const almagre = new T.Color('#b74629'),
    orilla = new T.Color('#e29257');
  const lava = new T.Color('#2a2834'),
    ceniza = new T.Color('#82707b');
  function triangulo(a: ReturnType<typeof cota>, b: typeof a, c: typeof a) {
    const color = lava.clone().lerp(ceniza, smoothstep((a.mantel + b.mantel + c.mantel) / 3, -0.89, 1.52) * 0.69);
    color.lerp(almagre, (a.rojo + b.rojo + c.rojo) / 3).lerp(orilla, (a.polvo + b.polvo + c.polvo) / 3);
    color.multiplyScalar(0.906 + 0.158 * azar());
    for (const p of [a, b, c]) {
      vertices.push(p.x, p.y, p.z);
      colores.push(color.r, color.g, color.b);
    }
  }
  let fila: ReturnType<typeof cota>[] = [];
  for (let j = -69; j <= 69; j++) {
    const siguiente: typeof fila = [];
    for (let i = -69; i <= 69; i++) {
      const x = i * 1.254 + 0.679 * (azar() - 0.5),
        z = j * 1.254 + 0.68 * (azar() - 0.5);
      const v = cota(x, z),
        k = siguiente.length;
      if (fila.length && k) {
        const a = fila[k - 1],
          b = fila[k],
          c = siguiente[k - 1];
        if (azar() < 0.5) {
          triangulo(a, c, b);
          triangulo(b, c, v);
        } else {
          triangulo(a, c, v);
          triangulo(a, v, b);
        }
      }
      siguiente.push(v);
    }
    fila = siguiente;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.computeVertexNormals();
  const roca = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.962 }));
  roca.receiveShadow = true;
  escena.add(roca);
  // Colada áspera de primer término con aristas, bloques y fragmentos claros.
  const coloresLava = ['#413441', '#43363d', '#3e3033', '#37323c', '#60423b', '#733724', '#492d2d'];
  for (let i = 0; i < 532; i++) {
    const a = 2 * PI * azar(),
      r = 1 + azar() * 0.665;
    const x = 1.6 + Math.sign(sin(a)) * Math.pow(abs(sin(a)), 0.384) * 22.91 * r;
    const z = -1.92 + Math.sign(cos(a)) * Math.pow(abs(cos(a)), 0.384) * 12.81 * r;
    if (z < -6 && x > 5.847 && x < 22.392) continue;
    const p = cota(x, z),
      m = 0.162 + 0.651 * azar() ** 2;
    pieza(esfera, coloresLava[i % coloresLava.length], x, p.y - 0.317, z, m, m * (0.68 + azar()), m * 1.18, azar(), a, azar());
  }
}

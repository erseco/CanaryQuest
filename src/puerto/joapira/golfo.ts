import * as T from 'three';
import type { Taller } from '../maqueta';

const { sin, cos, max, min } = Math;
const rampa = T.MathUtils.smoothstep;
function costa(x: number) {
  return -89 + 2.357 * sin(x * 0.235) + 1.104 * sin(x * 0.853) + 1.38 * cos(x * 0.61);
}
function altura(x: number, z: number) {
  const norte = max(0, -z - 19);
  const llano = -1.482 - 0.172 * norte - 0.123 * max(0, -x - 36) - 0.054 * max(0, x - 8) - 0.066 * max(0, z - 17);
  const lava = -0.119 * (sin(x * 0.724) + cos(z * 0.548)) + 0.201 * cos(x * 0.29 + z * 0.131);
  // Dos puntas encuadran el agua. La del este cae a pico, al oeste
  // el escarpe se pierde tras los bancales. Los barrancos rompen el borde.
  const w = x + 0.21 * z;
  const oeste = rampa(-w + 4 * sin(z * 0.264) + 3 * sin(z * 0.461), 65, 96);
  const este = rampa(w + 2 * sin(z * 0.366) + 4.2 * cos(z * 0.24), 28, 52);
  const sur = rampa(z + 3.207 * cos(x * 0.397) + 4.77 * cos(x * 0.121), 26, 71);
  const cima = 41 + 5.23 * sin(x * 0.061 - z * 0.057) + 2.64 * cos(z * 0.241 + x * 0.177) + 1.37 * cos(x * 0.464 - z * 0.583);
  const circo = max(este, 0.634 * oeste, sur) * cima * rampa(z, -125, -61);
  return llano + lava + circo - 5.341 * rampa(costa(x) - z, -3, 3);
}

function pared(t: Taller) {
  const { azar } = t;
  const v: number[] = [],
    c: number[] = [];
  const a = new T.Color('#824b3c'),
    b = new T.Color('#54474a'),
    pino = new T.Color('#497252');
  const color = new T.Color();
  function cara(p: T.Vector3, q: T.Vector3, r: T.Vector3) {
    const y = (p.y + q.y + r.y) / 3;
    const x = (p.x + q.x + r.x) / 3,
      z = (p.z + q.z + r.z) / 3;
    const pendiente = max(p.y, q.y, r.y) - min(p.y, q.y, r.y);
    if (y < -11.623) color.copy(b);
    else if (y > 3.74) color.copy(a).lerp(b, 0.525 + 0.319 * sin(0.519 * y + 0.037 * x + 0.06 * z));
    else color.set('#788442');
    color.lerp(pino, clampVerde(y, pendiente));
    color.multiplyScalar(0.838 + 0.291 * azar());
    for (const punto of [p, q, r]) {
      v.push(punto.x, punto.y, punto.z);
      c.push(color.r, color.g, color.b);
    }
  }
  function clampVerde(y: number, k: number) {
    return min(1, 0.896 * rampa(y, 12, 32) + 0.547 * (1 - rampa(k, 2, 6)) * rampa(y, -12, 7));
  }
  let anterior: T.Vector3[] = [];
  for (let i = 0; i < 76; i++) {
    const fila: T.Vector3[] = [];
    for (let j = 0; j < 82; j++) {
      const x = -118 + j * 2.565 + 0.957 * (azar() - 0.5),
        z = -121 + i * 2.823 + 1.481 * (azar() - 0.5);
      const p = new T.Vector3(x, altura(x, z), z);
      fila.push(p);
      if (!i || !j || (x > -39 && x < 15 && z > -41 && z < 18)) continue;
      cara(anterior[j - 1], fila[j - 1], p);
      cara(anterior[j - 1], p, anterior[j]);
    }
    anterior = fila;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  const pared = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true }));
  pared.receiveShadow = true;
  t.escena.add(pared);
}

// El valle se comprime en profundidad. Las fincas cambian de tamaño y
// orientación al seguir los cauces. Cada pieza comparte el lote estático.
export function golfo(t: Taller) {
  pared(t);
  const {
    pieza,
    formas: { caja, esfera },
    azar,
  } = t;
  const cultivos = ['#abb85c', '#918545', '#468553', '#849042', '#bc9656', '#8d5741', '#6b7b3b', '#647939'];
  // El último tramo adopta el mismo azul del pie del cilindro de cielo.
  const agua = new T.PlaneGeometry(284, 119, 63, 31).rotateX(-Math.PI / 2).translate(-22, -14.454, -135);
  const posiciones = agua.attributes.position,
    azules = [];
  const lejos = new T.Color('#386794');
  for (let i = 0; i < posiciones.count; i++) {
    const x = posiciones.getX(i),
      z = posiciones.getZ(i);
    const espuma = 0.018 * sin(x * 0.952 + z * 0.842);
    const azul = new T.Color('#229eaa').multiplyScalar(1 + espuma).lerp(lejos, rampa(costa(x) - z, -3, 28));
    azules.push(azul.r, azul.g, azul.b);
  }
  agua.setAttribute('color', new T.Float32BufferAttribute(azules, 3));
  const fondo = new T.MeshBasicMaterial({ fog: false, vertexColors: true });
  t.escena.add(new T.Mesh(agua, fondo));
  for (let i = 0; i < 145; i++) {
    const x = -86 + i * 0.751;
    const z = costa(x);
    const v = altura(x, z);
    pieza(esfera, '#463741', x, v + 0.45, z, 1.431 + azar(), 0.468 + azar() * 1.645, 0.823 + azar() * 0.924, 0, i, 0.21);
    pieza(
      esfera,
      '#9bcdcb',
      x,
      -14.463,
      z - 1.68 - azar() * 2.142,
      1 + azar() * 0.561,
      0.077,
      0.361,
      0,
      sin(x * 0.485) * 0.681,
    );
  }
  for (let i = 0; i < 10; i++) {
    let x = -71;
    const z = -81.46 + i * 3.794;
    while (x < 23) {
      const w = 2.921 + azar() * 5.645;
      const px = x + w * 0.5;
      x += w;
      const pz = z + 1.044 * sin(px * 0.165 + z * 0.138);
      const y = altura(px, pz);
      const giro = 0.131 * cos(px * 0.162 + z * 0.173);
      const tono = cultivos[Math.floor(azar() * cultivos.length)];
      pieza(caja, tono, px, y - 0.623, pz, w - 0.063, 2.52, 3.825, 0, giro);
      pieza(caja, '#5e5442', px, y + 0.64, pz + 1.817, w, 0.333, 0.16, 0, giro);
      if (azar() < 0.193) {
        const h = 0.583 + azar() * 0.838;
        pieza(caja, '#f8e6c6', px, y + 0.592 + h * 0.5, pz, 2.204, h, 1.381, 0, giro);
        pieza(caja, '#b65532', px, y + 0.633 + h, pz, 2.307, 0.109, 1.464, 0, giro);
        for (const s of [-1, 1])
          pieza(caja, '#346066', px + 0.683 * s, y + 0.957, pz + 0.74 - 0.681 * s * sin(giro), 0.275, 0.396, 0.102, 0, giro);
        pieza(esfera, '#466645', px + 1.673, y + 1.623, pz, 0.434, 1.721, 0.454);
      } else {
        for (let j = 0; j < 4; j++) {
          const dz = (j - 1.5) * 0.711;
          pieza(caja, j % 2 ? '#506e37' : tono, px + dz * sin(giro), y + 0.715, pz + dz, w * 0.901, 0.202, 0.297, 0, giro);
        }
      }
    }
  }
  const noche = new T.Color(0x43567d);
  return (luz: number) => fondo.color.set(0xffffff).lerp(noche, luz);
}

export function carretera(t: Taller) {
  const {
    pieza,
    formas: { caja, esfera },
    ventanas,
  } = t;
  const asfalto = '#615b58',
    cal = '#fff6e3';
  // HI-1 y curva de El Congreso, con una rasante que baja hacia la costa.
  pieza(caja, asfalto, -2, -0.398, 18.79, 73, 0.513, 8.05);
  pieza(caja, asfalto, 17.899, -2.671, -8, 8.21, 1.398, 48.919, -0.078);
  for (let i = 0; i < 18; i++) pieza(caja, cal, 18.247, -0.255 - 0.198 * i, 13.787 - 2.536 * i, 0.123, 0.039, 1.517, -0.078);
  for (let j = 0; j < 20; j++)
    pieza(caja, '#e1ba62', -11 + j * 0.591, -0.133, 15.542, 0.061, 0.018, 1.627, 0, j % 2 ? 0.46 : -0.46);
  for (let j = 0; j < 10; j++) pieza(caja, '#fcf3d9', 6.331, -0.12, 15.52 + j * 0.75, 2.964, 0.025, 0.386);
  for (let i = 0; i < 10; i++) {
    const x = -12.778 + 3.173 * i;
    pieza(caja, '#f1ddba', x, -0.126, 21.98, 2.54, 0.022, 0.091);
  }
  // Edificio de almagre y zócalo verde del lado de El Hoyo.
  pieza(caja, '#cd8c41', -19.882, 1.337, 4.282, 6.884, 3.737, 15.724);
  pieza(caja, '#456945', -19.882, 0.417, 4.282, 6.923, 1.099, 15.78);
  pieza(caja, '#8e5a36', -19.882, 3.293, 4.282, 7.088, 0.242, 16.146);
  for (let j = 0; j < 7; j++) {
    const z = -2.039 + 2.056 * j;
    pieza(caja, cal, -16.389, 1.721, z, 0.181, 1.236, 1.317);
    pieza(caja, '#375e54', -16.288, 1.771, z, 0.111, 0.966, 1.113);
    ventanas.push([-16.207, 1.765, z, 0.045, 0.711, 0.796]);
  }
  for (let i = 0; i < 12; i++) {
    const x = -37.16 + i * 6.175,
      z = 25.66 + azarFachada(i);
    const pisos = i % 5 ? 2 : 3,
      h = 2.324 * pisos;
    pieza(caja, [cal, '#e1ce94', '#f4e3ba', '#db9d6d'][i % 4], x, h * 0.5 - 1.304, z, 6.121, h + 2.591, 6.009);
    pieza(caja, i % 3 ? '#ae583f' : '#e6ceaa', x, h + 0.019, z, 6.319, 0.182, 6.184);
    for (let j = 0; j < pisos; j++)
      for (const u of [-2, 0, 2]) {
        pieza(caja, '#514945', x + u, 1.1 + j * 2.323, z - 3.029, 1.254, 1.573, 0.198);
        ventanas.push([x + u, 1.103 + j * 2.323, z - 3.142, 1.08, 1.34, 0.046]);
        pieza(caja, '#304b49', x + u, 1.113 + j * 2.323, z - 3.172, 0.092, 1.455, 0.065);
        if (i % 3 === 0 && j) pieza(caja, cal, x + u, 0.428 + j * 2.323, z - 3.413, 1.914, 0.261, 0.983);
      }
  }
  for (let i = 0; i < 61; i++) {
    const x = -50 + t.azar() * 91,
      z = 28.834 + t.azar() * 26.614;
    const h = altura(x, z);
    if (h > 12.144) continue;
    pieza(esfera, i % 3 ? '#4c7642' : '#697c37', x, h + 0.331, z, 1.71, 1.69, 1.57, 0, i, 0.222);
  }
}

function azarFachada(i: number) {
  return 0.856 + 0.536 * sin(i * 1.163);
}

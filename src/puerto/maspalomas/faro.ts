import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { destello, FARO, LOSAS } from '../sitios/dunas-plano';

type Pieza = ReturnType<typeof tallerDePiezas>['pieza'];
const azul = '#758394',
  sillar = '#87929d',
  claro = '#a4afb3',
  umbria = '#475663';
const forja = '#32414a',
  teja = '#ab5d37',
  tea = '#643c29',
  cal = '#fff4da';

/** Sur hacia +z. El centro de la torre cae en el paño sur de la casa. */
function casa(p: Pieza, ventanas: number[][]) {
  const x = 3.4,
    fondo = 4.78;
  // Cuatro crujías y azotea alrededor del patio.
  for (const [cx, cz, ancho, largo] of [
    [0, -0.84, 6.8, 1.68],
    [0, -4.125, 6.8, 1.31],
    [-2.215, -2.575, 2.37, 1.79],
    [2.215, -2.575, 2.37, 1.79],
  ]) {
    p(cal, cx, 1.57, cz, ancho, 3.54, largo);
    p('#d7b79a', cx, 3.345, cz, ancho, 0.04, largo);
  }
  for (let i = -3; i <= 3; i++)
    for (let j = -2; j <= 2; j++) {
      const a = i * 0.298,
        b = -2.575 + j * 0.36;
      p((i + j) % 2 ? '#f3d9b8' : '#559796', a, 0.04, b, 0.298, 0.05, 0.36);
      p((i + j) % 2 ? '#c16f48' : '#fff4c4', a, 0.069, b, 0.142, 0.017, 0.142, undefined, 0, Math.PI / 4);
    }
  for (const s of [-1, 1]) {
    p(tea, s * 1.03, 1.805, -2.575, 0.15, 0.13, 1.79);
    for (const z of [-3.34, -2.575, -1.81]) p(tea, s * 0.96, 1.66, z, 0.116, 3.32, 0.116);
    for (const z of [-0.138, -fondo + 0.138]) {
      for (let j = 0; j < 12; j++) {
        const d = j % 2 ? 0.355 : 0.46;
        p(j % 2 ? sillar : claro, s * (x + 0.066 - d / 2), 0.156 + j * 0.274, z, d, 0.263, 0.408);
      }
    }
  }
  function fachada(angulo: number, cx: number, cz: number, ancho: number, vanos: number[]) {
    const c = Math.cos(angulo),
      s = Math.sin(angulo);
    function aplique(color: string, u: number, y: number, d: number, w: number, h: number, b: number) {
      p(color, cx + c * u + s * d, y, cz - s * u + c * d, w, h, b, undefined, 0, angulo);
    }
    aplique(azul, 0, 0.146, 0, ancho + 0.08, 0.45, 0.09);
    aplique(claro, 0, 0.387, 0.01, ancho + 0.14, 0.077, 0.126);
    aplique(sillar, 0, 1.771, 0.013, ancho + 0.12, 0.089, 0.129);
    aplique(umbria, 0, 3.315, 0.026, ancho + 0.188, 0.106, 0.161);
    aplique(claro, 0, 3.409, 0.038, ancho + 0.215, 0.081, 0.162);
    aplique(cal, 0, 3.57, -0.058, ancho, 0.31, 0.16);
    aplique(azul, 0, 3.746, -0.06, ancho + 0.07, 0.056, 0.213);
    for (const u of vanos)
      for (const y of [1.01, 2.593]) {
        const puerta = u === 0 && y === 1.01 && Math.abs(angulo) > 1.5;
        const balcon = u === 0 && y > 2 && angulo < 0;
        const w = puerta || balcon ? 0.876 : 0.606,
          base = puerta ? 0.2 : balcon ? 1.87 : y - 0.46;
        const h = y + 0.456 - base;
        aplique(umbria, u, base + h / 2, 0.031, w + 0.14, h + 0.109, 0.082);
        for (const l of [-1, 1]) {
          aplique(azul, u + (l * (w + 0.084)) / 2, base + h / 2, 0.068, 0.113, h + 0.06, 0.09);
          aplique(claro, u + (l * (w + 0.076)) / 2, y + 0.417, 0.085, 0.179, 0.088, 0.085);
        }
        // Dintel curvo, clave saliente y alféizar.
        for (let j = -3; j <= 3; j++) {
          const a = y + 0.47 + 0.126 * (1 - (j * j) / 9);
          aplique(j === 0 ? claro : sillar, u + (j * w) / 7, a, 0.074, w / 7 + 0.012, j === 0 ? 0.244 : 0.159, 0.094);
          aplique(tea, u + (j * w) / 7, a - 0.141, 0.049, w / 7 + 0.002, 0.17, 0.037);
        }
        aplique(claro, u, base - 0.035, 0.095, w + 0.279, 0.089, 0.158);
        aplique(tea, u, base + h / 2, 0.078, w - 0.01, h, 0.053);
        if (!puerta) {
          aplique('#40616e', u, base + h * 0.6, 0.103, w - 0.14, h * 0.674, 0.027);
          if (u <= 0 || y > 2) {
            const horizontal = Math.abs(c) > 0.5;
            ventanas.push([
              FARO[0] + cx + c * u + s * 0.119,
              LOSAS + base + h * 0.6,
              FARO[1] + cz - s * u + c * 0.119,
              horizontal ? w - 0.193 : 0.017,
              h * 0.603,
              horizontal ? 0.017 : w - 0.193,
            ]);
          }
          aplique(tea, u, base + h * 0.609, 0.13, w - 0.076, 0.042, 0.022);
        } else {
          for (const lado of [-1, 1])
            for (let j = 0; j < 3; j++)
              aplique('#83543a', u + lado * w * 0.236, base + (h * (j + 0.5)) / 3, 0.111, w * 0.368, h * 0.271, 0.039);
          aplique('#dfb156', u + 0.075, base + h * 0.46, 0.155, 0.056, 0.056, 0.082);
          for (let i = 0; i < 2; i++) aplique(sillar, u, 0.05 + i * 0.1, 0.156, w + 0.43, 0.1, 0.646 - i * 0.34);
        }
        aplique(tea, u, base + h / 2, 0.134, 0.047, h, 0.026);
        if (balcon) {
          aplique(claro, 0, 1.86, 0.137, 1.28, 0.101, 0.426);
          for (let j = -4; j <= 4; j++) aplique(tea, j * 0.117, 2.067, 0.323, 0.044, 0.39, 0.043);
          for (const a of [1.953, 2.24]) aplique(tea, 0, a, 0.323, 1.07, 0.064, 0.071);
        }
      }
  }
  fachada(0, 0, 0, 6.8, [-2.645, -1.757, 1.757, 2.645]);
  fachada(Math.PI, 0, -fondo, 6.8, [-2.54, -1.315, 0, 1.315, 2.54]);
  for (const l of [-1, 1]) fachada((l * Math.PI) / 2, l * x, -fondo / 2, fondo, [-1.435, 0, 1.435]);
}

function torre(p: Pieza) {
  function tramo(color: string, desde: number, hasta: number, base: number, cima = base) {
    const forma = new T.CylinderGeometry(cima, base, hasta - desde, 24);
    p(color, 0, (desde + hasta) / 2, 0, 1, 1, 1, forma);
    forma.dispose();
  }
  function aplique(a: number, r: number, y: number, color: string, w: number, h: number, d: number, inclinacion = 0) {
    p(color, Math.sin(a) * r, y, Math.cos(a) * r, w, h, d, undefined, inclinacion, a);
  }
  tramo(umbria, -0.33, 0.364, 1.58);
  tramo(claro, 0.364, 0.49, 1.58, 1.489);
  tramo(azul, 0.49, 1.747, 1.454, 1.401);
  tramo(claro, 1.747, 1.822, 1.47);
  tramo(sillar, 1.822, 3.319, 1.401, 1.356);
  tramo(azul, 3.319, 3.453, 1.402);
  tramo(claro, 3.453, 3.572, 1.473);
  tramo(azul, 3.572, 3.727, 1.41, 1.344);
  const radio = (y: number) => 1.344 - (y - 3.727) * 0.041;
  for (let i = 0; i < 24; i++) {
    const y = 3.727 + i * 0.375;
    tramo(['#82909a', '#87959d', '#89969f', '#849299', '#87949f'][i % 5], y, y + 0.375, radio(y), radio(y + 0.375));
  }
  for (const a of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
    for (let i = 0; i < 4; i++) {
      const y = 4.645 + i * 2.236 + (a === 0 || a === Math.PI ? 0 : 0.831);
      aplique(a, radio(y), y, claro, 0.289, 0.926, 0.051, -0.041);
      aplique(a, radio(y) + 0.021, y, umbria, 0.209, 0.857, 0.037, -0.041);
      aplique(a, radio(y) + 0.04, y, forja, 0.145, 0.747, 0.019, -0.041);
      aplique(a, radio(y) + 0.052, y - 0.439, sillar, 0.348, 0.061, 0.14);
    }
  }
  for (const a of [0, Math.PI / 2, -Math.PI / 2]) aplique(a, 1.415, 2.52, forja, 0.151, 0.83, 0.082, -0.036);
  tramo(umbria, 12.727, 12.814, 1.041);
  tramo(claro, 12.814, 12.868, 1.097);
  tramo(azul, 12.868, 13.203, 1.062, 1.235);
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    aplique(a, 1.189, 13.119, i % 2 ? claro : sillar, 0.18, 0.342, 0.226, 0.459);
    aplique(a, 1.33, 13.224, azul, 0.178, 0.117, 0.274);
  }
  tramo(umbria, 13.203, 13.312, 1.29, 1.564);
  tramo(sillar, 13.312, 13.434, 1.592);
  tramo(claro, 13.434, 13.497, 1.62);
  tramo(azul, 13.497, 13.547, 1.574);
  // Galería con dos aros de forja y antepecho.
  for (const y of [13.77, 14.028, 14.239]) {
    const aro = new T.TorusGeometry(1.502, y > 14.1 ? 0.03 : 0.016, 4, 36);
    p(y > 14.1 ? '#e7e5d7' : '#9ca8a3', 0, y, 0, 1, 1, 1, aro, Math.PI / 2);
    aro.dispose();
  }
  for (let j = 0; j < 18; j++) aplique((j * Math.PI) / 9, 1.503, 13.882, '#ccd5d0', 0.045, 0.705, 0.045);
  tramo(umbria, 13.547, 13.669, 0.945);
  tramo('#d6d5c9', 13.669, 14.162, 0.844);
  tramo(forja, 14.162, 14.247, 0.904);
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * i) / 6;
    aplique(a, 0.815, 13.913, '#889498', 0.216, 0.256, 0.123);
    aplique(a, 0.786, 14.882, '#cad7d6', 0.054, 1.316, 0.064);
    aplique(a, 0.79, 15.433, forja, 0.082, 0.14, 0.08);
    aplique(a, 0.79, 14.287, forja, 0.082, 0.128, 0.088);
  }
  for (const y of [14.507, 15.198]) {
    const junta = new T.TorusGeometry(0.773, 0.018, 3, 12);
    p('#bac8c4', 0, y, 0, 1, 1, 1, junta, Math.PI / 2);
    junta.dispose();
  }
  tramo(forja, 15.487, 15.564, 0.844);
  tramo('#f0eadc', 15.564, 15.678, 0.914);
  const cupula = new T.SphereGeometry(1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  p('#c5d4d0', 0, 15.67, 0, 0.833, 0.565, 0.833, cupula);
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 5; j++) {
      const t = ((j + 0.5) * Math.PI) / 10;
      aplique(
        (i * Math.PI) / 6,
        0.841 * Math.cos(t),
        15.67 + 0.575 * Math.sin(t),
        '#8fa5a6',
        0.032,
        0.307,
        0.039,
        -Math.atan(1.455 * Math.tan(t)),
      );
    }
  tramo(forja, 16.184, 16.405, 0.175);
  p('#dfbd7d', 0, 16.398, 0, 0.24, 0.14, 0.24, cupula);
  cupula.dispose();
  tramo(forja, 16.518, 17.126, 0.026);
  for (let j = 0; j < 4; j++) aplique((j * Math.PI) / 2, 0.154, 16.682, '#98622f', 0.04, 0.034, 0.319);
  p(forja, 0, 16.975, 0, 0.767, 0.041, 0.039);
  p(teja, 0.298, 16.976, 0, 0.188, 0.181, 0.045);
  const punta = new T.ConeGeometry(0.093, 0.156, 4);
  p('#dfbb72', -0.387, 16.976, 0, 1, 1, 1, punta, 0, 0, Math.PI / 2);
  punta.dispose();
}

/** Sólo brilla la óptica, sin variar la luz general con cada destello. */
function linterna(estructura: T.Group) {
  const cristal = new T.Mesh(
    new T.CylinderGeometry(0.768, 0.768, 1.266, 12, 1, true),
    new T.MeshStandardMaterial({ color: '#91cfdf', transparent: true, opacity: 0.22, roughness: 0.19, depthWrite: false }),
  );
  cristal.position.y = 14.861;
  estructura.add(cristal);
  const perfil: T.Vector2[] = [];
  for (let i = 0; i < 10; i++) {
    const y = (i - 5) * 0.109;
    const radio = 0.491 - 0.361 * y * y;
    perfil.push(new T.Vector2(radio - 0.068, y), new T.Vector2(radio, y + 0.052), new T.Vector2(radio - 0.007, y + 0.093));
  }
  const lente = new T.Mesh(
    new T.LatheGeometry(perfil, 20),
    new T.MeshStandardMaterial({ color: '#97cdc9', roughness: 0.24, metalness: 0.24, emissive: '#ffebb5', emissiveIntensity: 0 }),
  );
  lente.position.y = cristal.position.y;
  estructura.add(lente);
  const pixeles = new Uint8Array(64 * 64 * 4).fill(255);
  for (let i = 0; i < 4096; i++) {
    const d = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32;
    pixeles[4 * i + 3] = 255 * Math.max(0, 1 - d) ** 2.4;
  }
  const mapa = new T.DataTexture(pixeles, 64, 64);
  mapa.magFilter = T.LinearFilter;
  mapa.needsUpdate = true;
  const halo = new T.MeshBasicMaterial({
    map: mapa,
    depthWrite: false,
    side: T.DoubleSide,
    transparent: true,
    blending: T.AdditiveBlending,
    color: '#ffedc5',
    opacity: 0,
  });
  halo.forceSinglePass = true;
  const plano = new T.PlaneGeometry(5, 4.2);
  const fulgor = new T.Group();
  for (let i = 0; i < 2; i++) {
    const luz = new T.Mesh(plano, halo);
    luz.rotation.y = (i * Math.PI) / 2;
    fulgor.add(luz);
  }
  fulgor.position.y = lente.position.y;
  estructura.add(fulgor);
  return (t: number, noche: number, reducir: boolean) => {
    const k = destello(t, reducir) * noche;
    lente.material.emissiveIntensity = 0.075 + noche * 0.199 + 3.1 * k;
    halo.opacity = 0.79 * k;
    fulgor.visible = k > 0.015;
  };
}

export function montarFaro(escena: T.Object3D, ventanas: number[][]) {
  const estructura = new T.Group();
  estructura.name = 'faro-de-maspalomas';
  estructura.position.set(FARO[0], LOSAS, FARO[1]);
  const { pieza, reunir } = tallerDePiezas();
  casa(pieza, ventanas);
  torre(pieza);
  reunir(estructura);
  escena.add(estructura);
  const edificio = estructura.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const iluminar = linterna(estructura);
  edificio.material.emissive.set('#445978');
  return {
    edificio,
    iluminar(t: number, noche: number, reducir: boolean) {
      edificio.material.emissiveIntensity = 0.28 * noche;
      iluminar(t, noche, reducir);
    },
  };
}

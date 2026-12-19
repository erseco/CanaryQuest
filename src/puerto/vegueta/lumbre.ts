import * as T from 'three';
import { tallerDePiezas } from '../piezas';
const { sin, cos, max, abs } = Math;

/** Dos perros del sueño, a escala de una losa. Miran hacia +z.
 * El giro del cuello arrastra la mirada y las orejas, el del lomo la cola. */
export function canDeRonda(luna: boolean) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const liso = new T.IcosahedronGeometry(0.5, 1);
  const fino = new T.CylinderGeometry(0.31, 0.5, 1, 7);
  const manto = luna ? '#384781' : '#ea7829',
    dorso = luna ? '#283460' : '#c44c1f',
    pecho = luna ? '#c5f8ff' : '#fff0c1';
  const oreja = luna ? '#232748' : '#873316',
    punta = luna ? '#67f6f1' : '#fff0b0';
  const cinta = luna ? '#2fd9c9' : '#ffce17',
    nudo = luna ? '#218785' : '#ed4738',
    negro = '#1d1327';
  const raiz = new T.Group();
  function articulacion(padre: T.Group, x: number, y: number, z: number) {
    const g = new T.Group();
    g.position.set(x, y, z);
    padre.add(g);
    return g;
  }
  const tronco = articulacion(raiz, 0, 0.343, 0);
  p(manto, 0, 0.025, -0.04, 0.416, 0.417, 0.712, liso, -0.162);
  p(dorso, 0, 0.108, -0.113, 0.385, 0.316, 0.569, liso, -0.21);
  p(pecho, 0, 0.025, 0.187, 0.423, 0.473, 0.294, liso, 0.117);
  p(manto, 0, 0.148, 0.156, 0.41, 0.388, 0.387, liso);
  p(cinta, 0, 0.235, 0.159, 0.523, 0.122, 0.494, fino, -0.328);
  p(nudo, 0, 0.174, 0.323, 0.302, 0.227, 0.098, bola, 0.337);
  p(cinta, 0, 0.146, 0.391, 0.127, 0.144, 0.086, liso);
  p(nudo, -0.219, 0.228, 0.085, 0.141, 0.161, 0.182, bola);
  reunir(tronco, false);
  const lazo = articulacion(tronco, -0.224, 0.243, 0.059);
  p(cinta, -0.061, 0.014, -0.122, 0.113, 0.067, 0.334, undefined, 0.141, 0.436, -0.131);
  p(nudo, -0.068, -0.04, -0.087, 0.132, 0.064, 0.292, undefined, -0.42, 0.651, -0.184);
  reunir(lazo, false);

  const cabeza = articulacion(tronco, 0, 0.382, 0.227),
    ojos = articulacion(cabeza, 0, 0.033, 0.192);
  p(manto, 0, 0, 0, 0.608, 0.518, 0.508, liso, 0.025);
  p(pecho, 0, -0.071, 0.175, 0.369, 0.202, 0.331, liso);
  p(pecho, 0, 0.064, 0.217, 0.117, 0.301, 0.067, bola, 0.067);
  p(negro, 0, -0.008, 0.315, 0.145, 0.104, 0.116, liso);
  p(negro, 0, -0.132, 0.248, 0.18, 0.085, 0.103, liso);
  p('#fe7662', 0, -0.162, 0.291, 0.102, 0.069, 0.081, liso);
  p(punta, 0, 0.239, 0.027, 0.116, 0.091, 0.132, bola, 0, 0.739);
  for (const s of [-1, 1]) {
    p(pecho, 0.16 * s, -0.067, 0.14, 0.208, 0.149, 0.143, bola, 0.143, 0.128 * s);
    p(luna ? punta : '#ffcc54', 0.139 * s, 0.109, 0.179, 0.104, 0.051, 0.056, bola, 0, 0.197 * s, 0.27 * s);
  }
  reunir(cabeza, false);
  for (const s of [-1, 1]) {
    p(negro, s * 0.128, 0, 0.009, 0.114, 0.154, 0.094, liso);
    p('#fff9ec', s * 0.127 - 0.012, 0.028, 0.048, 0.045, 0.045, 0.029, bola);
  }
  reunir(ojos, false);
  const orejas = [-1, 1].map(s => {
    const g = articulacion(cabeza, s * 0.201, 0.152, -0.038);
    if (luna) {
      p(oreja, 0, 0.063, -0.012, 0.219, 0.311, 0.172, bola, 0.139, 0, -0.379 * s);
      p(cinta, s * 0.023, 0.086, 0.049, 0.107, 0.177, 0.062, bola, 0.132, 0, -0.286 * s);
    } else {
      p(oreja, s * 0.078, -0.103, -0.022, 0.181, 0.421, 0.247, liso, 0.141, 0, 0.396 * s);
      p(dorso, s * 0.101, -0.193, -0.039, 0.176, 0.26, 0.158, liso, 0.326, 0, 0.048 * s);
    }
    reunir(g, false);
    return g;
  });
  const cola = articulacion(tronco, 0, 0.111, -0.299);
  p(manto, 0, 0.055, -0.138, 0.118, 0.145, 0.342, liso, 0.424);
  p(punta, 0, 0.173, -0.27, 0.146, 0.145, 0.23, liso, 0.994);
  reunir(cola, false);
  const patas = [1, -1].flatMap(a =>
    [-1, 1].map(s => {
      const muslo = articulacion(raiz, s * 0.125, 0.342, 0.193 * a - 0.017);
      const pie = articulacion(muslo, 0, -0.154, 0.025 * a);
      p(a === 1 ? manto : dorso, 0, -0.06, 0.006 * a, 0.16, 0.263, 0.165, liso, -0.146 * a);
      reunir(muslo, false);
      p(pecho, 0, -0.063, -0.02 * a, 0.108, 0.179, 0.112, fino, 0.134 * a);
      p(pecho, 0, -0.128, 0.01, 0.15, 0.123, 0.209, liso);
      reunir(pie, false);
      return { muslo, pie, signo: a * s, a };
    }),
  );
  liso.dispose();
  fino.dispose();
  const pintura = (tronco.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
  pintura.emissive.set(luna ? '#46ffe9' : '#ff9922');
  pintura.emissiveIntensity = 0.029;
  function animar(t: number, fase: number, peso: number, salto: number, bruma: number, celebra: number) {
    const u = t + (luna ? 2.16 : 0),
      latido = 0.011 * sin(u * 3.2);
    const trote = abs(sin(fase)) * peso;
    tronco.position.y = 0.343 + latido + 0.042 * trote + 0.036 * salto;
    tronco.rotation.z = 0.067 * cos(fase) * peso;
    tronco.rotation.x = -0.082 * salto - 0.079 * celebra;
    cabeza.rotation.set(
      -0.178 - 0.135 * celebra + latido * 3 - 0.116 * trote,
      0.148 * sin(u * 1.83) * (1 - peso),
      0.096 * sin(2.561 * u) + 0.127 * celebra,
    );
    ojos.scale.y = max(0.077, 1 - 7.9 * max(0, sin(u * 2.9) - 0.882));
    for (const [i, o] of orejas.entries()) {
      o.rotation.x = -0.33 * trote + 0.413 * salto + 0.114 * cos(4.241 * u + i);
      o.rotation.z = (i ? -1 : 1) * (0.106 * sin(6.371 * u) + 0.264 * trote + 0.43 * celebra);
    }
    for (const { muslo, pie, signo, a } of patas) {
      const f = signo * sin(fase) * peso,
        alzar = max(0, signo * cos(fase)) * peso;
      muslo.rotation.x = 0.704 * f - 0.931 * a * salto;
      pie.rotation.x = 0.636 * alzar + (0.352 * a + 0.219) * salto;
      muslo.position.y = 0.342 + 0.037 * alzar;
    }
    cola.rotation.x = 0.291 + 0.131 * sin(u * 8.15) + 0.302 * celebra;
    cola.rotation.y = (0.654 + 0.326 * celebra) * sin(u * 11.922);
    lazo.rotation.x = 0.29 * sin(u * 8) + 0.341 * peso;
    pintura.emissiveIntensity = 0.033 + 0.842 * bruma + 0.172 * celebra;
    raiz.scale.set(1 - bruma * 0.518, 1 + bruma * 0.142, 1 - bruma * 0.216);
  }
  return { raiz, animar };
}

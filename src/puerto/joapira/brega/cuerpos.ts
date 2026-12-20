import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
import { sombra } from '../../teide/disco/chispas';

const { cos, sin, PI, sqrt, max } = Math;
const eje = new T.Vector3(0, 1, 0);

/** Punto de flexión entre dos segmentos. El polo deja cada codo por
 * fuera de la pareja incluso cuando se cruzan los antebrazos. */
function bisagra() {
  const linea = new T.Vector3(),
    lado = new T.Vector3();
  return (a: T.Vector3, b: T.Vector3, polo: T.Vector3, largo: number, salida: T.Vector3) => {
    linea.subVectors(b, a);
    const d = linea.length();
    linea.normalize();
    lado.copy(polo).addScaledVector(linea, -polo.dot(linea)).normalize();
    return salida.lerpVectors(a, b, 0.5).addScaledVector(lado, sqrt(max(0, largo * largo - 0.25 * d * d)));
  };
}

export function luchadora(azul: boolean) {
  const raiz = new T.Group();
  const piel = azul ? '#b66b4b' : '#f3ab76',
    tono = azul ? '#ef946a' : '#ffb479',
    mejilla = azul ? '#b44b40' : '#ed7754';
  const pelo = azul ? '#291d31' : '#713320',
    brillo = azul ? '#3e2d3e' : '#8c452c';
  const ropa = azul ? '#1282ab' : '#be2849',
    borde = azul ? '#53e1e2' : '#ff8741',
    oscuro = azul ? '#0c395e' : '#701f4a';
  const cal = '#fff5d9',
    oro = '#ffc347';
  const { pieza: p, reunir } = tallerDePiezas();
  const esfera = new T.IcosahedronGeometry(0.5, 2);
  const ovoide = new T.IcosahedronGeometry(0.5, 1);
  const tubo = new T.CylinderGeometry(0.486, 0.528, 1, 12);
  const falda = new T.CylinderGeometry(0.463, 0.538, 1, 12);
  const lienzo = (padre = raiz) => {
    const g = new T.Group();
    reunir(g, false);
    padre.add(g);
    return g;
  };
  const sombraPie = sombra(0.461);
  sombraPie.material.opacity = 0.295;
  sombraPie.position.y = 0.006;
  raiz.add(sombraPie);
  p(oscuro, 0, 0.026, 0, 0.484, 0.251, 0.374, esfera);
  p(ropa, 0, 0.26, 0, 0.522, 0.47, 0.397, tubo);
  p(ropa, 0, 0.443, 0, 0.61, 0.233, 0.405, esfera);
  p(oscuro, 0, 0.062, 0, 0.536, 0.085, 0.418, tubo);
  p(borde, 0, 0.121, 0, 0.525, 0.023, 0.404, tubo);
  p(oro, 0, 0.065, 0.222, 0.081, 0.061, 0.021);
  p(piel, 0, 0.558, 0, 0.235, 0.185, 0.211, tubo);
  p(cal, 0, 0.515, 0, 0.33, 0.06, 0.265, tubo);
  for (const s of [-1, 1]) {
    p(cal, s * 0.068, 0.446, 0.171, 0.035, 0.203, 0.033, undefined, -0.27, 0, -s * 0.671);
    p(borde, s * 0.242, 0.263, 0, 0.045, 0.346, 0.192, tubo);
    p(cal, s * 0.073, 0.29, -0.204, 0.034, 0.189, 0.022, undefined, 0, 0, s * 0.35);
  }
  p(oro, 0.145, 0.372, 0.178, 0.072, 0.089, 0.036, ovoide);
  const cuerpo = lienzo();
  p(piel, 0, -0.013, 0.018, 0.524, 0.489, 0.476, esfera);
  p(pelo, 0, 0.094, -0.046, 0.589, 0.506, 0.528, esfera);
  p(pelo, 0, -0.006, -0.157, 0.509, 0.347, 0.24, esfera);
  for (const s of [-1, 1]) {
    p(piel, s * 0.251, -0.051, 0, 0.092, 0.146, 0.1, ovoide);
    p(mejilla, s * 0.142, -0.081, 0.213, 0.088, 0.047, 0.034, ovoide, 0, s * 0.492);
    p('#281927', s * 0.101, -0.017, 0.237, 0.061, 0.093, 0.037, ovoide, 0, s * 0.328);
    p('#fffceb', s * 0.101 - 0.007, 0.003, 0.257, 0.018, 0.023, 0.011, ovoide);
    p(pelo, s * 0.104, 0.063, 0.229, 0.082, 0.022, 0.03, ovoide, 0, 0, s * 0.135);
    p(pelo, s * 0.223, 0.051, 0.061, 0.097, 0.207, 0.179, ovoide, 0, 0, s * 0.127);
  }
  p(tono, 0, -0.054, 0.253, 0.061, 0.051, 0.048, ovoide);
  p('#923f36', 0, -0.127, 0.228, 0.088, 0.023, 0.023, ovoide);
  if (azul) {
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6;
      p(
        i % 3 === 0 ? brillo : pelo,
        sin(a) * 0.219,
        0.205 + 0.028 * cos(a * 3),
        cos(a) * 0.197 - 0.027,
        0.212,
        0.232,
        0.199,
        ovoide,
      );
    }
    p(borde, 0, 0.252, -0.117, 0.428, 0.071, 0.38, tubo);
    p(pelo, 0, 0.33, -0.148, 0.41, 0.331, 0.39, ovoide);
    for (let i = 0; i < 7; i++)
      p(i % 2 ? pelo : brillo, 0.134 * sin(i * 0.897), 0.373, 0.143 * cos(i * 0.897) - 0.175, 0.179, 0.172, 0.181, ovoide);
  } else {
    p(brillo, -0.124, 0.152, 0.151, 0.311, 0.163, 0.144, esfera, 0, 0.24, 0.578);
    p(pelo, 0.104, 0.175, 0.132, 0.339, 0.174, 0.159, esfera, 0, -0.24, -0.473);
    p(oro, 0, 0.158, -0.271, 0.16, 0.16, 0.128, ovoide);
    for (let i = 0; i < 3; i++)
      p(
        i === 1 ? brillo : pelo,
        0.043 * (i % 2),
        0.135 - 0.103 * i,
        -0.347 - 0.043 * sin(i * 1.7),
        0.192 - 0.032 * i,
        0.212,
        0.146,
        ovoide,
      );
    p(borde, 0, -0.151, -0.339, 0.119, 0.078, 0.099, ovoide);
  }
  const cabeza = lienzo(cuerpo);
  cabeza.position.set(0, 0.728, 0.023);
  const lados = [-1, 1].map(s => {
    p(oscuro, 0, 0.26, 0, 0.263, 0.531, 0.278, falda);
    p(ropa, 0, 0.263, s * 0.112, 0.241, 0.465, 0.064, tubo);
    p(piel, 0, 0.754, 0, 0.201, 0.56, 0.201, tubo);
    p(cal, 0, 0.539, 0, 0.269, 0.145, 0.289, tubo);
    p(borde, 0, 0.484, 0, 0.275, 0.047, 0.294, tubo);
    p(piel, 0, 0.99, 0, 0.205, 0.317, 0.207, ovoide);
    const muslo = lienzo();
    p(piel, 0, 0.495, 0, 0.16, 0.99, 0.176, falda);
    const pierna = lienzo();
    p(piel, 0, -0.014, 0.055, 0.167, 0.122, 0.287, esfera);
    p(tono, 0, -0.023, 0.137, 0.159, 0.094, 0.141, ovoide);
    const pie = lienzo();
    p(ropa, 0, 0.284, 0, 0.223, 0.793, 0.239, falda);
    p(ropa, 0, 0.029, 0, 0.223, 0.659, 0.233, ovoide);
    p(cal, 0, 0.629, 0, 0.238, 0.172, 0.243, tubo);
    p(borde, 0, 0.511, 0, 0.237, 0.062, 0.243, tubo);
    p(piel, 0, 0.849, 0, 0.151, 0.433, 0.15, tubo);
    p(piel, 0, 0.99, 0, 0.157, 0.469, 0.155, ovoide);
    const manga = lienzo();
    p(piel, 0, 0.498, 0, 0.137, 0.99, 0.13, falda);
    p(borde, 0, 0.805, 0, 0.151, 0.092, 0.147, tubo);
    const brazo = lienzo();
    p(piel, 0, 0, 0, 0.147, 0.152, 0.17, ovoide);
    p(tono, -s * 0.057, 0.022, 0.024, 0.061, 0.074, 0.092, ovoide);
    const mano = lienzo();
    const v = new T.Vector3(),
      codo = new T.Vector3(),
      hombro = new T.Vector3(),
      cadera = new T.Vector3(),
      rodilla = new T.Vector3();
    const flexion = bisagra();
    const fuera = new T.Vector3(s * 0.854, -0.382, -0.154),
      frente = new T.Vector3(s * 0.237, -0.003, 1);
    const posar = (pieza: T.Group, a: T.Vector3, b: T.Vector3) => {
      v.subVectors(b, a);
      pieza.scale.y = v.length();
      pieza.position.copy(a);
      pieza.quaternion.setFromUnitVectors(eje, v.normalize());
    };
    function pisar(tobillo: T.Vector3, arrodillar: number) {
      cadera
        .set(s * 0.115, 0, 0)
        .applyQuaternion(cuerpo.quaternion)
        .add(cuerpo.position);
      flexion(cadera, tobillo, frente, 0.348, rodilla);
      if (arrodillar) rodilla.lerp(v.set(-0.164, 0.106, 0.157), arrodillar);
      rodilla.y = max(0.092, rodilla.y);
      pie.position.copy(tobillo);
      pie.rotation.set(0.204 * arrodillar, -s * 0.196, 0);
      posar(muslo, cadera, rodilla);
      posar(pierna, rodilla, tobillo);
    }
    function coger(punto: T.Vector3) {
      hombro
        .set(s * 0.251, 0.438, 0)
        .applyQuaternion(cuerpo.quaternion)
        .add(cuerpo.position);
      flexion(hombro, punto, fuera, 0.323, codo);
      mano.position.copy(punto);
      posar(manga, hombro, codo);
      posar(brazo, codo, punto);
    }
    return { s, mano, pie, rodilla, hombro, codo, muslo, pierna, brazo, manga, pisar, coger };
  });
  esfera.dispose();
  ovoide.dispose();
  tubo.dispose();
  falda.dispose();
  return { raiz, cuerpo, cabeza, lados };
}

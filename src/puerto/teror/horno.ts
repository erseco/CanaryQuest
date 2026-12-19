import * as T from 'three';
import { Hornada } from '../../sistemas/Hornada';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos } = Math;
const lados = [-1, 1];
const cal = '#f3cb92',
  canto = '#bf7046',
  nogal = '#753a27',
  basalto = '#524040';
const boca = -2.625;
const suelo = 1.006;

/** Solera y cámara hueca con arco de ladrillos. Los leños de abajo
 * quedan visibles en la segunda vista. */
export function horno(grupo: T.Group) {
  const b = tallerDePiezas(),
    { pieza: p, cubo, bola, reunir } = b;
  const leño = new T.CylinderGeometry(0.475, 0.521, 1, 9).rotateX(PI / 2);
  const dovela = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  const cuerpo = new T.Group();
  grupo.add(cuerpo);
  cuerpo.position.z = boca;
  p('#432525', 0, 0.473, -1.081, 2.833, 0.954, 0.75);
  p('#372225', 0, 1.482, -1.223, 2.159, 1.132, 0.359);
  p(basalto, 0, 0.861, -0.69, 3.073, 0.241, 1.736);
  p('#956348', 0, 0.965, -0.677, 2.944, 0.082, 1.762);
  for (const s of lados) {
    p(cal, s * 1.147, 0.442, -0.656, 0.704, 0.884, 1.487);
    for (let i = 0; i < 4; i++) p(i % 2 ? canto : '#d99452', s * 1.147, 0.134 + i * 0.188, 0.107, 0.639, 0.17, 0.041);
    p('#723826', s * 0.818, 1.332, -0.607, 0.394, 0.682, 1.219);
    p('#df9a61', s * 1.116, 1.417, -0.724, 0.676, 0.916, 1.436);
    for (let i = 0; i < 2; i++) p(canto, s * 0.766, 1.071 + 0.168 * i, 0.023, 0.308, 0.162, 0.277);
  }
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 7 - k; i++) {
      const x = (i - (6 - k) * 0.5) * 0.212,
        y = 0.132 + k * 0.163,
        z = 0.016 + 0.061 * cos(k * 8 + i * 7);
      p((i + k) % 2 ? nogal : '#502a24', x, y, z - 0.411, 0.232, 0.207, 0.914, leño);
      p('#cf8b52', x, y, z + 0.041, 0.202, 0.176, 0.024, leño);
      p('#85503a', x, y, z + 0.057, 0.107, 0.079, 0.014, leño);
    }
  }
  // Media cúpula por detrás del arco. El hueco inferior deja sitio para la pala.
  const cupula = new T.LatheGeometry(
    [
      [0, 0],
      [1.475, 0],
      [1.454, 0.294],
      [1.337, 0.566],
      [1.139, 0.79],
      [0.877, 0.97],
      [0.546, 1.103],
      [0, 1.209],
    ].map(([r, v]) => new T.Vector2(r, v)),
    28,
  );
  p(cal, 0, 1.804, -1.104, 1, 1, 0.74, cupula);
  p('#b04f31', 0, 1.873, -1.109, 2.981, 0.123, 2.214, dovela);
  for (const s of lados) {
    for (let i = 0; i < 4; i++) {
      p('#dc9055', s * 1.168, 1.115 + i * 0.188, 0.014, 0.457, 0.172, 0.074);
      p('#b87c47', s * 1.357, 1.115 + i * 0.188, 0.056, 0.078, 0.164, 0.059);
    }
    p('#f3bf83', s * 1.187, 1.781, 0.011, 0.527, 0.116, 0.148);
  }
  p('#ead09a', 0, 2.806, -1.21, 0.684, 1.121, 0.74);
  p(nogal, 0, 3.363, -1.21, 0.781, 0.134, 0.836);
  p('#a95531', 0, 3.515, -1.21, 0.67, 0.166, 0.743);
  // Dovelas dispuestas por radios. Entre cada dos se ve la junta del mortero.
  const anillo = new T.TorusGeometry(0.773, 0.217, 7, 28, PI);
  p('#4e241f', 0, 1.294, -0.092, 1, 1, 1.19, anillo);
  for (let i = 0; i < 13; i++) {
    const a = ((i + 0.5) * PI) / 13;
    p(
      i === 6 ? '#f5c988' : i % 3 ? '#bd5d37' : '#a4492c',
      0.775 * cos(a),
      1.294 + 0.775 * sin(a),
      0.083,
      0.33,
      0.161,
      0.266,
      cubo,
      0,
      0,
      a,
    );
  }
  for (let i = 0; i < 17; i++) {
    const s = i % 2 ? 1 : -1,
      z = -0.944 + 0.106 * (i % 9);
    p(i % 3 ? '#72251d' : '#ce4922', s * 0.541, 1.049 + 0.04 * cos(i * 6.92), z, 0.134, 0.129, 0.19, bola, 0, i);
    p('#f77822', s * 0.537, 1.097 + 0.041 * cos(i * 6.92), z, 0.095, 0.075, 0.133, bola);
  }
  reunir(cuerpo, false);
  // Distribuir tizones luminosos a ambos lados de la solera.
  const rescoldo = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.034, 0),
    new T.MeshBasicMaterial({ color: '#ffbb42' }),
    26,
  );
  for (let i = 0; i < 26; i++) {
    const a = 1 + (i % 3) * 0.271;
    rescoldo.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(a, 0.755 + 0.225 * sin(i), 1.589)
        .setPosition(
          (i % 2 ? 1 : -1) * (0.49 + 0.025 * cos(i * 1.73)),
          1.077 + 0.035 * cos(i * 2.347),
          -0.975 + 0.079 * (i % 13),
        ),
    );
  }
  cuerpo.add(rescoldo);
  const brillo = new T.PointLight(0xff6a17, 1.54, 3.865, 1.617);
  brillo.position.set(0.042, 1.391, -0.291);
  cuerpo.add(brillo);
  const brasas = new T.Mesh(new T.BoxGeometry(0.977, 0.022, 0.094), new T.MeshBasicMaterial({ color: '#ff9d27' }));
  brasas.position.set(0, 1.084, -0.954);
  cuerpo.add(brasas);

  const pala = new T.Group();
  pala.name = 'pala';
  p('#98603a', 0, 0, 0, 0.951, 0.047, 0.869, dovela);
  p('#c59252', 0, 0.016, 0, 0.924, 0.027, 0.842, dovela);
  p('#844727', 0, 0, 1.301, 0.102, 0.069, 2.278, leño);
  p('#56352a', 0, 0.002, 0.655, 0.128, 0.071, 0.189, leño);
  for (const s of lados) p('#cd8654', s * 0.131, 0.028, 0, 0.012, 0.008, 0.758);
  reunir(pala, false);
  const pan = new T.Group();
  pan.name = 'hogaza';
  const forma = new T.LatheGeometry(
    [
      [0, 0],
      [0.261, 0],
      [0.324, 0.031],
      [0.372, 0.087],
      [0.37, 0.153],
      [0.332, 0.229],
      [0.257, 0.281],
      [0.143, 0.311],
      [0, 0.32],
    ].map(([r, v]) => new T.Vector2(r, v)),
    26,
  );
  const crudo = new T.Color('#ffdfa0'),
    hecho = new T.Color('#b75d1e');
  const piel = new T.MeshStandardMaterial({ color: crudo, roughness: 0.89, flatShading: true });
  const hogaza = new T.Mesh(forma, piel);
  hogaza.scale.z = 0.856;
  pan.add(hogaza);
  for (let k = -1; k <= 1; k++) {
    for (let i = -5; i <= 5; i++) {
      const u = k * 0.151 + i * 0.011,
        z = i * 0.031;
      const h = 0.321 - 0.843 * (u * u + z * z);
      p('#7e3a18', u, h, z, 0.064, 0.021, 0.057, bola);
      p('#ffedb2', u + 0.011, h + 0.008, z, 0.046, 0.026, 0.057, bola);
    }
  }
  reunir(pan, false);
  cuerpo.add(pala, pan);
  for (const g of [cubo, bola, leño, dovela, cupula, anillo]) g.dispose();

  const ciclo = new Hornada();
  function animar(t: number, detalle: boolean) {
    const f = ciclo.posicion;
    brillo.intensity = 1.565 + 0.096 * sin(5.17 * t) + 0.087 * sin(7.46 * t);
    rescoldo.material.color.setRGB(1, 0.492 + 0.112 * cos(t * 5.15), 0.049);
    brasas.material.color.setRGB(1, 0.304 + 0.083 * cos(t * 4.86), 0.059);
    // La pala queda fuera del pasillo al alejar la cámara.
    pala.visible = detalle && f.enMano;
    pan.visible = detalle || !f.enMano;
    const alzar = T.MathUtils.smoothstep(f.pala, -0.278, 0.337);
    pala.position.set(0, suelo + 0.031 + f.altura - 0.058 * f.soltar * (1 - alzar), f.pala);
    pan.position.set(0, suelo + 0.06 * (1 - f.soltar) + f.altura, f.pan);
    pan.scale.set(0.858 + 0.142 * f.levar, 0.45 + 0.55 * f.levar, 0.865 + 0.135 * f.levar);
    piel.color.copy(crudo).lerp(hecho, f.tostar);
  }
  return { ciclo, animar };
}

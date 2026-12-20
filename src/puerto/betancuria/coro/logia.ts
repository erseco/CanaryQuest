import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
const { PI, cos, sin } = Math;

/** El taller imaginado se abre hacia las laderas. Los arcos, conchas y
 * cantería del paseo se repiten en pequeño en el banco de afinación. */
export function banco(escena: T.Scene) {
  let semilla = 18429;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  escena.background = new T.Color('#8dd0e2');
  escena.fog = new T.Fog('#ffdaba', 11.483, 24.7);
  const cielo = new T.HemisphereLight('#ffe8ec', '#e4a181', 1.937);
  const sol = new T.DirectionalLight('#fff3cb', 2.296);
  sol.position.set(-4.331, 6.347, 3.8);
  const borde = new T.DirectionalLight('#ffe9a8', 1.289);
  borde.position.set(1.437, 2.1, -3);
  escena.add(cielo, sol, borde);
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const mundo = new T.Group();
  escena.add(mundo);
  const palo = new T.CylinderGeometry(0.5, 0.5, 1, 11);
  // Tres líneas de cumbres con los cultivos de la vega a sus pies.
  const lomas = ['#bd8c70', '#ac765d', '#965649'];
  for (let fila = 0; fila < 3; fila++) {
    const z = -11.238 + 0.944 * fila;
    for (let i = 0; i < 18; i++) {
      const x = -14 + i * 1.76,
        y = azar() * 0.459 + sin(i * 1.927) * 0.358 - 1.939 - fila * 0.136;
      p(lomas[fila], x, y, z, 4.351, 2.923, 2.121, bola, 0, i, 0.232 * cos(i * 3));
    }
  }
  for (let i = 0; i < 18; i++) {
    const x = -8.3 + i * 0.982,
      z = -6.271 + azar(),
      h = 0.105 + azar() * 0.413;
    p('#834d3e', x, h - 0.928, z, 0.942, 1.34, 0.807);
    p(i % 3 ? '#ffeecc' : '#dcab79', x, h - 0.851, z + 0.049, 0.849, 1.04, 0.853);
    p('#9b422c', x, h - 0.263, z, 0.877, 0.132, 0.949, cubo, 0, 0, 0.063);
    p('#254845', x - 0.152, h - 0.615, z + 0.49, 0.214, 0.286, 0.043);
  }
  p('#9a714b', 0, -0.719, -4.549, 27, 1.189, 6);
  for (let i = 0; i < 41; i++) {
    const x = -10.792 + i * 0.525,
      z = -4.53 + azar() * 0.69,
      h = 0.196 + 0.375 * azar();
    p(i % 3 ? '#576835' : '#837734', x, h - 0.271, z, 0.724, h + 0.121, 0.639, bola, 0, i);
  }
  for (const s of [-1, 1]) {
    const x = s * 1.705;
    p('#673a32', x, 0.481, -4.218, 0.218, 2.254, 0.223, palo, 0, 0, -s * 0.128);
    for (let i = 0; i < 23; i++) {
      const ang = i * 2.39;
      p(
        ['#947b27', '#58692d', '#405333', '#808339', '#a6ad48'][i % 5],
        x + s * 0.237 + cos(ang) * 0.413,
        1.016 + azar() * 0.398,
        -4.11 + sin(ang) * 0.391,
        0.715,
        0.621,
        0.658,
        bola,
        0.27,
        i,
      );
    }
  }
  // Sobre el arco se recorta una abertura real, con dovelas radiales.
  const fachada = new T.Shape();
  fachada.moveTo(-2.893, -3);
  fachada.lineTo(-2.082, -3);
  fachada.lineTo(-2.082, 0.226);
  fachada.absarc(0, 0.226, 2.082, PI, 0, true);
  fachada.lineTo(2.082, -3);
  fachada.lineTo(2.893, -3);
  fachada.lineTo(2.893, 2.67);
  fachada.lineTo(-2.893, 2.67);
  fachada.closePath();
  const arco = new T.ExtrudeGeometry(fachada, { depth: 0.285, curveSegments: 26, bevelEnabled: false });
  p('#c89677', 0, 0, -3.424, 1, 1, 1, arco);
  arco.dispose();
  for (let i = -5; i <= 5; i++) {
    const x = i * 3;
    if (i !== 0) p('#be8460', x + Math.sign(x) * 1.391, 0.173, -3.285, 3.012, 5.04, 0.286);
    p('#965a48', x, 2.671, -3.214, 3.001, 0.224, 0.368);
    p('#753b32', x, 2.881, -3.209, 3.001, 0.192, 0.409);
    p('#673a32', x, 6.11, -3.152, 3.002, 6.463, 0.257);
    p('#291d1c', x, -3.807, 0.832, 3.01, 4.663, 0.318);
    p('#61332b', x, -0.833, 1.214, 3.006, 1.883, 0.064);
  }
  for (let i = 0; i < 25; i++) {
    const a = (PI * (i + 0.5)) / 25;
    p(
      ['#8b533f', '#9a5945', '#965a3b', '#b8744c', '#975538'][i % 5],
      2.179 * cos(a),
      0.226 + 2.179 * sin(a),
      -3.203,
      0.313,
      0.263,
      0.369,
      cubo,
      0,
      0,
      a,
    );
  }
  for (const s of [-1, 1]) {
    const x = s * 2.166;
    for (let i = 0; i < 7; i++) p(i % 2 ? '#995038' : '#af6546', x, 0.151 - 0.327 * i, -3.186, 0.383, 0.317, 0.43);
    p('#d69365', x, 0.229, -3.126, 0.647, 0.109, 0.588);
    for (let i = 0; i < 16; i++) {
      const x = 2.344 + azar() * 0.93;
      p(i % 2 ? '#a56b47' : '#854a34', s * x, azar() * 1.744, -3.122, 0.336, 0.169, 0.16, bola, 0, 0.29, i);
    }
  }
  // Paño oscuro con cenefa de rombos y bordes de latón.
  for (let i = 0; i < 13; i++) p(i % 2 ? '#9b5334' : '#874129', 0, -0.136, -1.911 + 0.287 * i, 8.86, 0.228, 0.282);
  p('#643727', 0, -0.473, 1.64, 8.84, 0.555, 0.267);
  p('#321e24', 0, -2.262, 0.327, 19, 3.677, 0.446);
  for (let i = -6; i <= 6; i++) {
    p(i % 2 ? '#49282b' : '#562a24', i * 0.596, -1.099, 1.51, 0.578, 1.106, 0.151);
    p('#b37536', i * 0.596, -0.571, 1.782, 0.057, 0.063, 0.029, bola);
  }
  p('#c68249', 0, -0.242, 1.777, 8.93, 0.103, 0.071);
  p('#174450', 0, -0.016, 0, 5.541, 0.054, 2.274);
  for (const s of [-1, 1]) {
    p('#1c696d', 0, 0.014, s * 0.953, 5.543, 0.026, 0.267);
    for (const f of [0.8, 1.106]) p('#eba857', 0, 0.028, f * s, 5.547, 0.016, 0.026);
    for (let j = -10; j <= 10; j++) {
      p('#eba446', j * 0.246, 0.034, 0.956 * s, 0.14, 0.012, 0.14, cubo, 0, PI / 4);
      p('#132f46', j * 0.246, 0.041, 0.956 * s, 0.075, 0.011, 0.075, cubo, 0, PI / 4);
    }
  }
  // Rosa de madera en los extremos del tablero.
  for (const s of [-1, 1])
    for (let i = 0; i < 10; i++) {
      const a = (2 * PI * i) / 10;
      p(i % 2 ? '#e79245' : '#ffce72', s * 2.361 + 0.161 * cos(a), 0.032, 0.161 * sin(a), 0.242, 0.019, 0.082, bola, 0, -a);
    }
  reunir(mundo, false);
  palo.dispose();
  cubo.dispose();
  bola.dispose();
  const haz = new T.Group();
  const chispas = new T.IcosahedronGeometry(0.009, 0);
  const motas = new T.InstancedMesh(chispas, new T.MeshBasicMaterial({ color: '#fff4ac' }), 48);
  haz.add(motas);
  escena.add(haz);
  motas.frustumCulled = false;
  const m = new T.Matrix4();
  return (tiempo: number, quietud: boolean) => {
    haz.visible = !quietud;
    if (quietud) return;
    for (let i = 0; i < motas.count; i++) {
      const x = 2.621 * sin(i * 3.23) + 0.212 * sin(tiempo * 0.632 + i);
      const y = (i * 0.397 + tiempo * 0.077) % 2.811;
      const r = 0.376 + 0.603 * sin(i * 7 + tiempo * 1.958) ** 2;
      m.makeScale(r, r, r).setPosition(x, y, -1.94 + (i % 13) * 0.057);
      motas.setMatrixAt(i, m);
    }
    motas.instanceMatrix.needsUpdate = true;
  };
}

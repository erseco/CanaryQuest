import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
const { PI, cos, sin, abs } = Math;
export const PASO = 1.55,
  CENTRO = -0.16,
  ENTRADA = -3.68,
  SALIDA = 3.12,
  CANAL = 3.69;
export const eje = (i: number) => CENTRO + (i - 1.5) * PASO;
export const suelo = 0.07;

/** Arena, agua somera y una casita con aljibe alrededor de la maqueta. */
export function tablado(grupo: T.Group) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.53, 1, 16);
  const anillo = new T.TorusGeometry(0.456, 0.052, 5, 21);
  // Franjas concéntricas que solo cubren su propia zona del fondo.
  const radios = [19.2, 15.8, 14.7, 13.8, 12.67, 12.44, 11.86, 5.29];
  const nivel = (i: number) => -0.925 + i * 0.082 + (i >= 6 ? 0.119 : 0);
  for (const [i, c] of ['#0f7d90', '#21a2ad', '#46cfc6', '#91e5c7', '#e7f4ce', '#deb579', '#efd197'].entries()) {
    const orilla = new T.PlaneGeometry(1, 1, 56, 1);
    const p = orilla.getAttribute('position');
    for (let j = 0; j < p.count; j++) {
      const anillo = i + Number(j >= 57);
      const a = ((j % 57) * 2 * PI) / 56;
      const radio = radios[anillo] * 0.5 * (1 + 0.088 * sin(a * 5 + 2) + 0.052 * sin(a * 8) + 0.026 * cos(a * 17));
      const coord = (v: number) => Math.sign(v) * Math.pow(abs(v), 0.65) * radio;
      p.setXYZ(j, coord(cos(a)), nivel(anillo), coord(sin(a)) * 0.959);
    }
    orilla.computeVertexNormals();
    pieza(c, 0, 0, 0, 1, 1, 1, orilla);
    orilla.dispose();
  }
  for (let i = 0; i < 177; i++) {
    const a = i * 2.381,
      r = 7.49 + 1.543 * cos(i * 0.61) + 1.551 * sin(i * 0.431);
    const x = r * cos(a),
      z = r * sin(a);
    if (Math.max(abs(x), abs(z)) < 4.96) continue;
    if (r > 6.54) {
      pieza(
        i % 3 ? '#8ae6df' : '#fffee2',
        x,
        -0.612 + 0.02 * sin(a),
        z,
        0.154 + 0.112 * (1 + sin(a)),
        0.012,
        0.045,
        bola,
        0,
        0.248 * sin(a),
      );
    } else {
      const k = 0.195 + 0.157 * (1 + cos(4 * a));
      pieza(i % 4 === 0 ? '#ab6e55' : i % 3 ? '#9b7955' : '#50404a', x, -0.31, z, k * 1.41, k, k, bola, 0.1, a);
    }
  }
  // Matos en el jable, sin confundirlos con las macetas del juego.
  for (let i = 0; i < 45; i++) {
    const a = 2.391 * i,
      radio = (4.64 + 0.573 * (1 + sin(a * 8))) / Math.max(abs(cos(a)), abs(sin(a)));
    const x = radio * cos(a),
      z = radio * sin(a);
    if ((x < -3 && z < -1.68) || (x > 2.66 && z > 2.66)) continue;
    for (let n = 0; n < 5; n++) {
      const b = 2.4 * n + a;
      pieza(
        ['#869f49', '#a7b336', '#6b7f3b', '#b2c454', '#f3c450'][n],
        x + 0.169 * cos(b),
        -0.129 + 0.082 * n,
        z + 0.169 * sin(b),
        0.31,
        0.397,
        0.372,
        bola,
        0,
        b,
        0.37,
      );
    }
  }
  // Murete de piedra seca y friso cerámico de la alcogida.
  pieza('#925242', 0, -0.303, 0, 8.48, 0.609, 8.48);
  pieza('#623932', 0, -0.102, 0, 8.431, 0.14, 8.431);
  pieza('#c3834d', -0.168, -0.075, -0.168, 6.45, 0.132, 6.45);
  for (let l = 0; l < 4; l++)
    for (let i = 0; i < 15; i++) {
      const n = (i - 7) * 0.557,
        c = l % 2 ? 4.119 : -4.119;
      const x = l < 2 ? c : n,
        z = l < 2 ? n : c;
      const u = l < 2 ? 0.236 : 0.543,
        f = l < 2 ? 0.543 : 0.236;
      pieza(['#b8784e', '#835647', '#75483c', '#b47550'][(i * 7 + l) % 4], x, -0.065, z, u, 0.318, f);
      pieza(i % 5 ? '#ffe0a6' : '#f8f6df', x, 0.125, z, u, 0.123, f);
      if (i % 5 === 0) pieza('#238aa1', x, 0.193, z, 0.147, 0.019, 0.147, undefined, 0, 0.785);
    }
  for (let i = 0; i < 16; i++) {
    const x = eje(i % 4),
      z = eje(i >> 2);
    pieza(['#efd199', '#f5d399', '#fedb9d', '#ecc78c', '#ffdfa8'][(i * 17 + (i >> 2)) % 5], x, 0.009, z, 1.529, 0.122, 1.529);
    for (let j = 0; j < 7; j++) {
      const a = 53 * i + 2.397 * j;
      pieza(
        j % 3 ? '#dfb47d' : '#fff0c1',
        x + 0.632 * cos(a),
        suelo + 0.003,
        z + 0.614 * sin(a),
        0.048 + 0.073 * abs(sin(a)),
        0.009,
        0.063,
        bola,
        0,
        a,
      );
    }
  }
  for (const s of [-1, 1]) {
    const n = s < 0 ? -3.591 : 3.474;
    pieza('#c18752', n, -0.011, -0.14, s < 0 ? 0.79 : 1.074, 0.12, 6.201);
    pieza('#c18752', -0.14, -0.011, n, 6.21, 0.12, s < 0 ? 0.79 : 1.074);
  }
  for (const lado of [0, 1]) {
    const trazo = (d: number, c: string, h: number, b: number, l = 6.874) => {
      pieza(c, lado ? 0 : d, h, lado ? d : 0, lado ? l : b, 0.164, lado ? b : l);
    };
    trazo(CANAL, '#17506e', -0.063, 0.626);
    trazo(CANAL, '#20a8c4', 0.002, 0.538);
    trazo(CANAL + 0.2, '#72ded9', 0.008, 0.052);
    trazo(CANAL + 0.307, '#ffe9b5', 0.069, 0.129);
    trazo(CANAL - 0.273, '#ffdea3', 0.079, 0.119);
  }
  // Brocal abierto hacia los dos canales. Se ve el agua subir al terminar.
  pieza('#864b3b', CANAL, -0.04, CANAL, 1.48, 0.311, 1.48, disco);
  pieza('#155073', CANAL, 0.118, CANAL, 1.297, 0.03, 1.297, disco);
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8;
    if (i === 8 || i === 12) continue;
    const x = CANAL + cos(a) * 0.671,
      z = CANAL + sin(a) * 0.671;
    pieza(i % 3 ? '#cb7544' : '#994838', x, 0.218, z, 0.221, 0.319, 0.242, undefined, 0, -a);
    pieza(i % 3 ? '#f8d08f' : '#e9b179', x, 0.414, z, 0.249, 0.1, 0.264, undefined, 0, -a);
  }
  // El horno y una casa baja de azotea.
  const x = -3.84,
    z = -4.089;
  pieza('#a55f46', x, -0.02, z, 1.812, 0.479, 1.444);
  pieza('#fff3d4', x, 0.59, z, 1.638, 0.971, 1.363);
  pieza('#d8aa75', x, 1.1, z, 1.686, 0.099, 1.414);
  pieza('#fff8dc', x, 1.171, z, 1.76, 0.116, 1.485);
  pieza('#e9c687', x, 1.234, z, 1.491, 0.026, 1.25);
  pieza('#fff3d4', x - 0.49, 1.356, z - 0.269, 0.338, 0.336, 0.338);
  pieza('#287ca2', x - 0.49, 1.531, z - 0.269, 0.438, 0.073, 0.438);
  pieza('#1d6586', x - 0.095, 0.634, z + 0.687, 0.388, 0.716, 0.058);
  pieza('#27a6bc', x - 0.095, 0.66, z + 0.721, 0.308, 0.507, 0.036);
  for (const l of [-1, 1]) {
    pieza('#1c4d7e', x + l * 0.829, 0.679, z + 0.072, 0.034, 0.45, 0.493);
    pieza('#8dccd4', x + l * 0.848, 0.701, z + 0.076, 0.029, 0.352, 0.354);
    pieza('#dd7246', x + l * 0.53, 0.378, z + 0.814, 0.243, 0.279, 0.243, disco);
    pieza('#6ba23b', x + l * 0.53, 0.578, z + 0.82, 0.452, 0.358, 0.388, bola);
    pieza('#ff4874', x + l * 0.51, 0.711, z + 0.837, 0.308, 0.264, 0.337, bola);
  }
  pieza('#ffedf0', -4.852, -0.015, -2.371, 0.971, 0.947, 0.976, bola);
  pieza('#efac68', -4.852, 0.382, -2.371, 0.537, 0.349, 0.537, disco);
  pieza('#77432f', -4.852, 0.556, -2.371, 0.506, 0.052, 0.506, disco);
  pieza('#ffdb99', -4.852, 0.592, -2.371, 0.566, 0.529, 0.566, anillo, -PI / 2);
  reunir(grupo);
  disco.dispose();
  anillo.dispose();
}

/** Una sola malla por familia aunque cambie la distribución al jugar. */
export function copias(grupo: T.Group, tope: number, definir: (t: ReturnType<typeof tallerDePiezas>) => void) {
  const t = tallerDePiezas(),
    g = new T.Group();
  definir(t);
  t.reunir(g);
  const m = g.children[0] as T.Mesh;
  const piezas = new T.InstancedMesh(m.geometry, m.material, tope);
  piezas.frustumCulled = false;
  piezas.castShadow = piezas.receiveShadow = true;
  piezas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  grupo.add(piezas);
  const molde = new T.Object3D();
  let cantidad = 0;
  function poner(x: number, y: number, z: number, giro = 0, k = 1, alto = k, inclinacion = 0) {
    molde.position.set(x, y, z);
    molde.rotation.set(0, giro, inclinacion, 'ZYX');
    molde.scale.set(k, alto, k);
    molde.updateMatrix();
    piezas.setMatrixAt(cantidad++, molde.matrix);
  }
  function listar() {
    piezas.count = cantidad;
    piezas.visible = cantidad > 0;
    piezas.instanceMatrix.needsUpdate = true;
    cantidad = 0;
  }
  return { pieza: piezas, poner, listar };
}

import * as T from 'three';
import { toqueDeBronce } from '../correo/campana';
import { BETANCURIA } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos, abs, atan2, hypot } = Math;
const sillares = ['#b9886c', '#9c6a50', '#a97d66', '#8e664f', '#ae8163'];
const claro = '#deb291',
  cal = '#fff6db',
  relieve = '#ffdbac',
  borde = '#92634f';
const cedro = '#704127',
  fondo = '#35241e',
  herraje = '#3e332a';
const tx = -5.14,
  tz = 1.23;

export function santaMaria(t: Pick<Taller, 'ventanas' | 'escena' | 'audio'>) {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const hitos: { nombre: string; superficies: T.Mesh[] }[] = [];
  const recortables: T.MeshStandardMaterial[] = [];
  function marcar(nombre: string) {
    const grupo = new T.Group();
    reunir(grupo);
    t.escena.add(grupo);
    const m = grupo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    if (!recortables.includes(m.material)) recortables.push(m.material);
    const hito = { nombre, superficies: [m as T.Mesh] };
    hitos.push(hito);
    return hito;
  }
  const circulo = new T.CylinderGeometry(0.5, 0.5, 1, 18).rotateX(PI / 2);
  const elipse = new T.IcosahedronGeometry(0.5, 1);
  const torno = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const escudo = new T.CylinderGeometry(0.5, 0.14, 1, 8);
  function barra(color: string, x: number, y: number, x2: number, y2: number, z: number, ancho: number, prof: number) {
    pieza(
      color,
      (x + x2) / 2,
      (y + y2) / 2,
      z,
      hypot(x2 - x, y2 - y) + ancho * 0.32,
      ancho,
      prof,
      cubo,
      0,
      0,
      atan2(y2 - y, x2 - x),
    );
  }
  // Piedras trapezoidales independientes alrededor del arco de medio punto.
  function dovelas(x: number, y: number, z: number, r: number, h: number, n: number, s: number) {
    for (let i = 0; i < n; i++) {
      const a = (i * PI) / n + 0.006,
        b = ((i + 1) * PI) / n - 0.006;
      const forma = new T.Shape();
      forma.moveTo(r * cos(a), r * sin(a));
      for (const [ang, radio] of [
        [a, r + h],
        [b, r + h],
        [b, r],
      ])
        forma.lineTo(radio * cos(ang), radio * sin(ang));
      forma.closePath();
      const geo = new T.ExtrudeGeometry(forma, { depth: 0.14, bevelEnabled: false });
      pieza(i === (n - 1) / 2 ? relieve : i % 2 ? '#cca282' : claro, x, y, z - s * 0.052 - (s < 0 ? 0.14 : 0), 1, 1, 1, geo);
      geo.dispose();
    }
  }

  function puerta(x: number, z: number, s: number) {
    const y = 2.285,
      r = 0.923;
    pieza(fondo, x, y / 2, z + s * 0.048, 2 * r, y, 0.087);
    pieza(fondo, x, y, z + s * 0.052, 2 * r, 2 * r, 0.088, circulo);
    for (let k = 0; k < 14; k++) {
      const dx = (k - 6.5) * 0.129;
      const h = y + Math.sqrt(r * r - (abs(dx) + 0.061) ** 2);
      pieza(['#70422b', '#79482c', '#62391f', '#673e26'][k % 4], x + dx, h / 2, z + 0.106 * s, 0.121, h, 0.034);
    }
    for (const l of [-1, 1]) {
      const px = x + l * (r + 0.132);
      for (let k = 0; k < 7; k++)
        pieza(k % 2 ? claro : '#c69b7d', px, ((k + 0.5) * y) / 7, z + 0.077 * s, 0.276, y / 7 - 0.011, 0.185);
      for (const h of [0.48, 1.235, 2.117]) {
        pieza(herraje, x + 0.673 * l, h, z + 0.136 * s, 0.448, 0.064, 0.034);
        for (let i = 0; i < 3; i++) pieza('#b49358', x + (0.509 + 0.167 * i) * l, h, z + 0.162 * s, 0.033, 0.036, 0.021, bola);
      }
      pieza(herraje, x + l * 0.098, 1.069, z + 0.147 * s, 0.106, 0.221, 0.049);
      pieza('#d29349', x + l * 0.098, 1.108, z + 0.179 * s, 0.083, 0.084, 0.108, elipse);
      pieza(claro, px, y - 0.09, z + 0.099 * s, 0.418, 0.156, 0.213);
    }
    dovelas(x, y, z + 0.092 * s, r, 0.291, 15, s);
    pieza('#bca48b', x, 0.032, z + s * 0.332, 2.271, 0.084, 0.668);
  }
  puerta(-1, 0.4, 1);
  puerta(-2.218, -5.62, -1);
  // Jarrones, tallos en relieve y capiteles a los lados de la entrada sur.
  for (const s of [-1, 1]) {
    const x = -1 + s * 1.472;
    pieza('#ac785a', x, 1.902, 0.512, 0.498, 3.8, 0.236);
    pieza(claro, x, 2.147, 0.627, 0.408, 3.223, 0.178);
    pieza('#bb8e70', x, 0.368, 0.573, 0.656, 0.736, 0.327);
    for (const h of [0.115, 0.708, 0.801, 3.453, 3.716, 3.844]) {
      pieza(h < 0.7 ? borde : relieve, x, h, 0.598, 0.716, 0.093, 0.404);
    }
    pieza('#bd8968', x, 1.07, 0.726, 0.335, 0.461, 0.201, elipse);
    for (const [h, d] of [
      [0.878, 0.231],
      [1.267, 0.146],
      [1.332, 0.29],
    ])
      pieza(relieve, x, h, 0.72, d, 0.078, 0.149, torno);
    for (let k = 0; k < 10; k++) {
      const l = k % 2 ? 1 : -1,
        y = 1.382 + 0.199 * k;
      barra(relieve, x + l * 0.044, y, x - l * 0.044, y + 0.202, 0.736, 0.054, 0.077);
      pieza('#f2cfa0', x + l * 0.119, y + 0.079, 0.744, 0.077, 0.179, 0.062, elipse, 0, 0, -0.632 * l);
    }
    for (let i = -1; i <= 1; i++) pieza('#e6ad7d', x + 0.171 * i, 3.592, 0.757, 0.147, 0.248, 0.125, elipse, 0, 0, -0.497 * i);
    // Un frontón partido deja sitio a la ventana. Los dos pináculos quedan fuera.
    for (const [h, c, a] of [
      [4.134, borde, 0.163],
      [4.249, claro, 0.151],
      [4.343, relieve, 0.065],
    ] as const) {
      barra(c, -1 + 1.673 * s, h, -1 + 0.473 * s, h + 0.638, 0.632, a, 0.317);
    }
    const remate = -1 + s * 1.841;
    pieza(claro, remate, 4.333, 0.58, 0.286, 0.518, 0.284);
    pieza('#c48a65', remate, 4.601, 0.58, 0.354, 0.099, 0.345);
    pieza(relieve, remate, 4.813, 0.58, 0.296, 0.338, 0.257, elipse);
    pieza('#bd876d', remate, 5.057, 0.58, 0.067, 0.168, 0.064, torno);
  }
  for (const [h, c, a, d] of [
    [3.841, '#ad7859', 0.148, 3.73],
    [3.978, claro, 0.177, 3.872],
    [4.106, relieve, 0.105, 4.124],
  ] as const)
    pieza(c, -1, h, 0.581, d, a, 0.413);
  pieza(borde, -1, 3.721, 0.76, 0.506, 0.608, 0.159, escudo);
  pieza('#e6b07d', -1, 3.744, 0.843, 0.396, 0.445, 0.063, escudo);
  pieza(borde, -1, 3.786, 0.872, 0.072, 0.316, 0.039);
  pieza(borde, -1, 3.817, 0.878, 0.219, 0.056, 0.031);

  function ventana(x: number, y: number, z: number, s: number, r = 0.319) {
    const h = r * 2.824;
    pieza('#604337', x, y - h / 2, z + s * 0.064, 2 * r, h, 0.077);
    pieza('#604337', x, y, z + s * 0.063, 2 * r, 2 * r, 0.079, circulo);
    pieza('#cda15c', x, y, z + s * 0.111, r * 1.647, r * 1.658, 0.033, circulo);
    t.ventanas.push([x, y - h / 2, z + 0.121 * s, 1.661 * r, h - 0.097, 0.043]);
    for (const l of [-1, 1]) pieza(claro, x + l * (r + 0.057), y - h / 2, z + s * 0.087, 0.144, h, 0.168);
    dovelas(x, y, z + 0.085 * s, r, 0.143, 9, s);
    pieza(cedro, x, y - h * 0.364, z + s * 0.158, 0.04, 3.34 * r, 0.037);
    pieza(cedro, x, y - 0.104, z + s * 0.158, r * 1.787, 0.047, 0.037);
    pieza('#ba8a6c', x, y - h, z + s * 0.126, 2 * r + 0.396, 0.144, 0.308);
  }
  ventana(-1, 5.041, 0.4, 1, 0.211);
  for (const x of [1.71, 3.01, 5.258, 7.001]) ventana(x, 4.462, 0.4, 1);
  for (const x of [-5.204, -0.07, 5.612, 7.218]) ventana(x, 4.468, -5.62, -1);
  for (let i = 0; i < 24; i++) for (const z of [-5.718, 0.49]) pieza(cedro, -6.29 + 0.618 * i, 6.105, z, 0.129, 0.178, 0.433);

  // Canal de madera, testuz, ojos y dos fauces entreabiertas al borde del alero.
  for (const x of [-3.16, 1.678, 4.036, 8.128]) {
    pieza(cedro, x, 6.096, 0.889, 0.271, 0.212, 1.08, cubo, -0.081);
    pieza('#945d37', x, 6.032, 1.337, 0.378, 0.356, 0.432, elipse, 0.149);
    for (const s of [-1, 1]) {
      pieza('#ad7746', x + s * 0.151, 6.183, 1.264, 0.121, 0.238, 0.119, bola, 0.373, 0, -s * 0.488);
      pieza('#e6b864', x + s * 0.149, 6.064, 1.46, 0.079, 0.088, 0.073, elipse);
      pieza('#3e2922', x + s * 0.164, 6.07, 1.481, 0.058, 0.064, 0.052, bola);
    }
    pieza('#70402b', x, 6.015, 1.581, 0.296, 0.131, 0.397, elipse, 0.144);
    pieza('#ab7444', x, 5.863, 1.507, 0.261, 0.091, 0.383, elipse, 0.376);
    pieza('#392319', x, 5.95, 1.639, 0.105, 0.064, 0.123, circulo);
  }
  marcar(BETANCURIA.puerta.nombre);

  // El cuerpo bajo conserva la piedra oscura. Por encima, hiladas y
  // sillares alternos con ventanas abocinadas y una abertura conopial.
  pieza(cal, tx, 4.063, tz, 2.918, 9.914, 2.916);
  for (let k = 0; k < 26; k++) {
    const y = 0.178 + 0.343 * k;
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const w = k % 2 ? 0.532 : 0.329,
          d = k % 2 ? 0.349 : 0.548;
        pieza(
          k < 5 ? (k % 2 ? '#855d4b' : '#694635') : sillares[(k + 5 + i - j) % 5],
          tx + i * (1.518 - 0.5 * w),
          y,
          tz + j * (1.518 - 0.5 * d),
          w,
          0.325,
          d,
        );
      }
  }
  for (const [y, l, h] of [
    [0.172, 3.126, 0.342],
    [3.135, 3.133, 0.098],
    [3.227, 3.18, 0.123],
    [5.826, 3.162, 0.15],
    [5.93, 3.063, 0.113],
    [8.778, 3.142, 0.118],
    [8.934, 3.293, 0.22],
    [11.184, 3.104, 0.176],
    [11.326, 3.255, 0.126],
  ]) {
    pieza(y < 1 ? '#735044' : borde, tx, y, tz, l, h, l);
    if (y === 5.826 || y === 11.326 || y === 8.934) pieza(claro, tx, y + 0.069, tz, l + 0.065, 0.092, l + 0.065);
  }
  for (let lado = 0; lado < 4; lado++) {
    const a = (lado * PI) / 2;
    const poner = (
      color: string,
      x: number,
      y: number,
      n: number,
      w: number,
      h: number,
      d: number,
      g: T.BufferGeometry = cubo,
      angulo = 0,
    ) => {
      pieza(color, tx + x * cos(a) + n * sin(a), y, tz + n * cos(a) - x * sin(a), w, h, d, g, 0, a, angulo);
    };
    if (lado === 0 || lado === 3) {
      poner('#694432', 0, 1.933, 1.468, 0.494, 0.497, 0.13, circulo);
      poner('#151820', 0, 1.933, 1.544, 0.294, 0.293, 0.056, circulo);
      for (const y of [4.771, 7.618]) {
        poner('#332623', 0, y - 0.448, 1.498, 0.814, 0.963, 0.125);
        for (let i = -2; i <= 2; i++) poner(i % 2 ? '#513224' : '#613d2d', i * 0.154, y - 0.429, 1.562, 0.141, 0.835, 0.036);
        for (const s of [-1, 1]) {
          for (let k = 0; k < 5; k++) poner(sillares[k], 0.481 * s, y - 0.879 + 0.202 * k, 1.538, 0.192, 0.197, 0.246);
          if (y > 6) {
            poner('#352421', s * 0.169, y - 0.028, 1.505, 0.409, 0.545, 0.111, circulo);
            poner(claro, s * 0.394, y + 0.156, 1.545, 0.351, 0.162, 0.221, cubo, -s * 1.043);
            poner(claro, s * 0.176, y + 0.291, 1.545, 0.228, 0.154, 0.222, cubo, -s * 0.283);
            poner(claro, s * 0.056, y + 0.408, 1.546, 0.254, 0.143, 0.226, cubo, -s * 1.127);
          }
        }
        if (y < 6) poner(claro, 0, y + 0.058, 1.527, 1.216, 0.153, 0.278);
        poner(claro, 0, y - 1.024, 1.551, 1.319, 0.155, 0.289);
        poner(herraje, 0, y - 0.436, 1.596, 0.768, 0.069, 0.039);
      }
    }

    // Conservar los dos huecos abiertos y el grueso del muro bajo el chapitel.
    const lienzo = new T.Shape();
    lienzo.moveTo(-1.459, 0);
    for (const x of [-0.632, 0.632]) {
      lienzo.lineTo(x - 0.403, 0);
      lienzo.lineTo(x - 0.403, 1.366);
      lienzo.absarc(x, 1.366, 0.403, PI, 0, true);
      lienzo.lineTo(x + 0.403, 0);
      for (const l of [-1, 1]) poner('#a0775d', x + 0.471 * l, 9.694, 1.466, 0.123, 1.372, 0.109);
      for (let k = 0; k < 11; k++) {
        const q = (PI * (k + 0.5)) / 11;
        poner(
          k === 5 ? relieve : sillares[k % 5],
          x + 0.473 * cos(q),
          10.385 + 0.473 * sin(q),
          1.471,
          0.157,
          0.133,
          0.138,
          cubo,
          q,
        );
      }
      poner('#6d3e2b', x, 10.197, 1.328, 0.957, 0.131, 0.129);
    }
    lienzo.lineTo(1.459, 0);
    lienzo.lineTo(1.459, 2.084);
    lienzo.lineTo(-1.459, 2.084);
    lienzo.closePath();
    const muro = new T.ExtrudeGeometry(lienzo, { depth: 0.281, bevelEnabled: false, curveSegments: 9 });
    poner(cal, 0, 9.021, 1.175, 1, 1, 1, muro);
    muro.dispose();
    for (let i = 0; i < 6; i++) poner(sillares[i % 5], 1.309, i * 0.347 + 9.194, 1.317, 0.376, 0.327, 0.382);
  }
  pieza('#c09271', tx, 11.488, tz, 2.99, 0.186, 2.99);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = tx + sx * 1.348,
        z = tz + sz * 1.348;
      pieza(borde, x, 11.726, z, 0.312, 0.441, 0.312);
      pieza(claro, x, 11.961, z, 0.377, 0.095, 0.372);
      pieza('#916954', x, 12.181, z, 0.307, 0.359, 0.319, elipse);
    }
  const capucha = new T.ConeGeometry(0.5, 1, 8);
  pieza('#765744', tx, 12.265, tz, 2.818, 1.542, 2.818, capucha, 0, PI / 8);
  for (let i = 0; i < 4; i++) {
    const r = 2.76 - 0.62 * i;
    pieza('#825b48', tx, 11.557 + i * 0.335, tz, r, 0.082, r, torno);
  }
  pieza('#352623', tx, 13.35, tz, 0.073, 1.148, 0.073);
  pieza('#352623', tx, 13.641, tz, 0.65, 0.072, 0.072);
  pieza('#ae8242', tx, 13.124, tz, 0.226, 0.217, 0.215, elipse);
  const torre = marcar(BETANCURIA.torre.nombre);

  // Las dos campanas basculan sobre sus yugos. El badajo queda retrasado.
  const metal = new T.LatheGeometry(
    [
      [0.016, 0],
      [0.144, -0.041],
      [0.186, -0.135],
      [0.239, -0.419],
      [0.304, -0.489],
      [0.304, -0.548],
      [0.269, -0.548],
      [0.185, -0.406],
      [0.136, -0.143],
      [0.013, -0.103],
    ].map(([r, h]) => new T.Vector2(r, h)),
    16,
  );
  const campanas = [-1, 1].map((s, i) => {
    const yugo = new T.Group(),
      badajo = new T.Group();
    yugo.position.set(tx + 0.632 * s, 10.197, tz + 1.328);
    yugo.scale.setScalar(i ? 0.86 : 1.027);
    t.escena.add(yugo);
    pieza(cedro, 0, 0.067, 0, 0.321, 0.349, 0.236);
    pieza(herraje, 0, 0.145, 0, 0.351, 0.054, 0.246);
    pieza('#c28c4c', 0, -0.057, 0, 1, 1, 1, metal);
    pieza('#e7c171', 0, -0.534, 0, 0.617, 0.028, 0.617, torno);
    reunir(yugo, false);
    pieza('#66452b', 0, -0.313, 0, 0.043, 0.607, 0.043, torno);
    pieza('#674a30', 0, -0.642, 0, 0.156, 0.167, 0.163, elipse);
    reunir(badajo, false);
    yugo.add(badajo);
    yugo.traverse(o => {
      if (o instanceof T.Mesh) {
        o.userData.campana = i;
        torre.superficies.push(o);
      }
    });
    const cuerpo = yugo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    const bronce = (cuerpo.material = cuerpo.material.clone());
    bronce.emissive.set('#ed992d');
    bronce.emissiveIntensity = 0;
    recortables.push(bronce);
    return { yugo, badajo, bronce, angulo: 0, velocidad: 0, tiempo: 2, parar: undefined as (() => void) | undefined };
  });
  for (const g of [circulo, elipse, torno, escudo, capucha, metal]) g.dispose();

  let activo = false;
  function repicar(i: 0 | 1) {
    const c = campanas[i];
    if (c.tiempo < 0.102) return;
    c.tiempo = 0;
    activo = true;
    c.parar?.();
    c.parar = toqueDeBronce(t.audio?.(), i === 0 ? 246.94 : 369.99, 1.614);
    c.velocidad = (c.velocidad < 0 ? -1 : 1) * 3.79;
  }
  function callar() {
    activo = false;
    for (const c of campanas) {
      c.parar?.();
      c.parar = undefined;
      c.tiempo = 2;
      c.bronce.emissiveIntensity = c.angulo = c.velocidad = c.badajo.rotation.x = c.yugo.rotation.x = 0;
    }
  }
  function actualizar(dt: number, mira: boolean, reducir: boolean) {
    if (!activo) return;
    if (!mira) return callar();
    for (const [i, c] of campanas.entries()) {
      c.tiempo += dt;
      // Oscilador amortiguado con solución cerrada para conservar fase al pulsar
      // de nuevo. El contrapeso y el badajo se mueven en sentidos opuestos.
      const k = i === 0 ? 7.46 : 8.77,
        perdida = 1.782;
      const fase = k * dt,
        d = Math.exp(-perdida * dt);
      const b = (c.velocidad + perdida * c.angulo) / k,
        a = c.angulo;
      c.angulo = reducir ? 0 : d * (a * cos(fase) + b * sin(fase));
      c.velocidad = reducir ? 0 : d * k * (b * cos(fase) - a * sin(fase)) - perdida * c.angulo;
      c.bronce.emissiveIntensity = reducir ? (c.tiempo < 0.314 ? 0.491 : 0) : 0.685 * Math.max(0, 1 - c.tiempo / 0.393) ** 2;
      c.yugo.rotation.x = c.angulo;
      c.badajo.rotation.x = -1.195 * c.angulo;
    }
    if (campanas.every(c => c.tiempo > 3.858)) callar();
  }
  return { hitos, recortables, actualizar, repicar, callar };
}

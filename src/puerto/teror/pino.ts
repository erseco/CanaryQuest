import * as T from 'three';
import { TEROR } from '../../data/dialogos';
import { toqueDeBronce } from '../correo/campana';
import type { Campana } from '../../sistemas/Repique';
import type { Sitio, Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';

type Hitos = NonNullable<Sitio['hitos']>;
const { PI, sin, cos } = Math;
const azul = '#52616d',
  luz = '#899194',
  blanco = '#f9efdd',
  bronce = '#d59c48',
  hierro = '#352f34',
  cedro = '#663d2e';
const lados = [-1, 1];
// Los dos diámetros guardan la proporción 100 a 60 del inventario.
const escalaBronce = (lado: number) => (lado < 0 ? 1.21 : 0.726);

/** El perfil parte del labio y sube a la corona. El borde vuelto
 * conserva el grosor en las vistas de abajo. */
function fundir() {
  return new T.LatheGeometry(
    [
      [0.014, -0.056],
      [0.16, -0.16],
      [0.197, -0.367],
      [0.313, -0.598],
      [0.356, -0.632],
      [0.375, -0.572],
      [0.357, -0.519],
      [0.246, -0.393],
      [0.199, -0.141],
      [0.133, -0.054],
      [0.023, -0.01],
    ].map(([r, y]) => new T.Vector2(r, y)),
    20,
  );
}

export function armarReloj(t: Pick<Taller, 'escena' | 'audio'>, hitos: Hitos) {
  const superficies: T.Mesh[] = [],
    materiales: T.MeshStandardMaterial[] = [];
  const esfera = new T.Mesh(
    new T.CylinderGeometry(0.822, 0.822, 0.088, 36),
    new T.MeshStandardMaterial({
      color: '#fff6dc',
      emissive: '#ffbc5f',
      emissiveIntensity: 0.236,
    }),
  );
  esfera.rotation.x = PI / 2;
  esfera.position.set(0, 8.716, 0.726);
  esfera.userData.pino = true;
  t.escena.add(esfera);
  superficies.push(esfera);
  const metal = new T.MeshStandardMaterial({ color: hierro });
  materiales.push(esfera.material, metal);
  function mano(h: number, w: number, z: number) {
    const p = new T.Mesh(new T.BoxGeometry(w, h, 0.031).translate(0, h * 0.371, 0), metal);
    p.position.set(0, 8.716, z);
    t.escena.add(p);
    return p;
  }
  const larga = mano(0.768, 0.041, 0.849),
    corta = mano(0.541, 0.074, 0.812);
  const campana = fundir(),
    anillo = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    mazo = new T.IcosahedronGeometry(0.5, 1);
  const { pieza, reunir } = tallerDePiezas();
  const campanas = ([-1, 1] as const).map((lado, i) => {
    const yugo = new T.Group(),
      martillo = new T.Group();
    yugo.position.set(2 * lado, 9.026, 0.916);
    yugo.scale.setScalar(escalaBronce(lado));
    t.escena.add(yugo);
    pieza(bronce, 0, 0, 0, 1, 1, 1, campana);
    pieza('#f9c871', 0, -0.52, 0, 0.713, 0.029, 0.713, anillo);
    pieza('#f9c871', 0, -0.182, 0, 0.428, 0.03, 0.428, anillo);
    pieza('#9d6c38', 0, -0.214, 0, 0.442, 0.017, 0.441, anillo);
    reunir(yugo, false);
    // El martillo pivota a un lado de la campana y golpea el labio.
    martillo.position.set(lado * 0.451, -0.01, 0.094);
    pieza(hierro, 0, -0.253, 0, 0.039, 0.517, 0.049);
    pieza('#97785b', 0, -0.513, 0, 0.188, 0.186, 0.181, mazo);
    reunir(martillo, false);
    yugo.add(martillo);
    const cuerpo = yugo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    const material = (cuerpo.material = cuerpo.material.clone());
    material.emissive.set('#ff9f3c');
    material.emissiveIntensity = 0;
    materiales.push(material);
    const brazo = martillo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    materiales.push(brazo.material);
    for (const m of [cuerpo, brazo]) {
      m.userData.campana = i;
      superficies.push(m);
    }
    return { martillo, material, lado, edad: 4, parar: undefined as (() => void) | undefined };
  });
  for (const g of [campana, anillo, mazo]) g.dispose();
  hitos.push({ nombre: TEROR.bronce.nombre, superficies });

  function repicar(voz: Campana) {
    const c = campanas[voz];
    c.edad = 0;
    c.parar?.();
    c.parar = toqueDeBronce(t.audio?.(), voz ? 488 : 293, voz ? 1.382 : 2.045);
  }
  function callar() {
    for (const c of campanas) {
      c.edad = 4;
      c.parar?.();
      c.parar = undefined;
      c.material.emissiveIntensity = 0;
      c.martillo.rotation.z = 0;
    }
  }
  function actualizar(dt: number, tiempo: number, mirando: boolean, reducir: boolean) {
    // Una vuelta del minutero en dos minutos de paseo.
    const minutos = 612 + (reducir ? 0 : tiempo / 2);
    corta.rotation.z = (-PI * minutos) / 360;
    larga.rotation.z = (-PI * minutos) / 30;
    for (const c of campanas) {
      if (c.edad >= 4) continue;
      if (!mirando) return callar();
      c.edad = Math.min(4, c.edad + dt);
      const k = c.edad;
      c.martillo.rotation.z = reducir || k >= 1 ? 0 : c.lado * 0.641 * Math.abs(sin(16 * k)) * Math.exp(-5.3 * k);
      c.material.emissiveIntensity = reducir ? (k < 0.32 ? 0.67 : 0) : 1.21 * Math.max(0, 1 - k / 0.421) ** 2;
      if (c.edad === 4) c.parar = undefined;
    }
  }
  actualizar(0, 0, false, false);
  return { repicar, actualizar, callar, materiales };
}

/** Balaustrada, reloj y espadaña. Todos los relieves inmóviles se hornean
 * con el caserío. Las agujas, los bronces y los martillos quedan libres. */
function remate(t: Taller, hitos: Hitos, cal: T.MeshStandardMaterial) {
  const {
    pieza,
    formas: { caja, esfera, poste },
  } = t;
  const aro = new T.TorusGeometry(0.863, 0.091, 6, 36);
  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 16, 1, false, -PI / 2, PI).rotateX(-PI / 2);
  const fondo = t.superficie(caja, cal, 0, 8.702, 0.249, 6, 2.964, 0.503, 2.46);
  hitos.push({ nombre: TEROR.bronce.nombre, superficies: [fondo] });
  pieza(aro, azul, 0, 8.716, 0.693, 1.128, 1.128, 1);
  pieza(aro, luz, 0, 8.716, 0.68, 1.245, 1.245, 0.637);
  pieza(aro, '#ba8542', 0, 8.716, 0.744, 0.988, 0.988, 0.433);
  for (let i = 0; i < 60; i++) {
    const a = (PI * i) / 30;
    pieza(
      caja,
      hierro,
      0.683 * sin(a),
      8.716 + 0.683 * cos(a),
      0.778,
      i % 5 ? 0.011 : 0.033,
      i % 5 ? 0.048 : 0.149,
      0.016,
      0,
      0,
      -a,
    );
  }
  pieza(esfera, bronce, 0, 8.716, 0.881, 0.071, 0.071, 0.045);
  for (const s of lados) {
    const x = 2 * s;
    pieza(caja, azul, x, 8.571, 0.546, 1.429, 1.531, 0.141);
    pieza(arco, azul, x, 9.336, 0.546, 1.429, 1.232, 0.141);
    pieza(caja, '#242032', x, 8.648, 0.617, 1.171, 1.403, 0.075);
    pieza(arco, '#242032', x, 9.341, 0.617, 1.171, 1.046, 0.075);
    pieza(caja, cedro, x, 9.055, 0.709, 1.19, 0.112, 0.214);
    const k = escalaBronce(s);
    pieza(caja, cedro, x, 9.026 + 0.098 * k, 0.916, 0.52 * k, 0.217 * k, 0.132 * k);
    pieza(caja, hierro, x, 9.026 + 0.128 * k, 0.92, 0.106 * k, 0.284 * k, 0.162 * k);
    pieza(caja, luz, x, 7.867, 0.663, 1.484, 0.166, 0.318);
    for (const d of lados) {
      pieza(caja, luz, x + d * 0.638, 9.306, 0.659, 0.196, 0.099, 0.156);
      pieza(caja, azul, x + d * 0.638, 8.56, 0.618, 0.161, 1.421, 0.108);
    }
    // Volutas de la cornisa en tres tramos y pináculos laterales.
    pieza(caja, azul, s * 2.559, 10.197, 0.312, 1.24, 0.209, 0.834);
    pieza(caja, azul, s * 1.562, 10.417, 0.315, 1.078, 0.227, 0.793, 0, 0, -s * 0.439);
    pieza(caja, blanco, s * 1.351, 10.19, 0.244, 0.954, 0.486, 0.46, 0, 0, -s * 0.439);
    pieza(poste, luz, s * 2.918, 10.502, 0.373, 0.338, 0.398, 0.338);
    pieza(esfera, azul, s * 2.918, 10.797, 0.373, 0.205, 0.243, 0.205);
  }
  pieza(arco, blanco, 0, 10.018, 0.23, 2.976, 3.535, 0.517);
  pieza(arco, azul, 0, 10.328, 0.446, 2.737, 2.819, 0.255);
  pieza(arco, blanco, 0, 10.261, 0.548, 2.557, 2.562, 0.172);
  for (let k = -4; k <= 4; k++) {
    const a = k * 0.291;
    pieza(esfera, k % 2 ? azul : luz, 0.342 * sin(a), 10.524 + 0.342 * cos(a), 0.679, 0.112, 0.438, 0.109, 0, 0, -a);
  }
  pieza(esfera, azul, 0, 10.443, 0.703, 0.284, 0.168, 0.117);
  pieza(caja, azul, 0, 11.771, 0.241, 0.624, 0.247, 0.654);
  pieza(caja, hierro, 0, 12.338, 0.265, 0.083, 1.063, 0.09);
  pieza(caja, hierro, 0, 12.501, 0.265, 0.584, 0.081, 0.09);
  arco.dispose();
  aro.dispose();
}

function torre(t: Taller, hitos: Hitos, material: T.MeshStandardMaterial) {
  const {
    pieza,
    formas: { caja, esfera },
  } = t;
  const x = 8.3,
    z = -1.7;
  const amarillo = '#e3b764',
    junta = '#bb8747';
  const base = new T.CylinderGeometry(1, 1, 1, 8, 1, false, PI / 8);
  const chapitel = new T.ConeGeometry(1, 1, 8, 1, false, PI / 8);
  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 10, 1, false, -PI / 2, PI).rotateX(-PI / 2);
  const metal = fundir();
  // Siete cuerpos de sección octogonal, con juntas un poco retranqueadas.
  const cotas = [0, 2.067, 3.985, 5.691, 7.416, 8.925, 11.804, 12.912];
  const superficies: T.Mesh[] = [];
  for (let n = 0; n < 7; n++) {
    const inferior = cotas[n],
      alto = cotas[n + 1] - inferior,
      y = inferior + alto / 2;
    const r = 1.936 - n * 0.062;
    superficies.push(t.superficie(base, material, x, y, z, r, alto, r, 1.655));
    for (let i = 1; i < Math.round(alto / 0.363); i++)
      pieza(base, junta, x, inferior + (i * alto) / Math.round(alto / 0.363), z, r + 0.009, 0.016, r + 0.009);
    pieza(base, n ? junta : azul, x, inferior + 0.059, z, r + 0.106, 0.142, r + 0.106);
    pieza(base, n ? '#f2cd88' : luz, x, inferior + 0.156, z, r + 0.074, 0.076, r + 0.074);
    if (n === 6) continue;
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      const u = (d: number) => x + sin(a) * (r * 0.92388 + d),
        v = (d: number) => z + cos(a) * (r * 0.92388 + d);
      if (n === 5) {
        pieza(caja, junta, u(0.01), 10.193, v(0.01), 1.073, 1.794, 0.113, 0, a);
        pieza(arco, junta, u(0.021), 11.086, v(0.021), 1.072, 1.022, 0.119, 0, a);
        pieza(caja, '#453331', u(0.069), 10.247, v(0.069), 0.843, 1.601, 0.092, 0, a);
        pieza(arco, '#453331', u(0.069), 11.039, v(0.069), 0.843, 0.79, 0.092, 0, a);
        for (const s of lados)
          pieza(
            caja,
            '#f4cd82',
            u(0.121) + s * 0.483 * cos(a),
            10.873,
            v(0.121) - s * 0.483 * sin(a),
            0.177,
            0.095,
            0.134,
            0,
            a,
          );
        if (k === 0 || k === 1 || k === 7) {
          const esc = k === 7 ? 0.797 : k === 1 ? 0.593 : 1;
          pieza(caja, cedro, u(0.168), 10.871, v(0.168), 0.907, 0.142, 0.197, 0, a);
          pieza(metal, bronce, u(0.165), 10.771, v(0.165), esc, esc, esc, 0, a);
          pieza(esfera, bronce, u(0.169), 10.771 - 0.664 * esc, v(0.169), 0.078 * esc, 0.132 * esc, 0.083 * esc);
        }
      } else if (k % 2 === 0 && n % 2 === 0) {
        pieza(caja, junta, u(0.058), y, v(0.058), 0.641, 1.092, 0.056, 0, a);
        pieza(arco, junta, u(0.057), y + 0.533, v(0.057), 0.634, 0.594, 0.056, 0, a);
        pieza(caja, '#694633', u(0.098), y, v(0.098), 0.481, 0.949, 0.049, 0, a);
        pieza(arco, '#694633', u(0.098), y + 0.456, v(0.098), 0.473, 0.473, 0.048, 0, a);
        if (n) {
          t.ventanas.push([u(0.135), y + 0.113, v(0.135), k % 4 ? 0.041 : 0.354, 0.618, k % 4 ? 0.354 : 0.041]);
          pieza(caja, junta, u(0.176), y - 0.529, v(0.176), 0.938, 0.096, 0.354, 0, a);
          pieza(caja, hierro, u(0.317), y - 0.113, v(0.317), 0.866, 0.045, 0.045, 0, a);
          for (let j = -3; j <= 3; j++)
            pieza(
              caja,
              hierro,
              u(0.314) + cos(a) * j * 0.124,
              y - 0.295,
              v(0.314) - sin(a) * j * 0.124,
              0.029,
              0.41,
              0.026,
              0,
              a,
            );
        }
      }
    }
  }
  pieza(base, junta, x, 12.855, z, 1.797, 0.153, 1.797);
  pieza(base, amarillo, x, 12.991, z, 1.776, 0.124, 1.776);
  for (let k = 0; k < 8; k++) {
    const a = PI / 8 + (k * PI) / 4,
      px = x + 1.546 * sin(a),
      pz = z + 1.546 * cos(a);
    pieza(caja, amarillo, px, 13.249, pz, 0.227, 0.451, 0.228, 0, a);
    pieza(chapitel, junta, px, 13.771, pz, 0.19, 0.61, 0.189);
    pieza(esfera, amarillo, px, 14.04, pz, 0.073, 0.082, 0.073);
  }
  pieza(chapitel, amarillo, x, 14.526, z, 1.324, 3.051, 1.324);
  pieza(esfera, junta, x, 16.055, z, 0.146, 0.204, 0.149);
  pieza(caja, hierro, x, 16.493, z, 0.071, 0.811, 0.063);
  pieza(caja, hierro, x, 16.661, z, 0.46, 0.069, 0.059);
  hitos.push({ nombre: TEROR.amarilla.nombre, superficies });
  for (const g of [base, chapitel, arco, metal]) g.dispose();
}

/** Cantería tallada, cuarterones y vidrieras de las tres naves. */
function portadas(t: Taller, hitos: Hitos, cal: T.MeshStandardMaterial) {
  const {
    pieza,
    formas: { caja, esfera },
  } = t;
  const medio = new T.CylinderGeometry(0.5, 0.5, 1, 14, 1, false, -PI / 2, PI).rotateX(-PI / 2);
  const orla = new T.TorusGeometry(0.5, 0.051, 5, 20, PI);
  const superficies: T.Mesh[] = [];
  for (const s of [-1, 0, 1]) {
    const x = s * 4.75,
      w = s ? 1.2 : 1.7,
      h = s ? 2.5 : 3.2;
    superficies.push(t.superficie(caja, cal, x, 3.6, 0.25, s ? 3.5 : 6, 7.2, 0.5, 2.6));
    for (let j = 0; j < 13; j++) {
      const a = (PI * (j + 0.5)) / 13,
        r = w / 2 + 0.102;
      pieza(
        caja,
        j === 6 ? luz : azul,
        x + r * cos(a),
        h + r * sin(a),
        0.64,
        0.226,
        j === 6 ? 0.341 : 0.226,
        0.152,
        0,
        0,
        a - PI / 2,
      );
    }
    for (const lado of lados) {
      for (const i of [0, 1, 2]) {
        const u = x + w * 0.243 * lado;
        pieza(caja, '#804c35', u, 0.719 + ((h - 0.682) * i) / 3, 0.581, w * 0.427, (h - 0.956) / 3, 0.073);
        pieza(caja, cedro, u, 0.719 + ((h - 0.682) * i) / 3, 0.621, w * 0.313, (h - 1.42) / 3, 0.043);
      }
      pieza(esfera, bronce, x + lado * 0.112, 1.324, 0.693, 0.059, 0.059, 0.043);
      pieza(caja, luz, x + lado * (w / 2 + 0.16), h - 0.059, 0.682, 0.433, 0.14, 0.192);
    }
    // El paño alto interrumpe la moldura. La retícula se ve a contraluz.
    const y = s ? 4.897 : 6.156;
    const radio = s ? 0.489 : 0.622;
    pieza(medio, azul, x, y + 0.546, 0.613, 2 * radio, 1.9 * radio, 0.152);
    pieza(caja, azul, x, y - 0.123, 0.591, 2 * radio, 1.347, 0.157);
    pieza(medio, '#efae52', x, y + 0.512, 0.716, 1.561 * radio, 1.39 * radio, 0.082);
    pieza(caja, luz, x, y - 0.824, 0.65, 2 * radio + 0.269, 0.133, 0.216);
    pieza(orla, luz, x, y + 0.537, 0.716, radio * 2, radio * 1.891, 0.95);
    for (let j = -1; j <= 1; j++) {
      for (let k = 0; k < 4; k++) {
        const c = j === 0 || k === 2 ? '#ffcd68' : (k + j) % 2 ? '#328391' : '#b85443';
        pieza(caja, c, x + j * radio * 0.527, y - 0.523 + 0.287 * k, 0.691, radio * 0.479, 0.25, 0.124);
      }
      pieza(caja, azul, x + 0.257 * j * radio, y + 0.718, 0.772, 0.028, 0.44, 0.037, 0, 0, -0.725 * j);
    }
    for (const lado of lados) {
      pieza(caja, azul, x + 0.451 * lado, y - 1.031, 0.671, 0.981, 0.13, 0.212, 0, 0, -0.287 * lado);
      pieza(esfera, luz, x + 0.927 * lado, y - 1.154, 0.68, 0.121, 0.156, 0.118);
    }
  }
  hitos.push({ nombre: TEROR.basilica.nombre, superficies });
  orla.dispose();
  medio.dispose();
}

function cruzVerde(t: Taller, hitos: Hitos, cal: T.MeshStandardMaterial) {
  const {
    pieza,
    formas: { caja, esfera },
  } = t;
  const x = -7.302,
    z = 3.573;
  const pilar = t.superficie(caja, cal, x, 0.84, z, 0.58, 1.589, 0.59, 1.08);
  const verde = new T.MeshStandardMaterial({ color: '#176751' });
  const brazo = t.superficie(caja, verde, x, 2.597, z, 1.042, 0.136, 0.107, 1);
  const fuste = t.superficie(caja, verde, x, 2.314, z, 0.152, 1.668, 0.128, 1);
  for (const [y, w, h] of [
    [0.101, 1.16, 0.202],
    [0.279, 0.883, 0.151],
    [0.389, 0.702, 0.093],
    [1.493, 0.71, 0.143],
    [1.61, 0.839, 0.113],
  ])
    pieza(caja, azul, x, y, z, w, h, w);
  for (const s of [-1, 1]) {
    pieza(caja, bronce, x + s * 0.494, 2.597, z, 0.033, 0.18, 0.126);
    pieza(caja, '#58a479', x + 0.173 * s, 2.386, z, 0.04, 0.497, 0.093, 0, 0, -s * 0.762);
  }
  for (let k = 0; k < 24; k++) {
    const a = (PI * k) / 7;
    pieza(esfera, k % 3 ? '#479253' : '#65913e', x + 0.346 * cos(a), 0.455 + 0.041 * k, z + 0.348 * sin(a), 0.118, 0.133, 0.122);
    if (k % 2 === 0)
      pieza(
        esfera,
        k % 4 ? '#eb6262' : '#fff6d5',
        x + 0.419 * cos(a),
        0.469 + 0.041 * k,
        z + 0.419 * sin(a),
        0.081,
        0.075,
        0.074,
      );
  }
  hitos.push({ nombre: TEROR.plaza.nombre, superficies: [pilar, fuste, brazo] });
  return verde;
}

export function plazaDelPino(t: Taller, hitos: Hitos, cal: T.MeshStandardMaterial, amarilla: T.MeshStandardMaterial) {
  portadas(t, hitos, cal);
  remate(t, hitos, cal);
  torre(t, hitos, amarilla);
  const verde = cruzVerde(t, hitos, cal);
  const reloj = armarReloj(t, hitos);
  reloj.materiales.push(verde);
  return reloj;
}

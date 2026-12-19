import * as T from 'three';
import { HILARIO } from '../../data/dialogos';
import { GUAGUA, PARADAS } from '../sitios/timanfaya-plano';
import type { Obras } from '../sitios/pinar-taller';
import { tallerDePiezas } from '../piezas';

/** El frente mira hacia -X. Dos hojas independientes se recogen hacia
 * el interior del hueco. Los dos ejes pueden rodar durante la excursión. */
export function guagua() {
  const carroceria = new T.Group();
  const { pieza, reunir } = tallerDePiezas();
  const cristal = '#244053',
    laton = '#f6a836',
    miel = '#b66532',
    hueso = '#efd29b',
    goma = '#25202b';
  const cilindro = new T.CylinderGeometry(1, 1, 1, 22);
  const tubo = new T.CylinderGeometry(1, 1, 1, 8);
  pieza(goma, 0, 0.597, 0, 9.33, 0.289, 1.881);
  pieza(miel, 0.894, 1.102, 0, 7.976, 1.201, 2.426);
  pieza(miel, -4.632, 1.089, 0, 0.568, 1.206, 2.427);
  pieza(miel, -3.775, 1.072, -0.625, 1.324, 1.184, 1.178);
  for (let i = 0; i < 3; i++) pieza('#6f523d', -3.742, 0.547 + 0.209 * i, 1.038 - 0.317 * i, 1.361, 0.223, 0.324);
  pieza(cristal, 0.763, 2.355, 0, 8.209, 1.367, 2.323);
  pieza(cristal, -4.651, 2.335, 0, 0.441, 1.403, 2.347);
  pieza(cristal, -3.903, 2.355, -0.917, 1.742, 1.379, 0.512);
  pieza('#1a2834', -3.76, 2.229, -0.222, 1.3, 1.274, 0.135);
  pieza(hueso, 0, 3.102, 0, 9.784, 0.194, 2.414);
  pieza(miel, 0, 3.224, 0, 9.416, 0.116, 2.291);
  pieza('#d9b78c', 0.452, 3.366, 0, 2.801, 0.218, 1.412);
  for (let i = 0; i < 9; i++) pieza('#8f5a41', -0.634 + 0.258 * i, 3.479, 0, 0.087, 0.033, 1.203);
  for (const l of [-1, 1]) {
    pieza(hueso, l * 4.793, 1.429, 0, 0.273, 0.21, 2.431);
    pieza(goma, l * 4.836, 0.631, 0, 0.222, 0.227, 2.413);
    pieza(miel, l * 4.833, 2.352, l * 1.14, 0.155, 1.365, 0.143);
    for (const s of [-1, 1]) pieza(l < 0 ? '#fff5b2' : '#cf2d16', l * 4.939, 0.967, s * 0.871, 0.073, 0.237, 0.416);
    for (let i = 0; i < 8; i++) {
      const u = i * 0.963 - 2.833;
      pieza('#1e2936', u, 2.347, 1.172 * l, 0.083, 1.333, 0.064);
      pieza('#508197', u + 0.462, 2.594, l * 1.172, 0.811, 0.608, 0.025);
      pieza('#6598a0', u + 0.222, 2.571, l * 1.19, 0.084, 0.646, 0.013, undefined, 0, 0, -0.415);
      pieza('#824324', u, 0.829, l * 1.211, 0.023, 0.55, 0.013);
    }
    pieza(hueso, 0.896, 1.514, 1.215 * l, 7.954, 0.228, 0.029);
    pieza(laton, 0.896, 1.267, 1.215 * l, 7.955, 0.118, 0.039);
    pieza(goma, 0.896, 0.55, 1.213 * l, 7.975, 0.069, 0.023);
    pieza(goma, -4.626, 2.617, l * 1.364, 0.152, 0.093, 0.535);
    pieza(laton, -4.623, 2.408, l * 1.596, 0.252, 0.625, 0.135);
    pieza('#769ca1', -4.481, 2.39, l * 1.596, 0.03, 0.472, 0.135);
  }
  pieza('#618c91', -4.884, 2.545, 0, 0.048, 0.654, 2.184);
  pieza(goma, -4.932, 2.354, 0, 0.062, 1.364, 0.06);
  for (let j = 0; j < 4; j++) pieza('#3b3033', -4.929, 0.862 + j * 0.119, 0, 0.051, 0.041, 1.018);
  reunir(carroceria);
  const ejes: T.Group[] = [];
  for (const x of [-2.316, 3.196]) {
    const eje = new T.Group();
    eje.position.set(x, 0.574, 0);
    for (const lado of [-1, 1]) {
      pieza(goma, 0, 0, lado * 1.182, 0.575, 0.318, 0.575, cilindro, Math.PI / 2);
      pieza('#e4c399', 0, 0, lado * 1.358, 0.342, 0.064, 0.342, cilindro, Math.PI / 2);
      pieza('#985438', 0, 0, lado * 1.419, 0.149, 0.081, 0.149, tubo, Math.PI / 2);
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3;
        pieza(goma, 0.227 * Math.cos(a), 0.227 * Math.sin(a), lado * 1.401, 0.048, 0.038, 0.048, tubo, Math.PI / 2);
      }
    }
    reunir(eje);
    carroceria.add(eje);
    ejes.push(eje);
  }
  const hojas: T.Group[] = [];
  for (const l of [-1, 1]) {
    const hoja = new T.Group();
    hoja.position.set(-3.728 + l * 0.621, 1.77, 1.198);
    pieza('#243241', -l * 0.301, 0, 0, 0.612, 2.515, 0.099);
    pieza('#619391', -l * 0.301, 0.368, 0.057, 0.509, 1.434, 0.023);
    pieza(miel, -l * 0.301, -0.769, 0.055, 0.511, 0.751, 0.027);
    pieza(hueso, -l * 0.301, -0.437, 0.072, 0.51, 0.104, 0.035);
    reunir(hoja);
    carroceria.add(hoja);
    hojas.push(hoja);
  }
  tubo.dispose();
  cilindro.dispose();
  return {
    carroceria,
    ejes,
    abrir(f: number) {
      hojas[0].rotation.y = f * 1.526;
      hojas[1].rotation.y = -f * 1.526;
    },
  };
}

export function anden(o: Obras) {
  carretera(o);
  const b = guagua(),
    nombre = PARADAS[4].nombre;
  const { x, z } = GUAGUA;
  const { t, rotulo, bloque } = o;
  b.carroceria.position.set(x, 0, z);
  t.escena.add(b.carroceria);
  b.carroceria.traverse(m => {
    if (m instanceof T.Mesh) o.marcar(nombre, m);
  });
  rotulo(nombre, HILARIO.guagua, x + 0.573, 0.961, z + 1.251, 3.951, 0.446, '#ffe79d', '#824527');
  rotulo(nombre, HILARIO.cartel, x - 4.954, 2.067, z, 1.612, 0.344, '#ffe289', '#293743', -Math.PI / 2);
  for (let i = 0; i < 6; i++) bloque('#d0a977', 12.192 + i * 1.83, 0.014, -0.746, 0.731, 0.022, 0.069);
  bloque('#f2c089', 12.093, 0.009, 0.873, 1.833, 0.016, 0.149);
  let f = 0;
  return (dt: number, cerca: boolean, reducir: boolean) => {
    const deseado = cerca ? 1 : 0;
    f = reducir ? deseado : T.MathUtils.damp(f, deseado, 4.911, dt);
    b.abrir(f);
  };
}

/** La vía describe una curva detrás del horno antes de bajar al malpaís. */
function carretera(o: Obras) {
  const { t, bloque } = o,
    {
      pieza,
      formas: { caja, esfera },
      azar,
    } = t;
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.5) * Math.PI) / 36;
    const punto = (r: number) => [13.715 - r * Math.sin(a), -7.127 + r * Math.cos(a)];
    const [x, z] = punto(4.555);
    pieza(caja, '#4e4b54', x, -0.052, z, 0.608, 0.126, 4.466, 0, -a);
    for (const r of [2.614, 6.496]) {
      const [u, v] = punto(r);
      pieza(caja, '#efc581', u, 0.023, v, r * 0.083, 0.018, 0.064, 0, -a);
    }
  }
  bloque('#4e4b54', 19.851, -0.052, -2.572, 12.274, 0.126, 4.466);
  bloque('#efc581', 19.824, 0.023, -4.513, 12.224, 0.019, 0.066);
  for (let i = 0; i < 27; i++) {
    const z = -7.122 - 0.751 * i - 0.375;
    const x = 9.16 + 0.013 * i * i;
    const y = -0.041 - Math.max(0, i - 5) * 0.123;
    const a = -Math.atan2(0.026 * i, 0.751);
    const d = Math.hypot(0.026 * i, 0.751);
    const alabeo = Math.atan2(i > 4 ? 0.123 : 0, d);
    pieza(caja, '#4c4650', x, y - 0.848, z, 4.624, 1.816, d + 0.347, -alabeo, a);
    for (const l of [-1, 1]) {
      const px = x + l * 1.912 * Math.cos(a),
        pz = z - l * 1.912 * Math.sin(a);
      pieza(caja, '#c7a576', px, y + 0.084, pz, 0.063, 0.023, d + 0.011, -alabeo, a);
      if (i % 3 === 0) bloque('#ece3ca', px, y + 0.344, pz, 0.208, 0.596, 0.179);
    }
  }
  // Murete del rellano y bancal de escorias que sostiene la rampa.
  const colores = ['#593937', '#924931', '#a74828', '#673334', '#85351f', '#ce6635'];
  for (let i = 0; i < 426; i++) {
    const u = azar(),
      v = azar(),
      m = 0.164 + azar() * 0.385;
    let x, y, z;
    if (i < 194) {
      x = 6.86 + u * 3.364;
      z = i % 2 ? 0.417 + 1.528 * v : 6.113 + v * 1.962;
      y = (1 - u) * 0.899 + azar() * 0.254 - 0.358;
    } else {
      x = -17.33 + u * 40.292;
      z = 9.664 + v * 3.22;
      y = 0.844 - 1.383 * v - 0.7 * Math.max(0, Math.min(1, (x - 6.3) * 0.199));
    }
    pieza(esfera, colores[i % 6], x, y, z, m, 0.414 + m, 0.15 + m, azar(), x, z);
  }
  // Franja de aparcamiento con el primer coche al otro lado de la calzada.
  for (let i = 0; i < 4; i++) {
    const x = 14.276 + i * 2.628;
    bloque('#c59062', x - 1.339, 0.016, -6.655, 0.061, 0.039, 2.911);
    if (i === 2) continue;
    const color = ['#f5e1b8', '#984535', '#ffbc36', '#77a2a3'][i];
    bloque('#443847', x, 0.151, -6.575, 1.674, 0.338, 3.126);
    bloque(color, x, 0.632, -6.575, 1.821, 0.698, 3.534);
    bloque('#2d4658', x, 1.224, -6.814, 1.628, 0.595, 2.07);
    bloque(color, x, 1.558, -6.857, 1.709, 0.132, 2.047);
    bloque('#4e4541', x, 0.512, -4.746, 1.766, 0.142, 0.139);
    bloque('#c6936f', x, 0.788, -4.787, 0.662, 0.151, 0.078);
    for (const l of [-1, 1]) {
      bloque('#ffc570', x + 0.601 * l, 0.826, -4.782, 0.327, 0.16, 0.068);
      bloque(color, x + 0.799 * l, 1.17, -6.751, 0.068, 0.627, 0.128);
      for (const d of [-1, 1])
        pieza(t.formas.poste, '#27222d', x + l * 0.867, 0.367, -6.587 + d * 1.063, 0.693, 0.17, 0.692, 0, 0, Math.PI * 0.5);
    }
  }
}

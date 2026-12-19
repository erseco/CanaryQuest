import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { JARDIN as y } from '../sitios/jameos-plano';
import { JAMEOS } from '../../data/dialogos';
import { jardin } from './jardin';
import { tallerDePiezas } from '../piezas';
const { sin, cos, PI } = Math;

export function grande(o: Obras, agua: (g: T.BufferGeometry) => T.Mesh) {
  const { t, barra, bloque } = o,
    { esfera, caja, poste } = t.formas;
  const { palma, huerto } = jardin(o);
  // El borde es una única curva con dos ensenadas, modelada por secciones.
  const nombre = JAMEOS.paradas[4].nombre;
  const puntos: number[] = [],
    uv: number[] = [],
    caras: number[] = [],
    orilla: number[] = [];
  const n = 86;
  function pos(a: number, k: number, h: number) {
    const r = 1 - 0.186 * cos(3 * a + 0.467) + 0.064 * sin(2 * a) + 0.048 * sin(5 * a - 0.647);
    return [-23.17 + 3.588 * r * cos(a) * k, y + h, -1.286 + 2.199 * r * sin(a) * k - 0.315 * cos(a)];
  }
  for (let i = 0; i < n; i++) {
    const a = (i * PI * 2) / n,
      b = ((i + 1) * PI * 2) / n;
    for (let j = 0; j <= 6; j++) {
      const k = j / 6;
      puntos.push(...pos(a, k, 0.127));
      uv.push(k, 0);
      if (!j) continue;
      const l = i * 7 + j,
        q = ((i + 1) % n) * 7 + j;
      caras.push(l - 1, q, l, l - 1, q - 1, q);
    }
    const seccion = [
      [0.978, 0.061],
      [1.023, 0.265],
      [1.084, 0.389],
      [1.21, 0.354],
      [1.278, 0.16],
      [1.302, -0.131],
    ];
    for (let j = 1; j < seccion.length; j++) {
      const [r, h] = seccion[j - 1],
        [s, v] = seccion[j];
      const p = pos(a, r, h),
        q = pos(b, r, h),
        u = pos(a, s, v),
        w = pos(b, s, v);
      orilla.push(...p, ...q, ...w, ...p, ...w, ...u);
    }
  }
  const vaso = new T.BufferGeometry();
  vaso.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  vaso.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  vaso.setIndex(caras);
  vaso.computeVertexNormals();
  agua(vaso);
  const orla = new T.BufferGeometry();
  orla.setAttribute('position', new T.Float32BufferAttribute(orilla, 3));
  orla.computeVertexNormals();
  const porcelana = t.materiales.cal.clone();
  porcelana.color.setRGB(1.759, 1.793, 1.842);
  o.marcar(nombre, t.superficie(orla, porcelana, 0, 0, 0, 1, 1, 1, 2.117));
  orla.dispose();
  palma(-20.519, y, -4.282, 6.41, -1.565);
  palma(-29.014, y, -8.892, 4.87, 1.662);
  palma(-29.986, y, 5.891, 4.265, 1.711);
  for (let i = 0; i < 64; i++) {
    const x = -30.888 + i * 0.307;
    huerto(x, y, -8.771 - 0.632 * t.azar(), 0.465 + 1.577 * t.azar(), i % 4 === 0);
  }
  for (let i = 0; i < 17; i++)
    huerto(-20.526 + sin(i * 2.39) * 1.28, y, -4.258 + 0.206 * cos(i * 2.39), 0.632 + 0.83 * t.azar(), i % 3 === 0);
  // La galería se asoma al jardín desde el borde de la colada.
  o.cal(-21.413, y + 4.673, -10.751, 16.135, 0.51, 5.077);
  o.cal(-21.413, y + 6.455, -11.599, 15.913, 3.257, 3.513);
  bloque('#1e434b', -21.42, y + 6.345, -9.821, 13.815, 1.881, 0.102);
  for (let i = 0; i < 9; i++) o.cal(-28.374 + 1.72 * i, y + 6.446, -9.732, 0.191, 2.838, 0.415);
  o.cal(-21.472, y + 7.884, -10.712, 16.262, 0.418, 4.99);
  o.cal(-21.472, y + 5.25, -8.257, 16.349, 0.876, 0.341);
  o.rotulo(nombre, JAMEOS.volcanes, -21.466, y + 5.252, -8.061, 5.851, 0.625, '#394453', '#fff6df');
  for (let i = 0; i < 27; i++) {
    const h = i * 0.18,
      z = -4.083 - i * 0.202;
    bloque('#91634d', -15.022, y + h, z, 1.66, 0.214, 0.267);
    for (const l of [-1, 1]) {
      o.cal(-15.022 + l * 0.878, y + h + 0.143, z, 0.241, 1.154, 0.258);
      barra(
        '#84472e',
        [-15.022 + l * 0.878, y + h + 0.776, z],
        [-15.022 + l * 0.878, y + h + 0.958, z - 0.202],
        0.106,
      );
    }
  }
  // Auditorio excavado en la continuación del mismo tubo.
  const sala = JAMEOS.paradas[5].nombre;
  const madera = '#bc6d42';
  o.tocar(sala, madera, -39.173, y + 0.341, -1.384, 4.138, 0.876, 8.666);
  for (let i = 0; i < 28; i++) bloque('#e8a364', -39.088, y + 0.786, -5.511 + i * 0.305, 3.87, 0.016, 0.024);
  for (let i = 0; i < 5; i++) {
    const x = -36.676 + i * 0.657,
      h = y + 0.132 * i;
    o.tocar(sala, i % 2 ? '#784032' : '#663333', x, h - 0.282, -1.389, 0.684, 0.586, 7.764);
    for (let j = 0; j < 12; j++) {
      if (j === 5 || j === 6) continue;
      const z = -4.934 + j * 0.642;
      t.pieza(caja, '#982735', x, h + 0.246, z, 0.526, 0.427, 0.561);
      t.pieza(caja, '#dd4931', x, h + 0.47, z, 0.541, 0.134, 0.565);
      t.pieza(caja, '#b72e32', x + 0.26, h + 0.597, z, 0.083, 0.695, 0.599, 0, 0, -0.134);
      t.pieza(caja, '#643435', x + 0.021, h + 0.583, z + 0.295, 0.541, 0.115, 0.051);
    }
  }
  // Escenario. El atril tiene su propia luz de lectura.
  barra('#30212f', [-38.645, y + 0.79, -1.372], [-38.645, y + 2.048, -1.372], 0.08);
  t.pieza(caja, '#593e37', -38.633, y + 1.951, -1.372, 0.447, 0.072, 0.804, 0, 0, 0.323);
  t.pieza(caja, '#fff2cd', -38.65, y + 2.008, -1.372, 0.367, 0.048, 0.714, 0, 0, 0.323);
  for (let i = 0; i < 8; i++) {
    const z = -4.987 + i * 1.011;
    t.pieza(poste, '#46303c', -38.887, 6.423, z, 0.324, 0.546, 0.324, 0.044, 0, 0.163);
    t.ventanas.push([-38.859, 6.139, z, 0.234, 0.067, 0.218]);
  }
  for (let i = 0; i < 14; i++) {
    const z = -5.446 + i * 0.616;
    t.pieza(
      esfera,
      i % 2 ? '#823d31' : '#a95f46',
      -40.376,
      y + 1.36,
      z,
      0.54,
      0.87 + t.azar() * 1.073,
      0.883,
      0.063,
      0,
      0.37,
    );
  }
}

export function cofre(o: Obras) {
  const x = -15.985,
    z = -0.322;
  const nombre = JAMEOS.paradas[3].nombre;
  const { pieza, reunir, bola, cubo } = tallerDePiezas();
  const tapa = new T.Group(),
    frasco = new T.Group();
  const bronce = '#efac39',
    madera = '#8c3822';
  o.tocar(nombre, madera, x, y + 0.301, z, 1.286, 0.596, 0.747);
  for (const l of [-1, 1]) {
    o.bloque(bronce, x + l * 0.393, y + 0.306, z, 0.115, 0.609, 0.779);
    o.bloque('#4f2621', x, y + 0.227 + l * 0.207, z, 1.323, 0.083, 0.797);
  }
  o.bloque('#341e2b', x, y + 0.611, z, 1.201, 0.036, 0.69);
  o.bloque('#fdbd40', x, y + 0.428, z + 0.428, 0.207, 0.239, 0.045);
  o.bloque('#411825', x, y + 0.42, z + 0.458, 0.046, 0.128, 0.021);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 8 + PI / 16;
    pieza(
      i % 2 ? madera : '#b75b2e',
      0,
      0.318 * sin(a),
      0.367 + 0.375 * cos(a),
      1.298,
      0.091,
      0.171,
      cubo,
      a - PI / 2,
    );
    for (const l of [-1, 1])
      pieza(bronce, 0.388 * l, 0.341 * sin(a), 0.367 + 0.388 * cos(a), 0.113, 0.088, 0.173, cubo, a - PI / 2);
  }
  pieza('#af5337', 0, 0.086, 0.371, 1.287, 0.193, 0.635);
  reunir(tapa, false);
  tapa.position.set(x, y + 0.614, z - 0.37);
  pieza('#1aa9b6', 0, 0, 0, 0.276, 0.362, 0.266, new T.IcosahedronGeometry(0.5, 1));
  pieza('#81f3db', 0, 0.202, 0, 0.147, 0.117, 0.141);
  pieza('#ac552b', 0, 0.296, 0, 0.119, 0.086, 0.117);
  pieza('#bcffd8', 0.051, 0.033, 0.097, 0.083, 0.131, 0.073, bola);
  pieza(bronce, 0, 0.228, 0, 0.165, 0.047, 0.159);
  reunir(frasco, false);
  for (const g of [tapa, frasco])
    g.traverse(m => {
      if (m instanceof T.Mesh) o.marcar(nombre, m);
    });
  o.t.escena.add(tapa, frasco);
  frasco.visible = false;
  let apertura = 0,
    abierto = false;
  return {
    abrir(inmediato: boolean) {
      abierto = true;
      if (inmediato) apertura = 1;
    },
    actualizar(dt: number, t: number, reducir: boolean) {
      if (abierto) apertura = reducir ? 1 : Math.min(1, apertura + dt * 0.589);
      tapa.rotation.x = -1.87 * T.MathUtils.smoothstep(apertura, 0, 0.378);
      frasco.visible = apertura > 0.212 && apertura < 1;
      frasco.position.set(x, y + 0.621 + 1.075 * T.MathUtils.smoothstep(apertura, 0.212, 0.891), z);
      frasco.rotation.y = t * 3.916;
      frasco.scale.setScalar(1 - T.MathUtils.smoothstep(apertura, 0.862, 1));
    },
  };
}

import * as T from 'three';
import {
  grupo,
  PI,
  sin,
  cos,
  rojo,
  granate,
  bermellon,
  senal,
  blanco,
  niebla,
  acero,
  humo,
  hondo,
  tinta,
  type TallerGtc,
} from './piezas';
import { EJE_GTC, MANDO_GTC } from './pasarela';
import { ANILLO } from './horquilla';

/** El pasillo se adapta al viajero. Los dos pupitres y las bandas
 * amarillas señalan el límite entre el espacio de visita y el foso. */
export function galeria(o: TallerGtc, sala: T.Group) {
  const { p, viga, disco, poste, cubo, unir } = o;
  const piso = grupo(sala),
    baranda = grupo(sala);
  const foso = EJE_GTC.y + ANILLO - 1.771;
  // Paño interior del tambor fijo. El exterior se corta al pasear
  // para no esconder al viajero entre la cámara y el antepecho.
  const tambor = new T.Mesh(
    new T.CylinderGeometry(17.989, 18.091, 10.522, 68, 1, true),
    new T.MeshStandardMaterial({ color: '#66758b', side: T.BackSide }),
  );
  tambor.position.set(0, foso + 5.25, EJE_GTC.z);
  piso.add(tambor);
  for (let i = 0; i < 31; i++) {
    const a = PI * (0.239 + i * 0.05074);
    p(humo, 17.793 * sin(a), -0.415, 17.793 * cos(a) + EJE_GTC.z, 0.216, 9.78, 0.249, cubo, 0, a);
    for (const y of [2.91, 3.148, 3.502, 4.257])
      p(y === 3.148 ? niebla : acero, 17.611 * sin(a), y, 17.611 * cos(a) + EJE_GTC.z, 2.964, 0.111, 0.177, cubo, 0, a);
  }
  p(hondo, 0, foso, EJE_GTC.z, 17.713, 0.51, 17.713, disco);
  p(humo, 0, foso + 1.316, EJE_GTC.z, 16.978, 3.825, 16.978, o.tubo);
  for (let i = 0; i < 38; i++) {
    const a = (PI * i) / 19;
    p(i % 3 ? acero : blanco, 13.314 * sin(a), foso + 0.262, 13.314 * cos(a) + EJE_GTC.z, 0.099, 0.016, 8.231, cubo, 0, a);
    p(humo, 16.343 * sin(a), foso + 1.657, 16.343 * cos(a) + EJE_GTC.z, 2.669, 3.379, 1.203, cubo, 0, a);
  }
  p(humo, 0, -0.179, 0.408, 15.637, 0.32, 5.849);
  for (let j = 0; j < 7; j++)
    for (let i = -6; i <= 6; i++) {
      const x = i * 1.193,
        z = -2.092 + j * 0.829;
      p((i + j) % 3 ? '#98a5ac' : '#8c9ca3', x, -0.021, z, 1.178, 0.041, 0.813);
      if (j === 0 || j === 6) for (const l of [-1, 1]) p(humo, x + 0.492 * l, 0.008, z, 0.041, 0.016, 0.051);
    }
  for (const s of [-1, 1]) {
    for (const z of [-2.338, 3.088]) p(s < 0 ? granate : acero, 0, -0.379, z, 15.681, 0.503, 0.171);
    for (let i = 0; i < 4; i++) {
      const x = s * (0.642 + i * 2.166);
      p(granate, x, foso * 0.5, 0.763, 0.461, -foso, 0.516);
      viga(rojo, [x, -0.461, -2.337], [x, foso + 0.386, 0.69], 0.315);
    }
    p(senal, s * 7.289, 0.007, 0.302, 0.093, 0.014, 5.631);
  }
  p(hondo, 0, 0.006, -2.156, 15.531, 0.015, 0.279);
  for (let i = -27; i <= 27; i++) p(senal, i * 0.277, 0.017, -2.153, 0.103, 0.015, 0.292, cubo, 0, 0.437);
  p(humo, 0, 0.004, 2.697, 1.741, 0.016, 0.51);
  p(senal, 0, 0.019, 2.811, 1.696, 0.016, 0.052);
  for (const l of [-1, 1]) viga(blanco, [0.246 * l, 0.027, 2.561], [0, 0.027, 2.697], 0.043);
  unir(piso);
  const sombra = new T.PlaneGeometry(3.716, 3.259, 10, 10);
  const puntos = sombra.attributes.position,
    alfa = new T.BufferAttribute(new Float32Array(puntos.count * 4), 4);
  for (let i = 0; i < puntos.count; i++) {
    const x = Math.max(0, Math.abs(puntos.getX(i)) - 0.99),
      y = Math.max(0, Math.abs(puntos.getY(i)) - 0.646);
    alfa.setXYZW(i, 0.031, 0.053, 0.085, 0.751 * Math.exp(-6.411 * (x * x + y * y)));
  }
  sombra.setAttribute('color', alfa);
  const tinte = new T.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false });
  for (const l of [-1, 1]) {
    const sombraMesa = new T.Mesh(sombra, tinte);
    sombraMesa.rotation.x = -PI / 2;
    sombraMesa.position.set(l * MANDO_GTC.x + 0.041, 0.019, MANDO_GTC.z + 0.124);
    piso.add(sombraMesa);
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.481;
    p(granate, x, 0.091, -2.381, 0.228, 0.182, 0.183);
    p(bermellon, x, 0.605, -2.382, 0.061, 1.167, 0.073);
  }
  for (const y of [0.155, 0.609, 1.158]) {
    viga(y > 1 ? bermellon : rojo, [-7.471, y, -2.381], [7.471, y, -2.381], y > 1 ? 0.105 : 0.073, poste);
    for (const s of [-1, 1]) viga(rojo, [7.456 * s, y, -2.381], [7.456 * s, y, 3.167], 0.086, poste);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p(rojo, 7.456 * s, 0.571, -1.288 + i * 1.104, 0.063, 1.172, 0.075);
  unir(baranda);
  const atril = grupo(sala, -MANDO_GTC.x, 0, MANDO_GTC.z);
  p(hondo, 0, 0.08, 0, 2.427, 0.16, 1.81);
  p(humo, 0, 0.499, 0, 2.286, 0.891, 1.684);
  p(acero, 0, 0.919, 0, 2.396, 0.109, 1.877);
  for (const i of [-1, 0, 1]) {
    p('#39485c', i * 0.714, 0.489, 0.849, 0.618, 0.624, 0.067);
    for (let j = 0; j < 4; j++) p(tinta, i * 0.714, 0.331 + j * 0.069, 0.888, 0.489, 0.034, 0.026);
  }
  p(niebla, 0, 1.093, 0.218, 2.061, 0.095, 0.921, cubo, 0.166);
  for (let i = 0; i < 4; i++)
    p(i ? acero : rojo, -0.427, 1.212 + 0.04 - i * 0.027, 0.013 + i * 0.106, 0.963, 0.017, 0.041, cubo, 0.166);
  // Réplica del secundario con cuatro brazos en la mesa de la izquierda.
  const mini = grupo(atril, 0.579, 1.249, 0.191);
  unir(atril);
  p(hondo, 0, 0, 0, 0.366, 0.066, 0.366, disco);
  p(niebla, 0, 0.047, 0, 0.307, 0.041, 0.307, disco);
  for (const a of [0, PI / 2, PI, 1.5 * PI])
    viga(humo, [0.295 * sin(a), 0.047, 0.295 * cos(a)], [0, 0.566, 0], 0.037, poste);
  p('#ffdb7c', 0, 0.587, 0, 0.104, 0.073, 0.104, disco);
  unir(mini);
  const consola = grupo(sala, MANDO_GTC.x, 0, MANDO_GTC.z);
  p(hondo, 0, 0.071, 0, 2.441, 0.127, 1.861);
  p(humo, 0, 0.476, 0, 2.291, 0.887, 1.771);
  p(niebla, 0, 0.957, 0, MANDO_GTC.ancho, 0.125, MANDO_GTC.fondo);
  for (let i = 0; i < 6; i++) p(tinta, 0, 0.234 + i * 0.094, 0.891, 1.851, 0.04, 0.019);
  p(humo, 0, 1.394, -0.386, 0.211, 0.815, 0.156);
  p(acero, 0, 1.064, -0.324, 0.846, 0.075, 0.548);
  p(hondo, 0, 1.718, -0.216, 1.983, 1.121, 0.158, cubo, -0.118);
  p('#071a34', 0, 1.718, -0.133, 1.869, 0.991, 0.031, cubo, -0.118);
  p(tinta, -0.236, 1.041, 0.46, 1.478, 0.054, 0.542);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 13; i++)
      p(j === 3 && i >= 4 && i < 9 ? '#b7d2c2' : humo, -0.881 + 0.107 * i, 1.081, 0.301 + j * 0.115, 0.091, 0.039, 0.096);
  for (const [x, col] of [
    [0.707, bermellon],
    [0.933, senal],
  ] as const) {
    p(tinta, x, 1.052, 0.593, 0.1, 0.049, 0.1, disco);
    p(col, x, 1.096, 0.593, 0.079, 0.063, 0.079, disco);
  }
  p(tinta, 0.816, 1.077, 0.211, 0.166, 0.13, 0.166, disco);
  p('#46cdf5', 0.816, 1.142, 0.211, 0.122, 0.041, 0.122, disco);
  unir(consola);
  const pantalla = grupo(consola, 0, 1.718, -0.085);
  pantalla.rotation.x = -0.118;
  for (let i = -4; i <= 4; i++) p('#244b67', i * 0.171, 0, 0, 0.007, 0.884, 0.008);
  for (let i = -2; i <= 2; i++) p('#244b67', 0, i * 0.171, 0, 1.712, 0.006, 0.008);
  for (let i = 0; i < 12; i++) {
    const a = (PI * i) / 6;
    p('#79b5ce', 0.238 * sin(a), 0.238 * cos(a), 0.014, 0.061, 0.014, 0.019, cubo, 0, 0, -a);
  }
  for (const s of [-1, 1]) {
    p('#8dc5db', 0, s * 0.341, 0.021, 0.013, 0.149, 0.032);
    p('#8dc5db', s * 0.392, 0, 0.021, 0.241, 0.011, 0.032);
  }
  unir(pantalla);
  const manchas = ['#72f4ff', '#ffbf44', '#ff687a'].map((color, i) => {
    const m = new T.Mesh(new T.IcosahedronGeometry(0.052, 1), new T.MeshBasicMaterial({ color }));
    m.scale.z = 0.375;
    m.position.z = 0.036 + i * 0.014;
    pantalla.add(m);
    return m;
  });
  return { piso, baranda, atril, consola, manchas };
}

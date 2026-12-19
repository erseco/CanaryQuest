import type { Taller } from '../maqueta';
import { PORTALES, ESQUINA, LINEA, TEATRO } from '../sitios/triana-plano';
import { bronce, marfil, negro, oeste, piedra, type Frente, type tallerFachadas } from './canteria';
import { tienda, type Pintar } from './vitrinas';

type Fachada = ReturnType<typeof tallerFachadas>['frente'];

/** El balcón del 76 se prolonga sobre Munguía. La esquina descansa
 * sobre una ménsula que se ve desde debajo, al dar la vuelta. */
function doblar(f: Frente, frente: Fachada, ancho: number) {
  const g = frente(LINEA + 3.717, ESQUINA);
  g.caja('#a3c6b4', 0, 4.118, 0.009, 7.421, 8.235, 0.097);
  g.caja('#547776', 0, 1.346, 0.089, 7.395, 2.695, 0.055);
  g.caja(piedra, 0, 8.406, 0.066, 7.53, 0.174, 0.314);
  for (const u of [-2.349, 0, 2.349]) {
    g.ventana(u, 3.126, 'bulbo', '#864735', marfil, 0.554);
    g.ventana(u, 5.727, 'bulbo', '#864735', marfil, 0.554);
    g.caja('#342f31', u, 1.118, 0.166, 1.293, 2.232, 0.105);
    g.caja('#486978', u, 1.295, 0.222, 0.962, 1.494, 0.052);
    g.luz(u, 1.841, 0.265, 0.846, 0.249);
    g.caja(bronce, u, 1.22, 0.274, 0.07, 1.473, 0.06);
  }
  g.balcon(-1.164, 3.042, 5.803);
  f.balcon(0.166, 3.042, ancho + 0.349);
  f.caja(negro, ancho / 2 + 0.427, 3.368, 0.445, 0.087, 0.729, 0.102);
  for (let i = 0; i < 5; i++) {
    const s = 0.185 + i * 0.095;
    f.caja(i % 2 ? piedra : marfil, ancho / 2 + 0.102, 2.327 + 0.126 * i, 0.121, s, 0.133, s, 0, 0.785);
  }
  f.flor('#c6af8a', ancho / 2 + 0.201, 2.688, 0.276, 0.182, 0.247, 0.202);
  for (const k of [-1, 1]) f.flor(marfil, ancho / 2 + 0.228 + k * 0.113, 2.731, 0.347, 0.057, 0.127, 0.069, k * 0.438);
}

export function modernista(t: Taller, frente: Fachada, pintar: Pintar, i: number) {
  const { x, z, alto, ancho } = PORTALES[i];
  const f = frente(x, z, oeste);
  const { caja, flor, balcon, ventana, arco } = f;
  const base = ['#a3c6b4', '#d7a045', '#a1a1aa', '#e89470'][i];
  const madera = ['#863e2e', '#5c4337', '#363c43', '#476961'][i];
  const perfil = i === 0 ? '#eadfc3' : i === 2 ? '#e7e2d9' : marfil;
  caja(base, 0, alto * 0.5, -3.728, ancho - 0.016, alto, 7.456);
  caja(perfil, 0, alto - 0.198, 0.062, ancho, 0.183, 0.243);
  caja(perfil, 0, alto - 0.039, -3.611, ancho + 0.018, 0.161, 7.758);
  caja('#c3ad91', 0, alto + 0.047, -3.804, ancho - 0.717, 0.097, 6.576);
  caja('#977755', 0, 2.796, 0.075, ancho, 0.222, 0.23);
  caja(perfil, 0, 2.928, 0.109, ancho, 0.135, 0.361);
  for (const lado of [-1, 1]) {
    caja(perfil, lado * (ancho / 2 - 0.117), (alto + 2.86) * 0.5, 0.061, 0.17, alto - 2.878, 0.16);
    for (const y of [3.15, 5.486, alto - 0.435]) caja(perfil, lado * (ancho / 2 - 0.124), y, 0.186, 0.234, 0.134, 0.211);
  }
  const forma = (['bulbo', 'herradura', 'diadema', 'bulbo'] as const)[i];
  const inter = ancho * 0.307;
  for (const u of [-inter, 0, inter]) {
    const radio = i === 3 && u === 0 ? 0.752 : 0.611;
    ventana(u, 3.118, i === 3 ? 'medio' : forma, madera, perfil, radio, 1.405);
    ventana(u, 5.784, forma, madera, perfil, radio, 1.435);
    if (i === 2 || (i === 3 && !u)) {
      balcon(u, 3.063, 1.691, true);
      balcon(u, 5.722, 1.674, true);
    }
    if (i === 0 || (i === 3 && u)) {
      // El follaje de piedra une las dos plantas.
      for (const k of [-1, 1]) {
        flor(perfil, u + k * 0.242, 5.394, 0.13, 0.118, 0.275, 0.066, -k * 1.135);
        flor(perfil, u + k * 0.467, 7.787, 0.144, 0.082, 0.347, 0.097, -k * 1.007);
      }
      flor(i === 0 ? '#bb9872' : marfil, u, 5.442, 0.213, 0.143, 0.177, 0.081);
    }
  }
  if (i === 0) doblar(f, frente, ancho);
  if (i === 1) {
    for (const y of [3.041, 5.714]) balcon(0, y, ancho - 0.547);
    // Frontón curvo y los mocárabes de yeso que bajan desde la cornisa.
    arco('medio', perfil, 0, alto - 0.077, 0.082, ancho * 0.468, 0.934, 0.339);
    arco('medio', base, 0, alto - 0.077, 0.429, ancho * 0.389, 0.695, 0.062);
    for (let k = -13; k <= 13; k++) {
      const n = k * 0.225,
        h = 0.271 + (k % 2 ? 0.13 : 0) + 0.125 * Math.cos(k * 1.144);
      const y = alto - 0.245 + 0.752 * Math.cos(0.112 * k);
      f.pieza(t.formas.piramide, perfil, n, y - h * 0.5, 0.485, 0.157, h, 0.183, Math.PI, Math.PI / 4);
      caja(perfil, n, y, 0.485, 0.19, 0.176, 0.179);
    }
    flor('#a27031', 0, alto + 0.527, 0.537, 0.247, 0.258, 0.117);
    flor(marfil, 0, alto + 0.529, 0.601, 0.152, 0.172, 0.089);
  }
  if (i === 2) {
    for (const u of [-3.515, -1.152, 1.152, 3.515]) {
      caja(perfil, u, alto - 0.074, 0.13, 0.271, 0.754, 0.288);
      caja(perfil, u, alto + 0.202, 0.13, 0.374, 0.108, 0.397);
      f.pieza(t.formas.piramide, perfil, u, alto + 0.563, 0.131, 0.218, 0.647, 0.218, 0, Math.PI / 4);
      flor(bronce, u, alto + 0.906, 0.129, 0.062, 0.1, 0.062);
    }
    for (const u of [-inter, 0, inter]) arco('diadema', perfil, u, alto, 0.09, 1.036, 0.365, 0.162);
  }
  if (i === 3) {
    arco('bulbo', perfil, 0, alto - 0.117, 0.08, 1.653, 0.76, 0.211);
    arco('bulbo', base, 0, alto - 0.096, 0.306, 1.406, 0.569, 0.074);
    for (const k of [-1, 1]) flor(perfil, k * 1.814, alto - 0.089, 0.113, 0.491, 0.261, 0.195);
  }
  tienda(f, ancho, [0, 3, 4, 10][i], pintar, i === 3);
  caja('#29485b', -ancho * 0.407, 2.861, 0.356, 0.41, 0.267, 0.099);
  pintar(f, 14 + i, -ancho * 0.407, 2.864, 0.42, 0.361, 0.195);
}

export function teatro(frente: Fachada, pintar: Pintar) {
  const { x, z } = TEATRO;
  const f = frente(x, z);
  const { caja, flor, arco, ventana } = f;
  const pared = '#eddac2',
    cantera = '#b9a593';
  // Cuerpo central adelantado, dos alas y la caja escénica al fondo.
  caja(pared, 0, 4.586, -6.117, 15.46, 9.172, 10.982);
  caja('#7d7871', 0, 8.088, -9.093, 14.265, 6.636, 4.817);
  caja('#484949', 0, 11.436, -9.093, 14.575, 0.233, 5.037);
  for (let k = -6; k <= 6; k++) caja('#aca598', k, 10.19, -6.671, 0.126, 2.185, 0.186);
  caja(pared, 0, 4.68, -0.46, 10.871, 9.36, 0.989);
  for (const k of [-1, 1]) {
    const u = k * 6.558;
    caja(cantera, u, 1.56, -0.52, 2.262, 3.126, 0.247);
    caja('#4f392e', u, 1.233, -0.348, 1.133, 2.43, 0.177);
    caja('#9e5142', u, 1.539, -0.235, 0.904, 1.61, 0.086);
    caja('#755540', u, 2.547, -0.282, 1.409, 0.141, 0.32);
    const ala = frente(x + u, z - 0.568);
    ala.ventana(0, 3.943, 'medio', negro, cantera, 0.584, 1.479);
    ala.ventana(0, 6.999, 'medio', negro, cantera, 0.423, 1.153);
    const muro = frente(x + k * 7.735, z - 6.116, k === 1 ? -oeste : oeste);
    for (const l of [-4.136, -2.068, 0, 2.068, 4.136]) {
      muro.ventana(l, 3.709, 'medio', negro, cantera, 0.521, 1.52);
      muro.caja(cantera, l, 1.338, 0.074, 1.536, 2.639, 0.173);
      muro.caja('#674e44', l, 1.263, 0.187, 1.117, 2.493, 0.114);
      muro.caja(cantera, l, 7.778, 0.028, 1.485, 1.641, 0.15);
      muro.caja(negro, l, 7.778, 0.119, 1.188, 1.324, 0.08);
    }
  }
  for (const h of [3.116, 6.587, 9.107]) {
    caja(cantera, 0, h, -6.017, 15.81, 0.238, 11.233);
    caja(marfil, 0, h + 0.155, -0.293, 15.787, 0.091, 0.336);
    caja(cantera, 0, h, 0.157, 11.352, 0.288, 0.694);
    caja(marfil, 0, h + 0.16, 0.192, 11.414, 0.096, 0.691);
  }
  // Cinco arcos de medio punto y sus dovelas, sobre un podio bajo.
  caja(cantera, 0, 0.129, 0.247, 11.388, 0.249, 0.772);
  caja('#908375', 0, 0.049, 0.491, 11.663, 0.099, 0.96);
  for (let i = -2; i <= 2; i++) {
    const u = i * 2.091;
    caja(negro, u, 1.05, 0.121, 1.597, 1.896, 0.17);
    arco('medio', negro, u, 1.974, 0.111, 0.803, 0.804, 0.111);
    for (let k = 0; k < 11; k++) {
      const a = ((k + 0.5) * Math.PI) / 11;
      caja(
        k % 2 ? '#b09d8b' : '#c3b19a',
        u + 0.918 * Math.cos(a),
        1.974 + 0.918 * Math.sin(a),
        0.266,
        0.267,
        k === 5 ? 0.347 : 0.247,
        0.346,
        a - Math.PI / 2,
      );
    }
    caja('#643932', u, 1.085, 0.245, 1.235, 1.686, 0.093);
    caja(negro, u, 1.121, 0.306, 0.054, 1.709, 0.07);
    for (const s of [-1, 1]) {
      f.luz(u + s * 0.28, 1.415, 0.31, 0.396, 0.671);
      caja(bronce, u + s * 0.118, 0.927, 0.354, 0.058, 0.182, 0.065);
      caja('#a55644', u + s * 0.291, 0.601, 0.307, 0.428, 0.442, 0.065);
    }
    ventana(u, 3.746, 'herradura', '#5e3d35', cantera, 0.69, 1.734);
    f.balcon(u, 3.669, 1.635);
    caja(cantera, u, 7.82, 0.129, 1.488, 1.794, 0.224);
    caja('#4b4644', u, 7.81, 0.259, 1.132, 1.435, 0.086);
    caja('#586775', u, 7.813, 0.315, 0.857, 1.228, 0.066);
    caja(cantera, u, 7.819, 0.368, 0.067, 1.448, 0.121);
    caja(cantera, u, 8.701, 0.208, 1.779, 0.157, 0.528);
    caja(marfil, u, 8.813, 0.251, 1.615, 0.083, 0.498);
  }
  for (let k = -2.5; k < 3; k++) {
    const p = k * 2.091;
    for (let j = 0; j < 6; j++) caja(cantera, p, 0.397 + j * 0.275, 0.225, 0.48, 0.254, 0.49);
    caja(cantera, p, 1.971, 0.273, 0.571, 0.135, 0.58);
    caja(cantera, p, 4.849, 0.148, 0.299, 2.886, 0.289);
    for (const h of [3.543, 6.226]) caja(cantera, p, h, 0.199, 0.498, 0.195, 0.452);
    flor(marfil, p, 6.094, 0.343, 0.142, 0.133, 0.136);
    caja(cantera, p, 9.542, 0.137, 0.443, 0.643, 0.397);
    caja(marfil, p, 9.874, 0.167, 0.542, 0.126, 0.52);
  }
  caja(cantera, 0, 9.549, 0.108, 10.895, 0.424, 0.261);
  caja('#754f36', 0, 6.625, 0.525, 6.747, 0.433, 0.071);
  pintar(f, 12, 0, 6.631, 0.574, 6.288, 0.336);
}

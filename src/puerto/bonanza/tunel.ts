import * as T from 'three';
import { BONANZA as B, PASEO_BONANZA as L } from '../../data/dialogos';
import { cota, orilla, orientacion } from '../sitios/bonanza-plano';
import type { Obras } from '../sitios/pinar-taller';
import { negro, lava, type Punto, type Cantera } from '../timijiraque/cantera';
const { cos, sin, PI } = Math;
const asfalto = '#4a454b',
  rojo = '#ca362e',
  blanco = '#ffefd5',
  metal = '#38444b';
function punto(s: number, d: number, h = 0): Punto {
  const { x, z } = orilla(s, d);
  return [x, cota(x, z) + h, z];
}

export function tunel(o: Obras, c: Cantera) {
  const {
    pieza,
    formas: { caja, poste, esfera },
    escena,
  } = o.t;
  const a = orientacion(0);
  function cajaEn(color: string, s: number, d: number, h: number, w: number, y: number, z: number) {
    pieza(caja, color, ...punto(s, d, h), w, y, z, 0, a, 0);
  }
  function curva(s: number, u: number, r: number): Punto {
    return punto(s, -5.023 + r * cos(u), 2.29 + r * sin(u));
  }
  const m = B.paso.nombre;
  for (let i = 0; i < 21; i++) {
    const u = (PI * i) / 21,
      v = (PI * (i + 1)) / 21;
    const boca = (r: number, t: number) => curva(0.292, t, r);
    // Las dovelas se apoyan en la propia ladera, también por encima de la clave.
    for (let j = 0; j < 5; j++) {
      const nivel = (angulo: number, k: number) => {
        const d = -5.023 + cos(angulo) * (3.31 + 0.118 * k);
        const h = 2.29 + sin(angulo) * 3.31;
        return punto(0.234 - 0.096 * k * k, d, h + ((12.593 - h) * k) / 5);
      };
      c.cara(c.elige(j < 2 ? negro : lava), nivel(u, j), nivel(v, j), nivel(v, j + 1), nivel(u, j + 1));
    }
    c.cara(c.elige(negro), boca(2.517, u), boca(3.48, u), boca(3.48, v), boca(2.517, v));
    c.cara(
      i % 3 ? '#a99a88' : '#c6af94',
      curva(0.318, u, 2.52),
      curva(0.318, u, 2.837),
      curva(0.318, v - 0.005, 2.837),
      curva(0.318, v - 0.005, 2.52),
    );
    c.cara('#35343d', curva(0.321, u, 2.52), curva(-16, u, 2.52), curva(-16, v, 2.52), curva(0.321, v, 2.52));
    c.cara('#161422', punto(-16, -5.02, 2.29), curva(-16, u, 2.52), curva(-16, v, 2.52));
    c.cara(c.elige(lava), boca(3.48, u), curva(-6.531, u, 3.54), curva(-6.531, v, 3.54), boca(3.48, v));
  }
  cajaEn(asfalto, -7.816, -5.023, -0.067, 16.306, 0.137, 5.437);
  cajaEn('#191624', -15.959, -5.02, 1.046, 0.319, 2.484, 5.337);
  for (const d of [-1, 1]) {
    const borde = -5.023 + d * 2.52;
    cajaEn('#383439', -7.878, borde + d * 0.091, 1.14, 16.298, 2.311, 0.183);
    cajaEn('#eed5a6', -7.893, borde + d * 0.044, 0.562, 16.312, 1.22, 0.182);
    cajaEn('#7e756b', -7.852, borde - d * 0.151, 0.092, 16.34, 0.182, 0.479);
    cajaEn('#625755', -1.621, borde + d * 0.499, 1.106, 3.839, 2.38, 1.032);
    cajaEn('#365b8c', 0.337, borde + d * 0.378, 1.038, 0.091, 1.752, 0.586);
    for (let i = 0; i < 4; i++)
      pieza(caja, blanco, ...punto(0.395, borde + d * 0.378, 0.393 + i * 0.425), 0.035, 0.166, 0.64, d * 0.526, a);
    for (let i = 0; i < 5; i++) {
      cajaEn('#262731', -1.989 - i * 3.23, -5.023 + d * 0.952, 4.496, 1.359, 0.225, 0.261);
      cajaEn('#ffcd57', -1.988 - i * 3.23, -5.023 + d * 0.952, 4.355, 1.26, 0.118, 0.217);
      cajaEn('#ffd57e', -1.346 - i * 3.23, -5.023 + d * 0.952, 4.323, 0.085, 0.134, 0.328);
    }
  }
  for (const [d, b] of [
    [-8.288, -14.116],
    [-1.761, -1.547],
  ]) {
    for (let j = 0; j < 6; j++) {
      const nivel = (x: number, k: number) => punto(0.16 - 0.058 * k * k, x, k * 1.989);
      c.cara(c.elige(lava), nivel(d, j), nivel(b, j), nivel(b, j + 1), nivel(d, j + 1));
    }
  }
  // El carril de bajada espera ante el arco. El brazo negro deja la acera libre.
  const pie = punto(4.576, -2.085, 0.06),
    codo = punto(4.576, -2.085, 4.317);
  o.barra(metal, pie, codo, 0.096);
  o.barra(metal, codo, punto(4.576, -2.552, 4.717), 0.104);
  o.barra(metal, punto(4.576, -2.552, 4.717), punto(4.576, -4.785, 4.717), 0.094);
  const faroles: T.MeshStandardMaterial[] = [];
  const cara = a - PI / 2;
  for (const [d, h] of [
    [-2.085, 2.938],
    [-4.675, 4.047],
  ]) {
    const b = o.tocar(m, metal, ...punto(4.585, d, h), 0.532, 1.326, 0.29);
    b.rotation.y = cara;
    for (let j = 0; j < 3; j++) {
      const l = h + 0.409 - j * 0.413;
      cajaEn(metal, 4.811, d, l + 0.179, 0.34, 0.061, 0.356);
      const lampara = o.tocar(m, '#1d2831', ...punto(4.756, d, l), 0.177, 0.177, 0.09, esfera);
      lampara.rotation.y = cara;
      faroles.push(lampara.material as T.MeshStandardMaterial);
    }
  }
  const senal = new T.Mesh(
    new T.CylinderGeometry(0.594, 0.594, 0.056, 8),
    new T.MeshStandardMaterial({ color: rojo }),
  );
  senal.position.set(...punto(4.615, -2.085, 1.553));
  senal.rotation.set(PI / 2, cara, 0, 'YXZ');
  senal.rotateY(PI / 8);
  escena.add(o.marcar(m, senal));
  o.rotulo(m, L.parada, ...punto(4.722, -2.085, 1.553), 0.952, 0.35, blanco, rojo, cara);
  cajaEn(blanco, 5.122, -4.183, 0.025, 0.278, 0.046, 3.932);
  const pintado = o.rotulo(m, L.parada, ...punto(6.202, -4.215, 0.043), 2.755, 1.152, blanco, asfalto);
  pintado.rotation.set(-PI / 2, cara, 0, 'YXZ');
  // La curva de la antigua carretera queda fuera del paseo.
  const viejo = B.via.nombre;
  for (let i = 0; i < 5; i++) {
    const s = -i * 1.352,
      p = orilla(s, 0.155 + i * 0.762),
      q = orilla(s - 1.355, 0.155 + (i + 1) * 0.762);
    const y = 3.925 + i * 0.134;
    c.tramo(p.x, p.z, q.x, q.z, y, y + 0.134, 4.116, '#655758', 1.375);
    c.muro(
      p.x - 1.34,
      p.z + 1.398,
      q.x - 1.34,
      q.z + 1.398,
      y + 0.558,
      y + 0.692,
      2.77,
      2.77,
      0.382,
      negro,
      '#897a70',
    );
  }
  for (const s of [-1.57, -1.818]) {
    o.barra('#ddd5be', punto(s, -1.078, 1.294), punto(s, 1.417, 1.294), 0.157);
  }
  for (let i = 0; i < 5; i++) {
    pieza(caja, i % 2 ? rojo : blanco, ...punto(-1.492, -0.822 + i * 0.497, 1.535), 0.162, 0.343, 0.514, 0, a);
  }
  for (const s of [-1, 1]) pieza(poste, '#716255', ...punto(-1.594, 0.138 + s * 1.147, 0.789), 0.142, 1.618, 0.142);
  const letrero = (d: number, s: number, h: number, prohibido: boolean) => {
    pieza(poste, '#848579', ...punto(s, d, 1.163), 0.092, 2.381, 0.092);
    const placa = o.tocar(viejo, rojo, ...punto(s, d, h), 1.128, 0.089, 1.128, poste);
    placa.rotation.set(PI / 2, cara, 0, 'YXZ');
    if (!prohibido) cajaEn(blanco, s + 0.058, d, h, 0.047, 0.153, 0.746);
    else {
      const centro = o.tocar(viejo, '#fff6dc', ...punto(s + 0.051, d, h), 0.831, 0.029, 0.831, poste);
      centro.rotation.copy(placa.rotation);
      const q = (z: number, y: number) => punto(s + 0.086, d + z, h + y);
      pieza(esfera, '#27212a', ...q(0.046, 0.241), 0.153, 0.143, 0.129);
      o.barra('#27212a', q(0, -0.061), q(0.049, 0.143), 0.106);
      for (const i of [-1, 1]) {
        o.barra('#27212a', q(0.048, 0.116), q(0.044 + i * 0.172, 0.012), 0.058);
        o.barra('#27212a', q(0, -0.035), q(i * 0.157, -0.281), 0.073);
      }
      o.barra(rojo, punto(s + 0.142, d - 0.282, h + 0.275), punto(s + 0.142, d + 0.282, h - 0.275), 0.052);
    }
  };
  letrero(1.379, -0.998, 2.182, true);
  letrero(-0.919, -1.244, 2.182, false);
  o.rotulo(viejo, L.antigua, ...punto(-0.943, 0.135, 0.857), 2.114, 0.404, '#2c2331', '#ffbc42', cara);
  let antes = -1;
  return (t: number, reducido: boolean) => {
    const fase = reducido ? 0 : t % 16;
    const luz = fase < 9.5 ? 0 : fase < 14.56 ? 2 : 1;
    if (antes === luz) return;
    antes = luz;
    faroles.forEach((f, i) => {
      const color = i % 3 === luz ? ['#ff2a12', '#ff960e', '#25d574'][luz] : '#251b2c';
      f.color.set(color);
      f.emissive.set(color);
      f.emissiveIntensity = i % 3 === luz ? 1.12 : 0.17;
    });
  };
}

import type { Sitio, Taller } from '../maqueta';
import { vigia } from '../julan/barranco';
import { obras, type Obras } from './pinar-taller';
import { centro } from './julan-centro';
import { mamposteria, unirMuros } from './julan-muros';
import { carreteraEste, paisaje } from './julan-ladera';
import { ACERA, CALZADA, CURVA, RAMAL, FONDO, OESTE, COCHES } from './julan-plano';
import { losa } from './terreno';

const asfalto = '#615d64',
  raya = '#f8edd1',
  amarillo = '#efb64c';

function aparcar(o: Obras) {
  const { t, bloque } = o;
  const {
    pieza,
    formas: { poste, caja },
  } = t;
  for (const [i, x] of COCHES.entries()) {
    const furgo = i === 1;
    const color = ['#434b53', '#efe5cb', '#be4228', '#952f2b'][i];
    const h = furgo ? 2.068 : 1.518;
    const z = -1.239;
    bloque('#413c3a', x, 0.414, z, 1.799, 0.398, 4.212);
    bloque(color, x, 0.691, z, 1.879, 0.586, 4.33);
    bloque(color, x, h - 0.115, z - 0.298, 1.67, 0.228, furgo ? 3.645 : 2.465);
    bloque('#314654', x, 0.494 + h * 0.5, z - 0.301, 1.673, h - 0.866, furgo ? 3.621 : 2.58);
    if (furgo) bloque(color, x, 1.464, z - 1.09, 1.784, 1.032, 2.035);
    else pieza(caja, '#4b6476', x, 1.149, z + 1.231, 1.679, 0.658, 0.122, -0.899);
    bloque('#33363c', x, 0.629, z + 2.177, 0.752, 0.189, 0.061);
    bloque('#e6d9b8', x, 0.407, z + 2.182, 0.567, 0.138, 0.059);
    for (const l of [-1, 1]) {
      bloque(raya, x + l * 0.635, 0.806, z + 2.163, 0.459, 0.209, 0.098);
      bloque('#cc341d', x + l * 0.652, 0.691, z - 2.161, 0.446, 0.223, 0.097);
      bloque(color, x + l * 0.858, h * 0.5 + 0.413, z + 0.134, 0.083, h - 0.823, 0.133);
      bloque(color, x + l * 0.936, 1.074, z + 0.789, 0.191, 0.144, 0.151);
      for (const a of [-1, 1]) {
        pieza(poste, '#252328', x + l * 0.861, 0.362, z + a * 1.387, 0.718, 0.226, 0.718, 0, 0, Math.PI / 2);
        pieza(poste, '#a4a8ae', x + l * 0.982, 0.362, z + a * 1.387, 0.418, 0.051, 0.418, 0, 0, Math.PI / 2);
        pieza(poste, '#58545a', x + l * 1.011, 0.362, z + a * 1.387, 0.173, 0.035, 0.173, 0, 0, Math.PI / 2);
      }
    }
  }
  for (const x of [17.081, 19.649, 20.53, 22.991, 25.421, 27.866, 30.307]) bloque(raya, x, 0.014, -1.31, 0.082, 0.018, 4.99);
}

function calzada(o: Obras) {
  const { t, bloque, barra } = o;
  const {
    pieza,
    formas: { caja, esfera },
    azar,
  } = t;
  losa(t, RAMAL, asfalto, 0.027);
  losa(t, CALZADA, asfalto, 0.018);
  losa(t, { ...CURVA, y: -0.006 }, asfalto, 0.013);
  losa(t, { ...OESTE, y: -0.009 }, asfalto, 0.032);
  losa(t, { ...FONDO, y: -0.016 }, asfalto, 0.051);
  const pendiente = Math.atan2(2.678, 20.88);
  const y = (z: number) => ((z - 5.02) * 2.678) / 20.88;
  carreteraEste(o, asfalto, raya);
  // Muro de contención y carril de acceso a la planta baja.
  bloque('#726d6c', -20.528, -2.61, -3.16, 1.848, 0.341, 16.414);
  bloque('#635c59', -21.233, -2.179, -1.413, 0.279, 1.236, 13.053);
  for (let j = 0; j < 16; j++) {
    const z = 4.687 - j * 0.716,
      h = y(z) + 2.46;
    t.superficie(caja, t.materiales.basalto, -21.175, -2.53 + h * 0.5, z, 0.466, h + 0.228, 0.738, 1.544);
  }
  pieza(caja, '#7c7370', -21.121, y(-1.73) + 0.147, -1.73, 0.591, 0.212, 13.826, -pendiente);
  pieza(caja, '#605855', -21.211, y(-1.73) + 0.288, -1.73, 0.454, 0.11, 13.838, -pendiente);
  t.superficie(caja, t.materiales.basalto, -20.56, -1.208, 4.964, 1.682, 2.389, 0.383, 2.026);
  // Acera de losas y juntas junto a la línea amarilla.
  const [izq, , der] = ACERA.r;
  bloque('#6d6565', (izq + der) * 0.5, -0.106, 5.396, der - izq, 0.197, 2.623);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 34; i++) {
      const w = (der - izq) / 34;
      bloque(
        ['#afa699', '#a59d93', '#aaa198', '#aba297'][Math.floor(4 * azar())],
        izq + (i + 0.5) * w,
        -0.032,
        4.46 + j * 0.632,
        w - 0.017,
        0.086,
        0.614,
      );
    }
  bloque(amarillo, -3.116, 0.019, 6.657, 34.891, 0.008, 0.102);
  for (let i = 0; i < 14; i++) {
    const x = -25.616 + i * 3.393;
    bloque(raya, x, 0.013, 12.009, 1.376, 0.019, 0.106);
  }
  for (let i = 0; i < 5; i++) {
    const z = 2.723 - i * 3.65;
    pieza(caja, raya, -26.91, y(z) + 0.014, z, 0.136, 0.021, 1.689, -pendiente);
  }
  for (let j = 0; j < 4; j++) {
    const a = 0.38 * j + 0.165;
    pieza(caja, raya, -22.711 - 4.237 * Math.cos(a), 0.018, 7.757 + 4.209 * Math.sin(a), 0.116, 0.019, 0.878, 0, a);
  }
  // Parapetos de mampostería. Una hilada irregular perfila la cresta.
  function muro(a: number, b: number, x: number, z: number, h: number, ancho = 0.637) {
    const l = Math.hypot(x - a, z - b),
      n = Math.ceil(l / 0.52);
    t.superficie(
      caja,
      t.materiales.basalto,
      (x + a) / 2,
      h / 2 - 0.414,
      (z + b) / 2,
      Math.abs(x - a) + ancho,
      h + 0.828,
      Math.abs(z - b) + ancho,
      2.081,
    );
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n;
      pieza(
        esfera,
        ['#534b4b', '#695d58', '#756a62', '#58545b'][i % 4],
        a + (x - a) * k,
        h - 0.139 + 0.099 * azar(),
        b + (z - b) * k,
        0.413,
        0.199 + 0.064 * azar(),
        0.397,
        0.331,
        i,
        0.07,
      );
    }
  }
  muro(-27.992, 13.286, 21.061, 13.286, 1.092);
  muro(20.993, 13.286, 20.993, 19.998, 1.051);
  muro(20.993, 19.998, 33.374, 19.998, 1.012);
  muro(33.374, -4.536, 33.374, 19.998, 0.816);
  muro(12.279, -4.569, 33.374, -4.569, 0.651);
  muro(12.345, -1.137, 12.345, 3.54, 0.865, 0.326);
  muro(-28.356, 3.47, -28.356, 13.286, 0.847);
  for (let i = 0; i < 26; i++) {
    const z = 3.176 - i * 0.784;
    t.superficie(caja, t.materiales.basalto, -28.341, y(z) - 0.176, z, 0.632, 1.516, 0.792, 1.83);
  }
  barra('#a99c8b', [-28.341, y(3.55) + 0.603, 3.55], [-28.341, y(-16.75) + 0.603, -16.75], 0.208);
  aparcar(o);
}

export function trazarElJulan(t: Taller): Sitio {
  const o = obras(t);
  paisaje(o);
  const basalto = mamposteria();
  const obra = { ...o, t: { ...t, materiales: { ...t.materiales, basalto } } };
  o.recortables.push(basalto);
  calzada(obra);
  const { techo, acceso } = centro(obra);
  unirMuros(t.escena, basalto);
  o.cerrar();
  const cernicalo = vigia(t);
  return {
    amarres: [],
    enSeco: [],
    fachadas: [acceso],
    hitos: [...o.hitos, cernicalo.hito],
    callar: cernicalo.callar,
    recortables: o.recortables,
    actualizar(dt, _tiempo, pos, _charla, _hablar, reducir, _fase, _viajero, detalle, noche, segunda) {
      cernicalo.actualizar(dt, pos, reducir, detalle, noche, segunda);
      techo.visible = !!detalle || pos.x < -21.342 || pos.x > -9.759 || pos.z > 6.605;
    },
  };
}

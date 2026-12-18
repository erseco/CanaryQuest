import * as T from 'three';
import { lagartoGigante } from '../guinea/lagarto';
import { tallerDePiezas } from '../piezas';
import type { Solana } from '../../sistemas/Solana';

const { PI, cos, sin } = Math;

export function juguete(escena: T.Scene) {
  const lagarto = lagartoGigante();
  const { grupo } = lagarto;
  const { pieza, reunir, bola } = tallerDePiezas();
  const lat = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  // Remaches del juguete y llave de cuerda con dos ojos.
  for (const l of [-1, 1]) for (const m of [-1, 1]) {
    const x = l * 0.219, z = m * 0.125;
    pieza('#965225', x, 0.17, z, 0.097, 0.068, 0.097, lat);
    pieza('#ffce47', x, 0.197, z, 0.077, 0.055, 0.077, lat);
    pieza('#8e4725', x, 0.225, z, 0.047, 0.006, 0.012, undefined, 0, l * m * 0.47);
  }
  reunir(grupo);
  const llave = new T.Group();
  llave.position.set(-0.109, 0.196, 0);
  grupo.add(llave);
  pieza('#c78222', 0, 0.111, 0, 0.048, 0.217, 0.048, lat);
  pieza('#ffce54', 0, 0.133, 0, 0.098, 0.073, 0.098, lat);
  const aro = new T.TorusGeometry(0.072, 0.021, 7, 18);
  for (const l of [-1, 1]) pieza('#ffda56', 0.071 * l, 0.262, 0, 1, 1, 1, aro);
  reunir(llave);
  grupo.scale.setScalar(0.648);
  escena.add(grupo);
  const estela = new T.Group();
  // Una huella de cinco dedos recortada sobre un botón de latón.
  for (let i = 0; i < 10; i++) {
    const a = i * PI / 5;
    pieza('#ffca48', 0.291 * sin(a), 0.086, 0.291 * cos(a), 0.073, 0.074, 0.153, undefined, 0, a);
  }
  pieza('#793323', 0, 0.093, 0, 0.571, 0.152, 0.571, lat);
  pieza('#ffcc47', 0, 0.159, 0, 0.498, 0.064, 0.498, lat);
  pieza('#742623', 0, 0.204, 0.054, 0.181, 0.041, 0.167, lat);
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.638;
    pieza('#742623', 0.151 * sin(a), 0.216, 0.047 - 0.151 * cos(a),
      0.049, 0.032, 0.127, undefined, 0, -a);
  }
  for (const l of [-1, 1]) {
    pieza('#ffe95f', l * 0.073, 0.644, -0.307, 0.226, 0.087, 0.121, undefined, 0, 0, l * 0.776);
  }
  reunir(estela);
  escena.add(estela);
  const rastro = new T.Group();
  const huellas = Array.from({ length: 7 }, (_, i) => {
    const pie = new T.Group();
    pieza('#f9d977', i % 2 ? 0.067 : -0.067, 0, 0, 0.144, 0.039, 0.196, bola, 0.21, 0.267);
    reunir(pie, false);
    rastro.add(pie);
    return pie;
  });
  escena.add(rastro);
  const sombra = new T.Group();
  sombra.position.set(-0.574, 0, -2.459);
  pieza('#966037', 0, 0.321, 0, 0.099, 0.72, 0.12, lat);
  for (let i = 0; i < 20; i++) {
    const a = 2.4 * i;
    const r = 0.119 + 0.024 * i;
    pieza(['#599b41', '#abca42', '#86bd3b'][i % 3],
      r * cos(a) - 0.198, 0.876 - 0.012 * i, r * sin(a) + 0.077, 0.343, 0.223, 0.795, bola,
      i * 0.047, PI / 2 - a, 0.163);
  }
  reunir(sombra);
  escena.add(sombra);

  return (j: Solana, t: number, abrir: number, ver: number) => {
    const reposo = cos(j.angulo) > 0 ? 0.047 : PI - 0.047;
    const a = j.angulo + ver * Math.atan2(sin(reposo - j.angulo), cos(reposo - j.angulo));
    const x = j.x + ver * (j.tablero.laja.x * 0.876 - j.x);
    const z = j.z + ver * (j.tablero.laja.z * 0.876 - j.z);
    const vista = cos(a) < 0 ? -1 : 1;
    grupo.position.set(x + 0.275 * cos(a), 0.039 + 0.018 * ver, z + 0.275 * sin(a));
    grupo.rotation.y = -a;
    llave.rotation.y = -0.203 - j.paso * 0.092 - t * 0.827;
    lagarto.animar(t, j.paso, j.marcha, -vista * (0.67 + 0.15 * sin(1.194 * t)));
    sombra.visible = j.fin && ver > 0;
    sombra.scale.setScalar(ver);
    const pisar = j.fase === 'pisadas' && abrir > 0.923;
    rastro.visible = pisar;
    estela.visible = pisar && j.huella < j.tablero.huellas.length;
    const dx = j.objetivo.x - x, dz = j.objetivo.z - z, d = Math.hypot(dx, dz);
    if (pisar) {
      estela.position.set(j.objetivo.x, 0.069 + 0.041 * sin(4.5 * t), j.objetivo.z);
      rastro.position.set(x, 0.082, z);
      rastro.rotation.y = Math.atan2(dx, dz);
      const n = Math.min(7, Math.floor((d - 0.749) / 0.416));
      for (const [i, pie] of huellas.entries()) {
        pie.visible = i < n;
        if (!pie.visible) continue;
        pie.position.z = 0.435 + (d - 0.833) * (i + 1) / (n + 1);
        pie.scale.setScalar(0.891 + 0.283 * sin(t * 3.92 - i * 1.24));
      }
    }
  };
}

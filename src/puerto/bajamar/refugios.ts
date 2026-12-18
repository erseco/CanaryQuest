import * as T from 'three';
import type { Hallazgo } from '../../sistemas/Bajamar';
import { tallerDePiezas } from '../piezas';

/** En la misma laja aparece el animal al salir el callao hacia la grieta. */
export function refugio(animal: Hallazgo) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const grupo = new T.Group();
  const brujita = animal === 'ermitanio', burgado = animal === 'burgado';
  if (brujita || burgado) {
    // Concha en espiral de vueltas cada vez más cortas.
    const concha = new T.Group();
    const tono = brujita ? '#edb76e' : '#836388';
    for (let k = 0; k < 64; k++) {
      const t = k / 64;
      const r = 0.161 * (1 - t), a = t * Math.PI * 10;
      const w = 0.182 * (1.14 - t);
      pieza(k % 4 ? tono : brujita ? '#ab5d36' : '#3f505c',
        r * Math.cos(a), 0.265 * t, r * Math.sin(a), w * 1.18, w, w * 1.33, bola, 0, -a);
    }
    pieza(tono, 0, 0.047, 0, 0.361, 0.228, 0.367, bola);
    reunir(concha);
    concha.position.set(0, brujita ? 0.214 : 0.136, brujita ? -0.069 : -0.014);
    concha.rotation.x = brujita ? -0.84 : -0.115;
    grupo.add(concha);
  }
  if (burgado) {
    pieza('#e5b968', 0, 0.063, 0.026, 0.372, 0.112, 0.468, bola);
    pieza('#586d54', 0, 0.125, 0.203, 0.207, 0.173, 0.184, bola);
    for (const lado of [-1, 1]) {
      pieza('#889966', lado * 0.087, 0.193, 0.272, 0.022, 0.149, 0.019, undefined, 0.76, 0, -lado * 0.651);
      pieza('#302039', lado * 0.061, 0.155, 0.279, 0.037, 0.037, 0.036, bola);
    }
  } else {
    const color = brujita ? '#8b894c' : '#e35b31';
    pieza(color, 0, 0.127, 0.041, brujita ? 0.295 : 0.423, 0.194, 0.294, bola);
    for (const lado of [-1, 1]) {
      const x = lado * 0.099;
      pieza('#f45627', x, 0.19, 0.159, 0.041, 0.146, 0.044, undefined, 0.37);
      pieza('#251e30', x, 0.248, 0.178, 0.065, 0.065, 0.065, bola);
      pieza('#fff3c9', x + lado * 0.012, 0.264, 0.198, 0.023, 0.026, 0.023, bola);
      for (let j = 0; j < (brujita ? 3 : 4); j++) {
        const z = 0.116 - j * 0.068, r = 0.039 * Math.sin(j * 1.18);
        pieza(color, lado * (0.193 + r), 0.125, z, 0.202, 0.047, 0.041, undefined, 0, lado * (j - 2) * 0.23, lado * 0.19);
        pieza(brujita ? '#d15b41' : '#c53f28', lado * (0.295 + r), 0.075, z, 0.157, 0.031, 0.031, undefined,
          0, lado * (j - 2) * 0.24, -lado * 1.099);
        if (brujita) pieza('#a5d5e0', lado * (0.283 + r), 0.14, z, 0.05, 0.05, 0.046, bola);
      }
      pieza('#f8843d', lado * 0.223, 0.154, 0.212, 0.147, 0.135, 0.112, bola);
      for (const j of [-1, 1]) pieza('#ffc68c', lado * 0.223, 0.187 + j * 0.028, 0.276,
        0.058, 0.035, 0.111, bola, -0.397 * j);
    }
  }
  reunir(grupo);
  return grupo;
}

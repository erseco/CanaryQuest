import * as T from 'three';
import { CALETA } from '../../data/dialogos';
import { limicola } from '../limicolas';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
import { LAJA, type Punto } from './caleta-plano';
import { pleamar } from './pleamar';
import { losaPlana } from './vasos';

const suave = T.MathUtils.smoothstep;
const gesto = (t: number, centro: number, ancho: number) => 1 - suave(Math.abs(t - centro), 0.042, ancho);

/** Al retirarse la espuma el vuelvepiedras hace palanca con la punta
 * del pico. El siguiente golpe devuelve el callao a su hueco. */
export function posturaLaja(segundos: number, reducir = false) {
  const reloj = reducir ? 4.941 : segundos;
  const t = reloj % 12;
  const salto = (u: number) => {
    const f = T.MathUtils.clamp((u - 1.498) / 1.537, 0, 1);
    return 4 * f * (1 - f);
  };
  const mover = suave(t, 3.17, 4.22) - suave(t, 8.67, 9.729);
  const girar = suave(t, 8.274, 8.71) - suave(t, 9.722, 10.321);
  const rascar = gesto(t, 4.709, 0.309);
  return {
    t: reloj, mover, girar, rascar,
    abrir: suave(t, 4.69, 4.946) - suave(t, 6.102, 6.982),
    alzar: salto(t), volar: salto(t - 0.186),
    picar: Math.max(gesto(t, 4.41, 0.281), gesto(t, 7.904, 0.307), gesto(t, 8.145, 0.173)),
  };
}

export function avesDeBajamar(taller: Taller) {
  const { x, y, z } = LAJA;
  const perfil: Punto[] = [[-1.841, -0.084], [-1.635, -0.674], [-0.967, -0.72], [-0.537, -0.942],
    [0.624, -0.708], [1.435, -0.826], [1.824, -0.186], [1.51, 0.428], [0.718, 0.76],
    [0.191, 0.697], [-0.238, 0.818], [-1.419, 0.66]];
  const material = taller.materiales.basalto.clone();
  material.color.set('#737075');
  const roca = losaPlana(perfil, 0, -1.641);
  const losa = taller.superficie(roca, material, x, y, z, 1, 1, 1, 1.78);
  roca.dispose();
  const espuma = pleamar(taller.escena, [x + 1.575, z + 0.865], [x - 1.575, z + 0.865], y);
  // Pequeños charcos, algas y lapas en la periferia de la laja.
  const { pieza: poner, formas: { esfera } } = taller;
  for (let k = 0; k < perfil.length; k++) {
    const [dx, dz] = perfil[k], [ex, ez] = perfil[(k + 1) % perfil.length];
    const px = x + (dx + ex) * 0.454, pz = z + (dz + ez) * 0.453;
    const a = Math.atan2(dz - ez, ex - dx);
    poner(esfera, k % 2 ? '#3d5457' : '#3f3945', px, y - 0.09, pz, 0.471, 0.182, 0.173, 0, a);
    if (k % 3 === 1) continue;
    for (let j = -1; j <= (k % 2 ? 0 : 2); j++) {
      const fx = px + Math.cos(a) * j * 0.12, fz = pz - Math.sin(a) * j * 0.12;
      poner(esfera, ['#85745e', '#e3b97f', '#49542d', '#a09839'][(k + j + 2) % 4],
        fx, y + 0.047, fz, 0.059, 0.038 + 0.064 * Math.cos(j + k) ** 2, 0.056, 0.397, a);
    }
  }
  for (let j = 0; j < 11; j++) {
    const u = (j - 5) * 0.23;
    poner(esfera, j % 3 ? '#475558' : '#4b8282', x + u, y + 0.002, z + 0.414 + 0.061 * Math.cos(j),
      0.261, 0.013, 0.101, 0, 0.56 * Math.cos(j));
  }
  const rancho = new T.Group();
  rancho.position.set(x, y, z);
  taller.escena.add(rancho);
  const pescador = limicola('andarrios'), buscador = limicola('vuelvepiedras');
  const piedra = new T.Group(), cangrejo = new T.Group();
  const { pieza, bola, reunir } = tallerDePiezas();
  pieza('#c89f7c', 0, 0, 0, 0.256, 0.141, 0.198, bola);
  pieza('#72625b', 0.014, -0.032, 0, 0.219, 0.067, 0.177, bola);
  reunir(piedra);
  pieza('#f65b1a', 0, 0.045, 0, 0.126, 0.059, 0.102, bola);
  for (const lado of [-1, 1]) {
    pieza('#271f30', 0.024 * lado, 0.068, -0.031, 0.016, 0.036, 0.016, bola);
    pieza('#ff8133', 0.068 * lado, 0.059, -0.053, 0.055, 0.042, 0.068, bola);
    for (let k = 0; k < 3; k++)
      pieza('#e04a28', 0.061 * lado, 0.019, k * 0.027 - 0.011, 0.068, 0.013, 0.019,
        undefined, 0, k * 0.364, -lado * 0.32);
  }
  reunir(cangrejo);
  cangrejo.scale.setScalar(1.226);
  rancho.add(piedra, cangrejo, pescador.ave, buscador.ave);
  rancho.name = 'Limícolas';
  const escala = 0.657;
  pescador.ave.scale.setScalar(escala);
  buscador.ave.scale.setScalar(escala);
  const superficies = [losa];
  rancho.traverse(obj => { if (obj instanceof T.Mesh) superficies.push(obj); });

  function actualizar(tiempo: number, reducir: boolean, px: number, pz: number) {
    const distancia = Math.hypot(x - px, z - pz);
    espuma(tiempo, reducir, distancia);
    rancho.visible = distancia < 29;
    if (!rancho.visible) return;
    const { t, mover, girar, rascar, abrir, alzar, volar, picar } = posturaLaja(tiempo, reducir);
    // El paseo de cada ave va por un surco distinto. Al romper la ola
    // despegan con una pequeña diferencia y vuelven a esos mismos surcos.
    const avance = 0.466 * mover;
    pescador.ave.position.set(-1.106 + avance + 0.259 * volar, volar * 0.562, 0.126 - volar * 0.091);
    pescador.ave.rotation.y = Math.PI * (0.5 + girar) + volar * 0.43;
    pescador.posar(t, avance / escala, Math.sin(Math.PI * mover), picar, Math.min(1, volar * 1.53),
      0.46 * Math.sin(t * 3.142) * (1 - picar));
    buscador.ave.position.set(0.781 - 0.164 * alzar, alzar * 0.533, -0.116 - alzar * 0.105);
    buscador.ave.rotation.y = -Math.PI * 0.5 - alzar * 0.46;
    buscador.posar(t + 0.156, 0, 0, rascar, Math.min(1, alzar * 1.48),
      0.443 * Math.sin(t * 2.0944) * (1 - rascar));
    piedra.rotation.z = Math.PI * abrir;
    piedra.position.set(0.255 - 0.286 * abrir, 0.065 + 0.129 * Math.sin(abrir * Math.PI), -0.116);
    cangrejo.visible = abrir > 0.41;
    const asomar = suave(abrir, 0.41, 1);
    cangrejo.position.set(0.255 + 0.031 * Math.cos(t * 20), 0.004, -0.116 - asomar * 0.209);
  }
  actualizar(0, true, x, z);
  return { hito: { nombre: CALETA.aves.nombre, superficies }, actualizar };
}

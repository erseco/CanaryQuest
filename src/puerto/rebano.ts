import * as T from 'three';
import type { EstadoMision } from '../sistemas/SaveManager';
import { cabrasEnElMirador } from '../sistemas/RastroDunas';
import { TERRAZA } from './sitios/dunas-plano';
import { tallerDePiezas } from './piezas';

/** El bebedero es de ficción. El paso central hacia la escalera queda libre. */
export function reunirCabras(exterior: T.Group, mision?: EstadoMision) {
  const { pieza, reunir, bola, cubo } = tallerDePiezas();
  const grupo = new T.Group();
  grupo.name = 'Rebaño del mirador';
  grupo.position.y = TERRAZA + 0.03;
  exterior.add(grupo);
  const oscuras = '#49322c';
  pieza('#955838', 6.32, 0.086, -5.17, 0.32, 0.17, 0.82);
  pieza('#8ed5d4', 6.32, 0.181, -5.17, 0.24, 0.03, 0.74);
  for (const lado of [-1, 1]) {
    pieza('#c28659', 6.32 + lado * 0.14, 0.185, -5.17, 0.042, 0.1, 0.82);
    pieza('#bd7643', 6.32, 0.185, -5.17 + lado * 0.39, 0.32, 0.1, 0.04);
  }
  reunir(grupo);

  const rescatadas = cabrasEnElMirador(mision);
  const cabezas: { id: number; cuello: T.Group }[] = [];
  function cabra(id: number, x: number, z: number, giro: number, escala: number, pelo: string, mancha: string) {
    if (!rescatadas.includes(id)) return;
    const animal = new T.Group(), cuello = new T.Group();
    animal.name = 'dunas-' + id;
    animal.position.set(x, 0, z);
    animal.rotation.y = giro;
    animal.scale.setScalar(escala);
    grupo.add(animal);
    cuello.position.set(0, 0.46, 0.19);
    animal.add(cuello);
    cabezas.push({ id, cuello });

    pieza(pelo, 0, 0.42, 0, 0.43, 0.41, 0.82, bola);
    pieza(mancha, 0, 0.46, -0.19, 0.415, 0.353, 0.366, bola);
    pieza(pelo, 0, 0.57, -0.335, 0.11, 0.22, 0.09, bola, -0.62);
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      const px = i * 0.106, pz = j * 0.187 + i * 0.033;
      pieza(pelo, px, 0.22, pz, 0.065, 0.33, 0.072, cubo, j * -0.07);
      pieza(oscuras, px, 0.04, pz + 0.02, 0.077, 0.08, 0.088);
    }
    reunir(animal);
    pieza(pelo, 0, 0.111, 0.118, 0.25, 0.45, 0.27, bola, 0.6);
    pieza(mancha, 0, 0.274, 0.214, 0.28, 0.29, 0.38, bola);
    pieza('#ecd8b9', 0, 0.226, 0.344, 0.187, 0.157, 0.22, bola);
    pieza(oscuras, 0, 0.241, 0.414, 0.104, 0.05, 0.063, bola);
    pieza(mancha, 0, 0.14, 0.321, 0.081, 0.164, 0.058, bola, -0.25);
    for (const i of [-1, 1]) {
      pieza(oscuras, i * 0.093, 0.303, 0.283, 0.047, 0.047, 0.064, bola);
      pieza(pelo, i * 0.154, 0.321, 0.188, 0.187, 0.066, 0.099, bola, 0, 0, -i * 0.45);
      pieza('#ac8565', i * 0.068, 0.419, 0.169, 0.048, 0.168, 0.049, cubo, -0.54, 0, -i * 0.23);
      pieza(oscuras, i * 0.089, 0.481, 0.102, 0.037, 0.085, 0.038, cubo, -1.1);
    }
    pieza('#ad4732', 0, 0.14, 0.123, 0.215, 0.054, 0.235, cubo, 0.59);
    pieza('#dfa442', 0, 0.038, 0.226, 0.068, 0.101, 0.077);
    reunir(cuello, false);
  }
  cabra(2, 6.91, -5.28, -1.5, 1, '#fff3d4', '#ead6b4');
  cabra(3, 7.11, -4.62, 0.55, 0.92, '#fff0d4', '#4b3b40');
  cabra(4, 6.55, -4.46, 2.61, 0.74, '#b76632', '#713c27');
  return (t: number) => {
    for (const { id, cuello } of cabezas) {
      cuello.rotation.x = id === 2 ? 0.54 + 0.42 * Math.cos(t * 0.91) : 0.14 * Math.sin(t * 1.7 + id);
      cuello.rotation.y = 0.25 * Math.sin(t * 1.41 + id * 3);
    }
  };
}

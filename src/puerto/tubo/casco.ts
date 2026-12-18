import * as T from 'three';
import { tallerDePiezas } from '../piezas';

export function cascoTubo(guia: boolean, puesto: boolean) {
  const { PI } = Math;
  const { pieza, reunir } = tallerDePiezas();
  const color = guia ? '#f0efdc' : '#f0a720';
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 21);
  const casco = new T.Group();
  pieza(color, 0, 0.221, -0.024, 0.708, 0.47, 0.739, new T.IcosahedronGeometry(0.5, 2));
  pieza(color, 0, 0.166, 0.025, 0.742, 0.044, 0.781, cilindro);
  pieza('#172a38', 0, 0.226, -0.019, 0.721, 0.067, 0.756, cilindro);
  pieza('#59362b', 0, 0.211, -0.383, 0.208, 0.133, 0.071);
  pieza('#a7dede', 0, 0.221, -0.421, 0.146, 0.052, 0.013);
  for (const l of [-1, 1]) {
    pieza(guia ? '#e37a29' : '#ffdc5f', l * 0.107, 0.392, -0.064, 0.061,
      0.098, 0.37, new T.IcosahedronGeometry(0.5, 1));
    if (puesto) pieza('#533428', l * 0.264, 0.008, 0.077, 0.031, 0.306, 0.048, undefined, -0.061, 0, -l * 0.225);
  }
  pieza('#1d2c3b', 0, 0.247, 0.367, 0.228, 0.204, 0.133);
  pieza('#e48e31', 0, 0.241, 0.451, 0.163, 0.073, 0.163, cilindro, PI / 2);
  reunir(casco);
  const lente = new T.Mesh(new T.CircleGeometry(0.062, 14), new T.MeshBasicMaterial({ color: '#ffffc9' }));
  lente.position.set(0, 0.241, 0.491);
  casco.add(lente);
  return { casco, lente };
}

import * as T from 'three';
import { lagartoGigante } from '../guinea/lagarto';
import { tallerDePiezas } from '../piezas';

/** El lagarto del centro comparte las patas articuladas de Guinea.
 * Tizón se reconoce por el pañuelo azul, la llave y la libreta. */
export function tizonDeCuerda() {
  const { grupo, animar } = lagartoGigante();
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const eje = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const azul = '#11b8bb',
    oro = '#ffbd40',
    bronce = '#a25823';
  const collar = new T.TorusGeometry(0.15, 0.042, 7, 24);
  p(azul, 0.223, 0.181, 0, 1, 1, 1, collar, 0, Math.PI * 0.5);
  p('#8fe8d3', 0.241, 0.178, 0, 0.98, 0.982, 0.422, collar, 0, Math.PI * 0.5);
  p('#1ca6a3', 0.178, 0.205, 0.135, 0.091, 0.109, 0.126, bola);
  for (const l of [-1, 1]) {
    p(l < 0 ? azul : '#15949b', 0.071, 0.215, 0.173 + 0.041 * l, 0.265, 0.029, 0.091, cubo, 0, 0.314 * l, -0.196);
    p('#783820', -0.123, 0.194, l * 0.152, 0.161, 0.099, 0.071, cubo, 0, 0, 0.128 * l);
    p(oro, -0.152, 0.221, l * 0.189, 0.039, 0.045, 0.02, bola);
  }
  // Filete de pintura sobre el lomo de madera. Permite distinguir la
  // dirección de la cabeza desde la cámara alta de la mesa.
  p('#e9ab4c', 0.058, 0.274, 0, 0.152, 0.031, 0.104, bola);
  for (const l of [-1, 1]) {
    p('#ffc959', 0.075, 0.251, 0.091 * l, 0.13, 0.039, 0.058, bola);
    p('#ffc959', -0.247, 0.221, 0.094 * l, 0.114, 0.032, 0.051, bola);
  }
  p(bronce, -0.127, 0.254, 0, 0.184, 0.078, 0.152, eje);
  p(oro, -0.127, 0.306, 0, 0.127, 0.045, 0.117, eje);
  reunir(grupo);
  const llave = new T.Group();
  grupo.add(llave);
  llave.position.set(-0.127, 0.291, 0);
  p(oro, 0, 0.109, 0, 0.037, 0.217, 0.038, eje);
  p('#f3af32', 0, 0.142, 0, 0.085, 0.043, 0.081, eje);
  const vuelta = new T.TorusGeometry(0.071, 0.021, 7, 18);
  for (const l of [-1, 1]) p('#ffdf77', l * 0.072, 0.241, 0, 1, 1, 1, vuelta);
  reunir(llave);
  eje.dispose();
  vuelta.dispose();
  collar.dispose();
  return {
    grupo,
    actualizar(t: number, fase: number, ritmo: number, fijo: boolean) {
      const ahora = fijo ? 0 : t;
      animar(ahora, fijo ? 0 : fase, fijo ? 0 : ritmo, 0.45 * Math.sin(1.537 * ahora));
      llave.rotation.y = fijo ? 0.627 : ahora * 0.692 + fase * 0.5;
    },
  };
}

/** La repisa y su juguete forman un único destino para el puntero. */
export function repisaJulan() {
  const grupo = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const lagarto = tizonDeCuerda();
  p('#502f2c', -0.22, 0.979, -1.932, 1.606, 0.092, 0.524);
  for (const x of [-0.927, 0.474]) p('#956039', x, 0.462, -2.116, 0.114, 0.965, 0.271);
  p('#d89842', -0.212, 0.922, -1.662, 1.584, 0.044, 0.058);
  // Hojas encuadernadas, goma y cabos del marcapáginas.
  p('#28696b', -0.241, 1.051, -1.92, 1.029, 0.073, 0.397);
  p('#f1dba0', -0.224, 1.096, -1.917, 0.961, 0.041, 0.38);
  p('#e28042', -0.212, 1.114, -1.909, 0.079, 0.014, 0.394);
  p('#cc512a', -0.214, 0.982, -1.641, 0.045, 0.301, 0.027);
  reunir(grupo);
  lagarto.grupo.position.set(0.103, 1.133, -1.924);
  lagarto.grupo.scale.setScalar(0.646);
  lagarto.grupo.rotation.y = -0.169;
  grupo.add(lagarto.grupo);
  return {
    grupo,
    actualizar(t: number, fijo: boolean) {
      lagarto.actualizar(t, 0, 0, fijo);
      lagarto.grupo.rotation.y = -0.169 + (fijo ? 0 : 0.106 * Math.sin(1.375 * t));
    },
  };
}

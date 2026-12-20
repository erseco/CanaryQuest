import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
const { PI, cos, sin } = Math;

/** Dos pequeños autómatas en la mesa del juego. El pico y las alas
 * tienen ejes distintos. Los pies siempre descansan en el travesaño. */
export function pajaro(azul: boolean) {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const cuerpo = new T.Group();
  const alas = [new T.Group(), new T.Group()];
  const pico = new T.Group();
  const suave = new T.IcosahedronGeometry(0.5, 1);
  const claro = azul ? '#69e7ff' : '#fff496';
  const medio = azul ? '#1a94d8' : '#ffb526';
  const sombra = azul ? '#214572' : '#b7521b';
  const madera = '#764027',
    oro = '#ffc458';
  const palo = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  p(madera, -0.026, -0.197, 0, 0.074, 0.411, 0.074, palo, 0, 0, PI / 2);
  p(oro, 0.181, -0.197, 0, 0.086, 0.099, 0.098, bola);
  for (const l of [-1, 1]) {
    p('#8e4924', -0.021, -0.131, l * 0.048, 0.028, 0.098, 0.024, palo, 0, 0, 0.112);
    p(oro, 0.011, -0.165, l * 0.048, 0.106, 0.039, 0.037, bola);
  }
  for (let k = -1; k <= 1; k++) {
    p(k ? sombra : medio, -0.226, 0.008, k * 0.047, 0.324, 0.066, 0.094, bola, 0, k * 0.135, -0.288);
    p(k ? medio : claro, -0.312, 0.034, k * 0.061, 0.084, 0.056, 0.091, bola, 0, k * 0.135, -0.288);
  }
  p(medio, -0.036, 0, 0, 0.391, 0.281, 0.284, suave, 0, 0, 0.36);
  p('#fff1ca', 0.046, -0.018, 0, 0.262, 0.248, 0.251, suave, 0, 0, 0.46);
  p(claro, 0.084, 0.127, 0, 0.274, 0.261, 0.254, suave);
  p(medio, 0.055, 0.186, 0, 0.259, 0.166, 0.251, suave, 0, 0, 0.158);
  for (const l of [-1, 1]) {
    p(sombra, 0.081, 0.114, l * 0.091, 0.17, 0.077, 0.068, suave, 0, 0, 0.086);
    p('#fff4ca', 0.127, 0.137, l * 0.109, 0.079, 0.086, 0.023, suave);
    p('#25162a', 0.128, 0.14, l * 0.12, 0.063, 0.071, 0.02, suave);
    p('#ffffff', 0.14, 0.152, l * 0.132, 0.018, 0.02, 0.012, bola);
    p('#fc8959', 0.093, 0.079, l * 0.112, 0.058, 0.031, 0.019, bola);
  }
  p('#ee7b28', 0.228, 0.106, 0, 0.134, 0.063, 0.067, bola, 0, 0, -0.076);
  reunir(cuerpo);
  p('#97411f', 0.034, -0.012, 0, 0.088, 0.034, 0.055, bola);
  reunir(pico);
  pico.position.set(0.189, 0.078, 0);
  cuerpo.add(pico);
  for (const [k, ala] of alas.entries()) {
    const l = k ? 1 : -1;
    p(sombra, -0.072, -0.021, 0, 0.264, 0.14, 0.077, suave, 0, 0, 0.243);
    p(medio, -0.036, -0.007, l * 0.028, 0.216, 0.135, 0.067, suave, 0, 0, 0.23);
    for (let j = 0; j < 3; j++)
      p(j === 2 ? claro : '#fff0af', -0.086 - j * 0.029, 0.024 - j * 0.036, l * 0.052, 0.097, 0.022, 0.03, bola, 0, 0, 0.071);
    reunir(ala);
    ala.position.set(-0.017, 0.02, l * 0.119);
    cuerpo.add(ala);
  }
  const soporte = new T.Group();
  p('#59332a', -0.145, 1.121, -0.106, 0.084, 2.218, 0.08, palo);
  p(oro, -0.145, 2.221, -0.106, 0.118, 0.185, 0.133, bola);
  for (let i = 0; i < 11; i++) p(i % 5 ? madera : oro, -0.145, 0.189 + i * 0.186, -0.085, i % 5 ? 0.104 : 0.161, 0.035, 0.092);
  for (let i = 0; i < 3; i++)
    p([madera, oro, '#992e24'][i], -0.146, 0.043 + i * 0.054, -0.074, 0.34 - i * 0.054, 0.063, 0.281 - i * 0.045, palo);
  reunir(soporte);
  const giro = azul ? 0.34 : PI - 0.34;
  soporte.rotation.y = cuerpo.rotation.y = giro;
  soporte.position.x = cuerpo.position.x = azul ? -0.905 : 0.905;
  cuerpo.position.z = 0.087;
  soporte.position.z = -0.048;
  suave.dispose();
  palo.dispose();
  bola.dispose();
  cubo.dispose();
  return {
    cuerpo,
    soporte,
    animar(y: number, t: number, vuelo: number, canto: number) {
      cuerpo.position.y = y;
      for (const [i, ala] of alas.entries()) {
        ala.rotation.x = (i ? 1 : -1) * (0.144 + 0.132 * sin(t * 3.4) + vuelo * (0.553 + 0.51 * cos(t * 25)));
        ala.rotation.z = vuelo * (-0.281 - 0.163 * sin(t * 25));
      }
      pico.rotation.z = -(0.22 + 0.221 * cos(t * 41)) * canto;
      cuerpo.rotation.y = giro + 0.094 * sin(t * 2.351);
    },
  };
}

import * as T from 'three';
import type { Atuendo } from '../../../sistemas/Viajero';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { PISOS, ORILLA, suave, distancia } from '../../../sistemas/PasosDeSal';
import { persona } from '../../persona';
import { prepararRopa } from '../../ropa';
import { grupo, nogal, junco, cal } from '../../pena/madera';
import { palanca } from './bombas';
import { laton, type Salero } from './rocas';
const { sin, PI, max, min } = Math;
export const arrastre = (u: number) => suave((u - 0.189) / 0.63);
export function salinero(o: Salero, g: T.Group, ropa: Atuendo) {
  const { p, cilindro, canto, unir } = o;
  const viajero = persona(0, 0, false);
  viajero.name = 'Salinero';
  prepararRopa(viajero)(ropa);
  g.add(viajero);
  const mango = grupo(viajero);
  mango.name = 'Robadillo';
  p(nogal, 0, 0, 0, 0.074, 0.711, 0.074, cilindro, 0, 0, PI / 2);
  unir(mango);
  const vara = grupo(mango);
  p(junco, 0, 0, 0.944, 0.082, 2.911, 0.082, cilindro, PI / 2);
  p(laton, 0, 0, 2.364, 0.165, 0.136, 0.165, cilindro, PI / 2);
  p(nogal, 0, 0, 2.432, 1.034, 0.213, 0.116, canto);
  for (let i = -4; i <= 4; i++) p(cal, 0.117 * i, -0.126, 2.46, 0.049, 0.119, 0.047);
  unir(vara);
  const sombra = new T.Mesh(
    new T.CircleGeometry(0.444, 19),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.359, color: '#3c1e39', depthWrite: false }),
  );
  sombra.rotation.x = -PI / 2;
  g.add(sombra);
  let rumbo = PI,
    antes = -1;
  return (j: AguaQueSube, t: number) => {
    const volando = j.fase === 'salto',
      sal = j.fase === 'sal';
    const dt = max(0, min(0.15, j.tiempo - antes));
    const a = volando ? j.u : 0,
      b = sin(PI * a);
    const levantar =
      j.fase === 'bomba' ||
      (!j.enAgua && j.cruce < 2 && !j.anda && j.golpes < 2 && distancia(j, j.plataforma(j.indice)) < 0.075);
    const inicio = j.z === ORILLA && j.cruce === 0;
    const hacia = levantar ? PI : inicio ? 0.284 : j.rumbo;
    const delta = Math.atan2(sin(hacia - rumbo), Math.cos(hacia - rumbo));
    const directo = j.reducido || antes < 0 || levantar || sal;
    rumbo = directo ? hacia : rumbo + delta * (1 - Math.exp(-dt * 17.141));
    antes = j.tiempo;
    viajero.position.set(j.x, j.y, j.z);
    viajero.rotation.y = rumbo;
    viajero.caminar(j.andar, j.reducido || levantar || sal ? 0 : 0.462 * j.ritmo, j.reducido ? 0 : delta * 0.271, t);
    mango.visible = sal;
    if (volando) viajero.saltarConDisco(a);
    else if (levantar) {
      const { altura, alcance } = palanca(j, j.cruce);
      viajero.sujetar(altura, 0, alcance, 0);
    } else if (j.fase === 'llave') {
      viajero.senalar(1, sin(j.u * PI));
    } else if (sal) {
      const mano = arrastre(j.u);
      // La sal se arrima al pasillo. El cabo pasa entre las dos manos.
      const altura = 0.814 + 0.154 * mano;
      const sujeta = 0.319 - 0.171 * mano;
      viajero.sujetar(altura, 0, sujeta, 0.34, mango);
      vara.rotation.x = 0.355 + 0.365 * mano + 0.154 * (1 - sin(j.u * PI));
      vara.position.z = -1.145 * mano;
    } else if (j.final) viajero.senalar(1, 0.876 + 0.123 * sin(t * 5));
    const suelo = volando ? j.nivel(j.indice > 2 ? 1 : 0) : j.y;
    sombra.position.set(j.x + 0.042, Math.max(suelo + 0.033, j.cruce === 2 ? PISOS[2] + 0.025 : -1), j.z + 0.051);
    sombra.scale.set(1 - 0.226 * b, 0.711 - 0.128 * b, 1);
    sombra.material.opacity = 0.412 - 0.164 * b;
  };
}

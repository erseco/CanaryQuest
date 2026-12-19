import * as T from 'three';
import { PARADAS, type Hilera } from '../../sistemas/Hilera';
import { SEMICADERA, type Apoyo, type persona } from '../persona';
import { TOBILLO } from '../marcha';
import { huella, RECORRIDO, suelo } from './camino';

const { PI, sin, min, max, atan2, atan } = Math;
const ANTICIPO = 2.564;
const FONDO = [-0.09, 0.194], LADOS = [-0.0925, 0.0925];

/** La distancia entre paradas contiene un número entero de pasos.
 * Así se llega a los sillares y a cada pausa con las dos plantas en el suelo. */
const tramos = PARADAS.slice(1).map((fin, i) => {
  const inicio = RECORRIDO * PARADAS[i], largo = RECORRIDO * fin - inicio;
  const pasos = Math.round(largo / 0.421);
  return { inicio, pasos, paso: largo / pasos };
});

function apoyo(): Apoyo {
  return { posicion: new T.Vector3(), giro: new T.Quaternion() };
}

export function pasosDeGuia(viajero: ReturnType<typeof persona>) {
  const pies: [Apoyo, Apoyo] = [apoyo(), apoyo()];
  const esquina = new T.Vector3(), angulos = new T.Euler(0, 0, 0, 'YXZ');
  return (j: Hilera, t: number) => {
    const { paso, inicio, pasos } = tramos[min(j.tramo, tramos.length - 1)];
    const s = T.MathUtils.clamp((j.d - inicio) / paso, 0, pasos);
    const p = huella(j.d + ANTICIPO);
    const rumbo = atan2(p.dx, p.dz);
    const impulso = !j.enMarcha ? 0 : j.tranquilo ? 1 : min(1, j.velocidad / 0.865);
    viajero.position.set(p.x, p.y, p.z);
    viajero.rotation.y = rumbo;
    viajero.caminar((s + 1) * PI, impulso * 0.343, 0, j.tranquilo ? 0 : t);
    for (let i = 0; i < 2; i++) {
      // La bota se queda en la misma coordenada de la pista durante
      // medio ciclo. El primer y último balanceo son de medio paso.
      const k = Math.floor((s + 0.5 - i) / 2) * 2 + i;
      const a = max(0, k + 0.5), b = min(pasos, k + 1.5);
      const u = s <= a ? 0 : (s - a) / (b - a);
      const centro = T.MathUtils.lerp(max(0, k), min(pasos, k + 2), u * u * (3 - 2 * u));
      const q = huella(inicio + paso * centro + ANTICIPO, (i ? -1 : 1) * SEMICADERA);
      const { posicion, giro } = pies[i];
      const adelante = (suelo(q.x + q.dx * 0.194, q.z + q.dz * 0.194)
        - suelo(q.x - q.dx * 0.09, q.z - q.dz * 0.09)) / 0.284;
      const lado = (suelo(q.x + q.dz * 0.0925, q.z - q.dx * 0.0925)
        - suelo(q.x - q.dz * 0.0925, q.z + q.dx * 0.0925)) / 0.185;
      const elevacion = impulso * 0.109 * sin(PI * u) ** 2;
      const cabeceo = impulso * 0.171 * sin(2 * PI * u) - atan(adelante);
      giro.setFromEuler(angulos.set(cabeceo, atan2(q.dx, q.dz) - rumbo, atan(lado), 'YXZ'));
      // La suela apoya también en el cambio de pendiente de los rellanos.
      let y = -Infinity;
      for (const x of LADOS) for (const z of FONDO) {
        esquina.set(x, 0, z).applyQuaternion(giro);
        const h = suelo(q.x + esquina.x * p.dz + esquina.z * p.dx, q.z - esquina.x * p.dx + esquina.z * p.dz);
        y = max(y, h - esquina.y);
      }
      posicion.set(0, TOBILLO, 0).applyQuaternion(giro);
      posicion.x += (q.x - p.x) * p.dz - (q.z - p.z) * p.dx;
      posicion.z += (q.x - p.x) * p.dx + (q.z - p.z) * p.dz;
      posicion.y += y + elevacion - p.y;
    }
    viajero.apoyar(pies);
    return p;
  };
}

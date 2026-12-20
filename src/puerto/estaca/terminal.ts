import * as T from 'three';
import { ESTACION } from '../../data/dialogos';
import { grupo, tallerSalon } from '../pena/madera';
import { cristalera } from './cristalera';
import { equipaje, billetes } from './equipaje';
import { ventanales } from './ventanales';
import { cafeteria } from './cafeteria';
import { camaraEstacion } from './terminal-camara';
import { alturaEstacion, tocarEstacion } from './terminal-plano';

export function montarEstacion(sala: T.Group) {
  const o = tallerSalon(),
    g = grupo(sala);
  g.name = ESTACION.nombre;
  const { frente, mirilla, luz } = cristalera(o, g);
  const bultos = equipaje(o, g),
    taquilla = billetes(o, g);
  const cafe = cafeteria(o, g),
    puerto = ventanales(o, g);
  o.cerrar();
  const piezas = [bultos.cinta, taquilla.mesa, mirilla, cafe.bar, cafe.baul, cafe.maqueta];
  piezas.forEach((m, i) => (m.name = ESTACION.piezas[i].nombre));
  const plano = camaraEstacion();
  const cristal = new T.Plane(new T.Vector3(-1, 0, 0), 1.479);
  const p = new T.Vector3();
  function elegir(rayo: T.Raycaster) {
    const r = rayo.ray;
    const suelo = tocarEstacion(r.origin, r.direction);
    const limite = suelo ? p.set(suelo.x, alturaEstacion(suelo.z), suelo.z).distanceTo(r.origin) : Infinity;
    for (const h of rayo.intersectObjects(piezas, true)) {
      if (h.distance >= limite) break;
      for (let m: T.Object3D | null = h.object; m && m !== g && m.visible; m = m.parent) {
        const i = piezas.indexOf(m as T.Group);
        if (i >= 0) return i;
      }
    }
    // El paño situado debajo de los prismáticos también sirve de blanco táctil.
    if (
      r.intersectPlane(cristal, p) &&
      p.z > -9.534 &&
      p.z < -7.942 &&
      p.y > 2.066 &&
      p.y < 3.636 &&
      p.distanceTo(r.origin) < limite
    )
      return 2;
    return -1;
  }
  const bombillas = [
    [0.369, 3.54, 0.244],
    [0.167, 4.981, -8.522],
    [-1.064, 5.468, -14.116],
  ].map(([x, y, z]) => {
    const l = new T.PointLight(0xffda98, 14, 9.548, 1.574);
    l.position.set(x, y, z);
    g.add(l);
    return l;
  });
  let modo = 0,
    hora = 0,
    t = 0,
    parada = -1;
  function actualizar() {
    const f = T.MathUtils.smoothstep(hora, 0, 2);
    luz.emissiveIntensity = 0.36 + f * 2.311;
    bombillas[0].intensity = 12.82 + f * 32.35;
    bombillas[1].intensity = 5.634 + f * 12.296;
    bombillas[2].intensity = 13.32 + f * 36.211;
    bultos.mover(t);
    taquilla.atender(t, parada === 1);
    cafe.mover(t, parada === 3);
    puerto.mover(t, hora);
  }
  function encender(dt: number, _ahora: number, reducir: boolean) {
    if (dt <= 0 || document.hidden) return hora;
    if (!reducir) t += dt;
    hora = reducir ? modo : hora + T.MathUtils.clamp(modo - hora, -0.869 * dt, 0.869 * dt);
    actualizar();
    return hora;
  }
  function mirar(...args: Parameters<typeof plano.mirar>) {
    parada = args[4];
    frente.visible = parada >= 0 && parada !== 5;
    plano.mirar(...args);
    // Se sigue el equipaje por las dos curvas sin hacer girar el horizonte.
    if (parada === 0 && !args[5]) {
      const ojo = args[0].position;
      ojo.x += bultos.roja.x + 3.469;
      ojo.z += bultos.roja.z - 0.243;
    }
  }
  actualizar();
  return {
    elegir,
    encender,
    mirar,
    marco: plano.marco,
    mascotas: plano.mascotas,
    luz: () => modo,
    cambiar: () => {
      modo = (modo + 1) % 3;
    },
  };
}

import * as T from 'three';
import { COMEDOR } from '../../data/dialogos';
import { camaraSala } from './comedor-camara';
import { proyectarComedor, escalera } from './comedor-plano';
import { salon } from './salon';
import { lagarto } from './lagarto';
import { tallerSalon, grupo } from './madera';
import { servir } from './servicio';

const { smoothstep: suave, clamp } = T.MathUtils;
export function montarComedor(sala: T.Group) {
  const o = tallerSalon();
  const g = grupo(sala);
  g.name = COMEDOR.nombre;
  const { techo, ventana, lateral, escalones, jardineras, fustes, aros, luz } = salon(o, g);
  const animal = lagarto(o, g);
  const { sitio, barra, atender } = servir(o, g);
  o.cerrar();
  const luzSala = new T.PointLight(0xffcb82, 36, 19, 1.41);
  luzSala.position.set(0.13, 3.55, -8.427);
  const luzEscalera = new T.PointLight(0xffce96, 22, 10, 1.39);
  luzEscalera.position.set(0.367, 4.918, -1.785);
  g.add(luzSala, luzEscalera);
  const piezas = [[animal], [jardineras], [fustes, aros], [sitio], [ventana], [barra]];
  const visitas: T.Object3D[] = [];
  const nombres = new Map<T.Object3D, number>();
  for (const [i, trozos] of piezas.entries()) {
    for (const m of trozos) {
      m.name = COMEDOR.piezas[i].nombre;
      visitas.push(m);
      nombres.set(m, i);
    }
  }
  function elegir(rayo: T.Raycaster) {
    const r = rayo.ray;
    const pie = proyectarComedor(r.origin, r.direction);
    const limite = pie ? Math.hypot(pie.x - r.origin.x, escalera(pie.z) - r.origin.y, pie.z - r.origin.z) : Infinity;
    for (const h of rayo.intersectObjects(visitas, true)) {
      if (h.distance >= limite) return -1;
      let m: T.Object3D | null = h.object;
      while (m && m !== g && m.visible) {
        const i = nombres.get(m);
        if (i !== undefined) return i;
        m = m.parent;
      }
    }
    return -1;
  }
  const plano = camaraSala();
  let modo = 0,
    hora = 0,
    t = 0,
    hablando = false;
  function encender(dt: number, _ahora: number, reducir: boolean) {
    if (!reducir) t += dt;
    hora = reducir ? modo : hora + clamp(modo - hora, -dt * 0.675, dt * 0.675);
    const f = suave(hora, 0, 1.81);
    luz.material.emissiveIntensity = 0.582 + f * 2.347;
    luzSala.intensity = 18.713 + f * 49.318;
    luzEscalera.intensity = 13.368 + f * 11.237;
    atender(t, reducir, hablando);
    return hora;
  }
  function mirar(...args: Parameters<typeof plano.mirar>) {
    const i = args[4],
      pos = args[1];
    hablando = i === 5;
    techo.visible = i >= 1;
    // Como en la maqueta exterior, retirar lo que queda por encima
    // del corte y mantener los cristales y la tarima a la vista.
    aros.visible = luz.visible = techo.visible;
    jardineras.visible = escalones.visible = i >= 0 || pos.z > -5.856 || Math.abs(pos.x) < 0.904;
    lateral.visible = animal.visible = i === 0 || (i === 1 && !args[5]) || (i < 0 && pos.z > -5.729);
    plano.mirar(...args);
  }
  encender(0, 0, false);
  return {
    luz: () => modo,
    cambiar: () => {
      modo = (modo + 1) % 3;
    },
    encender,
    elegir,
    mirar,
    marco: plano.marco,
  };
}

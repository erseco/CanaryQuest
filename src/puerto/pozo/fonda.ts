import * as T from 'three';
import { FONDA } from '../../data/dialogos';
import { tallerSalon, grupo } from '../pena/madera';
import type { SalidaSilbo } from '../vozSilbo';
import { camaraFonda } from './fonda-camara';
import { RINCONES_FONDA } from './fonda-plano';
import { patio } from './patio';
import { postigo } from './ventana';
import { cantadora } from './cantadora';
import { bancoDelTambor } from './tambor';
import { recuerdos } from './recuerdos';
import { oirTambor } from './toque';

const { smoothstep: suave, clamp } = T.MathUtils;
export function montarFonda(sala: T.Group, salida?: () => SalidaSilbo | undefined) {
  const o = tallerSalon(false),
    g = grupo(sala);
  g.name = FONDA.nombre;
  const { frente, vigas, toldo, luz } = patio(o, g);
  const mar = postigo(o, g);
  const casa = recuerdos(o, g);
  const banco = bancoDelTambor(o, g);
  const nela = cantadora(o, g);
  const persona = RINCONES_FONDA[5];
  nela.cuerpo.position.set(persona.cx, 0, persona.cz);
  nela.cuerpo.rotation.y = -1.148;
  o.cerrar();
  const sonido = oirTambor(salida);
  const luzPatio = new T.PointLight(0xffcd87, 14, 10.497, 1.48);
  luzPatio.position.set(1.086, 2.88, -4.556);
  const lampara = new T.PointLight(0xffd683, 12, 8.874, 1.411);
  lampara.position.set(0.03, 2.767, 0.177);
  g.add(luzPatio, lampara);
  const piezas = [casa.baul, casa.mesa, casa.pizarra, mar.ventana, banco, nela.cuerpo];
  piezas.forEach((m, i) => (m.name = FONDA.piezas[i].nombre));
  const suelo = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const vano = new T.Plane(new T.Vector3(0, 0, 1), 7.52);
  const p = new T.Vector3();
  function elegir(rayo: T.Raycaster) {
    const r = rayo.ray;
    const limite = r.distanceToPlane(suelo) ?? Infinity;
    for (const h of rayo.intersectObjects(piezas, true)) {
      if (h.distance >= limite) break;
      let m: T.Object3D | null = h.object;
      while (m && m !== g && m.visible) {
        const i = piezas.indexOf(m as T.Group);
        if (i >= 0) return i;
        m = m.parent;
      }
    }
    // El mar también se toca por el hueco, entre las hojas abiertas.
    if (r.intersectPlane(vano, p) && Math.abs(p.x) < 1.511 && p.y > 1 && p.y < 2.66) return 3;
    return -1;
  }
  const plano = camaraFonda();
  let modo = 0,
    hora = 0,
    t = 0,
    hablando = false,
    cerca = false;
  function encender(dt: number, _ahora: number, reducir: boolean) {
    if (dt <= 0 || document.hidden) {
      sonido.callar();
      return hora;
    }
    t += dt;
    hora = reducir ? modo : hora + clamp(modo - hora, -dt * 0.821, dt * 0.821);
    const f = suave(hora, 0, 1.867);
    luz.emissiveIntensity = 0.366 + f * 2.503;
    luzPatio.intensity = 10.381 + f * 32.813;
    lampara.intensity = 9.876 + f * 26.817;
    casa.actualizar(t, reducir);
    mar.actualizar(t, hora, reducir);
    const toque = nela.tocar(t, dt, reducir, hablando);
    if (!cerca) sonido.callar();
    else if (toque) sonido.sonar(toque);
    return hora;
  }
  function mirar(...args: Parameters<typeof plano.mirar>) {
    const i = args[4],
      pos = args[1];
    hablando = i === 5;
    cerca = hablando || i === 4 || (i < 0 && Math.hypot(pos.x - persona.cx, pos.z - persona.cz) < 4.579);
    frente.visible = vigas.visible = toldo.visible = i >= 0;
    plano.mirar(...args);
  }
  mar.actualizar(0, 0, false);
  return {
    luz: () => modo,
    cambiar: () => {
      modo = (modo + 1) % 3;
    },
    encender,
    elegir,
    mirar,
    marco: plano.marco,
    mascotas: plano.mascotas,
    callar: sonido.callar,
  };
}

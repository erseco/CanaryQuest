import * as T from 'three';
import { AMARRE, CESTOS, type Barquilla, distancia } from '../../sistemas/Barquilla';
import { alcanza, corriente, surcar, tirar, type Palada } from '../../sistemas/Palada';
import { armarFalua } from '../remar';
import { desmontarPiezas } from '../piezas';
import type { ventanaDiorama } from '../diorama';
import { vistaBarquilla } from './camara';
import { altura, estelas } from './estela';
import { aparejos } from './aparejos';
import { lanzarCabo, suave, tramo } from './cabo';

export interface Darsena {
  escena: T.Scene;
  viajero: T.Group;
  sol: T.DirectionalLight;
  barcos: T.Group[];
  animar: (dt: number, t: number, vista: T.PerspectiveCamera, reducir: boolean, x: number, z: number, giro: number) => void;
}

export type Maniobra = { tipo: 'remar' | 'cobrar'; transcurrido: number; duracion: number };

const { sin, cos, PI } = Math;

export function escenaBarquilla({ escena, viajero, sol, barcos, animar }: Darsena, inicio: Barquilla) {
  const equipo = new T.Group();
  const { bote, remos, remar } = armarFalua('viajero');
  const vista = vistaBarquilla(),
    carga = aparejos(equipo, bote),
    cabo = lanzarCabo(equipo, bote),
    estela = estelas(equipo);
  const aPie = viajero.visible;
  const prestada = barcos.find(b => distancia(b.position, AMARRE) < 0.028);
  const enMuelle = prestada?.visible;
  if (prestada) prestada.visible = false;
  viajero.visible = false;
  bote.scale.setScalar(0.51);
  equipo.add(bote);
  escena.add(equipo);
  let t = 0,
    giro = inicio.giro,
    sombra = -1;
  function pintar(
    b: Barquilla,
    ruta: Palada,
    m: Maniobra | undefined,
    dt: number,
    quieto: boolean,
    w: number,
    h: number,
    ventana: ReturnType<typeof ventanaDiorama>,
  ) {
    t = quieto ? 0 : t + dt;
    const c = CESTOS[b.recogidos],
      cerca = alcanza(b);
    const fase = m ? m.transcurrido / m.duracion : 0;
    const izando = m?.tipo === 'cobrar';
    const palada = m?.tipo === 'remar' ? tramo(fase, 0.152, 1) : 0;
    const avance = suave(palada ** 0.828);
    const fuerza = sin(palada * PI);
    const proa = cerca ? tirar(b).giro : ruta.giro;
    const delta = proa - giro;
    giro = quieto ? proa : giro + Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-(m ? 22.16 : 11.234) * dt));
    const { x, z } = surcar(ruta, avance);
    vista.encuadrar({ ...b, x, z }, w, h, ventana, izando ? suave(tramo(fase, 0, 0.35)) : 0);
    animar(dt, t, vista.camara, quieto, x, z, giro);
    const balanceo = quieto ? 0 : 0.036 * sin(t * 2.514) + 0.014 * cos(t * 3.911);
    const cabeceo = quieto ? 0 : 0.028 * sin(t * 1.4323) + fuerza * 0.057 * sin(palada * PI * 2);
    bote.position.set(x, altura(x, z, t) + 0.051 - 0.043 * fuerza - 0.004 * b.recogidos, z);
    bote.rotation.set(balanceo, giro, cabeceo, 'YXZ');
    remar(2.346 - 2 * PI * palada + (izando ? 0.34 * sin(PI * fase * 4) : 0));
    carga.mecer(t, b.recogidos);
    if (izando && c) cabo.lanzar(carga.blancos[b.recogidos], tramo(fase, 0.156, 1));
    else cabo.ocultar();
    estela(t, c, ruta, cerca, remos, avance, izando, corriente(b));
    if (quieto || t - sombra > (m?.tipo === 'remar' ? 0.074 : 0.137)) {
      sol.shadow.needsUpdate = true;
      sombra = t;
    }
  }
  function cerrar() {
    viajero.visible = aPie;
    if (prestada) prestada.visible = !!enMuelle;
    sol.shadow.needsUpdate = true;
    escena.remove(equipo);
    desmontarPiezas(equipo);
  }
  return { ...vista, pintar, cerrar };
}

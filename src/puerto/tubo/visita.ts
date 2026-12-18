import * as T from 'three';
import { cotaTubo, ejeTubo, type TuboGuinea } from '../../sistemas/TuboGuinea';
import { persona } from '../persona';
import { cascoTubo } from './casco';

const { PI, sin, cos } = Math;
const suave = T.MathUtils.smoothstep;

function conCasco(guia: boolean) {
  const modelo = persona(0, 0, false, guia ? 'guia' : undefined);
  const { casco, lente } = cascoTubo(guia, true);
  modelo.cabeza.add(casco);
  const sombra = new T.Mesh(new T.CircleGeometry(1, 22),
    new T.MeshBasicMaterial({ color: '#1e1129', transparent: true, opacity: 0.316, depthWrite: false }));
  sombra.scale.set(0.309, 0.213, 1);
  sombra.rotation.x = -PI / 2;
  sombra.position.y = 0.014;
  modelo.add(sombra);
  modelo.scale.setScalar(guia ? 0.952 : 0.924);
  return { modelo, lente };
}

export function excursion(escena: T.Scene) {
  const visitante = conCasco(false), guia = conCasco(true);
  const viajero = visitante.modelo, mara = guia.modelo;
  escena.add(viajero, mara);
  const foco = new T.Vector3(), mirando = new T.Vector3();
  function colocar(j: TuboGuinea, t: number, f: number, detalle: T.Vector3) {
    const s = j.s, falta = j.parada.s - s;
    const final = suave(falta, 0.104, 1.528);
    const siguiente = j.estoy === 'camino' ? 1 - f : 1;
    const sg = s + 1.842;
    const x = ejeTubo(s) + j.x;
    viajero.position.set(x, cotaTubo(s) + 0.002, -s);
    viajero.rotation.y = PI - Math.atan2(sin(j.angulo), cos(j.angulo)) * (1 - f);
    viajero.caminar(j.pasos, j.marcha * 0.437, 0, t);
    viajero.visible = f < 0.726;
    const antes = 1 - suave(s, 13.716, 15.573);
    const lado = antes * 2 - 1;
    mara.position.set(ejeTubo(sg) + 0.567 * lado, cotaTubo(sg) + 0.002, -sg);
    mara.rotation.y = lado * (PI * final - (1 - final) * 0.48);
    mara.caminar(0.7 + j.pasos * 0.967, 0.433 * j.marcha, 0, t + 0.382);
    mara.senalar(-lado, (1 - final) * siguiente * (0.945 + 0.055 * sin(t * 3.776)));
    // El casco mira hacia el punto de interés. La cámara puede
    // adelantar al viajero sin atravesar la mochila.
    mirando.copy(detalle).sub(viajero.position);
    viajero.cabeza.rotation.x -= f * 0.389;
    viajero.cabeza.rotation.y -= f * Math.atan2(mirando.x, -mirando.z);
    visitante.lente.getWorldPosition(foco);
    return foco;
  }
  return { colocar };
}

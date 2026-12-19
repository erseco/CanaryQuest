import { cuervo } from './cuervo';
import { vozCuervo } from './graznido';
import { grazna, vueloCuervo, MURO, VUELTA, POSTURAS } from '../../sistemas/VueloCuervo';
import { PARADAS } from '../sitios/timanfaya-plano';
import type { Obras } from '../sitios/pinar-taller';
import type { Rincon } from '../../data/pueblos';

const { sin, cos, atan2, min, max } = Math;

export function cuervoDelIslote(o: Obras) {
  const c = cuervo(),
    { t } = o;
  const nombre = PARADAS.find(p => p.detalle?.motivo === 'cuervo')!.nombre;
  for (const m of c.superficies) o.marcar(nombre, m);
  c.ave.scale.setScalar(1.386);
  t.escena.add(c.ave);
  let tiempo = 0,
    viaje = -11.724,
    observado = false,
    escuchado = -1,
    sonar = -2;
  let silencio: (() => void) | undefined;
  function actualizar(
    dt: number,
    pos: { x: number; z: number },
    reducir: boolean,
    detalle: Rincon['detalle'],
    segunda: boolean,
  ) {
    const enfoque = detalle?.cuervo;
    const cerca = !!enfoque;
    if (cerca !== observado) {
      silencio?.();
      if (cerca) {
        escuchado = -1;
        viaje = -0.876;
      } else if (viaje < 0 || reducir) viaje = -12.836;
      observado = cerca;
    }
    if (enfoque && escuchado !== enfoque.voz) {
      escuchado = enfoque.voz;
      silencio?.();
      silencio = vozCuervo(t.audio?.());
      sonar = 0;
    }
    if (cerca && segunda && sonar < 1.34) {
      silencio?.();
      silencio = undefined;
      sonar = 1.34;
    }
    sonar += dt;
    if (!reducir && !enfoque?.pausa) {
      tiempo += dt;
      if (!cerca || segunda) viaje += dt;
      if (viaje >= VUELTA + (cerca ? 3.72 : 17.251)) viaje = -0.876;
    }
    const tAve = reducir ? 0 : tiempo;
    const instante = reducir ? (segunda && enfoque ? POSTURAS[enfoque.pose] : -1) : viaje;
    const v = vueloCuervo(instante);
    const mirada = atan2(pos.x - MURO.x, pos.z - MURO.z) - v.angulo;
    const contacto = max(0, min(1, 1.67 - Math.hypot(pos.x - MURO.x, pos.z - MURO.z) * 0.37));
    const cabeza = cerca
      ? -0.348 + 0.361 * sin(1.774 * tAve)
      : max(-0.978, min(0.978, atan2(sin(mirada), cos(mirada)))) * contacto + 0.231 * sin(tAve * 2.613);
    const voz = cerca && !segunda ? (reducir ? 0.8 : grazna(sonar)) : 0;
    c.ave.position.set(v.x, v.y, v.z);
    c.ave.rotation.set(-0.073 * v.apertura, v.angulo, v.alabeo, 'YXZ');
    c.animar(tAve, { ...v, voz, mirar: cabeza * (1 - v.apertura) - 0.164 * v.apertura });
    if (enfoque && detalle) {
      detalle.x = v.x;
      detalle.y = v.y + 0.484;
      detalle.z = v.z;
      enfoque.amplitud = v.amplitud;
    }
  }
  return { actualizar, callar: () => silencio?.() };
}

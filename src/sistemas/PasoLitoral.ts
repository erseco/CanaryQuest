import type { Partida } from './SaveManager';
import { GOLFO } from '../data/dialogos';
import { PUEBLOS } from '../data/pueblos';
import { transitable, type PuntoPuerto } from '../puerto/paseo';
import { ACCESO_MACETA, entreExtremos, escalaDelPaseo } from '../puerto/sitios/frontera-plano';

/** Continuar puede devolvernos al paseo a pie. El mapa sigue usando la
 * última escala alcanzada y la flecha nunca arranca el camino por sí sola. */
export type PasoLitoral = PuntoPuerto & { destino?: 'hotel' | 'maceta' };
type Visita = Pick<Partida, 'pueblo' | 'islaActual' | 'escala' | 'pasoLitoral'>;

// Junto a la rampa hay otra terraza en las mismas abscisas a la que
// solo se accede desde las piscinas. Allí ya se ha llegado a La Maceta.
function enCamino(x: number, z: number) {
  return entreExtremos(x) && (x >= -62 || z < 7.5);
}
export function continuarPaseo(p: Visita): PasoLitoral | undefined {
  const v = p.pasoLitoral;
  if (
    p.pueblo !== 'frontera' ||
    p.islaActual !== 'el-hierro' ||
    (p.escala !== undefined && p.escala !== ACCESO_MACETA) ||
    !v ||
    typeof v !== 'object' ||
    Array.isArray(v)
  )
    return;
  const { x, z, destino } = v;
  if (!Number.isFinite(x) || !Number.isFinite(z) || !enCamino(x, z) || !transitable(x, z, 'frontera')) return;
  return destino === 'hotel' || destino === 'maceta' ? { x, z, destino } : { x, z };
}

/** Acerca el rótulo de la portada al mirador que está pisando el viajero. */
export function nombrePaso(pos: PuntoPuerto) {
  let nombre = pos.x > 42 ? GOLFO.aPuntas : GOLFO.paseo;
  let distancia = 2.27;
  for (const r of PUEBLOS.frontera.rincones) {
    if (!enCamino(r.x, r.z)) continue;
    const d = Math.hypot(pos.x - r.x, pos.z - r.z);
    if (d >= distancia) continue;
    distancia = d;
    nombre = r.nombre;
  }
  return nombre;
}

/** En marcha solo se escribe cada varios metros. Al detenerse o dejar
 * la pestaña se guarda el punto preciso, sin repetir escrituras en reposo. */
export function recordarPaseo(p: Visita, pos: PuntoPuerto, objetivo: string | undefined, parado: boolean) {
  if (p.pueblo !== 'frontera' || p.islaActual !== 'el-hierro') return false;
  const { x, z } = pos,
    antes = p.pasoLitoral;
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  const escala = escalaDelPaseo(x, p.escala);
  if (!enCamino(x, z)) {
    if (!antes && p.escala === escala) return false;
    delete p.pasoLitoral;
    if (escala) p.escala = escala;
    else delete p.escala;
    return true;
  }
  const destino = objetivo === GOLFO.hotel ? 'hotel' : objetivo === GOLFO.maceta ? 'maceta' : undefined;
  if (antes && antes.destino === destino) {
    if (antes.x === x && antes.z === z) return false;
    if (!parado && Math.hypot(antes.x - x, antes.z - z) < 9) return false;
  }
  if (!transitable(x, z, 'frontera')) return false;
  p.pasoLitoral = destino ? { x, z, destino } : { x, z };
  return true;
}

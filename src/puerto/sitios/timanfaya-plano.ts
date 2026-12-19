import { MURO } from '../../sistemas/VueloCuervo';
import { HILARIO } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';
import type { EstadoMision } from '../../sistemas/SaveManager';

export const COTA = 1.36;
export const INICIO = { x: 4.754, z: 4.193 };
export const COMEDOR = { x: -7.91, z: -4.77, radio: 5.46 };
export const HORNO = { x: 2.66, z: -2.95, radio: 2.816 };
export const TUBO = { x: -3.09, z: 5.8 };
export const GUAGUA = { x: 15.311, z: -2.515 };
export const VIDRIO = { x: -16.61, z: 2.53 };
export const CARTEL = { ...HILARIO.rastro, x: 19.217, z: 1.934 };
export const RAMPA: Suelo = { r: [6.65, 2.394, 11.2, 5.584], y: COTA, y2: 0, eje: 'x' };
export const SUELOS: Suelo[] = [{ r: [-16.047, -3.724, 6.65, 6.787], y: COTA }, RAMPA, { r: [11.2, -0.196, 21.04, 6.787] }];
// Franjas tangentes al comedor y al horno. Se puede rodear el edificio
// por el lado del mar de lava. La barrera separa la explanada de la visita.
function cerramiento({ x, z, radio }: typeof COMEDOR) {
  const bandas: [number, number, number, number][] = [];
  const r = radio + 0.435;
  for (let i = -6; i < 6; i++) {
    const u = (i * r) / 6;
    const v = ((i + 1) * r) / 6;
    const desde = Math.min(Math.abs(u), Math.abs(v));
    bandas.push([x + u, -7, x + v, z + Math.sqrt(r * r - desde * desde)]);
  }
  return bandas;
}
export const VALLAS: [number, number, number, number][] = [
  ...cerramiento(COMEDOR),
  ...cerramiento(HORNO),
  [-6.678, 3.346, 0.362, 7.804],
  [5.65, -4.76, 8.2, 0.482],
  // Los pasamanos se prolongan unos centímetros sobre cada rellano.
  [6.179, 1.65, 6.72, 2.376],
  [6.179, 5.607, 6.72, 6.32],
  [11.168, 1.65, 11.668, 2.376],
  [11.168, 5.607, 11.668, 6.32],
  [18.125, -1.81, 22.663, 1.235],
];
export const MOTIVOS = ['vapor', 'horno', 'cristalera', 'mirador', 'guagua', 'cuervo'] as const;
export type Motivo = (typeof MOTIVOS)[number];
const VISTAS = [
  [-2.526, 2.486, TUBO.x, COTA + 1.903, TUBO.z, 0.628, -0.73],
  [2.67, 1.434, HORNO.x, COTA + 1.596, HORNO.z, 0.542, -0.752],
  [-8.516, 2.408, COMEDOR.x, COTA + 2.031, COMEDOR.z, 0.681, -0.624],
  [-15.472, 2.521, VIDRIO.x, COTA + 1.415, VIDRIO.z, 0, 0.864],
  [12.482, 1.093, GUAGUA.x, 1.764, GUAGUA.z, -0.778, 0.471],
  [2.171, 5.703, MURO.x, MURO.y + 0.364, MURO.z, 1.55, 0.524],
];
export const PARADAS: Rincon[] = HILARIO.paradas.map((r, i) => {
  const [x, z, cx, y, cz, vista, segunda] = VISTAS[i];
  return {
    ...r,
    x,
    z,
    vista,
    poi: MOTIVOS[i] === 'mirador' ? 'crater-timanfaya' : undefined,
    detalle: { tema: 'hilario', motivo: MOTIVOS[i], x: cx, y, z: cz, segunda },
  };
});
export function enElMirador(m?: EstadoMision) {
  return m?.estado === 'completada' ? 'recuerdo' : m?.estado === 'activa' && m.paso === 3 ? 'entrega' : undefined;
}
export function destinoHilario(m?: EstadoMision, nombre?: string) {
  const i = PARADAS.findIndex(r => r.nombre === nombre);
  if (i >= 0) return PARADAS[(i + 1) % PARADAS.length];
  return PARADAS[enElMirador(m) === 'entrega' ? 3 : 0];
}

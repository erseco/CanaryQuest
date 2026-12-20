/** Se guarda la última observación completa, nunca una trayectoria a medias. */
export const VELETA = 'veleta-de-la-pena';
export const VISTAS_GOLFO = 4;
export function marcaCernicalo(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < VISTAS_GOLFO ? n : undefined;
}

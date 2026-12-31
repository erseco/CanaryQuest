import type { Pueblo } from '../data/pueblos';
import { CODIGO, esPueblo } from './Aula';

export function enlaceSala(base: string, pueblo: Pueblo, codigo: string) {
  const url = new URL(base);
  url.search = '';
  url.hash = new URLSearchParams({ join: codigo, pueblo }).toString();
  return url.href;
}

export function leerInvitacion(hash: string) {
  const params = new URLSearchParams(hash.slice(1));
  const codigo = params.get('join')?.toUpperCase();
  const pueblo = params.get('pueblo');
  if (codigo && CODIGO.test(codigo) && esPueblo(pueblo)) return { codigo, pueblo };
}

import type { PasoMision } from '../data/misiones';

/** Solo se sustituye el diálogo de espera. Aceptar el encargo, declarar
 * como testigo y entregar los quesos siguen siendo los mismos tres pasos. */
export function pistaQueso(npc: string, turno: PasoMision | null, completada: boolean) {
  if (npc === 'quesera') {
    if (turno?.tipo === 'llegar') return 'quesera-puerta';
    if (turno?.tipo === 'derrotar') return 'quesera-rastro';
    return;
  }
  if (npc !== 'testigo-dunas') return;
  if (completada) return 'cabrero-fin';
  if (!turno) return 'cabrero-rosa';
  if (turno.tipo === 'llegar') return 'cabrero-falta-puerta';
  if (turno.tipo === 'derrotar') return 'cabrero-rastro';
  if (turno.tipo === 'hablar' && turno.npc !== npc)
    return turno.dialogo === 'quesera-encargo' ? 'cabrero-rosa' : 'cabrero-regreso';
}

/** Maqueta de la quesería. Una vuelta de la pleita y una impresión por cara.
 * Las doce divisiones de la tabla son una ayuda del juego. */
export const CALCO = 'calco-de-pinta';
export const ID_QUESO = 'queso-majorero';
export const VUELTA = 12;
export const PASOS_QUESO = VUELTA + 3;
export type FaseQueso = 'pleita' | 'arriba' | 'vuelta' | 'abajo' | 'listo';

export function avanceQueso(pasos: unknown) {
  return typeof pasos === 'number' && Number.isInteger(pasos) && pasos >= 0 && pasos <= PASOS_QUESO ? pasos : 0;
}

export class Molde {
  pasos: number;
  /** Posición de la muesca de la pinta en una esfera de reloj. */
  hora: number;
  constructor(pasos = 0) {
    this.pasos = avanceQueso(pasos);
    this.hora = this.fase === 'abajo' ? 3 : 8;
  }
  get fase(): FaseQueso {
    if (this.pasos < VUELTA) return 'pleita';
    if (this.pasos === VUELTA) return 'arriba';
    if (this.pasos === VUELTA + 1) return 'vuelta';
    if (this.pasos === VUELTA + 2) return 'abajo';
    return 'listo';
  }
  get alineada() { return this.hora === 0; }
  girar(giros: number) {
    if (!Number.isSafeInteger(giros) || !giros) return;
    if (this.fase === 'pleita') this.pasos = Math.max(0, Math.min(VUELTA, this.pasos + giros));
    else if (this.fase === 'arriba' || this.fase === 'abajo')
      this.hora = (this.hora + giros % VUELTA + VUELTA) % VUELTA;
  }
  prensar() {
    if (!this.alineada || (this.fase !== 'arriba' && this.fase !== 'abajo')) return false;
    this.pasos++;
    return true;
  }
  voltear() {
    if (this.fase !== 'vuelta') return false;
    this.pasos++;
    this.hora = 3;
    return true;
  }
}

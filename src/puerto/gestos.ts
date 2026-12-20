/** Reconoce un único gesto por contacto. El navegador puede soltar la
 * captura de cada dedo por separado, también durante el mismo pellizco. */
type Contacto = Pick<PointerEvent, 'pointerId' | 'clientX' | 'clientY'>;

export class GestosPaseo {
  private dedos = new Map<number, Contacto>();
  private inicial?: Contacto;
  private girando = false;
  private lineas?: readonly string[];
  private pagina?: number;
  private sala?: object;
  private pinza?: { separacion: number; distancia: number };

  private separacion() {
    const [a, b] = this.dedos.values();
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
  }

  tocar(e: Contacto & { isPrimary: boolean }, distancia: number, lineas?: readonly string[], sala?: object) {
    this.lineas = lineas;
    this.pagina = lineas?.length;
    this.sala = sala;
    this.dedos.set(e.pointerId, e);
    if (this.dedos.size === 2) this.pinza = { separacion: this.separacion(), distancia };
    this.inicial = this.dedos.size === 1 && e.isPrimary ? e : undefined;
    this.girando = false;
    return !!this.inicial;
  }

  private desplazado(e: Contacto) {
    const a = this.inicial;
    return !a || a.pointerId !== e.pointerId || Math.hypot(e.clientX - a.clientX, e.clientY - a.clientY) > 5;
  }

  mover(e: Contacto) {
    const antes = this.dedos.get(e.pointerId);
    if (!antes) return;
    this.dedos.set(e.pointerId, e);
    if (this.pinza) return { distancia: this.pinza.distancia * this.pinza.separacion / this.separacion() };
    if (!this.inicial) return;
    if (this.desplazado(e)) this.girando = true;
    if (this.girando) return { giro: e.clientX - antes.clientX };
  }

  soltar(e: Contacto, distancia: number, lineas?: readonly string[], sala?: object) {
    if (!this.dedos.delete(e.pointerId)) return false;
    // Si la ruta abrió una sala o un diálogo bajo el dedo, la nueva
    // vista pertenece al siguiente toque. El pellizco conserva su escala.
    const toque = !this.girando && !this.desplazado(e)
      && this.lineas === lineas && this.pagina === lineas?.length && this.sala === sala;
    this.lineas = this.pagina = this.sala = undefined;
    // Volver a un dedo no inicia un toque ni deja girar la cámara.
    // Si aún quedan dos, sus posiciones actuales fijan la nueva escala.
    this.inicial = undefined;
    this.pinza = this.dedos.size >= 2 ? { separacion: this.separacion(), distancia } : undefined;
    return toque;
  }

  cancelar() {
    this.dedos.clear();
    this.inicial = this.pinza = undefined;
    this.lineas = this.pagina = this.sala = undefined;
    this.girando = false;
  }
}

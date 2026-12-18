export interface PuntoLance { x: number; z: number }
export type FaseLance = 'apuntar' | 'lanzar' | 'esperar' | 'picada' | 'recoger' | 'fuera' | 'suelta' | 'captura';
export const BORDE = { x: 26.42, z: 10.6 };
export const BAJO = { x: 29.63, z: 10.55 };
export const VUELO = 0.72;
export const RADIO = 1.18;
const limitar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Un intento no cambia la partida. Solo al acercar el pez al borde se
 * continúa en la identificación, que ya se guarda en La primera picada. */
export class PescaEspigon {
  fase: FaseLance = 'apuntar';
  mira = { ...BAJO };
  banco = { ...BAJO };
  reloj = 0;
  tension = 0;
  metros = 0;
  private acierto = false;
  private tiempo = 0;
  private largo = 0;

  get ondas() {
    return this.fase === 'esperar' ? Math.min(2, Math.floor(this.reloj / 0.52)) :
      this.fase === 'picada' || this.fase === 'recoger' || this.fase === 'captura' ? 3 : 0;
  }

  get tira() {
    return this.fase === 'recoger' && (this.reloj % 3.64) >= 2.05;
  }

  get cerca() {
    return Math.hypot(this.mira.x - this.banco.x, this.mira.z - this.banco.z) <= RADIO;
  }

  get fraccion() {
    return this.largo ? this.metros / this.largo : 1;
  }

  apuntar(x: number, z: number) {
    if (this.fase !== 'apuntar' || !Number.isFinite(x) || !Number.isFinite(z)) return;
    this.mira.x = limitar(x, 26.98, 31.03);
    this.mira.z = limitar(z, 8.84, 12.35);
  }

  lanzar(asistido = false) {
    if (this.fase !== 'apuntar') return;
    if (asistido) this.apuntar(this.banco.x, this.banco.z);
    this.acierto = this.cerca;
    this.metros = this.largo = Math.hypot(this.mira.x - BORDE.x, this.mira.z - BORDE.z);
    this.cambiar(asistido ? 'picada' : 'lanzar');
  }

  private cambiar(fase: FaseLance) {
    this.fase = fase;
    this.reloj = 0;
  }

  /** En el modo por turnos el reloj avanza solo al actuar, sin precisión ni reflejos. */
  turno(recoger: boolean) {
    if (this.fase === 'apuntar') return this.lanzar(true);
    if (this.fase === 'lanzar' || this.fase === 'esperar') {
      this.cambiar(this.acierto ? 'picada' : 'fuera');
      return;
    }
    // Un solo gesto de aflojar deja terminar la arrancada.
    if (!recoger && this.tira) {
      while (this.tira) this.avanzar(0.01, false);
    } else for (let i = 0; i < 52; i++) this.avanzar(0.01, recoger);
  }

  avanzar(dt: number, recoger: boolean) {
    if (dt <= 0 || !Number.isFinite(dt) || dt > 0.1) return;
    this.tiempo += dt;
    this.reloj += dt;
    switch (this.fase) {
      case 'apuntar':
        this.banco.x = BAJO.x + Math.sin(this.tiempo * 1.3) * 0.54;
        this.banco.z = BAJO.z + Math.sin(this.tiempo * 0.87) * 0.94;
        break;
      case 'lanzar':
        if (this.reloj >= VUELO) this.cambiar(this.acierto ? 'esperar' : 'fuera');
        break;
      case 'esperar':
        if (this.reloj >= 1.56) this.cambiar('picada');
        break;
      case 'picada':
        if (recoger) {
          this.cambiar('recoger');
          this.tension = 0.22;
        }
        break;
      case 'recoger': {
        const tiron = this.tira;
        const cambio = recoger ? (tiron ? 0.79 : 0.255) : (tiron ? -0.38 : -0.6);
        this.tension = limitar(this.tension + cambio * dt, 0, 1);
        // En una arrancada el pez gana algo de hilo. Forzar el carrete
        // apenas lo acerca y puede soltarlo. Parar siempre permite descansar.
        const avance = recoger ? (tiron ? 0.1 : 0.94) : (tiron ? -0.13 : 0);
        this.metros = limitar(this.metros - dt * avance, 0, this.largo);
        if (this.tension >= 1) this.cambiar('suelta');
        else if (this.metros <= 0) this.cambiar('captura');
        break;
      }
    }
  }
}

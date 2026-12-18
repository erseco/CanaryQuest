/** Pista de juguete de la casa de las mudadas. La posición longitudinal
 * es común a la maqueta, los frenos y los cruces con los otros juguetes. */
export const CAMION = 'camion-de-lata';
export type Lado = -1 | 1;
export type Paso =
  | { s: number; tipo: 'cesto' | 'piedra'; lado: Lado }
  | { s: number; tipo: 'cruce' | 'meta'; lado: 0 };
export const META = 94;
export const PISTA: readonly Paso[] = [
  { s: 8.6, tipo: 'cesto', lado: -1 },
  { s: 19.2, tipo: 'cruce', lado: 0 },
  { s: 29, tipo: 'piedra', lado: -1 },
  { s: 38.6, tipo: 'cesto', lado: 1 },
  { s: 49, tipo: 'piedra', lado: -1 },
  { s: 58.2, tipo: 'cruce', lado: 0 },
  { s: 67.7, tipo: 'piedra', lado: 1 },
  { s: 76.8, tipo: 'cesto', lado: -1 },
  { s: 85.4, tipo: 'piedra', lado: 1 },
  { s: META, tipo: 'meta', lado: 0 },
];
export const CESTOS = PISTA.filter(p => p.tipo === 'cesto');
export function contarCestos(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= CESTOS.length ? n : 0;
}

type Estado = 'listo' | 'marcha' | 'frenando' | 'parado' | 'espera' | 'carga' | 'fin';

export class Camion {
  estado: Estado = 'listo';
  s = 0;
  velocidad = 0;
  lateral = 0;
  giro = 0;
  palanca: Lado | 0 = 0;
  carga = 0;
  elevacion = 1;
  silbido = 0;
  cedido = 0;
  indice = 0;
  paradas = 0;
  private pendiente: Lado | 0 = 0;
  private avisado = false;
  private preparado = false;

  tranquilo: boolean;

  constructor(guardado = 0, tranquilo = false) {
    this.tranquilo = tranquilo;
    this.carga = contarCestos(guardado);
    if (this.carga) {
      const paso = CESTOS[this.carga - 1];
      this.indice = PISTA.indexOf(paso) + 1;
      this.s = paso.s;
      this.lateral = this.palanca = paso.lado;
    }
  }

  get paso() { return PISTA[this.indice]; }
  get distancia() { return this.paso.s - this.s; }
  get apartando() { return this.avisado && this.cedido < 1; }
  get ladoCorrecto() { return !this.paso.lado || this.lateral * this.paso.lado >= 0.64; }
  get espera() { return this.estado === 'espera' && !this.apartando && !this.preparado; }

  /** Girar también sirve para dar el primer empujón. */
  girar(lado: Lado) {
    if (this.estado === 'fin') return;
    // Guarda el siguiente giro mientras el eje trasero rebasa la laja.
    this.pendiente = lado;
    this.volante();
    if (this.estado === 'espera') return;
    this.estado = 'marcha';
  }

  private volante() {
    if (!this.pendiente) return;
    const anterior = PISTA[this.indice - 1];
    if (anterior?.tipo === 'piedra' && this.s < anterior.s + 1.48) return;
    // Cambiar a «Sin prisa» en la curva puede exigir confirmar un carril
    // que ya llevamos. Se aplaza únicamente el giro hacia el obstáculo.
    if (this.paso.lado && this.distancia < 2.12 && this.ladoCorrecto && this.pendiente !== this.paso.lado) return;
    this.palanca = this.pendiente;
    this.pendiente = 0;
    this.preparado = this.paso.lado === this.palanca;
  }

  empujar() {
    if (this.estado === 'fin' || this.estado === 'espera') return;
    this.estado = 'marcha';
  }

  frenar() {
    if (this.estado === 'marcha') this.estado = 'frenando';
    else if (this.estado === 'parado' || this.estado === 'frenando') this.empujar();
  }

  pausar() {
    // Si aún se espera una decisión no hay movimiento que interrumpir.
    // Conservar la petición evita contar otro frenazo al recuperar el foco.
    if (this.espera) return;
    if (this.estado === 'marcha' || this.estado === 'frenando' || this.estado === 'espera') {
      this.estado = 'parado';
      this.velocidad = 0;
    }
  }

  bocina() {
    if (this.estado === 'fin') return false;
    this.silbido = 0.466;
    if (this.paso.tipo === 'cruce' && !this.avisado) {
      this.avisado = true;
      return true;
    }
    return false;
  }

  accion() {
    if (this.estado === 'espera' && this.paso.lado) this.girar(this.paso.lado);
    else if (this.estado === 'marcha' || this.estado === 'espera') this.bocina();
    else this.empujar();
  }

  avanzar(dt: number) {
    // Mismo tacto del volante con un refresco irregular o un dedo en pantalla.
    let tiempo = Math.min(0.1, dt);
    while (tiempo > 0) {
      const h = Math.min(tiempo, 1 / 120);
      this.integrar(h);
      tiempo -= h;
    }
  }

  private integrar(dt: number) {
    const { paso } = this;
    this.silbido = Math.max(0, this.silbido - dt);
    this.elevacion = Math.min(1, this.elevacion + dt * (this.tranquilo ? 4.5 : 1.9));
    if (this.avisado) this.cedido = Math.min(1, this.cedido + dt * 1.39);
    this.volante();
    this.giro += (97 * (this.palanca - this.lateral) - 16.4 * this.giro) * dt;
    this.lateral += this.giro * dt;
    if (Math.abs(this.giro) + Math.abs(this.lateral - this.palanca) < 0.001) {
      this.giro = 0;
      this.lateral = this.palanca;
    }
    if (this.estado === 'espera' && ((this.avisado && this.cedido >= 1)
      || (this.preparado && this.ladoCorrecto))) this.estado = 'marcha';
    if (this.estado !== 'marcha' && this.estado !== 'frenando') return;

    const velocidad = this.tranquilo ? 1.95 : 3.78;
    this.velocidad = this.estado === 'frenando'
      ? Math.max(0, this.velocidad - dt * 10.3)
      : Math.min(velocidad, this.velocidad + dt * 5.34);
    if (this.velocidad === 0) {
      this.estado = 'parado';
      return;
    }
    const tope = this.tranquilo ? 4.46 : paso.tipo === 'cruce' ? 2.67 : 2.13;
    const falta = paso.tipo === 'cruce' ? this.cedido < 1
      : !!paso.lado && (!this.ladoCorrecto || this.palanca !== paso.lado || (this.tranquilo && !this.preparado));
    const avance = this.velocidad * dt;
    if (falta && this.distancia <= tope + avance) {
      if (this.estado === 'marcha' && !this.tranquilo && !this.apartando && !this.preparado) this.paradas++;
      this.velocidad = 0;
      this.estado = 'espera';
      return;
    }
    this.s += avance;
    if (this.s < paso.s) return;
    if (paso.tipo === 'cesto' || paso.tipo === 'meta') {
      this.s = paso.s;
      this.velocidad = 0;
      if (paso.tipo === 'meta') {
        this.estado = 'fin';
        return;
      }
      this.elevacion = 0;
      this.carga++;
      this.estado = 'carga';
    }
    this.avisado = this.preparado = false;
    this.cedido = 0;
    this.indice++;
  }
}

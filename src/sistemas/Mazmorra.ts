/** Combate local en el plano XZ. El reloj, los impactos y los avisos no dependen de Three.js. */
const { hypot, cos, sin, atan2, PI, max, min } = Math;
export type Punto = { x: number; z: number };
export const ARMAS = {
  hoja: { alcance: 1.87, dano: 18, espera: .42 },
  pica: { alcance: 3.35, dano: 25, espera: .72 },
  honda: { alcance: 11, dano: 12, espera: .52 },
};
export type Arma = keyof typeof ARMAS;
export const ARMADURA = {
  tenaza: { vida: 60, radio: .49, velocidad: 1.59, dano: 10 },
  ascua: { vida: 42, radio: .43, velocidad: 1.24, dano: 9 },
  ariete: { vida: 96, radio: .62, velocidad: 1.15, dano: 16 },
  guardian: { vida: 540, radio: .93, velocidad: 1.36, dano: 21 },
};
export type Bestia = keyof typeof ARMADURA;
type Ataque = 'mordisco' | 'disparo' | 'carga' | 'golpe' | 'estallido';
export type Enemigo = Punto & {
  tipo: Bestia; vida: number; giro: number; dolor: number; espera: number;
  ataque?: Ataque; aviso: number; duracion: number; impulso: number; turno: number;
};
export type Proyectil = Punto & { aliado: boolean; giro: number; tiempo: number };
export type Efecto = Punto & { tipo: 'impacto' | 'ceniza' | 'onda' | 'esquiva'; edad: number; radio: number };
const CAMARAS: [Bestia, number, number][][] = [
  [['tenaza', -3.2, .5], ['tenaza', 3.1, -.4], ['ascua', -.75, -3]],
  [['ariete', -3.4, -1.6], ['ariete', 3.4, -1.6], ['ascua', -2, -3.5], ['ascua', 2, -3.5], ['tenaza', 0, .1]],
  [['guardian', 0, -2.35]],
];
export const VIDA = 100;
export const RX = 6.35, RZ = 5.26;
export const PUERTA = { x: 0, z: -4.92 };
const RECARGA = 1.38;
const distancia = (a: Punto, b: Punto) => hypot(a.x - b.x, a.z - b.z);
const hacia = (a: Punto, b: Punto) => atan2(b.x - a.x, b.z - a.z);
const avanzar = (p: Punto, giro: number, d: number) => {
  p.x += sin(giro) * d;
  p.z += cos(giro) * d;
};
function limitar(p: Punto, radio: number) {
  const k = max(1, hypot(p.x / (RX - radio), p.z / (RZ - radio)));
  p.x /= k;
  p.z /= k;
}

export class Mazmorra {
  estado: 'inicio' | 'juego' | 'pausa' | 'victoria' | 'derrota' = 'inicio';
  heroe = { x: 0, z: 3.25, giro: PI, vida: VIDA };
  arma: Arma = 'hoja';
  camara = 0;
  enemigos: Enemigo[] = [];
  proyectiles: Proyectil[] = [];
  efectos: Efecto[] = [];
  tiempo = 0;
  pasos = 0;
  andando = false;
  golpe = 0;
  espera = 0;
  herida = 0;
  esquiva = 0;
  recarga = 0;
  destino?: Punto;
  objetivo?: Enemigo;
  private rumbo = 0;
  private accion = 0;

  constructor() { this.poblar(); }

  private poblar() {
    this.enemigos = CAMARAS[this.camara].map(([tipo, x, z], i) => ({
      tipo, x, z, giro: hacia({ x, z }, this.heroe), vida: ARMADURA[tipo].vida, dolor: 0,
      espera: .6 + i * .24, aviso: 0, duracion: 0, impulso: 0, turno: 0,
    }));
  }

  get despejada() { return !this.enemigos.length && this.estado === 'juego'; }
  get jefe() { return this.enemigos.find(e => e.tipo === 'guardian'); }
  get furia() { return !!this.jefe && this.jefe.vida <= ARMADURA.guardian.vida / 2; }

  empezar() {
    if (this.estado === 'inicio' || this.estado === 'pausa') this.estado = 'juego';
  }
  pausar() {
    if (this.estado !== 'juego') return;
    this.estado = 'pausa';
    this.destino = this.objetivo = undefined;
    this.accion = 0;
  }
  elegir(arma: Arma) {
    if (this.arma !== arma) this.golpe = 0;
    this.arma = arma;
  }
  ir(p: Punto) {
    if (this.estado !== 'juego') return;
    this.objetivo = undefined;
    this.destino = { x: p.x, z: p.z };
    limitar(this.destino, .33);
  }
  fijar(e: Enemigo) {
    if (this.estado !== 'juego') return;
    this.objetivo = e;
    this.destino = undefined;
  }
  atacar() {
    if (this.estado === 'juego' && !this.despejada) {
      this.accion = .22;
      this.destino = undefined;
    }
  }
  rodar(x: number, z: number) {
    if (this.estado !== 'juego' || this.recarga > 0) return;
    this.rumbo = x || z ? atan2(x, z) : this.destino ? hacia(this.heroe, this.destino) : this.heroe.giro + PI;
    this.recarga = RECARGA;
    this.esquiva = .28;
    this.destino = this.objetivo = undefined;
    this.efecto(this.heroe, 'esquiva', 1);
  }

  private efecto(p: Punto, tipo: Efecto['tipo'], radio: number) {
    this.efectos.push({ x: p.x, z: p.z, tipo, edad: 0, radio });
  }
  private herir(dano: number) {
    if (this.esquiva > 0 || this.herida > 0) return;
    this.heroe.vida = max(0, this.heroe.vida - dano);
    this.herida = .68;
    if (!this.heroe.vida) this.estado = 'derrota';
  }
  private acertar(e: Enemigo, dano: number) {
    if (e.vida <= 0) return;
    e.vida -= dano;
    e.dolor = .17;
    this.efecto(e, e.vida > 0 ? 'impacto' : 'ceniza', ARMADURA[e.tipo].radio);
  }
  private lanzar(p: Punto, giro: number, aliado: boolean) {
    this.proyectiles.push({ x: p.x, z: p.z, giro, aliado, tiempo: 2.8 });
  }
  private usarArma() {
    const { alcance, espera, dano } = ARMAS[this.arma];
    const h = this.heroe;
    this.golpe = .26;
    this.espera = espera;
    this.accion = 0;
    if (this.arma === 'honda') return this.lanzar(h, h.giro, true);
    for (const e of this.enemigos) {
      const d = distancia(h, e), a = hacia(h, e) - h.giro;
      const r = ARMADURA[e.tipo].radio;
      if (this.arma === 'hoja' ? d <= alcance + r && cos(a) > .18
        : d * cos(a) >= 0 && d * cos(a) <= alcance + r && Math.abs(d * sin(a)) < r + .31) {
        this.acertar(e, dano);
      }
    }
  }

  private mover(dt: number, x: number, z: number, atacar: boolean) {
    const h = this.heroe;
    this.andando = false;
    if (this.esquiva > 0) {
      avanzar(h, this.rumbo, 10.4 * dt);
      limitar(h, .33);
      return;
    }
    if (x || z) this.objetivo = this.destino = undefined;
    if (this.objetivo && !this.enemigos.includes(this.objetivo)) this.objetivo = undefined;
    const golpe = atacar || this.accion > 0 || !!this.objetivo;
    let blanco = this.objetivo;
    if (golpe && !blanco) {
      for (const e of this.enemigos) if (!blanco || distancia(e, h) < distancia(blanco, h)) blanco = e;
    }
    const cerca = blanco && distancia(blanco, h) <= ARMAS[this.arma].alcance + ARMADURA[blanco.tipo].radio - .09;
    const meta = blanco && !cerca ? blanco : this.destino;
    if (this.destino && distancia(h, this.destino) < .09) this.destino = undefined;
    if (x || z || (meta && distancia(h, meta) > .06)) {
      const rumbo = x || z ? atan2(x, z) : hacia(h, meta!);
      const paso = 4.65 * dt;
      avanzar(h, rumbo, paso);
      limitar(h, .33);
      this.pasos += paso * 5.6;
      this.andando = true;
      if (this.golpe <= 0) h.giro = rumbo;
    }
    if (blanco && cerca && this.espera <= 0) {
      h.giro = hacia(h, blanco);
      this.usarArma();
    }
  }

  private enemigo(e: Enemigo, dt: number) {
    const ficha = ARMADURA[e.tipo], h = this.heroe, d = distancia(h, e);
    e.dolor = max(0, e.dolor - dt);
    e.espera -= dt;
    if (e.impulso > 0) {
      avanzar(e, e.giro, dt * 12);
      e.impulso -= dt;
      if (distancia(h, e) < ficha.radio + .42) this.herir(ficha.dano);
    } else if (e.ataque) {
      e.aviso -= dt;
      if (e.aviso <= 0) {
        if (e.ataque === 'disparo') this.lanzar(e, e.giro, false);
        else if (e.ataque === 'carga') e.impulso = .5;
        else if (e.ataque === 'estallido') {
          const n = this.furia ? 12 : 8;
          for (let i = 0; i < n; i++) this.lanzar(e, e.giro + i * 2 * PI / n, false);
        } else {
          const radio = e.ataque === 'golpe' ? 2.9 : 1.52;
          this.efecto(e, 'onda', radio);
          if (d < radio) this.herir(ficha.dano);
        }
        e.ataque = undefined;
        e.espera = e.tipo === 'guardian' && this.furia ? .58 : 1.12;
      }
    } else {
      e.giro = hacia(e, h);
      const jefe = e.tipo === 'guardian';
      const lejos = e.tipo === 'ascua' || e.tipo === 'ariete';
      if (e.espera <= 0 && (lejos || jefe || d < 1.24)) {
        e.ataque = jefe ? (e.turno++ % 2 ? 'estallido' : d < 2.65 ? 'golpe' : 'carga')
          : e.tipo === 'ascua' ? 'disparo' : e.tipo === 'ariete' ? 'carga' : 'mordisco';
        e.duracion = e.aviso = jefe ? (this.furia ? .64 : .93) : .69;
      } else {
        const radio = e.tipo === 'ascua' ? 4.1 : ficha.radio + .36;
        if (d > radio || (e.tipo === 'ascua' && d < 2.8)) avanzar(e, e.giro, (d > radio ? 1 : -1) * ficha.velocidad * dt);
      }
    }
    limitar(e, ficha.radio);
  }

  private volar(p: Proyectil, dt: number) {
    avanzar(p, p.giro, dt * (p.aliado ? 14 : 4.35));
    p.tiempo -= dt;
    if (p.aliado) {
      const e = this.enemigos.find(e => e.vida > 0 && distancia(e, p) < ARMADURA[e.tipo].radio + .17);
      if (e) {
        this.acertar(e, ARMAS.honda.dano);
        return false;
      }
    } else if (distancia(this.heroe, p) < .48) {
      this.herir(10);
      return false;
    }
    return p.tiempo > 0 && hypot(p.x / RX, p.z / RZ) < 1.1;
  }

  actualizar(dt: number, x = 0, z = 0, atacar = false) {
    // Dividir los fotogramas largos evita atravesar al jugador durante una embestida.
    while (this.estado === 'juego' && dt > 0) {
      const paso = min(dt, 1 / 60);
      this.avanzar(paso, x, z, atacar);
      dt -= paso;
    }
  }

  private avanzar(dt: number, x: number, z: number, atacar: boolean) {
    this.tiempo += dt;
    this.herida = max(0, this.herida - dt);
    this.esquiva = max(0, this.esquiva - dt);
    this.recarga = max(0, this.recarga - dt);
    this.espera = max(0, this.espera - dt);
    this.golpe = max(0, this.golpe - dt);
    this.accion = max(0, this.accion - dt);
    this.efectos = this.efectos.filter(f => (f.edad += dt) < .36);
    this.mover(dt, x, z, atacar);
    for (const e of this.enemigos) {
      if (e.vida <= 0) continue;
      this.enemigo(e, dt);
      const espacio = ARMADURA[e.tipo].radio + .29 - distancia(e, this.heroe);
      if (espacio > 0 && e.impulso <= 0 && this.esquiva <= 0) {
        avanzar(e, hacia(this.heroe, e), espacio);
      }
      for (const otro of this.enemigos) {
        if (otro === e) continue;
        const solape = ARMADURA[e.tipo].radio + ARMADURA[otro.tipo].radio - distancia(e, otro);
        if (solape > 0) avanzar(e, hacia(otro, e), solape / 2);
      }
      limitar(e, ARMADURA[e.tipo].radio);
    }
    this.proyectiles = this.proyectiles.filter(p => this.volar(p, dt));
    this.enemigos = this.enemigos.filter(e => e.vida > 0);
    if (this.enemigos.length || this.estado !== 'juego') return;
    this.proyectiles.length = 0;
    if (this.camara === CAMARAS.length - 1) {
      this.estado = 'victoria';
    } else if (distancia(this.heroe, PUERTA) < 1.08) {
      this.camara++;
      this.heroe = { x: 0, z: 3.25, giro: PI, vida: min(VIDA, this.heroe.vida + 30) };
      this.destino = this.objetivo = undefined;
      this.efectos.length = 0;
      this.esquiva = this.recarga = this.golpe = this.espera = this.herida = this.accion = 0;
      this.poblar();
    }
  }
}

import {
  ALCANCE,
  GALERIAS,
  aTiro,
  cabeSol,
  casillaSol,
  claveSol,
  dSol,
  metaSol,
  pistaSol,
  puntoSol,
  recuperarSol,
  rutaSol,
  type HuellaSol,
  type PuntoSol,
} from './Galerias';
const { PI, cos, hypot, min, max } = Math;
type Disco = PuntoSol & { vx: number; vz: number; distancia: number; vuelve: boolean; brasas: number; tocadas: number };
type AvisoSol = 'eco' | 'llama' | 'lejos' | 'bicho' | 'puente' | 'salir' | 'fuego' | 'huye';
export type SonDelSol = 'disco' | 'regreso' | 'brasa' | 'luz' | 'toque' | 'susto' | 'salida' | 'roce';

export class SolDeMadera {
  readonly sala: number;
  readonly datos;
  readonly pos: PuntoSol;
  readonly carbones;
  readonly brillos: number[];
  readonly sonidos: SonDelSol[] = [];
  luces: number;
  t = 0;
  guia: boolean;
  pausa = false;
  salida = false;
  rumbo = { x: 0, z: -1 };
  direccion = { x: 0, z: 0 };
  camino: PuntoSol[] = [];
  disco?: Disco;
  impulso = 0;
  herida = 0;
  aviso?: AvisoSol;
  private resto = 0;

  constructor(estado?: HuellaSol, guia = false) {
    const h = recuperarSol(estado);
    this.sala = h?.sala ?? 0;
    this.datos = GALERIAS[this.sala];
    this.guia = guia;
    this.luces = h?.luces ?? 0;
    this.pos = h ? puntoSol(h.celda) : { ...this.datos.entrada };
    this.carbones = this.datos.carbones.map(c => ({ ...c, pos: { ...c.a }, apagado: 0, rumbo: 0 }));
    this.moverCarbones(0);
    this.brillos = this.datos.campanas.map(() => 0);
    this.mirar(this.listo ? this.datos.salida : this.datos.campanas[this.objetivo()]);
  }
  get jugando() {
    return !this.pausa && !this.salida;
  }
  get listo() {
    return this.luces === metaSol(this.sala);
  }
  get fin() {
    return this.salida && this.sala === GALERIAS.length - 1;
  }
  get proxima() {
    return this.salida && !this.fin ? this.sala + 1 : this.sala;
  }
  get guardado(): HuellaSol {
    return this.proxima !== this.sala
      ? { sala: this.proxima, luces: 0, celda: casillaSol(GALERIAS[this.proxima].entrada) }
      : { sala: this.sala, luces: this.luces, celda: casillaSol(this.pos) };
  }
  get pista() {
    return pistaSol(this.sala, this.luces, this.pos);
  }
  get cantidad() {
    return this.datos.campanas.filter((_, i) => this.activa(i)).length;
  }
  activa(i: number) {
    return !!(this.luces & claveSol(i));
  }
  private mirar(p: PuntoSol) {
    const d = dSol(this.pos, p);
    if (d > 0.001) this.rumbo = { x: (p.x - this.pos.x) / d, z: (p.z - this.pos.z) / d };
  }
  private decir(a: AvisoSol, duracion = 1.366) {
    this.aviso = a;
    this.resto = duracion;
  }
  /** Elegir primero una campana que se pueda tocar con este tiro. */
  objetivo() {
    let id = -1,
      mejor = Infinity;
    this.datos.campanas.forEach((c, i) => {
      if (this.activa(i)) return;
      const d = dSol(this.pos, c);
      const coste = d + (aTiro(this.pos, c) ? 0 : 20);
      if (coste < mejor) {
        mejor = coste;
        id = i;
      }
    });
    return id;
  }
  soltar() {
    this.direccion.x = this.direccion.z = 0;
    this.camino = [];
  }
  mover(x: number, z: number) {
    if (!this.jugando) return;
    const n = Math.max(1, hypot(x, z));
    this.direccion.x = x / n;
    this.direccion.z = z / n;
    if (x || z) this.camino = [];
  }
  ir(p: PuntoSol) {
    if (!this.jugando) return;
    this.soltar();
    this.camino = rutaSol(this.sala, this.luces, this.pos, p);
  }
  ayuda(b = !this.guia) {
    if (!this.jugando) return;
    this.soltar();
    this.guia = b;
    this.aviso = undefined;
    if (!b) this.herida = 0.917;
  }
  detener() {
    this.soltar();
    if (!this.salida) this.pausa = !this.pausa;
  }
  /** El botón de lanzar se convierte en llamada mientras el disco vuela. */
  accion() {
    if (!this.jugando) return;
    if (this.disco) {
      if (!this.guia && !this.disco.vuelve) {
        this.disco.vuelve = true;
        this.sonidos.push('regreso');
      }
      return;
    }
    if (this.guia) {
      const p = this.pista;
      if (!p) return;
      if (p.indice === -1 || p.camino.length) {
        this.ir(p.punto);
        return;
      }
      this.soltar();
      this.lanzar(this.datos.campanas[p.indice]);
      return;
    }
    const i = this.objetivo();
    if (i >= 0 && aTiro(this.pos, this.datos.campanas[i])) this.lanzar(this.datos.campanas[i]);
    else {
      const cerca = this.carbones
        .filter(c => c.apagado <= 0 && dSol(this.pos, c.pos) < ALCANCE)
        .sort((a, b) => dSol(a.pos, this.pos) - dSol(b.pos, this.pos))[0];
      const objetivo = cerca?.pos ?? this.datos.campanas[i];
      if (objetivo) this.lanzar(objetivo);
      else this.ir(this.datos.salida);
    }
  }
  lanzar(p: PuntoSol) {
    if (!this.jugando || this.disco || this.impulso > 0.064) return;
    this.mirar(p);
    this.disco = { ...this.pos, vx: this.rumbo.x, vz: this.rumbo.z, distancia: 0, vuelve: false, brasas: 0, tocadas: 0 };
    this.impulso = 0.338;
    this.sonidos.push('disco');
    const i = this.datos.campanas.findIndex(c => c === p);
    if (i >= 0 && dSol(p, this.pos) > ALCANCE + 0.413) this.decir('lejos');
  }

  private andar(dt: number) {
    const pos = this.pos,
      destino = this.camino[0];
    const d = destino ? dSol(destino, pos) : 0;
    if (destino && d < 0.001) {
      this.camino.shift();
      return;
    }
    const dx = destino ? (destino.x - pos.x) / d : this.direccion.x,
      dz = destino ? (destino.z - pos.z) / d : this.direccion.z;
    if ((!dx && !dz) || this.herida > 1.131) return;
    const paso = dt * 3.813,
      dist = destino ? min(paso, d) : paso;
    const x = pos.x + dx * dist,
      z = pos.z + dz * dist;
    const puede = (x: number, z: number) => cabeSol(this.sala, this.luces, x, z);
    if (puede(x, z)) {
      pos.x = x;
      pos.z = z;
    } else if (puede(x, pos.z)) pos.x = x;
    else if (puede(pos.x, z)) pos.z = z;
    if (destino && d <= paso + 0.00001) this.camino.shift();
    if (this.impulso < 0.05) this.rumbo = { x: dx, z: dz };
  }
  private moverCarbones(dt: number) {
    for (const c of this.carbones) {
      c.apagado = max(0, c.apagado - dt);
      const fase = (this.t / c.periodo + c.fase) * 2 * PI;
      const u = 0.5 - 0.5 * cos(fase);
      c.pos.x = c.a.x + (c.b.x - c.a.x) * u;
      c.pos.z = c.a.z + (c.b.z - c.a.z) * u;
      c.rumbo = Math.atan2(c.b.x - c.a.x, c.b.z - c.a.z) + (Math.sin(fase) < 0 ? PI : 0);
    }
  }
  private girar(dt: number) {
    const d = this.disco;
    if (!d) return;
    if (d.vuelve) {
      const paso = dt * 9.817,
        dist = dSol(this.pos, d);
      if (dist <= paso + 0.126) {
        this.disco = undefined;
        this.sonidos.push('roce');
        return;
      }
      d.x += (paso * (this.pos.x - d.x)) / dist;
      d.z += (paso * (this.pos.z - d.z)) / dist;
    } else {
      const paso = Math.min(ALCANCE - d.distancia, dt * 7.346);
      d.x += d.vx * paso;
      d.z += d.vz * paso;
      d.distancia += paso;
      if (d.distancia >= ALCANCE - 1e-5) {
        d.vuelve = true;
        this.sonidos.push('regreso');
      }
    }
    for (const [i, c] of this.datos.campanas.entries()) {
      if (this.activa(i)) continue;
      const clave = claveSol(i);
      if (c.llama && !(d.brasas & clave) && dSol(c.llama, d) < 0.475) {
        d.brasas |= clave;
        this.sonidos.push('brasa');
        this.decir('fuego', 0.577);
      }
      if (dSol(c, d) > 0.432) continue;
      const nueva = !(d.tocadas & clave);
      d.tocadas |= clave;
      if (c.eco && !d.vuelve) {
        if (nueva) this.decir('eco');
        continue;
      }
      if (c.llama && !(d.brasas & clave)) {
        if (nueva) this.decir('llama');
        continue;
      }
      this.luces |= clave;
      this.brillos[i] = 1;
      this.decir(this.listo ? 'salir' : 'puente');
      this.sonidos.push('luz');
    }
  }
  private encuentro() {
    if (this.guia) return;
    for (const c of this.carbones) {
      if (c.apagado > 0) continue;
      if (this.disco && dSol(c.pos, this.disco) < 0.602) {
        c.apagado = 6.738;
        this.sonidos.push('toque');
        if (!this.aviso) this.decir('bicho', 0.896);
      } else if (this.herida <= 0 && dSol(c.pos, this.pos) < 0.529) {
        c.apagado = 4.609;
        this.herida = 1.347;
        this.sonidos.push('susto');
        this.decir('huye');
        // El golpe desplaza al viajero solo hasta el último apoyo seguro.
        const d = dSol(this.pos, c.pos);
        if (d > 0.001) {
          const x = (this.pos.x - c.pos.x) / d,
            z = (this.pos.z - c.pos.z) / d;
          for (let j = 0; j < 7; j++) {
            const px = this.pos.x + x * 0.092,
              pz = this.pos.z + z * 0.092;
            if (!cabeSol(this.sala, this.luces, px, pz)) break;
            this.pos.x = px;
            this.pos.z = pz;
          }
        }
        const meta = this.camino.at(-1);
        if (meta) this.camino = rutaSol(this.sala, this.luces, this.pos, meta);
      }
    }
  }
  actualizar(segundos: number) {
    if (!this.jugando || !Number.isFinite(segundos) || segundos <= 0) return;
    let resto = min(segundos, 0.317);
    while (resto > 1e-9) {
      const dt = min(resto, 1 / 120);
      resto -= dt;
      this.t += dt;
      this.impulso = max(0, this.impulso - dt);
      this.herida = max(0, this.herida - dt);
      this.resto = max(0, this.resto - dt);
      if (!this.resto) this.aviso = undefined;
      for (let i = 0; i < this.brillos.length; i++) this.brillos[i] = max(0, this.brillos[i] - dt);
      this.andar(dt);
      this.moverCarbones(dt);
      this.girar(dt);
      this.encuentro();
      if (this.listo && dSol(this.pos, this.datos.salida) < 0.395) {
        this.salida = true;
        this.disco = undefined;
        this.soltar();
        this.sonidos.push('salida');
        break;
      }
    }
  }
}

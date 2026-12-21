import type { Inmersion } from './Campana';
import {
  ALTO,
  ANCHO,
  animal,
  corriente,
  corte,
  deslizar,
  distancia,
  giro,
  lectura,
  limite,
  rodear,
  rumbo,
  suave,
  type Agua,
} from './Crestas';

const { min, max, cos, sin, hypot, abs } = Math;
export type VozRizo =
  | 'sonda'
  | 'turbina'
  | 'amarre'
  | 'murion'
  | 'subida'
  | 'banco'
  | 'mancha'
  | 'cola'
  | 'mero'
  | 'campana'
  | 'roca'
  | 'rumor';
const TOLERANCIA = 0.712;
export class ElBajon {
  zona = 0;
  paso = 0;
  ecos = 0;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  angulo = 0;
  rumboDeseado = 0;
  tiempo = 0;
  marca = -10;
  pulso = -10;
  oleada = -10;
  roce = -10;
  fallo = -10;
  version = 0;
  pausa = false;
  guia = false;
  reducido = false;
  sonidos: VozRizo[] = [];
  destino?: Agua;
  private mano = { x: 0, y: 0 };
  private arranque?: { p: Agua; desde: number; duracion: number };
  private atracando?: { p: Agua; desde: number; duracion: number };
  private quietud = true;
  private escalas: Agua[] = [];

  constructor(memoria?: Inmersion, reducido = false) {
    this.zona = memoria?.zona ?? 0;
    this.paso = memoria?.paso ?? 0;
    this.ecos = memoria?.ecos ?? 0;
    this.reducido = this.guia = reducido;
    this.colocar();
  }
  get camino() {
    return corte(this.zona).ruta;
  }
  get amarrado() {
    return this.paso === this.camino.length - 1;
  }
  get siguiente() {
    return this.camino[min(this.paso + 1, this.camino.length - 1)];
  }
  get muelle() {
    return this.camino.at(-1)!;
  }
  get hallazgo() {
    return this.ecos > this.zona;
  }
  get final() {
    return this.zona === 2 && this.hallazgo;
  }
  get faltan() {
    return this.camino.length - 2 - this.paso;
  }
  get enViaje() {
    return !!(this.arranque || this.atracando);
  }
  get ocupado() {
    return (
      this.enViaje ||
      (!this.reducido &&
        this.amarrado &&
        this.tiempo - this.marca < (this.ecos ? (this.zona === 1 ? 1.7 : 1.174) : 0.326))
    );
  }
  get aviso() {
    if (this.amarrado) return this.tiempo - this.fallo < 1.462 ? 'fallo' : undefined;
    if (this.tiempo - this.pulso < 2.323) return 'rumbo';
    return this.tiempo - this.roce < 1.743 ? 'roce' : undefined;
  }
  get quieto() {
    return this.reducido || this.guia;
  }
  get registro(): Inmersion | undefined {
    if (this.final || (!this.zona && !this.paso)) return undefined;
    return { zona: this.zona, paso: this.paso, ecos: this.ecos };
  }
  get nadador() {
    return animal(this.zona, this.ecos, this.quieto ? 0 : this.tiempo, this.tiempo - this.marca, this.quieto);
  }
  get objetivo() {
    return lectura(this.zona, this.ecos, this.nadador);
  }
  get error() {
    return giro(this.angulo, rumbo(this.muelle, this.objetivo));
  }
  get centrado() {
    return (
      this.amarrado &&
      !this.hallazgo &&
      !this.ocupado &&
      abs(this.error) < 0.172 + 0.278 / max(1.165, distancia(this.muelle, this.objetivo))
    );
  }
  get activo() {
    return (
      this.destino !== undefined ||
      this.enViaje ||
      this.mano.x !== 0 ||
      this.mano.y !== 0 ||
      hypot(this.vx, this.vy) > 0.006
    );
  }
  private colocar() {
    this.parar();
    const { x, y } = this.camino[this.paso];
    this.x = x;
    this.y = y;
    this.angulo = this.rumboDeseado = this.amarrado ? corte(this.zona).envio : rumbo(this, this.siguiente);
    this.quietud = true;
    this.fallo = this.marca = this.pulso = this.oleada = this.roce = this.tiempo - 10;
  }
  private parar() {
    this.escalas.length = 0;
    this.arranque = this.atracando = this.destino = undefined;
    this.vx = this.vy = this.mano.x = this.mano.y = 0;
  }
  pausar() {
    this.pausa = !this.pausa;
    this.mano.x = this.mano.y = 0;
    this.sonidos.length = 0;
  }
  reducir(activo: boolean) {
    if (this.reducido === activo) return;
    this.reducido = activo;
    if (activo) this.guia = true;
    this.colocar();
  }
  alternar() {
    if (this.pausa || this.hallazgo) return;
    this.guia = !this.guia;
    this.parar();
    this.quietud = true;
    if (this.amarrado && this.quieto) this.apuntar(this.objetivo);
  }
  volver() {
    if (this.pausa || this.hallazgo) return;
    this.colocar();
    this.sonidos.push('rumor');
  }
  private alcanzar() {
    const mando = { ...this.mano };
    this.paso++;
    this.pulso = this.roce = this.tiempo - 10;
    this.version++;
    this.marca = this.tiempo;
    this.parar();
    const { x, y } = this.camino[this.paso];
    this.x = x;
    this.y = y;
    this.quietud = true;
    if (this.amarrado) {
      this.angulo = this.rumboDeseado = corte(this.zona).envio;
      this.sonidos.push('amarre');
    } else {
      this.oleada = this.tiempo;
      this.mover(mando.x, mando.y);
      this.sonidos.push('turbina');
    }
  }
  private acercar() {
    const duracion = this.amarrado ? 0 : 0.257;
    if (this.reducido || distancia(this, this.siguiente) < 0.026) {
      this.alcanzar();
      return;
    }
    const mando = { ...this.mano };
    this.parar();
    this.mano = mando;
    this.atracando = { p: { x: this.x, y: this.y }, desde: this.tiempo, duracion };
  }
  private seguir() {
    this.parar();
    if (this.reducido || distancia(this, this.siguiente) < 0.026) {
      this.alcanzar();
      return;
    }
    this.escalas = rodear(this.zona, this, this.siguiente);
    this.tramo();
  }
  private tramo() {
    this.arranque = {
      p: { x: this.x, y: this.y },
      desde: this.tiempo,
      duracion: max(0.048, distancia(this, this.escalas[0] ?? this.siguiente) / 2.785),
    };
  }
  private apuntar(p: Agua) {
    if (distancia(p, this) < 0.113) return;
    this.angulo = this.rumboDeseado = rumbo(this, p);
  }
  mover(x: number, y: number) {
    if (this.pausa || this.hallazgo || !Number.isFinite(x + y)) return;
    if (this.enViaje) {
      if (!this.quieto) this.mano = { x, y };
      return;
    }
    if (this.quieto) {
      this.mano.x = this.mano.y = 0;
      if (!x && !y) return;
      if (this.amarrado) {
        this.angulo += 0.142 * (-x || y);
        this.rumboDeseado = this.angulo;
      } else if (this.reducido) {
        const k = 0.438 / hypot(x, y);
        this.x += x * k;
        this.y += y * k;
        this.angulo = this.rumboDeseado = Math.atan2(y, x);
        deslizar(this.zona, this);
        if (distancia(this, this.siguiente) < TOLERANCIA) this.alcanzar();
      } else {
        this.ir({ x: this.x + x * 0.725, y: this.y + y * 0.725 });
      }
      return;
    }
    this.mano = { x, y };
    if (x || y) {
      this.destino = undefined;
      this.quietud = false;
    }
  }
  ir(p: Agua) {
    if (this.pausa || this.hallazgo || this.enViaje || !Number.isFinite(p.x + p.y)) return;
    this.mano.x = this.mano.y = 0;
    if (this.amarrado) {
      this.apuntar(p);
      return;
    }
    const cerca = distancia(p, this.siguiente);
    if (this.guia && cerca < 1.173) {
      this.seguir();
      return;
    }
    this.destino = cerca < 0.83 ? this.siguiente : { x: limite(p.x, -ANCHO, ANCHO), y: limite(p.y, -ALTO, ALTO) };
    this.quietud = false;
    if (this.reducido) {
      const q = this.destino,
        n = Math.ceil(distancia(this, q) / 0.108);
      for (let i = 0; i < n && !this.amarrado; i++) {
        const a = rumbo(this, q);
        this.angulo = this.rumboDeseado = a;
        const paso = min(0.108, distancia(q, this));
        this.x += paso * cos(a);
        this.y += paso * sin(a);
        deslizar(this.zona, this);
        if (distancia(this, this.siguiente) < TOLERANCIA) {
          this.alcanzar();
          break;
        }
      }
      this.destino = undefined;
    }
  }
  accion() {
    if (this.pausa || this.ocupado || this.final) return;
    if (this.hallazgo) {
      this.zona++;
      this.ecos = this.paso = 0;
      this.version++;
      this.colocar();
      this.sonidos.push('rumor');
      return;
    }
    if (!this.amarrado) {
      if (this.guia) {
        this.seguir();
        return;
      }
      if (this.tiempo - this.pulso >= 0.424) {
        this.pulso = this.tiempo;
        this.sonidos.push('sonda');
      }
      return;
    }
    if (this.guia && !this.centrado) {
      this.apuntar(this.objetivo);
      this.sonidos.push('sonda');
      return;
    }
    this.pulso = this.tiempo;
    if (!this.centrado) {
      this.fallo = this.tiempo;
      this.sonidos.push('sonda');
      return;
    }
    this.ecos++;
    this.version++;
    this.marca = this.tiempo;
    this.fallo = this.tiempo - 10;
    this.mano.x = this.mano.y = 0;
    this.sonidos.push(
      this.zona === 0
        ? 'murion'
        : this.zona === 1
          ? this.hallazgo
            ? 'banco'
            : 'subida'
          : this.ecos === 1
            ? 'mancha'
            : this.ecos === 2
              ? 'cola'
              : 'mero',
    );
  }
  private pilotar(dt: number) {
    const paso = this.atracando ?? this.arranque;
    if (paso) {
      const u = limite((this.tiempo - paso.desde) / paso.duracion, 0, 1),
        v = suave(u);
      const destino = this.escalas[0] ?? this.siguiente;
      this.x = paso.p.x + (destino.x - paso.p.x) * v;
      this.y = paso.p.y + (destino.y - paso.p.y) * v;
      deslizar(this.zona, this);
      this.rumboDeseado = rumbo(paso.p, destino);
      this.angulo += giro(this.angulo, this.rumboDeseado) * (1 - Math.exp(-dt * 12.7));
      if (u >= 1) {
        if (this.escalas.shift()) this.tramo();
        else this.alcanzar();
      }
      return;
    }
    if (this.amarrado) {
      if (!this.ocupado) {
        const d = -this.mano.x || this.mano.y;
        if (d) this.angulo += d * dt * 1.639;
        this.angulo = this.rumboDeseado = giro(0, this.angulo);
      }
      return;
    }
    if (this.quietud) return;
    const agua = this.quieto ? { x: 0, y: 0 } : corriente(this.zona, this.x, this.y, this.tiempo);
    let dx = this.mano.x,
      dy = this.mano.y,
      vel = 3.12;
    if (this.destino) {
      dx = this.destino.x - this.x;
      dy = this.destino.y - this.y;
      vel = min(vel, hypot(dx, dy) * 6.12);
    }
    const n = hypot(dx, dy);
    const f = 1 - Math.exp(-dt * (this.destino ? 13.348 : n ? 9.816 : 6.25));
    const golpe = max(0, 1 - (this.tiempo - this.oleada) / 1.851);
    const impulso = (vel + golpe * 0.837 * min(1, vel)) / (n || 1);
    this.vx += (dx * impulso + agua.x - this.vx) * f;
    this.vy += (dy * impulso + agua.y - this.vy) * f;
    if (n > 0.123) this.rumboDeseado = Math.atan2(dy, dx);
    this.angulo += giro(this.angulo, this.rumboDeseado) * f;
    const a = this.x,
      b = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (deslizar(this.zona, this)) {
      this.vx = (this.x - a) / dt;
      this.vy = (this.y - b) / dt;
      if (n > 0.376 && this.tiempo - this.roce > 1.82) {
        this.roce = this.tiempo;
        this.sonidos.push('roca');
      }
      if (this.destino && hypot(this.vx, this.vy) < 0.155) this.destino = undefined;
    }
    if (distancia(this, this.siguiente) < TOLERANCIA) {
      this.acercar();
      return;
    }
    if (this.destino && distancia(this, this.destino) < 0.113) {
      this.destino = undefined;
      if (this.quieto) {
        this.quietud = true;
        this.vx = this.vy = 0;
      }
    }
  }
  avanzar(dt: number) {
    if (this.pausa || !Number.isFinite(dt) || dt <= 0) return;
    const delta = min(0.12, dt);
    if (this.reducido && !this.activo && !this.ocupado) {
      this.tiempo += delta;
      return;
    }
    const n = Math.ceil(delta * 120),
      paso = delta / n;
    for (let i = 0; i < n; i++) {
      this.tiempo += paso;
      if (!this.hallazgo) this.pilotar(paso);
    }
  }
}

import { RELIEVES, leerRelieve } from './VentanaDeLava';

export type Celda = { x: number; z: number };
export const RUMBOS = [
  { x: 1, z: 0 },
  { x: 0, z: -1 },
  { x: -1, z: 0 },
  { x: 0, z: 1 },
];
export function distancia(a: Celda, b: Celda) {
  return Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
}
const vecina = (p: Celda, d: Celda) => ({ x: p.x + d.x, z: p.z + d.z });
const lado = (a: Celda, b: Celda) => ({ x: Math.sign(b.x - a.x), z: Math.sign(b.z - a.z) });
const clave = ({ x, z }: Celda) => x + 7 * z;

// El sol entra por la izquierda. Los charcos (~) se saltan desde el
// borde. Cada espejo alterna las dos diagonales, la cara es doble.
function charco(sol: number, concha: number, suelo: string[]) {
  const espejos: Celda[] = [];
  let inicial = 0,
    inicio = { x: 0, z: 0 };
  suelo.forEach((fila, z) =>
    [...fila].forEach((c, x) => {
      if (c === '@') inicio = { x, z };
      if (c !== '/' && c !== '\\') return;
      if (c === '/') inicial |= 1 << espejos.length;
      espejos.push({ x, z });
    }),
  );
  return { sol, concha, suelo, espejos, inicial, inicio };
}
export const CHARCOS = [
  charco(2, 4, ['~~...~~', '~.....~', '....\\.~', '~.....~', '~~.@..~']),
  charco(3, 5, ['~..~..~', '.\\.~.\\.', '...~...', '.\\.~..~', '~@.~.~~']),
  charco(1, 3, ['...~...', './~/~/.', '..~.~..', './.~.\\.', '..@~...']),
];
export type Charco = (typeof CHARCOS)[number];

export function suelo(c: Charco, p: Celda) {
  return c.suelo[p.z]?.[p.x];
}
export function roca(c: Charco, p: Celda) {
  const b = suelo(c, p);
  return b === '.' || b === '@';
}
export function paso(c: Charco, p: Celda, d: Celda) {
  let destino = vecina(p, d);
  if (suelo(c, destino) === '~') destino = vecina(destino, d);
  if (roca(c, destino)) return destino;
}

/** Direcciones y giros reales de la luz. Con dos diagonales el rayo
 * sale o vuelve a un tramo ya visitado. No depende del orden de juego. */
export function trazar(c: Charco, estado: number) {
  let dx = 1,
    dz = 0,
    x = -1,
    z = c.sol;
  const puntos: Celda[] = [{ x, z }],
    espejos: number[] = [],
    rebotes: number[] = [];
  const vistos = new Set<number>();
  while (true) {
    x += dx;
    z += dz;
    puntos.push({ x, z });
    if (!c.suelo[z]?.[x]) break;
    const i = c.espejos.findIndex(p => p.x === x && p.z === z);
    if (i < 0) continue;
    const r = i * 4 + (dx === 1 ? 0 : dx === -1 ? 1 : dz === 1 ? 2 : 3);
    if (vistos.has(r)) break;
    vistos.add(r);
    espejos.push(i);
    rebotes.push(puntos.length - 1);
    const sentido = estado & (1 << i) ? -1 : 1;
    [dx, dz] = [dz * sentido, dx * sentido];
  }
  return { puntos, espejos, rebotes, llega: z === -1 && x === c.concha };
}

export function pasos(c: Charco, desde: Celda, llegada: (p: Celda) => boolean) {
  const pendientes = [{ p: desde, ruta: [] as Celda[] }],
    vistos = new Set([clave(desde)]);
  for (const { p, ruta } of pendientes) {
    if (llegada(p)) return ruta;
    for (const d of RUMBOS) {
      const b = paso(c, p, d);
      if (!b || vistos.has(clave(b))) continue;
      pendientes.push({ p: b, ruta: [...ruta, b] });
      vistos.add(clave(b));
    }
  }
}

function orientar(c: Charco, estado: number) {
  const r = trazar(c, estado);
  const soluciones: number[] = [];
  for (let i = 0; i < 1 << c.espejos.length; i++) if (trazar(c, i).llega) soluciones.push(i);
  let falta = -1,
    coste = Infinity;
  for (const s of soluciones) {
    const giros = r.espejos.filter(i => ((s ^ estado) & (1 << i)) !== 0);
    const n = c.espejos.filter((_, i) => ((s ^ estado) & (1 << i)) !== 0).length;
    if (n < coste) {
      falta = giros[0] ?? -1;
      coste = n;
    }
  }
  return { ...r, falta };
}

function sombraEn(p: Celda, r: ReturnType<typeof trazar>) {
  return r.puntos.findIndex(b => b.x === p.x && b.z === p.z);
}
export type TonoRayo = 'paso' | 'salto' | 'salpicar' | 'metal' | 'luz' | 'sombra' | 'concha' | 'ventana';
export const GIRO = 0.235;

/** Los giros cambian la trayectoria. El viajero puede interrumpirla
 * incluso después del último giro. En el aire la luz pasa por debajo. */
export class RayoDeLaCaleta {
  nivel: number;
  etapa: 'jugar' | 'relieve' | 'ventana' = 'jugar';
  pausa = false;
  guia = false;
  t = 0;
  reducido: boolean;
  estado = 0;
  pos: Celda = { x: 0, z: 0 };
  cara: Celda = { x: 0, z: -1 };
  ruta: Celda[] = [];
  private alLlegar?: { i: number; rotar: boolean };
  private sostenida?: Celda;
  private siguiente?: Celda;
  private andando?: { a: Celda; b: Celda; largo: number; u: number };
  private turno = -1;
  giro = 0;
  fase = 0;
  pulso = 0;
  resonancia = 0;
  angulo = Math.PI;
  aterrizaje = 0;
  ultimaLaja: Celda = this.pos;
  enfoque = 0;
  lampara = 0;
  fecha = 0;
  destino = 0;
  get momento() {
    return Math.round(this.fecha);
  }
  alumbrar(u: number) {
    if (!this.pausa && this.etapa === 'relieve') this.lampara = Math.max(-1.834, Math.min(1.834, u));
  }
  epoca(u: number, directo = false) {
    if (this.pausa || this.etapa !== 'ventana' || !Number.isFinite(u)) return;
    const destino = Math.min(2, Math.max(0, u));
    if (Math.round(destino) !== Math.round(this.destino)) this.notas.push('luz');
    this.destino = destino;
    if (directo || this.reducido) this.fecha = destino;
  }
  cambiar(s: number) {
    this.epoca(Math.round(this.destino) + s);
  }
  sombra = -1;
  luz: ReturnType<typeof orientar>;
  notas: TonoRayo[] = [];
  constructor(desde?: number, reducido = false, premio = false) {
    this.nivel = leerRelieve(desde) ?? 0;
    this.reducido = reducido;
    this.luz = orientar(this.charco, this.charco.inicial);
    this.repetir();
    if (premio) this.etapa = 'ventana';
  }
  get charco() {
    return CHARCOS[this.nivel];
  }
  get tipo() {
    return RELIEVES[this.nivel];
  }
  get jugando() {
    return this.etapa === 'jugar';
  }
  get completo() {
    return this.nivel === CHARCOS.length - 1 && !this.jugando;
  }
  get enMarcha() {
    return !!this.andando || this.ruta.length > 0;
  }
  get ocupado() {
    return this.enMarcha || this.giro > 0;
  }
  private get finDelRayo() {
    return this.sombra < 0 ? this.luz.puntos.length - 1 : this.sombra;
  }
  get enReposo() {
    if (this.pausa) return true;
    if (!this.reducido) return false;
    if (!this.jugando) return this.etapa === 'relieve' || this.fecha === this.destino;
    if (this.ocupado || this.resuelto || this.aterrizaje > 0 || this.pulso !== this.finDelRayo) return false;
    // Al detenernos, la última orden todavía puede orientar al viajero.
    return Math.abs(Math.sin(this.angulo) - this.cara.x) + Math.abs(Math.cos(this.angulo) - this.cara.z) < 1e-5;
  }
  get girando() {
    return this.turno;
  }
  get salto() {
    return this.andando?.largo === 2 ? this.andando.u : 0;
  }
  get siguientePiedra() {
    return this.andando?.b;
  }
  get viajero() {
    const m = this.andando;
    if (!m) return this.pos;
    return { x: m.a.x + (m.b.x - m.a.x) * m.u, z: m.a.z + (m.b.z - m.a.z) * m.u };
  }
  get cercano() {
    const delante = vecina(this.pos, this.cara);
    const a = this.charco.espejos.findIndex(p => distancia(p, delante) === 0);
    if (a >= 0) return a;
    const cerca = (i: number) => distancia(this.pos, this.charco.espejos[i]) === 1;
    return this.luz.espejos.find(cerca) ?? this.charco.espejos.findIndex((_, i) => cerca(i));
  }
  get apartado() {
    return this.luz.llega && this.sombra >= 0;
  }
  get resuelto() {
    return this.luz.llega && this.sombra < 0;
  }
  get objetivo() {
    if (!this.jugando || this.resuelto) return -1;
    if (this.apartado) return -1;
    return !this.guia && this.cercano >= 0 ? this.cercano : this.luz.falta;
  }
  get plan() {
    if (this.resuelto || !this.jugando) return [];
    const libre = (p: Celda) => sombraEn(p, this.luz) < 0;
    const b = this.charco.espejos[this.luz.falta];
    return pasos(this.charco, this.pos, b ? p => distancia(p, b) === 1 : libre) ?? [];
  }
  soltar() {
    this.sostenida = this.siguiente = undefined;
  }
  pausar() {
    this.soltar();
    this.pausa = !this.pausa;
  }
  ayudar() {
    if (this.pausa || !this.jugando) return;
    this.guia = !this.guia;
    this.soltar();
  }
  repetir() {
    this.soltar();
    this.etapa = 'jugar';
    this.pausa = false;
    this.estado = this.charco.inicial;
    this.pos = this.charco.inicio;
    this.cara = { x: 0, z: -1 };
    this.turno = -1;
    this.alLlegar = undefined;
    this.andando = undefined;
    this.ruta = [];
    this.pulso = this.fase = this.giro = this.enfoque = this.aterrizaje = this.resonancia = 0;
    this.angulo = Math.PI;
    this.luz = orientar(this.charco, this.estado);
    this.sombra = sombraEn(this.pos, this.luz);
    this.notas.length = 0;
  }
  private iniciar(b: Celda) {
    const largo = distancia(this.pos, b);
    this.andando = { a: this.pos, b, largo, u: 0 };
    this.cara = lado(this.pos, b);
    if (largo === 2) this.notas.push('salto');
  }
  private adelante(d: Celda) {
    this.cara = d;
    const b = paso(this.charco, this.pos, d);
    if (b) this.iniciar(b);
  }
  andar(d?: Celda) {
    if (!d) {
      this.sostenida = undefined;
      return;
    }
    if (!this.jugando || this.pausa) return;
    this.ruta = [];
    this.alLlegar = undefined;
    this.sostenida = d;
    if (this.ocupado) this.siguiente = d;
    else this.adelante(d);
  }
  private girar(i: number) {
    const a = this.charco.espejos[i];
    if (!a || distancia(a, this.pos) !== 1) return;
    this.cara = lado(this.pos, a);
    this.giro = GIRO;
    this.turno = i;
    this.notas.push('metal');
    const iLuz = this.luz.espejos.indexOf(i);
    if (iLuz !== -1) this.pulso = Math.min(this.pulso, this.luz.rebotes[iLuz]);
    this.resonancia = 0;
  }
  private seguir() {
    if (this.andando || this.giro) return;
    const b = this.ruta.shift();
    if (b) this.iniciar(b);
    else if (this.alLlegar) {
      const { i, rotar } = this.alLlegar;
      if (rotar) this.girar(i);
      else this.cara = lado(this.pos, this.charco.espejos[i]);
      this.alLlegar = undefined;
    } else if (this.siguiente || this.sostenida) {
      this.adelante((this.siguiente ?? this.sostenida)!);
      this.siguiente = undefined;
    }
  }
  private ir(llegada: (p: Celda) => boolean, accion?: { i: number; rotar: boolean }) {
    const tramo = pasos(this.charco, this.andando?.b ?? this.pos, llegada);
    if (!tramo) return;
    this.soltar();
    this.ruta = tramo;
    this.alLlegar = accion;
    this.seguir();
  }
  tocarEspejo(i: number, rotar = true) {
    if (!this.jugando || this.pausa || this.giro > 0) return;
    const b = this.charco.espejos[i];
    if (!b) return;
    this.ir(p => distancia(p, b) === 1, { i, rotar });
  }
  tocar(p: Celda) {
    if (!this.jugando || this.pausa || this.giro > 0) return;
    const i = this.charco.espejos.findIndex(a => distancia(a, p) === 0);
    if (i >= 0) {
      this.tocarEspejo(i);
      return;
    }
    if (this.apartado && distancia(this.pos, p) === 0) {
      this.apartar();
      return;
    }
    if (suelo(this.charco, p) === '~' && distancia(this.pos, p) === 1) p = vecina(p, lado(this.pos, p));
    if (roca(this.charco, p)) this.ir(b => distancia(p, b) === 0);
  }
  private apartar() {
    this.ir(p => sombraEn(p, this.luz) < 0);
  }
  accion() {
    if (this.pausa || this.ocupado) return;
    if (this.etapa === 'ventana') {
      this.epoca((Math.round(this.destino) + 1) % 3);
      return;
    }
    if (this.etapa === 'relieve') {
      if (this.completo) {
        this.etapa = 'ventana';
        this.notas.push('ventana');
      } else {
        this.nivel++;
        this.repetir();
      }
      return;
    }
    if (!this.jugando || this.resuelto) return;
    if (this.apartado) this.apartar();
    else if (this.objetivo >= 0) this.tocarEspejo(this.objetivo, this.guia || this.objetivo === this.cercano);
  }

  private avanzar(dt: number) {
    this.t += dt;
    if (!this.jugando) {
      this.enfoque += dt;
      if (this.etapa === 'ventana') {
        const d = this.destino - this.fecha;
        this.fecha += this.reducido ? d : Math.sign(d) * Math.min(Math.abs(d), dt * 0.636);
      }
      return;
    }
    const delta = Math.atan2(this.cara.x, this.cara.z) - this.angulo;
    this.angulo += Math.atan2(Math.sin(delta), Math.cos(delta)) * (this.reducido ? 1 : 1 - Math.exp(-dt * 24));
    if (this.giro > 0) {
      this.giro = Math.max(0, this.giro - dt);
      if (this.giro > 0) return;
      this.estado ^= 1 << this.turno;
      this.luz = orientar(this.charco, this.estado);
      this.turno = -1;
      this.notas.push('luz');
      this.seguir();
    }
    const m = this.andando;
    this.aterrizaje = Math.max(0, this.aterrizaje - dt);
    if (m) {
      const u = m.u;
      m.u = Math.min(1, m.u + dt / (m.largo === 2 ? 0.391 : 0.204));
      this.fase += Math.PI * 2 * (m.u - u);
      if (m.u >= 1) {
        this.pos = m.b;
        this.andando = undefined;
        this.notas.push(m.largo === 2 ? 'salpicar' : 'paso');
        if (m.largo === 2) {
          this.aterrizaje = 0.364;
          this.ultimaLaja = m.b;
        }
        this.seguir();
      }
    }
    const p = this.viajero;
    const b = { x: Math.round(p.x), z: Math.round(p.z) };
    const sombra = distancia(p, b) < 0.31 && Math.sin(this.salto * Math.PI) < 0.58 ? sombraEn(b, this.luz) : -1;
    if (sombra >= 0 && this.sombra < 0 && this.luz.llega && !this.ruta.length) this.notas.push('sombra');
    this.sombra = sombra;
    const fin = this.finDelRayo;
    const anterior = this.pulso;
    this.pulso = Math.min(fin, this.pulso + dt * 13);
    if (this.luz.rebotes.some(p => anterior < p && this.pulso >= p)) this.notas.push('luz');
    if (this.pulso < fin || !this.resuelto || this.ocupado) {
      this.resonancia = 0;
      return;
    }
    this.resonancia += dt;
    if (this.resonancia < 0.42) return;
    this.soltar();
    this.etapa = 'relieve';
    this.enfoque = 0;
    this.lampara = 0;
    this.notas.push('concha');
  }
  actualizar(dt: number) {
    if (this.pausa || !Number.isFinite(dt) || dt <= 0) return;
    const s = Math.min(0.25, dt);
    const n = Math.ceil(s * 90);
    for (let i = 0; i < n; i++) this.avanzar(s / n);
  }
}

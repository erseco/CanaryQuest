/** Maqueta de la señal de Orchilla. El disco da una vuelta en veinte
 * segundos. Un panel fijo y tres móviles comparten doce posiciones. */
export const FAROL = 'farol-de-orchilla';
export const VUELTA = 20;
export const DESTELLO = VUELTA / 4;
export const MUESCA = Math.PI / 6;
export const AMARRE = 1.16;
export const BORDA = 0.621;
export const FLOTADOR = 0.388;
export const LIMITE = 4.65;
export type PuntoMar = { x: number; z: number };
export type Boya = PuntoMar & { periodo: number };
export type Roque = PuntoMar & { radio: number };
export type Farol = { lentes: number[]; tramo: number };

const { abs, sin, cos, exp, PI, hypot, min, max, round, atan2 } = Math;
const limitar = (x: number, a: number, b: number) => min(b, max(a, x));
const distancia = (a: PuntoMar, b: PuntoMar) => hypot(a.x - b.x, a.z - b.z);
const ajustado = (lentes: number[]) => lentes.every((n, i) => n === 3 * i);

/** Las boyas y los roques son de juguete. Cada bocana propone un recorrido
 * diferente y solo un flotador repite el ritmo de la rueda. */
export const BOCANAS: { boyas: Boya[]; roques: Roque[] }[] = [
  {
    boyas: [{ x: -2.812, z: -2.978, periodo: 3 }, { x: 2.709, z: -3.322, periodo: DESTELLO }],
    roques: [{ x: -0.721, z: -0.812, radio: 1.029 }, { x: 3.998, z: 0.787, radio: 0.814 }],
  }, {
    boyas: [{ x: -3.356, z: -3.153, periodo: DESTELLO }, { x: 0.25, z: -3.62, periodo: 7 },
      { x: 3.482, z: -2.784, periodo: 3 }],
    roques: [{ x: -2.952, z: 0.671, radio: 0.884 }, { x: 1.401, z: 0.632, radio: 1.023 },
      { x: 4.457, z: -0.591, radio: 0.666 }],
  }, {
    boyas: [{ x: -3.612, z: -2.993, periodo: 7 }, { x: -0.352, z: -3.741, periodo: DESTELLO },
      { x: 3.627, z: -3.268, periodo: 4 }],
    roques: [{ x: -1.233, z: 2.322, radio: 0.982 }, { x: 3.218, z: 0.517, radio: 1.096 },
      { x: 0.506, z: -1.307, radio: 0.748 }, { x: -3.758, z: -0.642, radio: 0.582 }],
  },
];

const obstaculos = BOCANAS.map(c => [
  ...c.roques, ...c.boyas.map(b => ({ ...b, radio: FLOTADOR })),
]);

export function farolValido(dato: unknown): Farol | undefined {
  if (typeof dato !== 'object' || !dato) return;
  const { lentes, tramo } = dato as Farol;
  if (!Array.isArray(lentes) || lentes.length !== 4 || lentes[0] !== 0 ||
    !Number.isInteger(tramo) || tramo < -1 || tramo >= BOCANAS.length) return;
  for (let i = 1; i < 4; i++) {
    if (!Number.isInteger(lentes[i]) || lentes[i] <= lentes[i - 1] || lentes[i] >= 12) return;
  }
  if (tramo >= 0 && !ajustado(lentes)) return;
  return { lentes: [...lentes], tramo };
}

function pasoLibre(a: PuntoMar, b: PuntoMar, roques: Roque[]) {
  const x = b.x - a.x, z = b.z - a.z;
  return roques.every(r => {
    const f = limitar(((r.x - a.x) * x + (r.z - a.z) * z) / (x * x + z * z || 1), 0, 1);
    return hypot(a.x + f * x - r.x, a.z + f * z - r.z) >= r.radio + BORDA - 1e-7;
  });
}

/** La ayuda elige un tramo visible de la ruta más corta entre tangentes.
 * Se calcula solo al pedirla y desde la posición actual, incluso si se
 * acaba de rozar un escollo con el casco. */
function siguiente(a: PuntoMar, meta: PuntoMar, roques: Roque[]) {
  if (pasoLibre(a, meta, roques)) return meta;
  const nodos = [meta, a];
  // Entre una piedra y el borde puede caber el casco pero no llegar
  // ninguna tangente. Incluir el escape al lado libre desde el contacto.
  for (const [dx, dz] of [[0, 0.714], [0, -0.714], [0.714, 0], [-0.714, 0]]) {
    const x = a.x + dx, z = a.z + dz;
    if (abs(x) <= LIMITE && abs(z) <= LIMITE) nodos.push({ x, z });
  }
  for (const r of roques) for (let i = 0; i < 12; i++) {
    const radio = (r.radio + BORDA + 0.043) / cos(PI / 12);
    const x = r.x + radio * sin(i * PI / 6), z = r.z + radio * cos(i * PI / 6);
    if (abs(x) < LIMITE && abs(z) < LIMITE && distancia(a, { x, z }) > 0.003) nodos.push({ x, z });
  }
  const coste = nodos.map((_, i) => i ? Infinity : 0), vistos = new Set<number>();
  const ruta = new Map<number, PuntoMar>();
  while (vistos.size < nodos.length) {
    let k = -1;
    for (let i = 0; i < nodos.length; i++) if (!vistos.has(i) && coste[i] < (coste[k] ?? Infinity)) k = i;
    if (k < 0 || k === 1) break;
    vistos.add(k);
    const p = nodos[k];
    for (let i = 1; i < nodos.length; i++) {
      const d = coste[k] + distancia(p, nodos[i]);
      if (vistos.has(i) || coste[i] <= d || !pasoLibre(p, nodos[i], roques)) continue;
      coste[i] = d;
      ruta.set(i, p);
    }
  }
  return ruta.get(1);
}

export class Linterna {
  lentes: number[];
  tramo: number;
  activa = 1;
  tranquilo: boolean;
  pausado = false;
  tiempo = 0;
  escala = false;
  x = 0;
  z = 4.04;
  rumbo = 0;
  avance = 0;
  remada = 0;
  aviso: 'roca' | 'espera' | 'otra' | '' = '';
  destino?: PuntoMar;
  private vx = 0;
  private vz = 0;

  constructor(guardado?: Farol, tranquilo = false) {
    this.lentes = guardado ? [...guardado.lentes] : [0, 1, 4, 11];
    this.tramo = guardado?.tramo ?? -1;
    this.tranquilo = tranquilo;
    this.activa = max(1, this.lentes.findIndex((n, i) => n !== 3 * i));
    if (this.tramo > 0) this.x = this.salida();
  }

  get encendida() { return ajustado(this.lentes); }
  get enMar() { return this.tramo >= 0; }
  get cala() { return BOCANAS[max(0, this.tramo)]; }
  get fin() { return this.escala && this.tramo === BOCANAS.length - 1; }
  get remando() { return this.enMar && !this.escala && !this.pausado; }
  get libre() { return !this.pausado && !this.encendida && !this.enMar; }
  get junto() { return this.cala.boyas.find(b => distancia(b, this) <= AMARRE); }
  get correctas() { return this.lentes.filter((n, i) => n === 3 * i).length; }

  guardar(): Farol | undefined {
    if (this.fin) return;
    return { lentes: [...this.lentes], tramo: this.tramo + Number(this.escala) };
  }

  private salida() {
    return BOCANAS[this.tramo - 1].boyas.find(b => b.periodo === DESTELLO)!.x * 0.868;
  }

  elegir(indice: number) {
    if (!this.libre || !Number.isInteger(indice) || indice < 1 || indice > 3) return;
    this.activa = indice;
  }

  limitar(marca: number) {
    return limitar(marca, this.lentes[this.activa - 1] + 1, (this.lentes[this.activa + 1] ?? 12) - 1);
  }

  mover(marca: number) {
    if (!this.libre || !Number.isFinite(marca)) return;
    this.lentes[this.activa] = this.limitar(round(marca));
    if (this.encendida) this.tiempo = 0;
  }

  /** La rueda está lista antes de la primera salida. En las siguientes
   * calas el bote parte por el lado por el que acaba de pasar. */
  embarcar() {
    if (this.pausado || this.fin || !this.encendida || (this.enMar && !this.escala)) return;
    this.tramo++;
    this.escala = false;
    this.tiempo = this.remada = this.rumbo = 0;
    this.x = this.tramo ? this.salida() : 0;
    this.z = 4.04;
    this.aviso = '';
    this.frenar();
  }

  private frenar() {
    this.vx = this.vz = this.avance = 0;
    this.destino = undefined;
  }

  ritmo(tranquilo: boolean) {
    this.tranquilo = tranquilo;
    this.frenar();
    if (this.remando) this.observar();
  }

  pausa() {
    if (this.fin) return;
    this.frenar();
    this.pausado = !this.pausado;
    // Si cambió el ritmo durante la pausa puede no haber otro pulso.
    if (this.remando) this.observar();
  }

  private observar() {
    const b = this.junto;
    if (!b) {
      if (this.aviso !== 'roca') this.aviso = '';
      return;
    }
    if (!this.tranquilo && this.tiempo < b.periodo) this.aviso = 'espera';
    else if (b.periodo !== DESTELLO) this.aviso = 'otra';
    else {
      this.aviso = '';
      this.escala = true;
      this.frenar();
    }
  }

  private avanzarHasta(x: number, z: number) {
    this.aviso = '';
    const antesX = this.x, antesZ = this.z;
    this.x = limitar(x, -LIMITE, LIMITE);
    this.z = limitar(z, -LIMITE, LIMITE);
    for (const r of obstaculos[this.tramo]) {
      const dx = this.x - r.x, dz = this.z - r.z, d = hypot(dx, dz);
      const radio = r.radio + BORDA;
      if (d >= radio) continue;
      this.x = r.x + dx / d * radio;
      this.z = r.z + dz / d * radio;
      if (abs(this.x) > LIMITE || abs(this.z) > LIMITE) {
        this.x = antesX;
        this.z = antesZ;
      }
      this.frenar();
      if (!('periodo' in r)) this.aviso = 'roca';
    }
    this.observar();
  }

  /** Moverse en pasos cortos evita atravesar un roque con una pulsación
   * larga. Con el ritmo tranquilo una orden equivale a una remada. */
  private palada(p: PuntoMar, larga: boolean) {
    this.frenar();
    const d = distancia(p, this);
    if (d < 0.001) return;
    const dx = (p.x - this.x) / d, dz = (p.z - this.z) / d;
    this.rumbo = atan2(dx, -dz);
    const n = Math.ceil(min(larga ? 1.553 : 0.867, d) / 0.056);
    for (let i = 0; i < n && this.remando; i++) {
      const paso = min(0.056, distancia(p, this));
      this.avanzarHasta(this.x + dx * paso, this.z + dz * paso);
      if (this.aviso === 'roca') break;
    }
    this.remada += 1;
  }

  apuntar(x: number, z: number) {
    if (!this.remando || !Number.isFinite(x) || !Number.isFinite(z)) return;
    const p = { x: limitar(x, -LIMITE, LIMITE), z: limitar(z, -LIMITE, LIMITE) };
    if (this.tranquilo) this.palada(p, false);
    else this.destino = p;
  }

  ayudar() {
    if (this.libre) {
      const i = this.lentes.findIndex((n, k) => n !== k * 3);
      if (this.lentes[i] > 3 * i) this.activa = i;
      else this.activa = this.lentes.reduce((k, n, j) => n < 3 * j ? j : k, i);
      this.mover(this.lentes[this.activa] + Math.sign(3 * this.activa - this.lentes[this.activa]));
    } else if (this.remando) {
      this.ritmo(true);
      if (!this.remando) return;
      // Al entrar en el radio de amarre se para antes de tocar la boya.
      const meta = this.cala.boyas.find(b => b.periodo === DESTELLO)!;
      const p = siguiente(this, meta, obstaculos[this.tramo].filter(r => !('periodo' in r) || r.periodo !== DESTELLO));
      if (p) this.palada(p, true);
    } else this.embarcar();
  }

  avanzar(dt: number, dx = 0, dz = 0) {
    if (this.pausado || this.tranquilo || !this.encendida || !Number.isFinite(dt) || dt <= 0) return;
    const pasos = Math.ceil(min(0.25, dt) * 90), h = min(0.25, dt) / pasos;
    for (let k = 0; k < pasos; k++) {
      this.tiempo += h;
      if (!this.remando) continue;
      let u = dx, v = dz;
      if (dx || dz) this.destino = undefined;
      else if (this.destino) {
        u = this.destino.x - this.x;
        v = this.destino.z - this.z;
        if (hypot(u, v) < 0.098) {
          this.frenar();
          u = v = 0;
        }
      }
      const d = hypot(u, v);
      const aceleracion = 1 - exp(-h * (d ? 7.3 : 13.41));
      const velocidad = this.destino ? min(2.072, 4.21 * d) : 2.072;
      this.vx += ((d ? velocidad * u / d : 0) - this.vx) * aceleracion;
      this.vz += ((d ? velocidad * v / d : 0) - this.vz) * aceleracion;
      this.avance = hypot(this.vx, this.vz);
      if (this.avance > 0.031) {
        const arco = atan2(this.vx, -this.vz) - this.rumbo;
        this.rumbo += atan2(sin(arco), cos(arco)) * (1 - exp(-h * 11.6));
        this.remada += h * (0.214 + this.avance * 0.473);
        this.avanzarHasta(this.x + this.vx * h, this.z + this.vz * h);
      } else this.observar();
    }
  }
}

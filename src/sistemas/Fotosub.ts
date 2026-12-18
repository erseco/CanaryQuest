/** Encuadre ortográfico del fondo de La Restinga. La coordenada v mide
 * la altura en el plano del visor, con independencia del tamaño del móvil. */
export const ALBUM = 'album-de-la-restinga';
export const ESPECIES = ['mero', 'angelote', 'pejeverde'] as const;
export type Especie = typeof ESPECIES[number];
export const LENTES = [5.4, 4.12, 2.36] as const;
export const LENTE: Record<Especie, number> = { mero: 1, pejeverde: 2, angelote: 0 };
export const INMERSION = 0.576;
export const ALTO_FOTO = 0.72;
export const TOLERANCIA_FOTO = 0.117;
export type Foto = { especie: Especie; x: number; v: number; t: number };
export type Indicacion = 'derecha' | 'izquierda' | 'arriba' | 'abajo' | 'acercar' | 'alejar' | 'lista';
type Punto = { x: number; v: number };

const limitar = (a: number, min: number, max: number) => Math.min(max, Math.max(min, a));
export const proyectarAgua = (y: number, z: number) => y * Math.cos(INMERSION) - z * Math.sin(INMERSION);

/** Dos nados en elipse, con el morro orientado a la tangente, y un
 * angelote descansando sobre la arena. La maqueta y el disparador comparten
 * estas posiciones. En el álbum basta el instante para repetir la toma. */
export function nadar(especie: Especie, t: number) {
  if (especie === 'angelote') return { x: 0.17, y: 0.166, z: 2.54, giro: -0.178, cabeceo: 0 };
  const rapido = especie === 'pejeverde';
  const fase = rapido ? t * 0.88 - 0.54 : t * 0.596;
  const a = rapido ? 1.474 : 1.327, b = rapido ? 0.48 : 0.614;
  const x = (rapido ? 3.128 : -3.085) + a * Math.sin(fase);
  const z = -0.558 + b * Math.cos(fase);
  const y = (rapido ? 1.537 : 1.45) + (rapido ? 0.295 : 0.132) * Math.sin(2 * fase);
  const giro = Math.atan2(b * Math.sin(fase), a * Math.cos(fase));
  return { x, y, z, giro, cabeceo: (rapido ? 0.194 : 0.115) * Math.cos(2 * fase) };
}

export function silueta(especie: Especie, t: number): Punto {
  const { x, y, z } = nadar(especie, t);
  return { x, v: proyectarAgua(y, z) };
}

function encuadrar(camara: Punto, especie: Especie, t: number, lente: number): Indicacion {
  const pez = silueta(especie, t);
  const dx = pez.x - camara.x, dv = pez.v - camara.v;
  const margen = LENTES[LENTE[especie]] * TOLERANCIA_FOTO;
  if (Math.abs(dx) > margen && Math.abs(dx) >= Math.abs(dv)) return dx > 0 ? 'derecha' : 'izquierda';
  if (Math.abs(dv) > margen) return dv > 0 ? 'arriba' : 'abajo';
  return lente < LENTE[especie] ? 'acercar' : lente > LENTE[especie] ? 'alejar' : 'lista';
}

/** Rechazar tomas repetidas o imposibles sin perder el resto del álbum. */
export function recuperarFotos(dato: unknown): Foto[] {
  const fotos: Foto[] = [];
  if (Array.isArray(dato)) for (const f of dato) {
    if (!f || !ESPECIES.includes(f.especie) || fotos.some(p => p.especie === f.especie)) continue;
    const { especie, t, x, v } = f as Foto;
    if (![t, x, v].every(Number.isFinite) || t < 0 || t > Number.MAX_SAFE_INTEGER) continue;
    if (encuadrar({ x, v }, especie, t, LENTE[especie]) !== 'lista') continue;
    fotos.push({ especie, t, x, v });
    if (fotos.length === ESPECIES.length) break;
  }
  return fotos;
}

export class Fotosub {
  readonly fotos: Foto[];
  x = -1.32;
  v = 0.79;
  t = 0;
  lente = 0;
  tranquilo: boolean;
  constructor(guardado: Foto[] = [], tranquilo = false) {
    this.tranquilo = tranquilo;
    this.fotos = recuperarFotos(guardado);
    if (this.fotos.length) {
      this.x = 0;
      this.v = 0.304;
    }
  }

  get ancho() { return LENTES[this.lente]; }
  get completo() { return this.fotos.length === ESPECIES.length; }
  // Aun con el gran angular, un toque de flecha no debe poder
  // saltar de un lado al otro de la zona de enfoque del pez más pequeño.
  get paso() { return Math.min(LENTES[2] * 0.21, this.ancho * 0.149); }

  actualizar(dt: number) {
    if (!this.tranquilo && !this.completo && Number.isFinite(dt) && dt > 0) this.t += dt;
  }
  ampliar(sentido: number) {
    if (!this.completo && Number.isFinite(sentido)) this.lente = limitar(this.lente + Math.sign(sentido), 0, LENTES.length - 1);
  }
  desplazar(dx: number, dv: number) {
    if (this.completo || !Number.isFinite(dx) || !Number.isFinite(dv)) return;
    this.x = limitar(this.x + dx, -5.05, 5.05);
    this.v = limitar(this.v + dv, -1.93, 2.91);
  }

  /** Sirve cualquier orden. Si hay una silueta cerca, la pista cambia a
   * ese pez. A distancia, orientar hacia la primera especie por descubrir. */
  get objetivo(): Especie | undefined {
    let elegida: Especie | undefined, cerca = 1.56;
    for (const especie of ESPECIES) {
      if (this.fotos.some(f => f.especie === especie)) continue;
      elegida ??= especie;
      const p = silueta(especie, this.t);
      const d = Math.hypot(p.x - this.x, p.v - this.v);
      if (d < cerca) {
        elegida = especie;
        cerca = d;
      }
    }
    return elegida;
  }

  get guia(): Indicacion | undefined {
    const especie = this.objetivo;
    return especie && encuadrar(this, especie, this.t, this.lente);
  }
  disparar(): Foto | undefined {
    const especie = this.objetivo;
    if (!especie || this.guia !== 'lista') return;
    const foto = { especie, t: this.t, x: this.x, v: this.v };
    this.fotos.push(foto);
    return foto;
  }
}

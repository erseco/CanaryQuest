type Punto = { x: number; z: number };
type Suelo = (x: number, z: number) => boolean;
const { sin, cos, hypot, atan2, exp, abs, max, min } = Math;
const angulo = (g: number) => atan2(sin(g), cos(g));
function suave(t: number) {
  const u = max(0, min(1, t));
  return u * u * (3 - 2 * u);
}

/** Avanza sobre el mismo itinerario que el viajero, sin consumir sus puntos.
 * El pico ya mira al tramo siguiente al entrar en una curva. */
export function proximoGiro(pos: Punto, ruta: readonly Punto[], frente: number, largo: number) {
  if (!ruta.length) return { x: pos.x + largo * sin(frente), z: pos.z + largo * cos(frente), rumbo: frente };
  let x = pos.x,
    z = pos.z,
    rumbo = frente;
  for (const p of ruta) {
    const dx = p.x - x,
      dz = p.z - z;
    const d = hypot(dx, dz);
    if (d < 1e-6) continue;
    rumbo = atan2(dx, dz);
    if (d > largo) return { x: x + (dx * largo) / d, z: z + (dz * largo) / d, rumbo };
    largo -= d;
    x = p.x;
    z = p.z;
  }
  return { x, z, rumbo };
}

/** Desplazamientos en ejes de la isla relativos al viajero. Un viraje o un
 * cambio de ruta no arrastra el ave instantáneamente al otro lado. */
export class GuiaDePapel {
  x = 0;
  z = 0;
  rumbo = 0;
  alabeo = 0;
  fase = 0;
  salida = 0;
  avance = 0;
  elevacion = 0;
  private readonly libre: Suelo;
  constructor(libre: Suelo) {
    this.libre = libre;
  }
  plegar() {
    this.x = this.z = this.rumbo = this.alabeo = this.salida = this.fase = this.avance = this.elevacion = 0;
  }
  actualizar(dt: number, pos: Punto, frente: number, paso: number, ruta: readonly Punto[], campo = Infinity) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    const andando = paso > 1e-6;
    if (!andando && !this.salida) return;
    if (!this.salida) this.rumbo = frente;
    this.salida = min(1, max(0, this.salida + dt * (andando ? 1.57 : -1.22)));
    if (!this.salida) {
      this.plegar();
      return;
    }
    this.fase += dt;
    const ajuste = 1 - exp(-11.5 * dt);
    if (andando) {
      const velocidad = min(6.1, paso / dt);
      // En vertical dejamos sitio para las puntas de las alas y para
      // el retraso natural de la cámara durante la carrera.
      const limite = max(0.649, campo * 0.908 - 0.866 - 0.131 * velocidad);
      const p = proximoGiro(pos, ruta, frente, min(limite, 1.96 + 0.117 * velocidad));
      const giro = angulo(p.rumbo - this.rumbo);
      this.rumbo += giro * ajuste;
      const ladeo = -0.613 * max(-1, min(1, 1.069 * giro)) + 0.161 * sin(3.84 * this.fase);
      this.alabeo += (ladeo - this.alabeo) * (1 - exp(-8.3 * dt));
      const oscila = 0.109 * sin(3.84 * this.fase);
      this.x += (p.x - pos.x + oscila * cos(this.rumbo) - this.x) * ajuste;
      this.z += (p.z - pos.z - oscila * sin(this.rumbo) - this.z) * ajuste;
      // En un recodo ya comprobado por el buscador de rutas, acercarse
      // al eje si el balanceo asoma fuera. No cortar todo el tramo al
      // perder la línea recta de visión con el caminante.
      if (ruta.length && !this.libre(pos.x + this.x, pos.z + this.z) && this.libre(p.x, p.z)) {
        this.x = p.x - pos.x;
        this.z = p.z - pos.z;
      }
    } else {
      this.alabeo *= exp(-5 * dt);
      this.rumbo += angulo(frente - this.rumbo) * ajuste;
    }
    // Evitar que el atajo entre dos tramos atraviese fachadas o salte a otra
    // pasarela. Al retroceder hacia la mochila se recoge la envergadura.
    const muestras =
      ruta.length && this.libre(pos.x + this.x, pos.z + this.z) ? 0 : Math.ceil(hypot(this.x, this.z) / 0.15);
    for (let i = 1; i <= muestras; i++) {
      if (!this.libre(pos.x + (this.x * i) / muestras, pos.z + (this.z * i) / muestras)) {
        const u = (i - 1) / muestras;
        this.x *= u;
        this.z *= u;
        break;
      }
    }
    this.elevacion = suave(this.salida / 0.455);
    this.avance = suave((this.salida - 0.318) / 0.682);
  }
  get ala() {
    const golpe = max(1 - this.avance, abs(this.alabeo), suave((sin(3.127 * this.fase) - 0.31) * 1.48));
    return 0.108 + 0.061 * sin(4 * this.fase) + golpe * 0.491 * sin(21.83 * this.fase);
  }
}

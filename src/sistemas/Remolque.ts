import { CHARCOS, type Punto } from '../data/charcos';

/** Recorrido de las embarcaciones de juguete. Se usan los contornos
 * del paseo en el mismo sistema de coordenadas x, z. */
export const VAPOR = 'vapor-de-corcho';
type Piscina = {
  vaso: number;
  salida: Punto;
  bote: Punto;
  aros: Punto[];
  escala: number;
  peso: number;
  largo: number;
};
export const PISCINAS: Piscina[] = [
  {
    vaso: 2,
    salida: [-79.532, 5.235],
    bote: [-82.106, 5.751],
    aros: [
      [-81.23, 4.717],
      [-79.763, 5.926],
    ],
    escala: 0.74,
    peso: 0.78,
    largo: 1.04,
  },
  {
    vaso: 1,
    salida: [-84.583, 3.717],
    bote: [-87.198, 6.845],
    aros: [
      [-87.713, 3.239],
      [-85.759, 5.827],
      [-84.545, 3.904],
    ],
    escala: 0.893,
    peso: 1.16,
    largo: 1.183,
  },
  {
    vaso: 0,
    salida: [-79.147, 0.88],
    bote: [-87.073, 0.219],
    aros: [
      [-85.451, -1.563],
      [-83.365, 1.226],
      [-81.84, -2.14],
      [-80.74, 1.132],
      [-79.412, -1.49],
    ],
    escala: 1.055,
    peso: 1.66,
    largo: 1.322,
  },
];

const cuenta = (i: number) => PISCINAS.slice(0, i).reduce((s, v) => s + 1 + v.aros.length, 0);
export const TOTAL_AMARRES = cuenta(PISCINAS.length);
export const amarresValidos = (n: unknown) =>
  typeof n === 'number' && Number.isInteger(n) && n > 0 && n < TOTAL_AMARRES ? n : 0;
const { sin, cos, hypot, atan2, exp, min, max } = Math;
const PASO = 1 / 120;
type Flotante = { x: number; z: number; vx: number; vz: number; giro: number };
export const punto = (x: number, z: number, giro = 0): Flotante => ({ x, z, vx: 0, vz: 0, giro });
const diferencia = (a: number, b: number) => atan2(sin(a - b), cos(a - b));
const acercar = (a: number, b: number, f: number) => a + (b - a) * f;
const limitar = (d: number, radio: number) => max(-radio, min(radio, d));

/** Distancia con signo hasta la pared y normal hacia el interior. En el
 * charco grande se excluyen la escala vertical y la escalera de obra. */
export function ribera(vaso: number, x: number, z: number) {
  const vertices = CHARCOS[vaso];
  let dentro = false,
    mejor = Infinity,
    nx = 0,
    nz = 0;
  for (let i = 0; i < vertices.length; i++) {
    const [a, b] = vertices[i],
      [u, v] = vertices[(i + 1) % vertices.length];
    const dx = u - a,
      dz = v - b;
    if (b > z !== v > z && x < a + ((z - b) * dx) / dz) dentro = !dentro;
    const k = max(0, min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
    const px = x - a - dx * k,
      pz = z - b - dz * k;
    const l = px * px + pz * pz;
    if (l >= mejor) continue;
    mejor = l;
    if (l < 1e-16) {
      const largo = hypot(dx, dz);
      nx = -dz / largo;
      nz = dx / largo;
    } else {
      const inv = 1 / Math.sqrt(l);
      nx = px * inv;
      nz = pz * inv;
    }
  }
  const signo = dentro ? 1 : -1;
  const d = signo * Math.sqrt(mejor);
  if (vaso === 0 && -78.278 - x < d) return { d: -78.278 - x, nx: -1, nz: 0 };
  if (mejor > 1e-16) {
    nx *= signo;
    nz *= signo;
  }
  return { d, nx, nz };
}

function contener(vaso: number, p: Flotante, r: number) {
  for (let i = 0; i < 5; i++) {
    const { d, nx, nz } = ribera(vaso, p.x, p.z);
    if (d >= r) return;
    p.x += nx * (r - d + 0.0001);
    p.z += nz * (r - d + 0.0001);
    // Solo se pierde la componente perpendicular al borde.
    const normal = min(0, p.vx * nx + p.vz * nz);
    p.vx -= nx * normal;
    p.vz -= nz * normal;
  }
}

export function hacia(p: { x: number; z: number }, q: Punto) {
  const dx = q[0] - p.x,
    dz = q[1] - p.z;
  const d = hypot(dx, dz);
  return { x: d ? dx / d : 0, z: d ? dz / d : 0, d, giro: atan2(dx, dz) };
}

/** El nadador acelera con las brazadas. El barco sigue su propia
 * trayectoria y solo recibe el tirón cuando se tensa el cabo. */
export class Remolque {
  tramo = 0;
  aro = -1;
  nadador = punto(0, 0);
  barco = punto(0, 0);
  tiempo = 0;
  brazada = 0;
  tiron = 0;
  empuje = 0;
  pausado = false;
  turnos: boolean;
  private resto = 0;
  private rumbo?: Punto;
  private ayuda = false;
  private espera = 0;
  private base = 0;

  constructor(guardado?: unknown, turnos = false) {
    this.turnos = turnos;
    const n = amarresValidos(guardado);
    while (n >= cuenta(this.tramo + 1)) this.tramo++;
    this.preparar(n - cuenta(this.tramo) - 1);
  }
  get piscina() {
    return PISCINAS[this.tramo];
  }
  get marca() {
    return this.base + this.aro + 1;
  }
  get remolcando() {
    return this.aro >= 0;
  }
  get atracado() {
    return this.aro === this.piscina.aros.length;
  }
  get fin() {
    return this.atracado && this.tramo === PISCINAS.length - 1;
  }
  get activo() {
    return !this.pausado && !this.atracado;
  }
  get objetivo(): Punto {
    return this.aro < 0 ? [this.barco.x, this.barco.z] : this.piscina.aros[min(this.aro, this.piscina.aros.length - 1)];
  }
  get radio() {
    return this.piscina.escala * 0.667;
  }
  get alcanzable() {
    return this.remolcando && hacia(this.nadador, this.objetivo).d <= this.radio * 0.53;
  }
  get ayudando() {
    return this.activo && this.ayuda;
  }
  private preparar(aro: number) {
    this.aro = aro;
    this.base = cuenta(this.tramo);
    const { salida, bote, aros, escala, vaso } = this.piscina;
    const salidaBote = aro <= 0 ? bote : aros[aro - 1];
    this.barco = punto(...salidaBote, 0.983);
    this.nadador = punto(...salida);
    if (aro >= 0) {
      const dir = hacia(this.barco, this.objetivo);
      this.nadador = punto(this.barco.x + 0.686 * escala * dir.x, this.barco.z + 0.686 * escala * dir.z);
      contener(vaso, this.nadador, 0.452 * escala);
      this.barco.giro = dir.giro;
    }
    this.nadador.giro = hacia(this.nadador, this.objetivo).giro;
    this.tiempo = this.tiron = this.brazada = this.empuje = this.resto = this.espera = 0;
    this.pausado = false;
    this.soltar();
  }
  siguiente() {
    if (!this.atracado || this.fin) return;
    this.tramo++;
    this.preparar(-1);
  }
  soltar() {
    this.rumbo = undefined;
    this.ayuda = false;
  }
  parar(valor: boolean) {
    this.soltar();
    this.pausado = valor && !this.atracado;
  }
  ritmo(turnos: boolean) {
    this.soltar();
    this.turnos = turnos;
  }
  nadar(q: Punto) {
    if (!this.activo || !q.every(Number.isFinite)) return;
    this.ayuda = false;
    const destino = punto(...q);
    contener(this.piscina.vaso, destino, 0.456 * this.piscina.escala);
    this.rumbo = [destino.x, destino.z];
    if (this.turnos) this.turno(0.463);
  }
  tirar() {
    if (!this.activo || !this.remolcando) return;
    // Dentro de la marca el nadador termina de centrarse antes de
    // recoger el cabo. Así el casco también cabe al llegar en diagonal.
    if (this.alcanzable) this.rumbo = this.objetivo;
    this.tiron = 1.374;
    if (this.turnos) {
      this.turno(1.125);
      this.tiron = 0;
    }
  }
  guiar() {
    if (!this.activo) return;
    this.ayuda = true;
    this.rumbo = this.objetivo;
    if (this.turnos) this.turno(0.501);
  }
  paso(dx: number, dz: number) {
    if (!this.activo || !this.turnos) return;
    this.soltar();
    this.turno(0.357, dx, dz);
  }
  private turno(t: number, x = 0, z = 0) {
    const antes = this.marca;
    for (let i = 0; i < t / PASO && antes === this.marca; i++) this.integrar(x, z);
    this.soltar();
  }
  avanzar(dt: number, x = 0, z = 0) {
    if (!this.activo || this.turnos || !Number.isFinite(dt)) return;
    if (x || z) this.soltar();
    this.resto += max(0, min(0.22, dt));
    while (this.resto >= PASO && this.activo) {
      this.resto -= PASO;
      this.integrar(x, z);
    }
  }

  private integrar(x: number, z: number) {
    const { vaso, escala: e } = this.piscina;
    const p = this.nadador,
      b = this.barco;
    this.tiempo += PASO;
    this.tiron = max(0, this.tiron - PASO);
    const fuerza = hypot(x, z);
    if (fuerza > 1) {
      x /= fuerza;
      z /= fuerza;
    }
    if (this.rumbo) {
      const dir = hacia(p, this.rumbo);
      const velocidad = min(1, dir.d / (0.436 * e));
      x = dir.x * velocidad;
      z = dir.z * velocidad;
      if (dir.d < 0.033 * e && !this.tiron) this.rumbo = undefined;
    }
    const esfuerzo = hypot(x, z);
    if (esfuerzo > 0.049) p.giro += diferencia(atan2(x, z), p.giro) * 0.104;
    this.empuje = acercar(this.empuje, esfuerzo, 0.074);
    this.brazada += PASO * (0.69 + this.empuje * 7.42);
    const impulso = e * (this.remolcando ? 1.779 : 2.208) * (1 - 0.296 * cos(2 * this.brazada));
    p.vx = acercar(p.vx, impulso * x, 0.062);
    p.vz = acercar(p.vz, impulso * z, 0.062);
    p.x += p.vx * PASO;
    p.z += p.vz * PASO;
    contener(vaso, p, 0.45 * e);
    const q = this.objetivo;
    if (!this.remolcando) {
      if (hacia(p, q).d > 0.721 * e) return;
      this.aro = 0;
      this.soltar();
      return;
    }
    if (this.ayuda && hacia(p, q).d < 0.249 * e) this.tiron = 1.374;
    this.arrastrar();
    // Tiene que llegar el casco al aro aunque el nadador ya lo haya cruzado.
    const cerca = hacia(b, q).d < this.radio;
    this.espera = cerca ? this.espera + PASO : 0;
    if (this.espera < 0.119) return;
    this.aro++;
    this.tiron = this.espera = 0;
    this.soltar();
    if (this.atracado) {
      p.vx = p.vz = b.vx = b.vz = this.empuje = 0;
    }
  }
  private arrastrar() {
    const { vaso, escala: e, largo, peso } = this.piscina;
    const p = this.nadador,
      b = this.barco;
    const dir = hacia(b, [p.x, p.z]);
    const corto = min(1, this.tiron * 3);
    const longitud = acercar(largo, 0.51, corto) * e;
    const tension = max(0, dir.d - longitud);
    const resistencia = exp((-PASO * (corto * 3 + 2.996)) / Math.sqrt(peso));
    const fuerza = ((corto * 62 + 45) * tension) / peso;
    const ola = this.turnos || this.ayuda ? 0 : e * 0.329 * peso;
    b.vx = b.vx * resistencia + (fuerza * dir.x + ola * cos(this.tiempo * 1.593 + b.z)) * PASO;
    b.vz = b.vz * resistencia + (fuerza * dir.z + ola * sin(this.tiempo * 1.744 + b.x)) * PASO;
    b.x += b.vx * PASO;
    b.z += b.vz * PASO;
    if (tension > 0) {
      p.vx -= PASO * limitar(fuerza * 0.258 * peso, 4) * dir.x;
      p.vz -= PASO * limitar(fuerza * 0.258 * peso, 4) * dir.z;
    }
    b.giro += diferencia(dir.giro, b.giro) * min(0.106, 0.021 + 0.169 * tension);
    // Amortiguar el contacto y respetar el borde incluso en giros de media vuelta.
    const tope = 0.557 * e;
    const c = hacia(b, [p.x, p.z]);
    if (c.d < tope) {
      b.x = p.x - c.x * tope;
      b.z = p.z - c.z * tope;
      const v = max(0, (b.vx - p.vx) * c.x + (b.vz - p.vz) * c.z);
      b.vx -= v * c.x;
      b.vz -= v * c.z;
    }
    contener(vaso, b, 0.402 * e);
    // Si la pared inmoviliza el casco, el nadador también cede.
    if (c.d < tope + 0.05) {
      const repulsion = hacia(b, [p.x, p.z]);
      if (repulsion.d >= tope) return;
      p.x = b.x + repulsion.x * tope;
      p.z = b.z + repulsion.z * tope;
      const v = min(0, p.vx * repulsion.x + p.vz * repulsion.z);
      p.vx -= v * repulsion.x;
      p.vz -= v * repulsion.z;
      contener(vaso, p, 0.45 * e);
    }
  }
}

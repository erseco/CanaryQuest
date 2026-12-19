/** Rompecabezas de la sala escolar de El Pinar. Coordenadas del alzado
 * de la maqueta. Los lados crecen hacia arriba y a la derecha.
 * Las piezas representan paños de piedra, no un despiece de obra. */
export const CASA = 'casa-de-dos-piedras';
export type VistaPieza = [number, number];
export type PasoCasa = { piedra: number; hueco: number; giro: number };
export type FalloCasa = 'ocupada' | 'apoyo' | 'material' | 'perfil' | 'giro';
export const ANCHO = 6;
export const BASE = 0.958,
  ALFEIZAR = 1.945,
  DINTEL = 1.962,
  CORNISA = 2.952,
  VERTICE = 4.832;
const PIE = 1.92,
  LUZ = 0.821,
  REMATE = 1.306;
const MEDIO = (VERTICE + CORNISA) / 2;
const esquina: VistaPieza[] = [
  [-3, 0],
  [-PIE, 0],
  [-PIE, ALFEIZAR],
  [-3, ALFEIZAR],
];
const jamba: VistaPieza[] = [
  [-3, ALFEIZAR],
  [-PIE, ALFEIZAR],
  [-PIE, BASE],
  [-LUZ, BASE],
  [-LUZ, DINTEL],
  [-REMATE, DINTEL],
  [-REMATE, CORNISA],
  [-3, CORNISA],
];
const pendiente: VistaPieza[] = [
  [-3, CORNISA],
  [0, CORNISA],
  [0, MEDIO],
  [-1.5, MEDIO],
];
const reflejo = (cara: VistaPieza[]) => cara.map(([x, y]): VistaPieza => [-x, y]).reverse();
const perfiles: VistaPieza[][] = [
  esquina,
  [
    [-PIE, 0],
    [0.386, 0],
    [-0.124, BASE],
    [-PIE, BASE],
  ],
  [
    [0.386, 0],
    [PIE, 0],
    [PIE, BASE],
    [-0.124, BASE],
  ],
  reflejo(esquina),
  jamba,
  reflejo(jamba),
  [
    [-REMATE, DINTEL],
    [REMATE, DINTEL],
    [REMATE, CORNISA],
    [-REMATE, CORNISA],
  ],
  pendiente,
  reflejo(pendiente),
  [
    [-1.5, MEDIO],
    [1.5, MEDIO],
    [0, VERTICE],
  ],
];
const apoya: number[][] = [[], [], [], [], [0, 1], [2, 3], [4, 5], [4, 6], [5, 6], [7, 8]];
export const BANDEJAS = [
  [1, 3, 2, 0],
  [5, 6, 4],
  [8, 9, 7],
];
const gInicial = [1, 2, 0, 3, 1, 3, 1, 2, 1, 2];
export const bloque = (i: number) => (i < 7 ? 'basalto' : 'tosca');
export const caraPiedra = perfiles.map((vertices, i) => {
  const xs = vertices.map(v => v[0]),
    ys = vertices.map(v => v[1]);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2,
    y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const contorno = vertices.map(([a, b]): VistaPieza => [a - x, b - y]);
  return { x, y, contorno, apoyos: apoya[i], giro: gInicial[i] };
});
export const finCasa = (pasos: readonly PasoCasa[]) => pasos.length === caraPiedra.length;
export const tramoCasa = (pasos: readonly PasoCasa[]) => (pasos.length < 4 ? 0 : pasos.length < 7 ? 1 : 2);
export const libres = (pasos: readonly PasoCasa[]) => BANDEJAS[tramoCasa(pasos)].filter(i => !pasos.some(p => p.piedra === i));
export const huecos = (pasos: readonly PasoCasa[]) => caraPiedra.map((_, i) => i).filter(i => !pasos.some(p => p.hueco === i));
export const apoyada = (pasos: readonly PasoCasa[], i: number) => caraPiedra[i].apoyos.every(a => pasos.some(p => p.hueco === a));

/** Un cuarto de vuelta hacia la derecha del jugador. La coincidencia
 * cíclica permite media vuelta en un rectángulo y cambiar de esquina. */
function coincide(piedra: number, hueco: number, giro: number) {
  const a = caraPiedra[piedra].contorno,
    b = caraPiedra[hueco].contorno;
  if (a.length !== b.length) return false;
  return b.some((_, k) =>
    a.every(([x, y], j) => {
      for (let v = 0; v < giro; v++) [x, y] = [y, -x];
      const q = b[(j + k) % b.length];
      return Math.hypot(x - q[0], y - q[1]) < 0.001;
    }),
  );
}

export function encaje(pasos: readonly PasoCasa[], { piedra, hueco, giro }: PasoCasa): FalloCasa | undefined {
  if (!libres(pasos).includes(piedra) || !huecos(pasos).includes(hueco)) return 'ocupada';
  if (bloque(piedra) !== bloque(hueco)) return 'material';
  if (!apoyada(pasos, hueco)) return 'apoyo';
  if (!Number.isInteger(giro) || giro < 0 || giro > 3) return 'giro';
  if (coincide(piedra, hueco, giro)) return;
  return [0, 1, 2, 3].some(g => coincide(piedra, hueco, g)) ? 'giro' : 'perfil';
}

/** Mantiene el orden de colocación para deshacer y se detiene justo
 * antes de una operación inválida. Nunca entrega el recuerdo al cargar. */
export function recuperarCasa(dato: unknown): PasoCasa[] {
  const pasos: PasoCasa[] = [];
  if (!Array.isArray(dato)) return pasos;
  for (const p of dato) {
    if (!p || typeof p !== 'object' || encaje(pasos, p) !== undefined) break;
    pasos.push({ piedra: p.piedra, hueco: p.hueco, giro: p.giro });
    if (finCasa(pasos)) {
      pasos.pop();
      break;
    }
  }
  return pasos;
}

export function ayudaCasa(pasos: readonly PasoCasa[], elegida: number, actual: number): PasoCasa | undefined {
  for (const piedra of new Set([elegida, ...libres(pasos)])) {
    for (const hueco of huecos(pasos)) {
      for (let k = 0; k < 4; k++) {
        const giro = ((piedra === elegida ? actual : caraPiedra[piedra].giro) + k) % 4;
        const propuesta = { piedra, hueco, giro };
        if (!encaje(pasos, propuesta)) return propuesta;
      }
    }
  }
}

function circular(lista: number[], actual: number, salto: number) {
  return lista[(lista.indexOf(actual) + salto + lista.length) % lista.length];
}

/** Un turno tiene una piedra, un hueco y el giro de la pieza sobre la
 * bandeja. Los apoyos válidos se recalculan también al deshacer. */
export class Mamposteria {
  readonly pasos: PasoCasa[];
  private giros = caraPiedra.map(p => p.giro);
  piedra = 0;
  hueco = 0;
  constructor(guardado?: unknown) {
    this.pasos = recuperarCasa(guardado);
    this.siguiente();
  }
  get lista() {
    return finCasa(this.pasos);
  }
  get tramo() {
    return tramoCasa(this.pasos);
  }
  get bandeja() {
    return libres(this.pasos);
  }
  get apoyos() {
    return huecos(this.pasos).filter(i => apoyada(this.pasos, i));
  }
  get actual(): PasoCasa {
    return { piedra: this.piedra, hueco: this.hueco, giro: this.giro(this.piedra) };
  }
  giro(piedra: number) {
    return this.giros[piedra];
  }
  private siguiente() {
    if (this.lista) return;
    this.piedra =
      this.bandeja.find(i => this.apoyos.some(j => encaje(this.pasos, { piedra: i, hueco: j, giro: 0 }) === undefined)) ??
      this.bandeja[0];
    this.hueco = this.apoyos[0];
  }
  elegirPiedra(i: number) {
    if (this.bandeja.includes(i)) this.piedra = i;
  }
  elegirHueco(i: number) {
    if (huecos(this.pasos).includes(i)) this.hueco = i;
  }
  avanzarPiedra(salto: number) {
    if (!this.lista) this.piedra = circular(this.bandeja, this.piedra, salto);
  }
  avanzarHueco(salto: number) {
    const sitios = this.apoyos;
    if (!this.lista) this.hueco = sitios.includes(this.hueco) ? circular(sitios, this.hueco, salto) : sitios[0];
  }
  girar() {
    if (!this.lista) this.giros[this.piedra] = (this.giro(this.piedra) + 1) % 4;
  }
  ayudar() {
    const p = ayudaCasa(this.pasos, this.piedra, this.giro(this.piedra));
    if (!p) return;
    this.piedra = p.piedra;
    this.hueco = p.hueco;
    this.giros[this.piedra] = p.giro;
  }
  colocar(): FalloCasa | undefined {
    const p = this.actual;
    const fallo = encaje(this.pasos, p);
    if (fallo) return fallo;
    this.pasos.push(p);
    this.siguiente();
  }
  deshacer() {
    if (this.lista) return;
    const p = this.pasos.pop();
    if (!p) return;
    this.piedra = p.piedra;
    this.hueco = p.hueco;
    this.giros[p.piedra] = p.giro;
  }
}

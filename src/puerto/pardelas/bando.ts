import * as T from 'three';
import { VELOCIDAD_ALA, planeo, type Sentido } from '../../sistemas/Pardelas';
import { pardela } from './ave';
const { sin, cos, atan2, PI, abs } = Math;

/** El bando recorre la costa también durante la caminata. Cada ave
 * entra en el viraje algo después que la anterior y vuelve por mar abierto. */
export function vueltaPardela(t: number, i: number) {
  const u = (t * VELOCIDAD_ALA - 2.9 * i) / 88;
  const x = 88 * cos(u),
    s: Sentido = sin(u) >= 0 ? -1 : 1;
  const lejos = 1 - 0.5 * (1 + Math.tanh(5 * sin(u)));
  const v = planeo(x, s, t);
  const defensa = abs(cos(u)) ** 6;
  const entrada = Math.exp(-(((x - 75) / 11.5) ** 2));
  // Tras el Roque del Dragón se acercan al rompeolas y rozan el agua.
  const charcos = Math.exp(-(((x + 82.4) / 6.632) ** 2));
  const z =
    v.z + 13.094 * charcos + 7.23 * entrada - 13.33 + 13.33 * Math.tanh(5 * sin(u)) + (i === 1 ? -2 : i === 2 ? 1.013 : 0);
  const dx = -88 * sin(u);
  const entradaZ = (-14.46 * entrada * (x - 75)) / 11.5 ** 2;
  const charcosZ = (-26.188 * charcos * (x + 82.4)) / 6.632 ** 2;
  const dz = dx * (cos(v.rumbo) / sin(v.rumbo) + entradaZ + charcosZ) + (66.65 * cos(u)) / Math.cosh(5 * sin(u)) ** 2;
  const rumbo = atan2(dx, dz);
  return {
    ...v,
    x,
    z,
    y: (0.321 - 0.248 * charcos) * v.y + 0.282 * i + 1.663 * lejos,
    rumbo,
    pendiente: v.pendiente * abs(sin(u)) * 0.321 - 0.169 * s * charcosZ,
    alabeo: v.alabeo * (1 - defensa) - 0.457 * defensa,
    batida: v.batida + 2.653 * i,
  };
}
export function bandoPardelas(exterior: T.Group) {
  const aves = [pardela(), pardela(), pardela()];
  const g = new T.Group();
  for (const a of aves) g.add(a.g);
  exterior.add(g);
  let inicio: number | undefined;
  let enVuelo = false;
  function libres(t: number, x: number, reducido: boolean) {
    if (enVuelo) return;
    const fase = (inicio ??= x < 0 ? PI - 0.604 : 0.432);
    const reloj = (88 * fase) / VELOCIDAD_ALA + (reducido ? 0 : t);
    const muestra = vueltaPardela(reloj, 0);
    g.visible = abs(x - muestra.x) < 42;
    if (!g.visible) return;
    for (const [i, a] of aves.entries()) a.posar(i ? vueltaPardela(reloj, i) : muestra, reducido);
  }
  function seguir(x: number, s: Sentido, t: number, quieto: boolean) {
    enVuelo = g.visible = true;
    const lider = planeo(x, s, t);
    for (const [i, a] of aves.entries()) a.posar(i ? planeo(x, s, t, i) : lider, quieto);
    return lider;
  }
  return {
    g,
    libres,
    seguir,
    soltar: () => {
      enVuelo = false;
    },
  };
}

import { huella, suelo } from './camino';

export const ZANCADA = 1.616;
const APOYO = 0.596;
const camino = { huella, suelo };
export type PistaDePaso = typeof camino;

export const cinta: PistaDePaso = {
  huella: (x, z = 0) => ({ x, z, y: 0, dx: 1, dz: 0 }),
  suelo: () => 0,
};

/** Marcha lateral del dromedario. El pie posterior toma tierra justo
 * antes que el delantero de ese costado. La huella permanece fija
 * hasta el despegue, también en las curvas y con cambios de velocidad. */
export function pisada(d: number, fase: number, costado: number, delante: boolean, pista = camino) {
  const ciclo = d / ZANCADA + fase + (costado < 0 ? 0.5 : 0) - (delante ? 0.087 : 0);
  const t = ciclo - Math.floor(ciclo);
  const inicio = d + (delante ? 0.544 : -0.544) - ZANCADA * (t - APOYO * 0.5);
  const u = Math.max(0, (t - APOYO) / (1 - APOYO));
  const arco = Math.sin(Math.PI * u);
  const p = pista.huella(inicio + ZANCADA * u * u * (3 - 2 * u), costado * (0.201 + 0.037 * arco));
  const paso = 0.097;
  const h1 = pista.suelo(p.x - p.dx * paso, p.z - p.dz * paso);
  const h2 = pista.suelo(p.x + p.dx * paso, p.z + p.dz * paso);
  const vuelo = arco * (delante ? 0.183 : 0.152);
  return {
    ...p, y: p.y + vuelo, vuelo,
    inclina: Math.atan2(h2 - h1, 2 * paso) - 0.424 * Math.sin(2 * Math.PI * u),
    enSuelo: !u,
  };
}

export function porte(d: number, fase: number, pista = camino) {
  const p = pista.huella(d), ant = pista.huella(d - 0.564), sig = pista.huella(d + 0.564);
  const a = (fase + d / ZANCADA) * 2 * Math.PI;
  const cabeceo = Math.atan2(sig.y - ant.y, 1.128) - 0.017 * Math.cos(a * 2 - 0.46);
  const balanceo = 0.037 * Math.sin(a + 0.53);
  const altura = 1.366 + (sig.y + ant.y) * 0.5 - p.y + 0.017 * Math.sin(2 * a - 1.28);
  return { ...p, a, cabeceo, balanceo, altura };
}

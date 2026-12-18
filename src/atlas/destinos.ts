import geografia from '../data/geografia.json';
import { ISLAS, proyectarLugar, type IslaId, type Punto } from '../data/islas';
import { PUEBLOS, type Pueblo } from '../data/pueblos';

export interface DestinoCarta {
  pueblo: Pueblo;
  escala?: string;
  nombre: string;
  municipio: string;
  punto: Punto;
}

/** Una terminal puede abrir un pueblo y una misma visita puede tener varias
 * entradas. El POI principal y cada escala tienen su punto en la isla. */
function destinos(isla: IslaId): DestinoCarta[] {
  const puntos: Record<string, number[]> = geografia[isla];
  const visitas: DestinoCarta[] = [];
  for (const pueblo of Object.keys(PUEBLOS) as Pueblo[]) {
    const lugar = PUEBLOS[pueblo];
    if (lugar.isla !== isla) continue;
    const punto = proyectarLugar(puntos[lugar.poi]);
    const principal = { pueblo, nombre: lugar.nombre, municipio: lugar.municipio, punto };
    visitas.push(principal);
    for (const { nombre, acceso } of lugar.rincones) {
      if (acceso) visitas.push({
        ...principal, nombre, escala: acceso, punto: proyectarLugar(puntos[acceso]),
      });
    }
  }
  return visitas;
}

export const ESCALAS = Object.values(ISLAS)
  .map(isla => ({ isla, lugares: destinos(isla.id) }))
  .filter(grupo => grupo.lugares.length);

/** Las escalas entran por el mismo pueblo, cada una por su propio rincón. */
export function escalaDeIsla(isla: IslaId, poi: string) {
  return ESCALAS.find(g => g.isla.id === isla)?.lugares.find(d => d.escala === poi);
}

/** Posición de los nombres sobre el relieve y zona táctil de cada isla.
 * El centro geográfico del mapa se conserva aunque se aparte un rótulo. */
const rotulos: Record<IslaId, [number, number]> = {
  'la-palma': [0.122, 0.243],
  'el-hierro': [0.111, 0.927],
  'la-gomera': [0.249, 0.775],
  tenerife: [0.371, 0.389],
  'gran-canaria': [0.54, 0.89],
  fuerteventura: [0.809, 0.734],
  lanzarote: [0.714, 0.277],
  'la-graciosa': [0.849, 0.08],
};
export const proporcionCarta = 1536 / 2752;
export function posicionCarta(punto: Punto, ancho: number) {
  return { x: punto.x * ancho / 2752, y: punto.y * ancho / 2752 };
}
export function nombreCarta(isla: IslaId, ancho: number) {
  const [u, v] = rotulos[isla];
  return { x: u * ancho, y: v * ancho * proporcionCarta };
}

/** Se puede pulsar sobre una isla o sobre su nombre. En los pasos
 * estrechos se compara la distancia a ambas islas antes de decidir. */
export function islaEnCarta(x: number, y: number, ancho: number): IslaId | undefined {
  let cerca = Infinity, resultado: IslaId | undefined;
  const px = letraCarta(ancho);
  for (const { isla, lugares } of ESCALAS) {
    const centro = posicionCarta(isla.mapaMundo, ancho), nombre = nombreCarta(isla.id, ancho);
    const dx = Math.max(0, Math.abs(x - nombre.x) - px * 0.235 * isla.nombre.length);
    let distancia = Math.min(Math.hypot(dx, y - nombre.y), Math.hypot(x - centro.x, y - centro.y));
    for (const lugar of lugares) {
      const p = posicionCarta(lugar.punto, ancho);
      distancia = Math.min(distancia, Math.hypot(x - p.x, y - p.y));
    }
    if (distancia < cerca && distancia <= Math.max(25, ancho * 0.09)) {
      cerca = distancia;
      resultado = isla.id;
    }
  }
  return resultado;
}

export const letraCarta = (ancho: number) => Math.min(20, Math.max(10.3, ancho * 0.027));

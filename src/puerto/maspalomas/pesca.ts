import { arena } from '../sitios/dunas-plano';

/** Ángulo del eje pico-cola respecto a +x. Las tres orillas tienen
 * distinta pendiente. Cada dedo se levanta del fondo del mapa. */
export const GARZAS = [
  { x: -32.11, z: 21.49, giro: -1.244, ritmo: 1, fase: 0 },
  { x: -29.66, z: 16.48, giro: 1.982, ritmo: 0.913, fase: 3.49 },
  { x: -33.493, z: 12.404, giro: -1.438, ritmo: 0.841, fase: 7.65 },
] as const;
export type PuntoPesca = (typeof GARZAS)[number];
export const CICLO = 11.6;
export const POSTURAS = [1.5, 3.19, 5.732, 6.86];
export const PICO = 0.359;
const suave = (t: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const ventana = (t: number, a: number, b: number, c: number, d: number) => suave(t, a, b) - suave(t, c, d);

export function suelo(g: PuntoPesca, x: number, z: number) {
  const c = Math.cos(g.giro),
    s = Math.sin(g.giro);
  return arena(g.x + c * x + s * z, g.z - s * x + c * z);
}

function paso(g: PuntoPesca, t: number, lado: number, nivel: number) {
  const inicio = lado === 1 ? 0.371 : 1.381;
  const regreso = lado === 1 ? 8.392 : 7.381;
  const salir = suave(t, inicio, inicio + 0.817),
    volver = suave(t, regreso, regreso + 0.817);
  const levanta = Math.sin(Math.PI * (salir - volver));
  const rasca = lado === 1 ? ventana(t, 2.52, 2.816, 3.719, 4.062) : 0;
  const x = (lado === 1 ? 0.001 : -0.214) + 0.26 * (salir - volver) + rasca * 0.043 * Math.sin(16 * (t - 2.53));
  const z = lado * 0.061;
  const fondo = suelo(g, x, z) - nivel;
  const y = fondo + levanta * (0.092 - fondo) + rasca * (0.018 - fondo + 0.046 * Math.cos(16 * (t - 2.53)));
  return { x, y, z, levanta, fondo };
}

/** Secuencia en coordenadas del ave, y = 0 en la lámina de agua.
 * Las patas tienen fases sin solape para mantener siempre un apoyo. */
export function pescar(g: PuntoPesca, reloj: number, nivel: number) {
  const t = reloj % CICLO;
  const alza = ventana(t, 0, 2.28, 7.163, 9.578);
  const rasca = ventana(t, 2.53, 2.89, 3.68, 4.054);
  const espera = ventana(t, 3.16, 4.574, 5.664, 6.206);
  const ataque = ventana(t, 5.398, 5.695, 5.786, 6.411);
  const estira = ventana(t, 6.106, 6.661, 7.356, 8.528);
  const derecha = paso(g, t, 1, nivel),
    izquierda = paso(g, t, -1, nivel);
  const pulso = Math.sin((t * 6 * Math.PI) / CICLO);
  const x = -0.098 + 0.26 * alza + 0.046 * ataque;
  const y = 0.373 + 0.013 * (derecha.levanta + izquierda.levanta) + 0.006 * pulso - 0.034 * espera - 0.061 * ataque;
  const giro = 0.064 - 0.164 * espera - 0.242 * ataque + 0.067 * estira;
  const cabeza = {
    x: x + 0.188 + 0.018 * pulso + 0.106 * espera + 0.089 * rasca + 0.279 * ataque,
    y: y + 0.342 + 0.023 * pulso - 0.105 * rasca - 0.056 * espera - 0.362 * ataque + 0.075 * estira,
    giro: -0.166 - 0.096 * pulso - 0.158 * rasca - 0.266 * espera - 0.431 * ataque + 0.181 * estira,
  };
  const punta = { x: cabeza.x + PICO * Math.cos(cabeza.giro), y: cabeza.y + PICO * Math.sin(cabeza.giro) };
  return {
    t,
    x,
    y,
    giro,
    cabeza,
    punta,
    derecha,
    izquierda,
    ataque,
    rasca,
    espera,
    pose: t < 2.49 ? 0 : t < 4.481 ? 1 : t < 6.093 ? 2 : t < 7.64 ? 3 : 0,
  };
}

/** El alevín se aparta antes de que entre el pico, salta hacia el
 * centro de la Charca y se hunde antes de volver a su posición. */
export function alevin(t: number) {
  const u = suave(t, 3.8, 5.576);
  const huida = suave(t, 5.466, 6.071);
  const salto = Math.max(0, Math.min(1, (t - 5.528) / 0.509));
  return {
    x: 0.412 + 0.593 * u + 0.132 * huida,
    z: -0.091 + 0.091 * u - 0.684 * huida,
    y: -0.154 + 0.158 * ventana(t, 3.721, 4.418, 5.819, 6.178) + 0.139 * Math.sin(Math.PI * salto),
    giro: huida * 1.418 + 0.116 * Math.cos(23 * t),
    cabeceo: salto === 0 || salto === 1 ? 0 : 0.335 * Math.sin(2 * Math.PI * salto),
  };
}

/** La hora de cada pisada depende del fondo bajo ese pie. Se resuelve al
 * entrar en el lugar y se repite con el reloj de la animación. Así no
 * se pierden contactos entre fotogramas ni cambian al ralentizar. */
export function contactos(g: PuntoPesca, nivel: number) {
  function punto(a: number, b: number, motivo: 'izquierda' | 'derecha' | 'punta' | 'pez') {
    function posicion(t: number) {
      if (motivo === 'pez') return alevin(t);
      const q = pescar(g, t, nivel);
      if (motivo === 'punta') return { ...q.punta, z: 0 };
      return q[motivo];
    }
    const entra = posicion(a).y > 0;
    for (let i = 0; i < 13; i++) {
      const m = (a + b) / 2;
      const encima = posicion(m).y > 0;
      if (encima === entra) a = m;
      else b = m;
    }
    const t = (a + b) / 2,
      p = posicion(t);
    const c = Math.cos(g.giro),
      s = Math.sin(g.giro);
    return { x: g.x + c * p.x + s * p.z, z: g.z - s * p.x + c * p.z, t, motivo, entra };
  }
  return [
    punto(0.8, 1.21, 'derecha'),
    punto(1.81, 2.22, 'izquierda'),
    punto(2.99, 3.137, 'derecha'),
    punto(3.38, 3.51, 'derecha'),
    punto(3.74, 3.92, 'derecha'),
    punto(5.52, 5.74, 'punta'),
    punto(5.761, 6.16, 'punta'),
    punto(5.76, 6.12, 'pez'),
    punto(7.783, 8.22, 'izquierda'),
    punto(8.82, 9.26, 'derecha'),
  ];
}

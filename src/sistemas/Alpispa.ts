/** Movimiento local sobre el borde del pilar. Las patas quedan quietas
 * en cada apoyo. Todos los tiempos son segundos del reloj de observación. */
export const VUELTA = 10;
export const POSTURAS = [0.89, 2.426, 3.682, 7.312] as const;
const { sin, cos, PI } = Math;
const fase = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
function curva(t: number, a: number, b: number) {
  const u = fase(t, a, b);
  return u * u * (3 - 2 * u);
}
const parabola = (p: number) => 4 * p * (1 - p);

export function alpispa(tiempo: number) {
  const t = ((tiempo % VUELTA) + VUELTA) % VUELTA;
  const s = fase(t, 2.25, 2.562),
    v = fase(t, 3.154, 4.223);
  const salto = parabola(s),
    vuelo = parabola(v);
  const bajar = parabola(fase(t, 2.009, 2.257)) + parabola(fase(t, 2.917, 3.162)) + 0.67 * parabola(fase(t, 4.223, 4.492));
  const pasos = 6 * fase(t, 6.12, 8.24);
  const giro = -PI * (curva(t, 5.25, 5.928) - curva(t, 8.472, 9.087));
  const x = -0.179 + 0.098 * s + 0.286 * v - (0.384 * pasos) / 6;
  const altura = 0.081 * salto + 0.432 * vuelo;
  const y = 0.112 + altura - 0.02 * bajar + 0.007 * sin(pasos * PI) ** 2 + 0.003 * sin(4 * PI * t);
  const inclinar = curva(t, 1.31, 1.572) - curva(t, 1.699, 2.042) + curva(t, 4.495, 4.782) - curva(t, 4.941, 5.172);
  const mira = curva(t, 2.662, 3.104) - curva(t, 3.719, 4.276);
  const alas = curva(v, 0, 0.138) - curva(v, 0.802, 1);
  const pecho = 0.092 - 0.265 * inclinar + 0.166 * mira - 0.177 * vuelo * (2 * v - 1);
  const cabeza = {
    x: x + 0.081 * cos(giro),
    y: y + 0.074 - 0.042 * inclinar + 0.018 * mira,
    z: -0.081 * sin(giro),
    angulo: 0.275 * mira - 0.559 * inclinar + 0.037 * cos(4 * PI * t),
  };
  const pico = {
    x: cabeza.x + 0.116 * cos(cabeza.angulo) * cos(giro),
    y: cabeza.y + 0.116 * sin(cabeza.angulo),
    z: cabeza.z - 0.116 * cos(cabeza.angulo) * sin(giro),
  };
  const mosca = curva(t, 2.533, 3.682);
  const mosquita = {
    x: pico.x + (1 - mosca) * (0.109 + 0.062 * sin(t * 8)),
    y: pico.y + (1 - mosca) * (0.128 + 0.061 * cos(t * 12)),
    z: 0.042 * (1 - mosca),
    visible: t >= 1.929 && t < 3.682,
  };
  // Cada pie avanza solo en tres de los seis pasos. El primero y el
  // último son medios pasos, para arrancar y acabar con ambos apoyados.
  function pie(signo: number) {
    let avance = 0,
      elevacion = 0;
    for (let i = signo < 0 ? 0 : 1; i < 6; i += 2) {
      const u = fase(pasos, i, i + 1);
      const l = i === 0 || i === 5 ? 1.5 : i === 4 || i === 1 ? 2.5 : 2;
      avance += l * curva(u, 0, 1);
      elevacion += 0.028 * parabola(u);
    }
    const dx = 0.064 * (avance - pasos);
    const punta = 0.013 * signo + dx - 0.066 * alas;
    return { x: punta, y: altura - y + elevacion + 0.029 * alas + 0.018 * salto, z: 0.025 * signo };
  }
  return {
    t,
    x,
    y,
    giro,
    salto,
    vuelo,
    alas,
    cabeza,
    pico,
    mosquita,
    pecho,
    cola: 0.077 + 0.224 * sin(6 * PI * t) * (0.81 + 0.19 * cos(2 * PI * t)) * (1 - alas) - 0.207 * alas,
    aleteo: alas * (0.25 + 1.197 * sin(v * 16 * PI)),
    izq: pie(-1),
    der: pie(1),
    pose: t < 2.023 ? 0 : t < 3.1 ? 1 : t < 4.223 ? 2 : t < 8.93 ? 3 : 0,
  };
}

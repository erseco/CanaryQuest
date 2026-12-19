/** Marcha en metros y segundos. La fase depende de la distancia recorrida,
 * así los pies se paran enseguida al chocar y aceleran con el viajero. */
export const ANDAR = 3.8;
export const CORRER = 6.1;
export const CADERA = 0.515;
export const HUESO = 0.23;
export const TOBILLO = 0.09;

/** Radianes de avance del paso por metro recorrido. */
export const frecuencia = (peso: number) => 3.77 - 0.93 * Math.max(0, peso - 0.9);

export function pasoViajero(fase: number, peso: number, distancia: number, dt: number) {
  const rapidez = dt > 0 ? Math.min(CORRER, distancia / dt) : 0;
  const meta = Math.min(1, rapidez / ANDAR) + Math.max(0, rapidez - ANDAR) / (CORRER - ANDAR) * 0.42;
  peso += (meta - peso) * (1 - Math.exp(-19 * dt));
  return { fase: fase + Math.min(distancia, dt * CORRER) * frecuencia(peso), peso };
}

export function apoyo(fase: number, peso: number) {
  const carrera = Math.min(1, Math.max(0, (peso - 1) / 0.42));
  const marcha = Math.min(1, peso);
  const sen = Math.sin(fase), cos = Math.cos(fase);
  const z = sen * (0.232 * marcha + 0.06 * carrera);
  // Se baja la cadera al abrir la zancada. La pierna estirada siempre alcanza el suelo.
  const limite = Math.sqrt((2 * HUESO) ** 2 - z * z) - CADERA + TOBILLO;
  const altura = Math.min(limite, 0.012 * marcha + 0.032 * carrera - sen * sen * (0.05 * marcha + 0.053 * carrera));
  function pierna(sentido: number) {
    const balanceo = Math.max(0, sentido * cos);
    const elevacion = balanceo ** 2 * (0.107 * marcha + 0.063 * carrera);
    const vertical = CADERA + altura - TOBILLO - elevacion;
    const angulo = Math.atan2(-sentido * z, vertical);
    const flexion = Math.acos(Math.min(1, Math.hypot(z, vertical) / (2 * HUESO)));
    return {
      cadera: angulo - flexion,
      rodilla: 2 * flexion,
      tobillo: -angulo - flexion - sentido * sen * elevacion * 2.45,
    };
  }
  return { altura, carrera, izquierda: pierna(1), derecha: pierna(-1) };
}

export function girar(rumbo: number, destino: number, dt: number) {
  const diferencia = Math.atan2(Math.sin(destino - rumbo), Math.cos(destino - rumbo));
  return rumbo + diferencia * (1 - Math.exp(-18 * dt));
}

/** En cada máximo de la zancada, la bota adelantada toca el suelo.
 * Con el límite de tiempo del juego nunca se salta un apoyo completo. */
export function nuevaPisada(anterior: number, fase: number) {
  const indice = Math.floor(fase / Math.PI + 0.5);
  if (indice <= Math.floor(anterior / Math.PI + 0.5)) return;
  return indice % 2 ? 'Bota izquierda' : 'Bota derecha';
}

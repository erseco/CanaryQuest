type Punto = [x: number, y: number, z: number];
type Apoyo = 'jardin' | 'pared' | 'bronce';
type Trayecto = 'subir' | 'bajar' | 'salir';
export type MiradaTabobo = 'libre' | 'torre' | 'cerca' | 'seguir';

const { PI, sin, cos, min, max, hypot, atan2 } = Math;
const fase = (u: number) => max(0, min(1, u));
const suave = (t: number, a: number, b: number) => {
  const u = fase((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const pulso = (t: number, desde: number, hasta: number) => sin(PI * fase((t - desde) / (hasta - desde))) ** 2;
const orientar = (a: number, b: number, u: number) => a + atan2(sin(b - a), cos(b - a)) * u;

export const POSADEROS: Record<Apoyo, Punto> = {
  jardin: [-3.608, 2.4145, 7.084],
  pared: [-7.651, 5.2655, 6.937],
  bronce: [4.236, 7.5655, -1.228],
};
const direccion = { jardin: 0.137, pared: 0.279, bronce: -1.394 };
export const TIEMPO_VUELO = { subir: 1.829, bajar: 1.699, salir: 2.564 };
const desde: Record<Trayecto, Apoyo> = { subir: 'jardin', bajar: 'pared', salir: 'bronce' };
const hacia: Record<Trayecto, Apoyo> = { subir: 'pared', bajar: 'jardin', salir: 'jardin' };

// El segundo tramo sigue la tangente de salida del primero. El ave
// gana altura sobre el patio antes de alcanzar la azotea.
const curva: Record<Trayecto, Punto[]> = {
  subir: [
    [-3.63, 3.456, 5.818],
    [-3.659, 4.282, 4.792],
    [-4.893, 4.962, 4.711],
    [-6.127, 5.642, 4.63],
    [-7.931, 5.949, 5.734],
  ],
  bajar: [
    [-7.096, 5.947, 5.635],
    [-6.013, 5.283, 4.253],
    [-4.824, 4.696, 4.487],
    [-3.635, 4.109, 4.721],
    [-3.423, 3.401, 5.792],
  ],
  salir: [
    [5.876, 8.48, -1.23],
    [6.964, 8.871, 3.126],
    [3.482, 7.997, 4.118],
    [0, 7.123, 5.11],
    [-3.734, 3.981, 4.268],
  ],
};
function ruta(c: Trayecto, u: number): Punto {
  const [a, b, m, d, e] = curva[c];
  const inicio = POSADEROS[desde[c]],
    fin = POSADEROS[hacia[c]];
  const t = (u <= 0.5 ? u : u - 0.5) * 2,
    s = 1 - t;
  const v = (i: number) =>
    u <= 0.5
      ? s * s * s * inicio[i] + 3 * s * s * t * a[i] + 3 * s * t * t * b[i] + t * t * t * m[i]
      : s * s * s * m[i] + 3 * s * s * t * d[i] + 3 * s * t * t * e[i] + t * t * t * fin[i];
  return [v(0), v(1) + 0.143 * sin(5 * PI * u) * sin(PI * u) ** 2, v(2)];
}
export const VUELO_LENTO = 0.27;
export const CANTO = 0.434;
export function garganta(t: number) {
  let fuerza = 0;
  for (let i = 0; i < 4; i++) fuerza += pulso(t, 0.211 * i, 0.211 * i + 0.158);
  return fuerza;
}
export function quietoEn(s: Apoyo, t: number, quietud = false) {
  const [x, y, z] = POSADEROS[s];
  const u = quietud ? 0 : t % 6.914;
  const picar = s === 'jardin' ? max(pulso(u, 1.687, 2.369), pulso(u, 2.398, 2.993), pulso(u, 5.114, 5.761)) : 0;
  const cresta = quietud ? 0.944 : max(1 - suave(u, 0.43, 1.51), 0.647 * pulso(u, 3.132, 4.148));
  return {
    x,
    y,
    z,
    rumbo: direccion[s],
    cabeceo: 0,
    peralte: 0,
    tiempo: u,
    picar,
    cresta,
    voz: quietud || s === 'bronce' ? 0 : garganta(u - CANTO),
    apertura: 0,
    encuadre: 0,
    aleteo: 0,
    pose: s === 'pared' ? 2 : 0,
    apoyo: s as Apoyo | undefined,
  };
}
export type GestoTabobo = ReturnType<typeof quietoEn>;
export function vueloDeTabobo(c: Trayecto, u: number): GestoTabobo {
  const t = fase(u);
  if (t === 0) return { ...quietoEn(desde[c], 0), cresta: 0 };
  if (t === 1) return quietoEn(hacia[c], 0);
  const [x, y, z] = ruta(c, t);
  const a = ruta(c, max(0, t - 0.004)),
    b = ruta(c, min(1, t + 0.004));
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2];
  const elevar = suave(t, 0, 0.117),
    recoger = suave(t, 0.876, 1);
  const apertura = elevar * (1 - recoger);
  const rumbo = orientar(orientar(direccion[desde[c]], -atan2(dz, dx), elevar), direccion[hacia[c]], recoger);
  const tiempo = t * TIEMPO_VUELO[c];
  // Batidos agrupados, con un planeo corto antes del giro.
  const frecuencia = tiempo * 4.615 + 0.193 * sin(9.117 * tiempo) + 0.052 * sin(16.137 * tiempo);
  const aleteo = sin(2 * PI * frecuencia + 0.168) * (1 - 0.861 * pulso(t, 0.347, 0.686));
  const cabeceo = apertura * max(-0.47, min(0.556, atan2(dy, hypot(dx, dz)) * 0.617)) + 0.19 * pulso(t, 0.79, 0.976);
  const peralte = (c === 'subir' ? -1 : 1) * 0.491 * sin(PI * t) * sin(4.516 * t);
  return {
    x,
    y,
    z,
    rumbo,
    cabeceo,
    peralte,
    tiempo,
    picar: 0,
    cresta: suave(t, 0.869, 1),
    voz: 0,
    apertura,
    aleteo,
    encuadre: 1,
    pose: c === 'subir' ? 1 : 3,
    apoyo: undefined,
  };
}

export interface ObservacionTabobo {
  lento: boolean;
  pausa: boolean;
  pose: number;
}

export function pasosDeTabobo() {
  let modo: MiradaTabobo = 'libre',
    apoyo: Apoyo = 'jardin',
    viaje: Trayecto | undefined;
  let tiempo = 0,
    alarma = false,
    espanto = false,
    previo = 0,
    regreso = false;
  function repique() {
    if (modo === 'torre' && !viaje && apoyo === 'bronce') alarma = true;
  }
  function avanzar(dt: number, vista: MiradaTabobo, distancia: number, reducir: boolean, mirar?: ObservacionTabobo) {
    if (modo !== vista) {
      if (vista === 'cerca' || vista === 'torre') {
        apoyo = vista === 'torre' ? 'bronce' : 'jardin';
        tiempo = 0;
        viaje = undefined;
        espanto = false;
      }
      if (vista === 'seguir') {
        tiempo = 0;
        apoyo = 'jardin';
        viaje = undefined;
        regreso = false;
      }
      modo = vista;
      alarma = false;
    }
    const seguir = modo === 'seguir';
    if (reducir) {
      viaje = undefined;
      tiempo = 0;
      if (alarma) {
        espanto = true;
        alarma = false;
      }
      if (seguir) {
        switch (mirar?.pose) {
          case 1:
            return vueloDeTabobo('subir', 0.316);
          case 2:
            return quietoEn('pared', 0, true);
          case 3:
            return vueloDeTabobo('bajar', 0.567);
          default:
            return quietoEn('jardin', 2.028);
        }
      }
      if (modo === 'libre') apoyo = distancia < 2.469 ? 'pared' : 'jardin';
      if (modo === 'torre') apoyo = espanto ? 'jardin' : 'bronce';
      return quietoEn(apoyo, 0, true);
    }
    if (dt > 0 && !(seguir && mirar?.pausa)) {
      const k = seguir && mirar?.lento ? VUELO_LENTO : 1;
      tiempo += dt * k;
      if (viaje && tiempo >= TIEMPO_VUELO[viaje]) {
        tiempo -= TIEMPO_VUELO[viaje];
        apoyo = hacia[viaje];
        viaje = undefined;
        regreso = true;
      }
      if (!viaje) {
        if (apoyo === 'bronce' && (alarma || modo === 'libre')) {
          viaje = 'salir';
          tiempo = 0;
          alarma = false;
          espanto = true;
        } else if (seguir || modo === 'libre') {
          const prisa = !seguir && apoyo === 'jardin' && distancia < 2.46;
          const esperar = apoyo === 'pared' && !seguir && distancia < 3.014;
          const limite = apoyo === 'jardin' ? (seguir ? 3.079 : 6.62) : seguir ? 1.993 : 4.247;
          if (prisa || (!esperar && tiempo >= limite)) {
            tiempo = prisa || (!seguir && previo < 3.014) ? 0 : Math.min(dt * k, tiempo - limite);
            viaje = apoyo === 'pared' ? 'bajar' : 'subir';
          }
        }
      }
      previo = distancia;
    }
    const p = viaje ? vueloDeTabobo(viaje, tiempo / TIEMPO_VUELO[viaje]) : quietoEn(apoyo, tiempo);
    // Abrir el encuadre antes de que asomen las remeras. Mantener la
    // distancia en los aleteos, sin perseguir las puntas con el zoom.
    if (seguir) {
      if (mirar) mirar.pose = p.pose;
      if (viaje) p.encuadre = 1;
      else if (apoyo === 'pared') p.encuadre = 1 - 0.326 * pulso(tiempo, 0, 1.993);
      else p.encuadre = max(regreso ? 1 - suave(tiempo, 0, 1.293) : 0, suave(tiempo, 1.786, 3.012));
    }
    return p;
  }
  return { avanzar, repique };
}

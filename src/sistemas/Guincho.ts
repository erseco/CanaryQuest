/** Pasada imaginada de un guincho adulto frente a la ensenada.
 * La altura se mide sobre el agua y no sobre los paseos del puerto. */
const { sin, PI, max, min, atan2, hypot } = Math;
export const CONTACTO = 4.663;
export const ENTRADA = { x: 1.217, z: 18.746 };
export const PERIODO = 23.8;
export const LENTO = 0.237,
  SEGUIR = 0.701;
export type VelocidadGuincho = 1 | typeof SEGUIR | typeof LENTO;
const poses = [1.01, 3.058, 4.492, 5.438];

// Segundos, posición del esternón y tangente en metros por segundo.
// Conserva velocidad entre arcos y frena en el agua, no en el aire.
type Paso = [number, number, number, number, number, number, number];
const pasos: Paso[] = [
  [0, -5.653, 8.314, 24.282, 3.54, -0.411, -3.785],
  [1.65, -1.481, 7.708, 19.843, 1.31, -0.246, -0.962],
  [2.717, -0.713, 7.622, 19.314, 0.274, -0.343, -0.18],
  [3.458, -0.49, 7.181, 19.134, 0.851, -0.918, -0.236],
  [4.1, 0.277, 4.657, 18.922, 1.608, -6.76, -0.348],
  [CONTACTO, ENTRADA.x, 0.281, ENTRADA.z, 1.664, -8.351, -0.216],
  [4.821, 1.443, -0.097, 18.734, 1.23, 0.16, 0.036],
  [5.176, 1.966, 0.238, 18.793, 1.694, 1.772, 0.336],
  [6.417, 4.759, 2.284, 20.47, 2.179, 1.365, 2.283],
  [8.102, 7.236, 4.436, 25.573, 0.921, 1.159, 3.446],
  [11.662, 4.717, 7.635, 38.813, -2.545, 0.547, 2.073],
  [15.278, -7.984, 8.973, 42.902, -3.73, 0.11, -0.687],
  [19.341, -16.934, 9.472, 38.27, 0.47, -0.014, -3.117],
  [PERIODO, -5.653, 8.314, 24.282, 3.54, -0.411, -3.785],
];
function trayectoria(t: number) {
  let i = 1;
  while (i < pasos.length - 1 && t > pasos[i][0]) i++;
  const a = pasos[i - 1],
    b = pasos[i],
    d = b[0] - a[0],
    u = (t - a[0]) / d,
    v = 1 - u;
  const h = u * u * (3 - 2 * u);
  const pos = (k: number) => a[k] * (1 - h) + b[k] * h + u * v * d * (v * a[k + 3] - u * b[k + 3]);
  const vel = (k: number) => (6 * u * v * (b[k] - a[k])) / d + v * (1 - 3 * u) * a[k + 3] + u * (3 * u - 2) * b[k + 3];
  return { x: pos(1), y: pos(2), z: pos(3), vx: vel(1), vy: vel(2), vz: vel(3) };
}
function subir(t: number, a: number, b: number) {
  const u = max(0, min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

export function pasadaGuincho(t: number) {
  t = ((t % PERIODO) + PERIODO) % PERIODO;
  const p = trayectoria(t);
  const fase = (a: number, b: number, c: number, d: number) => subir(t, a, b) * (1 - subir(t, c, d));
  const mirar = fase(0.41, 2.423, 3.411, 4.421);
  const freno = fase(0.578, 1.956, 3.328, 3.814);
  const salir = fase(4.795, 5.121, 7.972, 9.384);
  const calar = fase(3.21, 3.988, 4.349, 4.759);
  const patas = fase(3.696, 4.305, 5.332, 6.193);
  const recoger = fase(3.553, 4.064, 4.343, 4.695);
  const estirar = fase(3.974, 4.378, 4.47, 4.77);
  const arriba = fase(4.161, 4.638, 4.974, 5.337);
  const giro = fase(5.772, 6.833, 7.756, 8.784) + fase(9.353, 10.572, 21.556, 23.714);
  const batida = freno * 0.87 + salir + 0.279 * fase(12.688, 13.418, 14.817, 16.321);
  // En el ascenso las alas trabajan muy por encima del agua.
  const a = sin(PI * (t - 5.156) * 4.37),
    b = sin(PI * (t - 5.237) * 4.37);
  const alzar = 0.124 + arriba * 0.997 + batida * (a * 0.704 + 0.182) + salir * 0.284 * (1 - subir(t, 5.529, 6.093));
  const ala = batida * b * 0.369 + 0.111 * mirar - 0.048;
  const mirada = atan2(p.vx, p.vz);
  const cabeceo = 0.913 * calar - 0.196 * salir + 0.074 * freno;
  const ladeo = -0.35 * giro + 0.15 * fase(0.313, 0.937, 1.572, 2.053) - 0.067 * mirar;
  const ojos = 0.7 * mirar + 0.191 * calar + 0.283 * arriba;
  const abrir = 0.201 + 0.745 * freno + 0.597 * salir + 0.587 * arriba;
  const tiempoAgua = t - CONTACTO;
  const pose = t < 1.649 || t > 7.923 ? 0 : t < 3.661 ? 1 : t < 4.948 ? 2 : 3;
  return {
    ...p,
    t,
    tiempoAgua,
    pose,
    mirada,
    cabeceo,
    ladeo,
    ojos,
    patas,
    alzar,
    ala,
    recoger,
    abrir,
    batida,
    arriba,
    estirar,
    ancho: 1 - 0.49 * recoger - 0.367 * arriba,
    velocidad: hypot(p.vx, p.vy, p.vz),
  };
}
export type Guincho = ReturnType<typeof pasadaGuincho>;
type Mandos = { lento: boolean; pausa: boolean; pose: number };
export function vueloGuincho() {
  let segundo = 17.967,
    previo = '',
    quieto = false,
    perfil = 0;
  function avanzar(dt: number, modo: 'lejos' | 'planeo' | 'lance', reducir: boolean, v?: Mandos) {
    const cerca = modo !== 'lejos',
      observando = modo === 'lance';
    if (modo !== previo && cerca) {
      segundo = 1;
      perfil = 0;
    }
    if (reducir) segundo = observando && v ? (poses[v.pose] ?? poses[0]) : cerca ? poses[0] : 0.441;
    else if (dt > 0 && !(observando && v?.pausa)) {
      if (modo === 'planeo') {
        segundo = 1;
        perfil += dt;
      } else segundo = (segundo + dt * (observando ? (v?.lento ? LENTO : SEGUIR) : 1)) % PERIODO;
    }
    if (quieto !== reducir && v) v.pausa = false;
    previo = modo;
    quieto = reducir;
    const g = pasadaGuincho(segundo);
    if (modo === 'planeo' && !reducir) {
      g.t += perfil;
      g.y += 0.037 * sin(perfil * 2.311);
      g.ojos += 0.175 * sin(perfil * 1.767);
      g.alzar += 0.132 * sin(perfil * 3.449);
      g.ala += 0.128 * sin(perfil * 3.449 - 0.722);
    }
    if (!reducir && v) v.pose = g.pose;
    return g;
  }
  return { avanzar };
}

import { alAgua, CESTOS, distancia, freno, type Freno, type Agua, type Barquilla } from './Barquilla';

export const ALCANCE = 2.89,
  FUERZA = 2.98;
const PASOS = 40;
const DERIVA = [
  { x: 0.071, z: 0 },
  { x: -0.019, z: -0.082 },
  { x: 0.072, z: 0.043 },
];

export function corriente(b: Barquilla) {
  return DERIVA[b.recogidos] ?? { x: 0, z: 0 };
}

export function alcanza(b: Barquilla) {
  const c = CESTOS[b.recogidos];
  if (!c || distancia(b, c) > ALCANCE) return false;
  // El cabo también tiene que pasar limpio entre las defensas.
  for (let i = 1; i < 16; i++) {
    const u = i / 16;
    if (freno({ x: b.x + (c.x - b.x) * u, z: b.z + (c.z - b.z) * u }, 0.158)) return false;
  }
  return true;
}

export type Palada = { puntos: Agua[]; fin: Barquilla; freno?: Freno; giro: number };

// La deriva crece con el cuadrado de la distancia de la palada. Los mismos
// puntos sirven para la guía de puntería, la animación y el guardado.
export function probar(b: Barquilla, rumbo: Agua): Palada {
  const c = CESTOS[b.recogidos],
    d = Math.hypot(rumbo.x, rumbo.z);
  const puntos: Agua[] = [b];
  if (!c || !Number.isFinite(d) || d < 0.01 || alcanza(b)) return { puntos, fin: b, giro: b.giro };
  const fuerza = Math.min(d, FUERZA),
    agua = corriente(b),
    ux = rumbo.x / d,
    uz = rumbo.z / d;
  const giro = -Math.atan2(uz, ux);
  let obstaculo: Freno | undefined;
  for (let i = 1; i <= PASOS; i++) {
    const s = (fuerza * i) / PASOS;
    const p = { x: b.x + s * (ux + agua.x * s), z: b.z + s * (uz + agua.z * s) };
    obstaculo = freno(p);
    if (obstaculo) break;
    puntos.push(p);
    if (distancia(p, c) < 1.894) break;
  }
  const p = puntos[puntos.length - 1];
  if (distancia(p, b) < 0.144) return { puntos: [b], fin: b, giro, freno: obstaculo };
  return { puntos, fin: { ...p, giro, paladas: b.paladas + 1, recogidos: b.recogidos }, giro, freno: obstaculo };
}

export function surcar(p: Palada, t: number): Agua {
  const f = Math.min(1, Math.max(0, t)) * (p.puntos.length - 1);
  const i = Math.floor(f),
    a = p.puntos[i],
    b = p.puntos[i + 1] ?? a;
  return { x: a.x + (b.x - a.x) * (f - i), z: a.z + (b.z - a.z) * (f - i) };
}

export function tirar(b: Barquilla): Barquilla {
  if (!alcanza(b)) return b;
  const c = CESTOS[b.recogidos];
  return { ...b, recogidos: b.recogidos + 1, giro: -Math.atan2(c.z - b.z, c.x - b.x) };
}

export function orientar(b: Barquilla) {
  const c = CESTOS[b.recogidos];
  if (!c) return { x: 0, z: 0 };
  const k = FUERZA / Math.max(0.001, distancia(b, c));
  return { x: (c.x - b.x) * k, z: (c.z - b.z) * k };
}

// Despeja r en destino = r + corriente * |r|². Se usa la raíz menor,
// racionalizada para mantener precisión en desplazamientos pequeños.
function compensar(b: Barquilla, p: Agua) {
  const a = corriente(b),
    dx = p.x - b.x,
    dz = p.z - b.z;
  const l = 1 + 2 * (a.x * dx + a.z * dz),
    m = dx * dx + dz * dz;
  const delta = l * l - 4 * m * (a.x * a.x + a.z * a.z);
  if (delta < 0 || l <= 0) return;
  const s = (2 * m) / (l + Math.sqrt(delta));
  if (s > FUERZA * FUERZA) return;
  return { x: dx - a.x * s, z: dz - a.z * s };
}

type Marca = Agua & { desde?: Marca };
// La pista enseña una única palada, ajustada a la corriente. La cuadrícula
// nace en el barco para admitir desvíos de cualquier tamaño y dirección.
export function pista(b: Barquilla): Agua | undefined {
  const c = CESTOS[b.recogidos];
  if (!c || alcanza(b)) return;
  const paso = 0.644,
    pendientes: Marca[] = [{ x: b.x, z: b.z }];
  const visitadas = new Set([0]);
  for (let i = 0; i < pendientes.length; i++) {
    const p = pendientes[i];
    if (distancia(p, c) <= ALCANCE && alcanza({ ...b, x: p.x, z: p.z })) {
      for (let fin: Marca | undefined = p; fin?.desde; fin = fin.desde) {
        const r = compensar(b, fin);
        if (!r) continue;
        const v = probar(b, r);
        if (!v.freno && (distancia(v.fin, fin) < 0.001 || alcanza(v.fin))) return r;
      }
    }
    const nx = Math.round((p.x - b.x) / paso),
      nz = Math.round((p.z - b.z) / paso);
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        const x = nx + dx,
          z = nz + dz,
          k = x * 128 + z;
        if (visitadas.has(k)) continue;
        const q = { x: b.x + x * paso, z: b.z + z * paso, desde: p };
        if (freno(q)) {
          visitadas.add(k);
          continue;
        }
        const r = compensar({ ...b, x: p.x, z: p.z }, q);
        if (!r || probar({ ...b, x: p.x, z: p.z }, r).freno) continue;
        visitadas.add(k);
        pendientes.push(q);
      }
  }
}

export function travesia(inicio: Barquilla) {
  const estela: Barquilla[] = [];
  let b = inicio;
  return {
    get barca() {
      return b;
    },
    get atras() {
      return estela.length > 0;
    },
    avanzar(r: Agua) {
      const p = probar(b, r);
      if (p.fin !== b) {
        estela.push(b);
        if (estela.length > 72) estela.shift();
        b = p.fin;
      }
      return p;
    },
    izar() {
      const nueva = tirar(b);
      if (nueva !== b) {
        b = nueva;
        estela.length = 0;
      }
      return b;
    },
    deshacer() {
      b = estela.pop() ?? b;
    },
    reiniciar() {
      estela.length = 0;
      b = alAgua(b.recogidos, b.paladas);
    },
  };
}

import * as T from 'three';
import type { Taller } from '../maqueta';

/** Sección de la cabeza de un hueco, recorrida desde la jamba derecha.
 * Las caras se reúnen con el resto de la cantería en un solo lote. */
type Curva = 'medio' | 'herradura' | 'bulbo' | 'diadema' | 'hastial' | 'apuntado';
function tallar(tipo: Curva) {
  const arco = tipo === 'herradura' ? 2.045 : Math.PI / 2;
  const puntos = Array.from({ length: 19 }, (_, i) => {
    const a = arco * (1 - i / 9);
    const seno = Math.sin(a),
      c = Math.cos(a);
    if (tipo === 'hastial') return [seno, 1 - Math.abs(seno)];
    if (tipo === 'apuntado') return [seno, Math.sqrt(1.44 - (0.2 + Math.abs(seno)) ** 2)];
    if (tipo === 'diadema') return [seno, 0.52 * c + 0.48 * (1 - Math.abs(seno)) ** 3];
    if (tipo === 'bulbo') return [seno * (0.81 + 0.523 * c), 0.817 * c + 0.183 * (1 - Math.abs(seno)) ** 4];
    return [seno, c];
  });
  const v: number[] = [];
  for (let i = 1; i < puntos.length; i++) {
    const [x, y] = puntos[i - 1],
      [u, w] = puntos[i];
    v.push(0, 0, 1, x, y, 1, u, w, 1, x, y, 0, u, w, 0, u, w, 1, x, y, 0, u, w, 1, x, y, 1);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geo.computeVertexNormals();
  return geo;
}

export const negro = '#253243',
  bronce = '#c38d44',
  marfil = '#fff2d6',
  piedra = '#c8b7a3';
export const oeste = -Math.PI / 2,
  este = Math.PI / 2;
export type Frente = ReturnType<ReturnType<typeof tallerFachadas>['frente']>;

export function tallerFachadas(t: Taller) {
  const arcos = new Map<Curva, T.BufferGeometry>();
  function frente(x: number, z: number, giro = 0) {
    const nx = Math.sin(giro),
      nz = Math.cos(giro);
    // u recorre la fachada hacia la derecha del observador, n sale hacia la calle.
    const punto = (u: number, n: number): [number, number] => [x + u * nz + n * nx, z - u * nx + n * nz];
    function pieza(
      geo: T.BufferGeometry,
      color: string,
      u: number,
      y: number,
      n: number,
      a: number,
      h: number,
      d: number,
      rz = 0,
      ry = 0,
    ) {
      const [px, pz] = punto(u, n);
      t.pieza(geo, color, px, y, pz, a, h, d, 0, giro + ry, rz);
    }
    const caja = (color: string, u: number, y: number, n: number, a: number, h: number, d: number, rz = 0, ry = 0) =>
      pieza(t.formas.caja, color, u, y, n, a, h, d, rz, ry);
    const flor = (color: string, u: number, y: number, n: number, r: number, h = r, d = r, rz = 0) =>
      pieza(t.formas.esfera, color, u, y, n, r, h, d, rz);
    const arco = (tipo: Curva, color: string, u: number, y: number, n: number, r: number, h: number, d: number) => {
      let geo = arcos.get(tipo);
      if (!geo) {
        geo = tallar(tipo);
        arcos.set(tipo, geo);
      }
      pieza(geo, color, u, y, n, r, h, d);
    };
    function luz(u: number, y: number, n: number, a: number, h: number, d = 0.035) {
      const [px, pz] = punto(u, n);
      t.ventanas.push([px, y, pz, Math.abs(nx) > 0.5 ? d : a, h, Math.abs(nx) > 0.5 ? a : d]);
    }
    function balcon(u: number, y: number, a: number, curvo = false, pared = piedra) {
      const pasos = Math.round(a / 0.199);
      const fondo = (s: number) => 0.502 + (curvo ? 0.277 * Math.sin(s * Math.PI) : 0);
      caja(pared, u, y - 0.046, 0.311, a + 0.144, 0.149, 0.622);
      caja(marfil, u, y - 0.166, 0.263, a + 0.096, 0.093, 0.533);
      for (const borde of [-1, 1]) {
        caja(negro, u + (borde * a) / 2, y + 0.372, 0.326, 0.047, 0.049, 0.368);
        caja(negro, u + (borde * a) / 2, y + 0.646, 0.295, 0.062, 0.07, 0.45);
      }
      for (let j = 0; j <= pasos; j++) {
        const s = j / pasos,
          px = u + (s - 0.5) * a,
          n = fondo(s);
        caja(negro, px, y + 0.314, n, j % 3 ? 0.034 : 0.064, 0.646, 0.042);
        if (j % 2 === 0) flor(j % 6 ? negro : bronce, px, y + 0.409, n, 0.056, 0.073, 0.052);
        if (j === pasos) break;
        const dz = fondo((j + 1) / pasos) - n;
        const paso = a / pasos,
          w = Math.hypot(paso, dz),
          giroY = -Math.atan2(dz, paso);
        if (curvo) caja(pared, px + paso / 2, y - 0.042, n + dz / 2 - 0.117, w + 0.025, 0.152, 0.338, 0, giroY);
        if (j % 2 === 0) caja(negro, px + paso / 2, y + 0.337, n + dz / 2, 0.037, 0.382, 0.036, 0.529, giroY);
        if (curvo)
          for (const dy of [0.141, 0.628])
            caja(negro, px + paso / 2, y + dy, n + dz / 2, w + 0.028, dy > 0.28 ? 0.069 : 0.039, 0.055, 0, giroY);
      }
      if (!curvo) for (const dy of [0.141, 0.628]) caja(negro, u, y + dy, 0.5, a + 0.065, dy > 0.28 ? 0.069 : 0.039, 0.055);
    }
    function ventana(u: number, base: number, tipo: Curva, tinte: string, perfil: string, radio = 0.605, alta = 1.46) {
      const y = base + alta;
      const herradura = tipo === 'herradura',
        diadema = tipo === 'diadema';
      const lado = (herradura ? 0.89 : tipo === 'bulbo' ? 0.81 : 1) * radio;
      const remate = radio * (diadema ? 0.717 : 1.027);
      caja(perfil, u, base + alta / 2, 0.076, 2 * lado + 0.274, alta + 0.014, 0.167);
      arco(tipo, perfil, u, y, 0.01, radio + 0.148, remate + 0.15, 0.155);
      arco(tipo, tinte, u, y, 0.163, radio, remate, 0.038);
      arco(tipo, '#416275', u, y, 0.194, radio - 0.078, remate - 0.081, 0.024);
      caja(tinte, u, base + alta / 2, 0.185, lado * 2, alta + 0.02, 0.055);
      caja('#385464', u, base + alta / 2, 0.216, lado * 2 - 0.151, alta, 0.036);
      // Un cristal ámbar y una hoja en penumbra, con los montantes por delante.
      luz(u - 0.49 * lado, base + 0.511 * alta, 0.242, 0.709 * lado, 0.86 * alta);
      caja(tinte, u, base + 0.548 * alta, 0.271, 0.063, alta * 1.1, 0.059);
      for (const dy of [alta * 0.623, alta]) caja(tinte, u, base + dy, 0.265, 2 * lado + 0.012, 0.071, 0.061);
      for (const k of [-1, 1]) {
        const du = k * (lado + 0.106);
        caja(perfil, u + du, y - 0.036, 0.168, 0.184, 0.174, 0.196);
        caja(perfil, u + du, base + 0.095, 0.162, 0.225, 0.208, 0.173);
        if (herradura) flor(marfil, u + du, y + 0.24, 0.181, 0.074, 0.115, 0.077);
        if (diadema) flor(perfil, u + du, y + 0.14, 0.079, 0.114, 0.272, 0.124, k * 0.388);
      }
      if (!herradura) flor(perfil, u, y + remate + 0.073, 0.166, 0.152, 0.194, 0.095);
      caja(perfil, u, base - 0.035, 0.13, lado * 2 + 0.45, 0.104, 0.262);
    }
    return { punto, caja, flor, arco, luz, ventana, balcon, pieza, giro };
  }
  return { frente, terminar: () => arcos.forEach(g => g.dispose()) };
}

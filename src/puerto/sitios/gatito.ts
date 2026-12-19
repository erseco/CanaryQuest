import * as T from 'three';
import { tallerDePiezas } from '../piezas';

/** Atigrado, pañuelo añil y cuatro calcetines. El cuerpo deja los pies
 * a ras de suelo y el cuello, los párpados y la cola se mueven por separado. */
export function crearGatito() {
  const { pieza, reunir, bola } = tallerDePiezas();
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const oreja = new T.ConeGeometry(0.5, 1, 4);
  const naranja = '#ed852b',
    claro = '#ffa943',
    raya = '#aa4722',
    leche = '#fff0d6';
  const azul = '#1488ac',
    marino = '#155180',
    oscuro = '#351f20',
    rosa = '#ed7d75';
  const gato = new T.Group();
  gato.name = 'Bizcocho';
  gato.scale.setScalar(1.19);
  function nudo(padre: T.Group, x: number, y: number, z: number) {
    const g = new T.Group();
    g.position.set(x, y, z);
    padre.add(g);
    return g;
  }
  const cuerpo = nudo(gato, 0, 0.249, 0);
  pieza(naranja, 0, 0, 0, 0.255, 0.242, 0.49, redondo);
  pieza(leche, 0, -0.047, 0.09, 0.229, 0.19, 0.311, redondo);
  for (const z of [-0.137, -0.05, 0.036]) {
    const r = 1 - Math.abs(z) * 1.3;
    pieza(raya, 0, 0.064 * r, z, 0.247 * r, 0.133 * r, 0.047, redondo);
  }
  pieza(azul, 0, 0.061, 0.142, 0.288, 0.119, 0.211, redondo, -0.38);
  pieza(marino, 0, 0.004, 0.22, 0.19, 0.15, 0.063, oreja, -0.19, 0, Math.PI);
  pieza('#ffca48', 0, 0.012, 0.261, 0.05, 0.05, 0.032, redondo);
  pieza(azul, 0.12, 0.079, 0.126, 0.115, 0.075, 0.107, bola);
  pieza(marino, 0.15, 0.044, 0.06, 0.057, 0.129, 0.087, bola, 0.72);
  reunir(cuerpo);

  const patas: T.Group[] = [];
  for (const z of [0.134, -0.13])
    for (const lado of [-1, 1]) {
      const pata = nudo(gato, lado * 0.079, 0.202, z);
      pieza(naranja, 0, -0.061, 0, 0.087, 0.188, 0.098, redondo);
      pieza(leche, 0, -0.162, 0.016, 0.096, 0.084, 0.129, redondo);
      if (z < 0) pieza(raya, lado * 0.031, -0.024, 0, 0.061, 0.041, 0.092, bola);
      reunir(pata);
      patas.push(pata);
    }
  const cabeza = nudo(cuerpo, 0, 0.158, 0.216);
  pieza(naranja, 0, 0, 0, 0.38, 0.319, 0.309, redondo);
  pieza(claro, 0, 0.016, 0.037, 0.372, 0.292, 0.271, redondo);
  pieza(leche, 0, -0.072, 0.087, 0.294, 0.161, 0.18, redondo);
  pieza(raya, 0, 0.105, 0.099, 0.03, 0.139, 0.035, bola, 0.677);
  const ojos = nudo(cabeza, 0, 0.013, 0.146);
  for (const s of [-1, 1]) {
    pieza(naranja, s * 0.119, 0.132, -0.006, 0.18, 0.187, 0.149, oreja, 0.06, 0, -s * 0.334);
    pieza(rosa, s * 0.123, 0.15, 0.026, 0.117, 0.117, 0.104, oreja, 0, 0, -s * 0.314);
    pieza(raya, s * 0.054, 0.103, 0.092, 0.035, 0.111, 0.042, bola, 0.65, 0, -s * 0.254);
    pieza(raya, s * 0.158, 0.013, 0.063, 0.062, 0.04, 0.098, bola, 0, 0, 0.52 * s);
    pieza(leche, s * 0.038, -0.053, 0.161, 0.099, 0.082, 0.059, redondo);
    for (const n of [-1, 1])
      pieza('#ffe5bd', s * 0.143, -0.05 + n * 0.024, 0.162, 0.153, 0.008, 0.006, undefined, 0, 0, s * n * 0.115);
  }
  pieza(rosa, 0, -0.031, 0.19, 0.054, 0.036, 0.03, bola);
  pieza(oscuro, 0, -0.062, 0.181, 0.007, 0.028, 0.007);
  reunir(cabeza);
  for (const s of [-1, 1]) {
    pieza(oscuro, s * 0.082, 0, 0, 0.078, 0.095, 0.05, redondo);
    pieza('#79b574', s * 0.082, 0, 0.009, 0.07, 0.082, 0.052, redondo);
    pieza('#25202c', s * 0.079, 0, 0.02, 0.051, 0.078, 0.044, redondo);
    pieza('#fffdfa', s * 0.082 - 0.009, 0.018, 0.041, 0.021, 0.023, 0.013, bola);
  }
  reunir(ojos);
  const cola = nudo(cuerpo, 0, 0.023, -0.18);
  pieza(naranja, 0, 0.101, 0, 0.071, 0.272, 0.086, redondo);
  pieza(raya, 0, 0.118, 0, 0.076, 0.046, 0.09, redondo);
  reunir(cola);
  const punta = nudo(cola, 0, 0.205, 0);
  pieza(raya, 0, 0.037, 0, 0.069, 0.124, 0.086, redondo);
  pieza(leche, 0, 0.115, 0, 0.083, 0.147, 0.09, redondo);
  reunir(punta);
  let andar = 0,
    paso = 0,
    siesta = 0;
  function animar(
    dt: number,
    t: number,
    metros: number,
    confianza: number,
    casa: boolean,
    dormir: boolean,
    reducir: boolean,
  ) {
    const velocidad = dt > 0 ? Math.min(1, metros / (dt * 2.7)) : 0;
    andar = T.MathUtils.damp(andar, velocidad, 15, dt);
    paso += metros * 7.82;
    siesta = reducir ? Number(dormir) : T.MathUtils.damp(siesta, Number(dormir), 3.7, dt);
    const tiempo = reducir ? 0 : t;
    const salto = Math.abs(Math.sin(paso)) * andar * (reducir ? 0.014 : 0.056);
    const amasar = casa ? (1 - siesta) * Math.sin(tiempo * 5.7) : 0;
    const mimos = Math.sin(confianza * Math.PI);
    const ojosCerrados = Math.max(siesta, mimos, T.MathUtils.smoothstep(Math.sin(tiempo * 2.23), 0.984, 1));
    ojos.scale.y = 1 - 0.948 * ojosCerrados;
    cuerpo.position.y = 0.249 + salto + 0.006 * Math.sin(tiempo * 3.8) - 0.074 * siesta;
    cuerpo.rotation.x = andar * 0.05 + 0.06 * Math.abs(amasar);
    cabeza.rotation.set(
      0.148 * mimos + 0.416 * siesta - 0.088 + Math.sin(tiempo * 2.6) * 0.041,
      (1 - andar) * 0.15 * Math.sin(tiempo * 1.467),
      0.123 * mimos - 0.225 * siesta,
    );
    cabeza.position.y = 0.158 - 0.112 * siesta;
    cola.rotation.set(
      -0.355 - 0.85 * andar + 0.305 * confianza - 0.82 * siesta,
      0,
      0.32 * Math.sin(tiempo * 3.11) - siesta * 0.8,
    );
    punta.rotation.set(0.344 + 0.36 * Math.cos(tiempo * 3.33), 0, -0.638 * siesta + 0.37 * Math.sin(tiempo * 2.3 - 0.59));
    for (let i = 0; i < 4; i++) {
      const pie = patas[i],
        s = i === 0 || i === 3 ? 1 : -1;
      const levantar = i < 2 ? Math.max(0, amasar * s) : 0;
      const a = s * Math.sin(paso) * 0.84 * andar;
      pie.rotation.x = a - levantar * 0.373 + (i < 2 ? -0.795 : 0.794) * siesta;
      pie.position.y =
        0.202 * Math.cos(pie.rotation.x) + 0.084 * andar * Math.max(0, s * Math.cos(paso)) + levantar * 0.046;
    }
  }
  return { gato, animar };
}

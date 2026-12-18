import * as T from 'three';
import { tallerDePiezas } from './piezas';

/** Paloma turqué. Pico a +Z. Un ala redonda y corta con las primarias en abanico.
 * El borde de la cola es oscuro y la franja clara queda por dentro de él. */
export function palomaTurque() {
  const { pieza, reunir, bola } = tallerDePiezas();
  const lisa = new T.IcosahedronGeometry(0.5, 1);
  const gris = '#586086', pizarra = '#394564', tinta = '#20293e', pecho = '#9b4964';
  const cuello = '#238681', patas = '#d05b4b';
  const cuerpo = new T.Group(), cabeza = new T.Group(), pies = new T.Group(), timon = new T.Group();
  cuerpo.name = 'Paloma turqué';
  cuerpo.rotation.order = 'YXZ';
  pieza(gris, 0, 0, 0, 0.235, 0.248, 0.409, lisa, -0.22);
  pieza(pizarra, 0, 0.036, -0.069, 0.225, 0.189, 0.345, lisa, -0.15);
  pieza(pecho, 0, 0.022, 0.098, 0.225, 0.234, 0.258, lisa, -0.16);
  pieza('#b86175', 0, 0.066, 0.135, 0.19, 0.153, 0.169, lisa);
  pieza('#665680', 0, 0.099, 0.11, 0.181, 0.167, 0.179, lisa);
  for (const s of [-1, 1]) {
    pieza(cuello, 0.061 * s, 0.115, 0.122, 0.063, 0.1, 0.118, lisa, 0.52, -0.19 * s);
    pieza('#77b290', 0.078 * s, 0.132, 0.119, 0.025, 0.047, 0.086, bola, 0.38, -0.16 * s);
  }
  reunir(cuerpo, false);

  pieza('#637198', 0, 0.017, 0.016, 0.184, 0.187, 0.215, lisa);
  pieza('#566387', 0, -0.014, 0.031, 0.181, 0.122, 0.178, lisa);
  pieza('#e97450', 0, -0.008, 0.129, 0.065, 0.047, 0.098, lisa, 0.13);
  pieza('#ffd17b', 0, -0.014, 0.163, 0.04, 0.03, 0.049, bola, 0.23);
  pieza('#ffbc8f', 0, 0.009, 0.119, 0.049, 0.038, 0.043, lisa);
  const ojos = new T.Group();
  reunir(cabeza, false);
  for (const s of [-1, 1]) {
    pieza('#db7159', s * 0.076, 0, 0, 0.035, 0.066, 0.066, lisa);
    pieza('#ffb655', s * 0.081, 0, 0, 0.033, 0.053, 0.053, lisa);
    pieza('#131932', s * 0.087, 0, 0, 0.029, 0.041, 0.041, lisa);
    pieza('#fffde4', s * 0.1, 0.008, 0.008, 0.012, 0.015, 0.015, bola);
  }
  reunir(ojos, false);
  ojos.position.set(0, 0.025, 0.053);
  cabeza.add(ojos);
  pies.position.set(0, -0.063, -0.01);
  for (const s of [-1, 1]) {
    pieza(patas, 0.045 * s, -0.064, 0, 0.019, 0.115, 0.02, undefined, -0.12);
    for (const d of [-1, 1]) {
      pieza(patas, s * 0.046 + d * 0.008, -0.12, 0.025, 0.015, 0.017, 0.093, undefined, 0, d * 0.25);
    }
  }
  reunir(pies, false);
  timon.position.set(0, -0.013, -0.126);
  for (let i = -3; i <= 3; i++) {
    const giro = i * 0.129;
    for (const [j, [l, d]] of [[0.078, 0.155], [0.178, 0.047], [0.222, 0.043]].entries()) {
      pieza([pizarra, '#a4b0bf', tinta][j], -Math.sin(giro) * l, -0.003 * Math.abs(i),
        -Math.cos(giro) * l, 0.042, 0.015, d, undefined, 0, giro);
    }
  }
  reunir(timon, false);
  cuerpo.add(cabeza, pies, timon);

  const alas: { hombro: T.Group; punta: T.Group; s: number }[] = [];
  for (const s of [-1, 1]) {
    const hombro = new T.Group(), punta = new T.Group();
    hombro.position.set(0.074 * s, 0.049, 0.04);
    // Las cobertoras solapan las secundarias, que tienen el borde más oscuro.
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      pieza(i % 2 ? '#36405f' : '#424e70', 0.039 + 0.16 * t, -0.011, -0.079 + t * 0.025,
        0.087, 0.042, 0.263, lisa, -0.1, -0.26 + 0.2 * t);
    }
    pieza('#49597b', 0.115, 0.005, -0.006, 0.278, 0.078, 0.213, lisa, -0.1);
    pieza('#607397', 0.105, 0.028, 0.031, 0.251, 0.056, 0.14, lisa);
    reunir(hombro, false);
    punta.position.set(0.214, 0, 0.021);
    for (let i = 0; i < 8; i++) {
      const a = -0.13 + i * 0.218;
      const largo = 0.305 - 0.0085 * Math.abs(i - 2) ** 2;
      pieza(i % 2 ? '#2b3352' : pizarra, Math.cos(a) * largo * 0.45, -0.011 - 0.002 * i,
        0.031 - Math.sin(a) * largo * 0.56, largo * 1.21, 0.033, 0.081, lisa, 0, a);
    }
    pieza('#455577', 0.092, 0.002, -0.036, 0.272, 0.056, 0.197, lisa, -0.1, 0.17);
    reunir(punta, false);
    hombro.scale.x = s;
    hombro.add(punta);
    cuerpo.add(hombro);
    alas.push({ hombro, punta, s });
  }
  lisa.dispose();

  /** Extensión, amplitud del aleteo, frenada y giro de la cabeza son independientes. */
  function posar(t: number, abrir: number, batir: number, freno: number, mirar = 0) {
    const fase = t * 23;
    const golpe = Math.sin(fase) * batir;
    const plegar = 1 - abrir;
    cabeza.position.set(0, 0.159 - 0.039 * abrir + 0.005 * Math.sin(t * 3.8), 0.133 + 0.044 * abrir);
    cabeza.rotation.set(0.046 * golpe + 0.11 * freno, mirar, 0, 'YXZ');
    ojos.scale.y = 1 - 0.95 * Math.max(0, 1 - Math.abs(t % 3.7 - 2.75) * 11);
    pies.rotation.x = 1.79 * abrir * (1 - freno);
    pies.position.y = -0.063 + 0.053 * abrir * (1 - freno);
    pies.visible = abrir * (1 - freno) < 0.98;
    timon.rotation.x = -0.26 * plegar - 0.41 * freno + (0.09 + 0.072 * golpe) * abrir;
    timon.scale.x = 0.64 + 0.36 * abrir + 0.39 * freno;
    alas.forEach(({ hombro: ala, punta, s }) => {
      ala.scale.z = 1 - plegar * 0.51;
      ala.scale.x = s * (1 - plegar * 0.23);
      ala.rotation.set(plegar * 1.57, s * (1.41 * plegar - 0.085 * golpe),
        s * ((0.19 + golpe * 0.88) * abrir - 0.295 * plegar), 'YZX');
      punta.scale.x = 1 - 0.26 * plegar;
      punta.rotation.set(0, -0.07 * plegar + abrir * (0.18 - golpe * 0.17),
        abrir * (-0.12 + Math.sin(fase - 1.13) * 0.51 * batir), 'YZX');
    });
  }
  posar(0, 0, 0, 0);
  return { cuerpo, posar };
}

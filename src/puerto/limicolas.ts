import * as T from 'three';
import { tallerDePiezas } from './piezas';

export type Limicola = 'andarrios' | 'vuelvepiedras';

/** Patas apoyadas en y = 0, pico hacia +z. El modelo sirve para el
 * paseo y la vista de cerca. Cada apéndice tiene su propia articulación. */
export function limicola(especie: Limicola) {
  const ave = new T.Group(), pecho = new T.Group(), cabeza = new T.Group(), cola = new T.Group();
  const alas = [new T.Group(), new T.Group()], patas = [new T.Group(), new T.Group()];
  const { pieza, reunir, bola } = tallerDePiezas();
  const redonda = new T.IcosahedronGeometry(0.5, 1);
  const a = especie === 'andarrios';
  const luz = '#fff9df', oscuro = '#25202b', dorso = a ? '#896749' : '#654334';
  const canela = a ? '#b29365' : '#cf7537', sombra = a ? '#6d4f40' : '#322932';
  const pie = a ? '#afa04a' : '#f7701c', radio = a ? 0.162 : 0.173;
  ave.add(pecho, cabeza, ...patas);
  pecho.add(...alas, cola);
  // El vientre contrasta con el dorso y se afina hacia la cola.
  pieza(luz, 0, 0.032, 0.037, a ? 0.37 : 0.426, a ? 0.348 : 0.411, 0.67, redonda, -0.13);
  pieza(dorso, 0, 0.114, -0.047, 0.401, 0.313, 0.683, redonda, 0.134);
  pieza(a ? '#c1a17f' : sombra, 0, 0.155, 0.224, 0.321, 0.338, 0.341, redonda, 0.367);
  pieza(luz, 0, 0.204, 0.288, 0.259, 0.246, 0.23, redonda, 0.246);
  for (const lado of [-1, 1]) {
    if (a) {
      // Cuña clara que sube desde el costado por delante del ala.
      pieza(luz, 0.151 * lado, 0.069, 0.169, 0.067, 0.214, 0.088, redonda, 0.152, lado * -0.305);
    } else {
      pieza(sombra, 0.104 * lado, 0.062, 0.256, 0.143, 0.154, 0.196, redonda, -0.39);
      pieza(luz, 0.142 * lado, 0.173, 0.201, 0.05, 0.081, 0.093, bola);
    }
  }
  reunir(pecho);
  cola.position.set(0, 0.119, -0.241);
  for (let i = -2; i <= 2; i++) {
    pieza(i ? dorso : sombra, 0.042 * i, 0, -0.139, 0.073, 0.032, a ? 0.34 : 0.274,
      undefined, 0, -0.073 * i);
    pieza(luz, 0.058 * i, -0.001, a ? -0.282 : -0.258, 0.065, 0.034, 0.046, undefined, 0, -0.073 * i);
  }
  reunir(cola);
  // Frente, ceja, raya ocular y línea blanca de la garganta.
  pieza(luz, 0, -0.002, 0, 2 * radio, 0.323, 0.342, redonda);
  pieza(a ? dorso : canela, 0, 0.048, -0.022, 2 * radio + 0.012, 0.285, 0.342, redonda, 0.13);
  for (const l of [-1, 1]) {
    pieza(sombra, l * 0.129, 0.005, -0.028, 0.085, 0.093, 0.265, redonda, -0.09, -l * 0.061);
    pieza(luz, l * 0.137, 0.085, 0.024, 0.052, 0.043, 0.208, redonda, -0.139, -l * 0.145);
    pieza(luz, l * 0.151, 0.024, 0.055, 0.043, 0.094, 0.095, redonda);
    pieza('#181522', l * 0.163, 0.024, 0.057, 0.05, 0.079, 0.08, redonda);
    pieza('#ffffff', l * 0.186, 0.042, 0.067, 0.015, 0.024, 0.021, bola);
    if (!a) pieza(oscuro, l * 0.108, -0.063, 0.065, 0.062, 0.066, 0.15, bola, 0.54, -l * 0.5);
  }
  // Cuña corta del vuelvepiedras y pico recto y fino del andarríos.
  const largo = a ? 0.416 : 0.345;
  const pico = new T.CylinderGeometry(0.009, a ? 0.031 : 0.049, largo - 0.124, 7);
  pieza(oscuro, 0, -0.021, (largo + 0.124) / 2, 1, 1, a ? 0.91 : 0.795, pico, Math.PI / 2);
  pieza(a ? '#bd9349' : '#736157', 0, -0.045, 0.168, 0.041, 0.025, a ? 0.118 : 0.069, bola);
  reunir(cabeza);
  pico.dispose();
  for (let i = 0; i < 2; i++) {
    const l = 2 * i - 1;
    const ala = alas[i];
    ala.position.set(l * 0.136, 0.108, 0.116);
    ala.rotation.order = 'ZXY';
    for (let j = 0; j < 5; j++) {
      const t = j / 4;
      pieza(sombra, l * (0.064 - 0.098 * t), -0.023 + 0.157 * t, -0.279 - 0.061 * t,
        0.067, 0.093, 0.436 - Math.abs(t - 0.68) * 0.109, bola, 0.149 + 0.19 * (t - 0.63), (0.018 + 0.142 * t) * l);
    }
    pieza(dorso, l * 0.039, 0.002, -0.152, 0.162, 0.243, 0.451, redonda, 0.214);
    pieza(a ? '#eddaa7' : luz, l * 0.062, 0.044, -0.286, 0.134, 0.173, 0.121, redonda, -0.22);
    for (let j = 0; j < 4; j++) {
      pieza((j + 1) % 3 ? canela : sombra, l * (0.108 + 0.006 * j), 0.047 - 0.015 * j,
        -0.052 - j * 0.046, 0.049, 0.115, 0.111, bola, -0.684);
    }
    reunir(ala);
    // El tarso inclinado y tres dedos apoyan por turnos.
    pieza(pie, 0, 0.105, 0.014, 0.025, 0.202, 0.026, undefined, -0.286);
    pieza(pie, 0, 0.202, -0.016, 0.043, 0.041, 0.042, bola);
    pieza(pie, 0, 0.282, 0.024, 0.032, 0.204, 0.031, undefined, 0.46);
    for (let j = -1; j <= 1; j++)
      pieza(pie, j * 0.029, 0.012, j ? 0.072 : 0.083, 0.023, 0.022, 0.114, undefined, 0, j * 0.569);
    reunir(patas[i]);
  }
  redonda.dispose();

  /** El pico alcanza la presa a 0,639 del apoyo. La pisada se mide
   * en distancia recorrida, para conservar el ritmo al cambiar de marcha. */
  function posar(t: number, metros = 0, paso = 0, picar = 0, salto = 0, giro = 0) {
    const fase = metros * Math.PI / 0.196;
    const oscila = Math.sin(t * (a ? 7.9 : 4.1)) * (1 - 0.64 * paso) * (1 - picar);
    const balance = a ? oscila * (0.54 + 0.46 * Math.cos(t * 2.71)) : 0.13 * oscila;
    const alzar = Math.sin(fase);
    pecho.position.set(0.012 * paso * alzar, 0.34 + 0.023 * paso * Math.abs(alzar) - picar * 0.036, 0);
    pecho.rotation.x = 0.108 * balance + 0.477 * picar - 0.13 * salto;
    cola.rotation.x = 0.138 + 0.252 * balance + 0.074 * paso * alzar;
    const grado = 0.018 + 1.073 * picar;
    cabeza.position.set(giro * 0.064, T.MathUtils.lerp(pecho.position.y + 0.302 - balance * 0.056,
      largo * Math.sin(grado) + 0.021 * Math.cos(grado) + 0.032, picar),
      T.MathUtils.lerp(0.267 + 0.022 * paso * Math.cos(fase * 2),
        0.639 - largo * Math.cos(grado) + 0.021 * Math.sin(grado), picar));
    cabeza.rotation.set(grado, giro * 0.683 * (1 - picar), giro * 0.119, 'YXZ');
    for (let i = 0; i < 2; i++) {
      const lado = 2 * i - 1;
      const impulso = Math.max(0, lado * alzar);
      patas[i].position.set(lado * 0.074, paso * 0.069 * impulso + salto * 0.138,
        -lado * paso * 0.098 * Math.cos(fase) - salto * 0.092);
      patas[i].rotation.x = -paso * impulso * 0.266 + salto * 0.324;
      alas[i].scale.set(1, 1 + salto * 0.36, 1 + salto * 0.807);
      alas[i].rotation.set(salto * 0.161, -lado * salto * 1.419,
        lado * salto * (0.44 + 0.62 * Math.cos(t * 31)), 'ZXY');
    }
  }
  posar(0);
  return { ave, posar };
}

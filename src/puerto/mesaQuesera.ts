import * as T from 'three';
import { VUELTA, type Molde } from '../sistemas/Queso';
import { desmontarPiezas, tallerDePiezas } from './piezas';
import { PASO, ruedaQueso } from './ruedaQueso';

/** Banco de trabajo a escala de la pieza. La franja libre entre el título
 * y los controles decide el tamaño de la tabla, también con el móvil de lado. */
export function bancoQuesero() {
  const escena = new T.Scene();
  const camara = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 120);
  escena.background = new T.Color('#77442c');
  const sol = new T.DirectionalLight('#fff1dc', 2.19);
  sol.position.set(-5.4, 6, 3.1);
  escena.add(sol, new T.HemisphereLight('#fffce9', '#dab197', 1.64));
  const banco = new T.Group();
  escena.add(banco);
  const { pieza, bola, cubo, reunir } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 40);
  const aro = new T.TorusGeometry(0.485, 0.018, 6, 40);
  const mitad = Math.PI / 2;
  for (let i = -10; i <= 10; i++) {
    pieza(['#ab6338', '#b86c44', '#bd7445'][(i + 10) % 3], 0, -0.164, i * 0.794, 34, 0.11, 0.78);
    for (let j = -3; j <= 3; j++) {
      const x = j * 2.3 + Math.sin(i + j);
      pieza('#8f4e34', x, -0.107, i * 0.794 + Math.sin(i * 3 - j) * 0.29, 1.75, 0.009, 0.03, bola);
    }
  }
  // Paño de listas, cerámica vidriada y manojo de hierbas.
  const paño = new T.Group();
  reunir(banco, false);
  pieza('#30766d', 0, -0.08, 0, 3.88, 0.035, 8);
  for (const lado of [-1, 1]) for (let i = 0; i < 5; i++)
    pieza(i === 2 ? '#f5bd5a' : '#f8ebbb', lado * (1.52 + i * 0.078), -0.055, 0, i === 2 ? 0.069 : 0.028, 0.01, 8);
  reunir(paño, false);
  paño.rotation.y = -0.27;
  banco.add(paño);
  const jarra = new T.LatheGeometry([
    [0, 0], [0.38, 0], [0.51, 0.34], [0.5, 0.63], [0.31, 0.89], [0.35, 1.02],
    [0.29, 1.02], [0.25, 0.88], [0, 0.79],
  ].map(([x, y]) => new T.Vector2(x, y)), 20);
  pieza('#83462c', -2.35, -0.099, -0.7, 1.19, 0.014, 1.13, disco);
  pieza('#e88949', -2.47, -0.1, -0.81, 1, 1, 1, jarra);
  pieza('#f0b768', -2.47, 0.937, -0.81, 0.7, 0.7, 1.7, aro, mitad);
  pieza('#fff5d5', -2.47, 0.786, -0.81, 0.52, 0.011, 0.52, disco);
  pieza('#a55034', -2.965, 0.45, -0.81, 0.37, 0.55, 2.44, aro);
  for (let i = 0; i < 3; i++) pieza(i === 1 ? '#21857c' : '#fff1be', -2.47, 0.241 + 0.074 * i, -0.81, 1.034, 1.034, 1.46, aro, mitad);
  for (let i = -2; i <= 2; i++) {
    const x = 2.45 + i * 0.137;
    pieza('#48532f', x, -0.02, 0.87, 0.031, 0.03, 1.54, cubo, 0, -0.32 - i * 0.18);
    for (let j = 0; j < 5; j++) {
      const z = 0.22 + j * 0.19;
      pieza(j % 2 ? '#567a46' : '#93a94f', x + (z - 0.87) * (-0.32 - i * 0.18), 0.038 + 0.013 * i, z,
        0.25, 0.161, 0.56, bola, 0, j % 2 ? 0.49 : -0.74);
    }
  }
  pieza('#d8aa67', 2.27, 0.007, 1.42, 0.16, 0.09, 0.25, cubo, 0, -0.35);
  reunir(banco, false);
  for (const g of [disco, aro, jarra]) g.dispose();
  function medir(w: number, h: number, techo: number, pie: number, escala = 3.7) {
    const factor = Math.min(w, Math.max(h * 0.13, h - techo - pie)) / escala;
    camara.left = -w / (2 * factor);
    camara.right = -camara.left;
    camara.top = (h + techo - pie) / (2 * factor);
    camara.bottom = camara.top - h / factor;
    camara.updateProjectionMatrix();
  }
  function inclinar(a: number) {
    camara.position.set(0, 0.46 + 18 * Math.sin(a), 18 * Math.cos(a));
    camara.lookAt(0, 0.46, 0);
  }
  return { escena, camara, medir, inclinar, destruir: () => desmontarPiezas(escena) };
}

export function tablaDePinta() {
  const tablero = bancoQuesero();
  const { escena } = tablero;
  const { pieza, bola, cubo, reunir } = tallerDePiezas();
  const base = new T.Group(), guia = new T.Group(), pinta = new T.Group(), trenza = new T.Group();
  const { rueda, cara, reverso, trenzar } = ruedaQueso();
  escena.add(base, guia, rueda, pinta, trenza);
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 48);
  const aro = new T.TorusGeometry(0.485, 0.017, 6, 48);
  const mitad = Math.PI / 2;
  pieza('#184444', 0.058, -0.035, -0.034, 3.03, 0.035, 3.03, disco);
  pieza('#783e21', 0, 0.036, 0, 2.98, 0.122, 2.98, disco);
  pieza('#cd8245', 0, 0.09, 0, 2.94, 0.089, 2.94, disco);
  pieza('#f0b76c', 0, 0.13, 0, 2.83, 2.83, 0.75, aro, mitad);
  pieza('#9d562d', 0.048, 0.14, 0, 2.19, 0.009, 2.19, disco);
  pieza('#814930', 0, 0.141, 0, 2.07, 0.015, 2.07, disco);
  reunir(base, false);

  // Las marcas horarias y la horquilla superior son guías del juego.
  for (let i = 1; i < VUELTA; i++) {
    const a = i * PASO;
    pieza('#693224', 1.24 * Math.sin(a), 0.145, -1.24 * Math.cos(a), i % 3 === 0 ? 0.104 : 0.052,
      0.022, i % 3 === 0 ? 0.24 : 0.13, cubo, 0, -a);
  }
  for (const lado of [-1, 1]) {
    pieza('#5a2923', lado * 0.132, 0.24, -1.316, 0.105, 0.216, 0.48, cubo, -0.3);
    pieza('#ffefbf', lado * 0.132, 0.355, -1.335, 0.101, 0.034, 0.48, cubo, -0.3);
    pieza('#fff2c3', lado * 0.076, 0.448, -1.607, 0.083, 0.062, 0.242, cubo, 0, -lado * 0.75);
  }
  reunir(guia, false);

  pieza('#743518', 0, 0, 0, 1.731, 0.135, 1.731, disco);
  pieza('#cd793d', 0, 0.082, 0, 1.708, 0.081, 1.708, disco);
  pieza('#7b3923', 0, 0.13, 0, 1.46, 1.46, 0.69, aro, mitad);
  pieza('#ffc05c', 0, 0.13, 0, 1.334, 1.334, 0.79, aro, mitad);
  pieza('#76351c', 0, 0.243, 0, 0.37, 0.28, 0.37, disco);
  pieza('#783618', 0, 0.406, 0, 0.633, 0.139, 0.633, disco);
  pieza('#bc5d2f', 0, 0.492, 0, 0.587, 0.073, 0.587, disco);
  pieza('#ffdc6b', 0, 0.533, 0, 0.26, 0.019, 0.26, disco);
  for (let i = 0; i < 8; i++) {
    const a = i * PASO * 1.5;
    pieza('#7a381d', 0.47 * Math.sin(a), 0.134, 0.47 * Math.cos(a), 0.16, 0.02, 0.326, bola, 0, a);
  }
  pieza('#5d2b1d', 0, 0.02, -0.964, 0.196, 0.227, 0.57);
  pieza('#159ca8', 0, 0.117, -0.967, 0.136, 0.083, 0.53);
  pieza('#f4ffc0', 0, 0.164, -1.128, 0.104, 0.013, 0.107, cubo, 0, 0.785);
  reunir(pinta, false);

  // El extremo trenzado corre junto al canto y se retira al cerrar la vuelta.
  for (let i = 0; i < 15; i++) {
    const a = i * 0.126;
    const x = 1.046 + 1.2 * (1 - Math.cos(a));
    const z = -0.07 + 1.2 * Math.sin(a);
    pieza('#ab7028', x, 0.458, z, 0.065, 0.555, 0.158, cubo, 0, a);
    for (const s of [-1, 1]) {
      pieza(i % 2 ? '#f5cb6b' : '#d69438', x, 0.458 + s * 0.13, z, 0.105, 0.344, 0.114, cubo, -s * 0.617, a);
      pieza('#8c5322', x, 0.46 + s * 0.268, z, 0.081, 0.045, 0.156, cubo, 0, a);
    }
  }
  reunir(trenza, false);
  for (const g of [disco, aro]) g.dispose();

  let giro = 0, hora = 0, vuelta = 0, picado = 0.58, golpe = 1, inicio = true;
  function pintar(molde: Molde, dt: number, quieto: boolean) {
    const fase = molde.fase;
    const cerca = fase === 'pleita';
    const ajustando = fase === 'arriba' || fase === 'abajo';
    const dorso = fase === 'abajo' || fase === 'listo';
    const mezcla = quieto || inicio ? 1 : 1 - Math.exp(-dt * 19);
    const rombos = Math.min(VUELTA, molde.pasos);
    giro += (rombos * PASO - giro) * mezcla;
    golpe = quieto ? 1 : Math.min(1, golpe + dt * 2.45);
    vuelta = quieto || inicio ? Number(dorso) : Math.min(1, vuelta + (dorso ? dt * 1.84 : 0));
    const curva = vuelta * vuelta * (3 - 2 * vuelta);
    const salto = Math.sin(curva * Math.PI);
    const pulso = Math.sin(golpe * Math.PI);
    rueda.rotation.set(Math.PI * curva, -giro, 0);
    rueda.position.y = 0.47 + 0.887 * salto;
    rueda.scale.y = 1 - pulso ** 5 * 0.083;
    trenzar(quieto ? rombos : Math.round(giro / PASO));
    trenza.visible = cerca || giro < Math.PI * 2 - 0.08;
    trenza.scale.setScalar(Math.min(1, (Math.PI * 2 - giro) * 2));
    trenza.position.x = 1 - trenza.scale.x;
    guia.visible = ajustando;
    cara.visible = dorso || (fase === 'vuelta' && golpe >= 0.5);
    reverso.visible = fase === 'listo' && golpe >= 0.5;
    const objetivo = ajustando ? -molde.hora * PASO : 0;
    hora += Math.atan2(Math.sin(objetivo - hora), Math.cos(objetivo - hora)) * mezcla;
    pinta.visible = (ajustando && (!dorso || vuelta > 0.91)) || golpe < 1;
    pinta.rotation.y = hora;
    pinta.position.y = golpe < 1 ? 1.11 - pulso * 0.311 + Math.max(0, golpe - 0.63) ** 2 * 18
      : 1.11 + 0.45 * salto;
    pinta.scale.setScalar(golpe < 1 ? Math.min(1, 4 * (1 - golpe)) : 1);
    const vista = ajustando ? 1.28 : cerca ? 0.61 : 0.79;
    picado += (vista - picado) * (quieto || inicio ? 1 : 1 - Math.exp(-dt * 6.5));
    tablero.inclinar(picado);
    inicio = false;
  }
  return { ...tablero, pintar, prensar() { golpe = 0; } };
}

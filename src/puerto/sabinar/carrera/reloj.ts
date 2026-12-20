import * as T from 'three';
import { PICOTEO as t, DISCO as botones } from '../../../data/dialogos';
import { tableroDisco } from '../../teide/disco/tablero';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tallerDePiezas, desmontarPiezas } from '../../piezas';
import type { SalidaSilbo } from '../../vozSilbo';
import { modeloBisbita } from '../bisbita';
import { sonidosCaminero } from './sonido';
import './juego.css';

const { sin, cos, min, max, PI } = Math;
const dorado = '#efaa40',
  claro = '#ffe088',
  laton = '#bd6b2a',
  madera = '#733021',
  mar = '#12615d';
const TAU = 2 * PI,
  RADIO = 0.837,
  BASE = 0.718,
  ESCALA = 1.493;

export function maquina() {
  const escena = new T.Scene(),
    c = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  escena.background = new T.Color('#1e393c');
  const frontal = new T.DirectionalLight('#fff1cd', 2.24);
  frontal.position.set(-2.523, 3.8, 2.1);
  const filo = new T.DirectionalLight('#ffd97f', 1.375);
  filo.position.set(1.97, 1.688, -1.7);
  escena.add(frontal, filo, new T.HemisphereLight('#fff7da', '#ca8682', 1.516));
  const grupo = new T.Group(),
    tapa = new T.Group(),
    llave = new T.Group();
  escena.add(grupo);
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(1, 1, 1, 64);
  const anillo = new T.TorusGeometry(0.097, 0.024, 8, 22);
  const boton = new T.CylinderGeometry(1, 1, 1, 16);
  p('#18373d', 0, -0.309, 0, 9, 0.227, 9, disco);
  p('#235052', 0, -0.172, 0, 2.576, 0.051, 2.576, disco);
  p('#1e4245', 0, -0.121, 0, 1.813, 0.052, 1.813, disco);
  p('#112c32', 0, -0.07, 0, 1.445, 0.061, 1.445, disco);
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32;
    p(
      i % 4 ? '#34655d' : '#488074',
      2.414 * sin(a),
      -0.135,
      2.414 * cos(a),
      0.041,
      0.012,
      i % 4 ? 0.106 : 0.247,
      cubo,
      0,
      a,
    );
  }
  for (const [color, y, r, h] of [
    ['#361e20', 0.041, 1.198, 0.113],
    [laton, 0.108, 1.198, 0.053],
    [madera, 0.303, 1.143, 0.351],
    [mar, 0.312, 1.15, 0.313],
    [dorado, 0.149, 1.174, 0.025],
    [laton, 0.482, 1.164, 0.053],
    ['#471e24', 0.534, 1.167, 0.064],
    [claro, 0.593, 1.204, 0.049],
  ] as const)
    p(color, 0, y, 0, r, h, r, disco);
  for (let i = 0; i < 36; i++) {
    const a = (TAU * i) / 36;
    p(
      i % 3 ? dorado : claro,
      1.145 * sin(a),
      0.315,
      1.145 * cos(a),
      i % 3 ? 0.041 : 0.122,
      i % 3 ? 0.076 : 0.132,
      0.058,
      bola,
      0,
      a,
    );
  }
  for (const l of [-1, 1]) {
    p('#402329', 0, 0.323, l * 1.107, 1.045, 0.466, 0.161);
    p(laton, 0, 0.329, l * 1.138, 1.029, 0.439, 0.132);
    p('#361a1c', 0, 0.326, l * 1.159, 0.981, 0.378, 0.111);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) p(claro, 0.451 * a, 0.328 + b * 0.168, l * 1.217, 0.032, 0.031, 0.023, bola);
  }
  reunir(grupo, false);
  const ruedas: T.Group[] = [];
  for (const l of [-1, 1])
    for (const i of [-1, 0, 1]) {
      const g = new T.Group();
      g.position.set(0.248 * i, 0.326, l * 1.233);
      const grande = i === 0,
        r = grande ? 0.137 : 0.09;
      p(laton, 0, 0, 0, r, 0.032, r, boton, PI / 2);
      p(dorado, 0, 0, 0.017 * l, r * 0.821, 0.017, r * 0.821, boton, PI / 2);
      for (let j = 0; j < (grande ? 15 : 10); j++) {
        const a = (TAU * j) / (grande ? 15 : 10);
        p(dorado, r * 1.021 * cos(a), r * 1.021 * sin(a), 0, r * 0.396, 0.034, 0.042, cubo, 0, 0, a);
      }
      for (let k = 0; k < 5; k++)
        p(
          '#5f2c23',
          0.534 * r * cos((k * TAU) / 5),
          0.534 * r * sin((k * TAU) / 5),
          0.026 * l,
          0.354 * r,
          0.354 * r,
          0.014,
          bola,
        );
      p(claro, 0, 0, l * 0.031, 0.035, 0.021, 0.035, boton, PI / 2);
      reunir(g, false);
      grupo.add(g);
      ruedas.push(g);
    }
  p(madera, 0, 0.647, 0, 1.16, 0.068, 1.16, disco);
  p(dorado, 0, 0.674, 0, 1.142, 0.081, 1.142, disco);
  p('#b46a32', 0, 0.699, 0, 1.112, 0.038, 1.112, disco);
  p('#e3ab6b', 0, 0.708, 0, 1.006, 0.019, 1.006, disco);
  p(dorado, 0, 0.719, 0, 0.589, 0.025, 0.589, disco);
  p(mar, 0, 0.733, 0, 0.543, 0.034, 0.543, disco);
  for (let i = 0; i < 36; i++) {
    const a = (TAU * i) / 36;
    p(i % 3 ? claro : dorado, 1.054 * sin(a), 0.72, 1.054 * cos(a), 0.027, 0.017, 0.065, cubo, 0, a);
    if (!(i % 3)) p(i % 6 ? laton : dorado, 0.291 * sin(a), 0.756, 0.291 * cos(a), 0.083, 0.022, 0.377, bola, 0, a);
  }
  p(laton, 0, 0.786, 0, 0.154, 0.096, 0.154, boton);
  p(claro, 0, 0.833, 0, 0.121, 0.023, 0.121, boton);
  for (const a of [PI / 2, PI, (3 * PI) / 2]) {
    for (const k of [-1, 0, 1]) {
      const r = RADIO + 0.103 * k;
      p(k ? '#6a3831' : '#975330', r * sin(a), BASE + 0.031, r * cos(a), 0.118, k ? 0.138 : 0.191, 0.143, bola, 0, a);
    }
  }
  reunir(tapa, false);
  grupo.add(tapa);
  // Llave de latón y tornillo ranurado en el dorso del bisbita.
  const pajaro = modeloBisbita();
  pajaro.ave.scale.setScalar(ESCALA);
  grupo.add(pajaro.ave);
  p(laton, 0, 0.063, 0, 0.022, 0.146, 0.022, boton);
  p(dorado, 0, 0.036, 0, 0.056, 0.046, 0.056, boton);
  for (const l of [-1, 1]) p(claro, 0.063 * l, 0.176, 0, 0.657, 0.731, 0.719, anillo);
  p(dorado, 0, 0.144, 0, 0.064, 0.091, 0.045);
  reunir(llave, false);
  llave.position.set(-0.135, 0.098, 0);
  pajaro.cuerpo.add(llave);
  cubo.dispose();
  bola.dispose();
  anillo.dispose();
  disco.dispose();
  boton.dispose();
  const giro = new T.Vector3(0, 1, 0);
  function posar(
    w: number,
    h: number,
    m: ReturnType<typeof ventanaDiorama>,
    vuelta: number,
    angulo: number,
    activo: boolean,
    reducir: boolean,
    tiempo: number,
  ) {
    const f = vuelta % 1;
    const salto = min(1, max(0, 1 - ((f * 4 - Math.round(f * 4)) / 0.317) ** 2));
    const arriba = activo && f > 0.078 && f < 0.921 ? salto : 0;
    tapa.rotation.y = -TAU * vuelta;
    for (const [i, g] of ruedas.entries()) g.rotation.z = (i % 3 === 1 ? 2 : -3) * TAU * vuelta;
    const abrir = reducir ? 0 : arriba * (0.787 + 0.198 * sin(76 * vuelta));
    const canto = activo && f > 0.884 ? sin((PI * (f - 0.884)) / 0.116) : 0;
    const fase = reducir ? 0 : tiempo;
    pajaro.posar(
      { x: 0, z: RADIO / ESCALA, rumbo: 0, pico: 0, canto },
      (vuelta * TAU * RADIO) / (0.36 * ESCALA),
      activo ? 1 : 0,
      fase,
      reducir,
      0,
      BASE / ESCALA,
      arriba * 0.278,
      abrir,
    );
    // La escala afecta al cuerpo, pero el pie del grupo está en el mundo.
    pajaro.ave.position.multiplyScalar(ESCALA);
    llave.rotation.y = 1.17 + TAU * vuelta * 3;
    const k = max(0.001, min(m.w / 3.545, m.h / 3.37));
    c.position.set(4.761, 5.076, 12.415).applyAxisAngle(giro, angulo);
    c.lookAt(0, 1.022, 0);
    c.left = -m.x / k;
    c.right = (w - m.x) / k;
    c.top = m.y / k;
    c.bottom = (m.y - h) / k;
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
  }
  return { escena, camara: c, posar, cerrar: () => desmontarPiezas(escena) };
}

/** Mecanismo que viaja con la partida. Una pulsación carga una vuelta
 * del disco y el muelle admite tres. El viajero no abandona el cuaderno. */
export function darCuerda(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement,
  bus?: () => SalidaSilbo | undefined,
) {
  const {
    panel,
    pausa,
    guia,
    principal,
    cuenta,
    nombre,
    aviso,
    reinicio,
    campo,
    reducido,
    control,
    abierto,
    vincular,
    observar,
  } = tableroDisco(t.trofeo, t.pararReloj, t.mandosReloj);
  panel.classList.add('caminero', 'juguete');
  const v = maquina(),
    audio = sonidosCaminero(bus);
  let vueltas = 0,
    tope = 0,
    rotacion = 0,
    destino = 0,
    tiempo = 0,
    parado = false,
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    m = { x: 0, y: 0, w: 0, h: 0 };
  const pendientes = () => Math.ceil(tope - vueltas);
  function indicar() {
    nombre.textContent = t.trofeo;
    cuenta.textContent = t.vueltas(pendientes());
    aviso.textContent = parado ? t.silencio : pendientes() ? t.marcha : t.giro;
    pausa.textContent = parado ? botones.continuar : botones.pausa;
    guia.textContent = t.alOtro;
    principal.textContent = t.cuerda;
    principal.setAttribute('aria-disabled', String(pendientes() === 3));
    guia.hidden = reinicio.hidden = principal.hidden = parado;
    panel.classList.toggle('pausado', parado);
    medir = cambio = true;
  }
  function cerrar() {
    if (!abierto()) return;
    audio.callar();
    control.abort();
    v.cerrar();
    libro.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && libro.open) origen.focus({ preventScroll: true });
  }
  function pausar() {
    if (!abierto()) return;
    parado = !parado;
    audio.callar();
    indicar();
    (parado ? pausa : principal).focus({ preventScroll: true });
  }
  function girar() {
    if (parado) return;
    destino += PI / 2;
    if (reducido.matches) rotacion = destino;
    principal.focus({ preventScroll: true });
    cambio = true;
  }
  function cuerda() {
    if (parado || pendientes() === 3) return;
    tope++;
    audio.sonar('listo');
    indicar();
  }
  function frenar() {
    if (parado) return;
    vueltas = tope = 0;
    tiempo = 0;
    audio.callar();
    indicar();
  }
  vincular(cerrar, pausar, cuerda, girar, frenar);
  campo.onclick = () => cuerda();
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (e.code === 'Escape') cerrar();
      else if (e.code === 'KeyE') cuerda();
      else if (e.code === 'KeyH') girar();
      else if (e.code === 'KeyP') pausar();
      else if (e.code === 'KeyR') frenar();
      else return;
      e.preventDefault();
    },
    { signal: control.signal },
  );
  const ajustar = () => {
    medir = cambio = true;
  };
  observar(
    puerto,
    () => parado,
    pausar,
    () => {},
    b => {
      if (b) rotacion = destino;
      ajustar();
    },
    ajustar,
  );
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  libro.classList.add('cubierto');
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!cambio && !medir && w === ancho && h === alto && (parado || (!pendientes() && rotacion === destino))) return;
      if (!parado) {
        if (pendientes()) {
          const n = pendientes(),
            previa = vueltas % 1;
          tiempo += dt;
          vueltas = min(tope, vueltas + dt / (reducido.matches ? 6.7 : 4.48));
          if (n !== pendientes()) {
            indicar();
            audio.sonar('canto');
          } else if (Math.floor(previa * 4) !== Math.floor((vueltas % 1) * 4)) audio.sonar('salto');
          else if (Math.floor(previa * 12) !== Math.floor((vueltas % 1) * 12)) audio.sonar('patas');
        }
        rotacion = min(destino, rotacion + dt * 2.559);
      }
      if (medir || w !== ancho || h !== alto) {
        ancho = w;
        alto = h;
        m = ventanaDiorama(campo, w, h);
        medir = false;
      }
      v.posar(w, h, m, vueltas, rotacion, !!pendientes(), reducido.matches, tiempo);
      renderer.render(v.escena, v.camara);
      cambio = false;
    },
  };
}

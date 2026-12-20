import * as T from 'three';
import { altoLaja, baja, type Bajamar, CALLAOS, LAJAS, orientacion, rocaAbierta,
  xLaja, zLaja } from '../../sistemas/Bajamar';
import { limicola } from '../limicolas';
import { desmontarPiezas } from '../piezas';
import { aguaDeBajamar } from './agua';
import { callao, escalon, lajial, posicionCallao } from './lajial';
import { refugio } from './refugios';

const { sin, cos, PI } = Math;
const { lerp, damp, smoothstep } = T.MathUtils;
const brillo = '#fff6a1';

/** Huellas delante de las patas y un destello en el siguiente objetivo.
 * Se distinguen incluso cuando el agua cambia de color. */
function guia(escena: T.Scene) {
  const marca = new T.MeshBasicMaterial({ color: brillo });
  const lucero = new T.Group();
  lucero.name = 'Destello del callao';
  const estrella = new T.Shape();
  estrella.moveTo(0, 1);
  for (const [x, y] of [[-.31, .29], [-.894, 0], [-.31, -.29], [0, -1], [.31, -.29], [.894, 0], [.31, .29]])
    estrella.lineTo(x, y);
  estrella.closePath();
  const corte = new T.ShapeGeometry(estrella);
  for (const [i, color] of ['#4f2c37', '#ffcd32', '#fffbc7'].entries()) {
    const m = new T.Mesh(corte, new T.MeshBasicMaterial({ color }));
    m.scale.setScalar([1, .789, .491][i]);
    m.position.z = i * .022;
    lucero.add(m);
  }
  const circulo = new T.Mesh(new T.RingGeometry(0.535, 0.582, 32), marca);
  circulo.rotation.x = -PI / 2;
  const rastro = new T.Group();
  const trazo = new T.BoxGeometry(0.061, 0.022, 0.297);
  for (const lado of [-1, 1]) {
    const m = new T.Mesh(trazo, marca);
    m.position.x = lado * 0.091;
    m.rotation.y = -lado * 0.723;
    rastro.add(m);
  }
  escena.add(lucero, circulo, rastro);
  function actualizar(b: Bajamar, t: number, camara: T.Camera, escala: number) {
    const meta = b.meta;
    const visible = b.estado === 'libre' || b.volando;
    const siguiente = b.siguientePaso ?? -1;
    const espera = b.aviso === 'ola' && b.ruta.length;
    lucero.visible = circulo.visible = visible && !b.levantar;
    circulo.position.set(xLaja(meta), altoLaja(meta) + 0.028, zLaja(meta));
    // En el extremo derecho hay una laja baja detrás del callao.
    // Apartar el destello de ese apoyo y mantenerlo de cara al jugador.
    const alBorde = baja(meta - 5);
    const canto = b.cuenta < CALLAOS.length ? posicionCallao(b.cuenta, 0) : undefined;
    lucero.position.set((canto?.x ?? xLaja(meta)) - (alBorde ? .461 : 0),
      altoLaja(meta) + .791 + .054 * cos(t * 3.8), zLaja(meta) + (alBorde ? .349 : 0));
    lucero.quaternion.copy(camara.quaternion);
    lucero.rotateZ(.093 * sin(t * 2.178));
    lucero.scale.setScalar(Math.max(.247, Math.min(.333, 8 / escala)) * (1 + .067 * sin(t * 4.12)));
    rastro.visible = b.estado === 'libre' && !b.levantar && siguiente >= 0;
    if (rastro.visible) {
      const a = orientacion(b.apoyo, siguiente);
      rastro.position.set(xLaja(siguiente), Math.max(altoLaja(siguiente), b.ola(siguiente)) + 0.037,
        zLaja(siguiente));
      rastro.rotation.y = a;
      rastro.scale.setScalar(espera ? 1.31 : 1 + sin(t * 3) * 0.094);
      if (siguiente === meta) rastro.visible = false;
    }
  }
  return { actualizar, lucero };
}

function puntoApoyo(i: number, punto: T.Vector3) {
  const objetivo = CALLAOS.find(c => c.roca === i);
  const a = objetivo ? orientacion(i, objetivo.puente) : 0;
  const d = objetivo ? -0.51 : 0;
  return punto.set(xLaja(i) + sin(a) * d, altoLaja(i) + 0.017, zLaja(i) + cos(a) * d);
}

/** Un solo escenario se acerca durante la palanca y vuelve al plano
 * general tras el hallazgo. Todo toque se proyecta con esa misma cámara. */
export function bajio() {
  const escena = new T.Scene();
  escena.background = new T.Color('#137b86');
  const camara = new T.OrthographicCamera(-6, 6, 5, -5, 0.05, 96);
  const sol = new T.DirectionalLight('#fff2d6', 2.92);
  sol.position.set(-5.78, 9.18, 5.94);
  sol.castShadow = true;
  sol.shadow.mapSize.set(768, 768);
  sol.shadow.autoUpdate = false;
  Object.assign(sol.shadow.camera, { left: -7.5, right: 7.5, top: 6.4, bottom: -6.4, far: 34 });
  sol.shadow.normalBias = 0.011;
  sol.shadow.radius = 1.42;
  const contra = new T.DirectionalLight('#a5eaff', 1.034);
  contra.position.set(1, 5, -8);
  escena.add(sol, contra, new T.HemisphereLight('#fff8e2', '#91adcd', 1.92));
  lajial(escena);
  const agua = aguaDeBajamar(escena), { actualizar: guiar, lucero } = guia(escena);
  const piedras = CALLAOS.map(() => callao());
  const puentes = CALLAOS.map(() => escalon());
  const fauna = CALLAOS.map(c => refugio(c.animal));
  const { ave, posar } = limicola('vuelvepiedras');
  ave.scale.setScalar(0.924);
  escena.add(...piedras, ...puentes, ...fauna, ave);
  const centro = new T.Vector3(), foco = new T.Vector3(), paso = new T.Vector3();
  const pantalla = new T.Vector3(), aterrizaje = new T.Vector3();
  const cinta = new T.Mesh(new T.RingGeometry(0.462, 0.506, 24), new T.MeshBasicMaterial({ color: '#ffcb65' }));
  cinta.rotation.x = -PI / 2;
  escena.add(cinta);
  const onda = agua.golpe.value;
  let ultimo = -1, reloj = 0, cerca = 0, perfil = 0, giro = 0, escala = 1;
  let anterior = 'libre', sombra = 0;

  function pintar(b: Bajamar, dt: number, w: number, h: number, ventana: { x: number; y: number; w: number; h: number }) {
    const reducir = b.tranquila;
    if (!reducir) reloj += dt;
    const t = reducir ? 0 : reloj;
    const nuevo = ultimo !== b.apoyo;
    const indice = b.estado === 'hallazgo' ? b.cuenta - 1 : b.cuenta;
    const objetivo = CALLAOS[indice];
    const hallazgo = b.estado === 'hallazgo', palanca = b.estado === 'pico', volcar = b.estado === 'vuelco';
    const primerPlano = palanca || volcar || hallazgo;
    // En reposo basta refrescar la sombra de la cabeza unas ocho veces por segundo.
    if (reducir || nuevo || b.estado !== anterior || b.volando || palanca || volcar || reloj - sombra >= 0.12) {
      sol.shadow.needsUpdate = true;
      sombra = reloj;
    }
    const mover = (de: number, a: number, k: number) => reducir || ultimo < 0 ? a : damp(de, a, k, dt);
    const lateral = objetivo?.roca === CALLAOS[0].roca ? 1.226 : objetivo?.roca === 2 ? -0.39 : 0.482;
    cerca = mover(cerca, hallazgo ? 1 : primerPlano ? 0.772 : 0, 7.4);
    if (primerPlano) perfil = lateral;
    const angulo = perfil * cerca;
    const picado = lerp(0.874, 0.446, cerca);
    if (primerPlano) foco.set(xLaja(b.apoyo), altoLaja(b.apoyo) + 0.251, zLaja(b.apoyo));
    centro.set(foco.x * cerca, lerp(0.295, foco.y, cerca), foco.z * cerca);
    camara.position.set(centro.x + sin(angulo) * cos(picado) * 21, centro.y + sin(picado) * 21,
      centro.z + cos(angulo) * cos(picado) * 21);
    camara.lookAt(centro);
    escala = Math.min(ventana.w / 8.53, ventana.h / 6.93) * (1 + cerca * 1.856);
    camara.left = -ventana.x / escala;
    camara.right = camara.left + w / escala;
    camara.top = ventana.y / escala;
    camara.bottom = camara.top - h / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    agua.tiempo.value = b.tranquila ? 0 : b.tiempo;
    agua.fuerza.value = b.tranquila ? 0 : 1;
    agua.abiertos.value = b.cuenta;
    if (!reducir && nuevo && ultimo >= 0 && (baja(b.apoyo) || anterior === 'retirada'))
      onda.set(xLaja(b.apoyo), zLaja(b.apoyo), 1);
    onda.z = reducir ? 0 : Math.max(0, onda.z - dt * 1.24);
    guiar(b, t, camara, escala);

    const alzar = smoothstep(b.fase, 0.151, 0.778);
    if (volcar && b.fase > 0.596 && b.fase < 0.673 && !reducir) {
      onda.set(xLaja(objetivo.puente), zLaja(objetivo.puente), 1);
    }
    piedras.forEach((piedra, j) => {
      const fase = j < b.cuenta ? 1 : j === b.cuenta && volcar ? alzar : 0;
      const pos = posicionCallao(j, fase);
      piedra.position.set(pos.x, pos.y, pos.z);
      piedra.visible = fase < 1;
      piedra.rotation.set(fase * 2 * PI, pos.giro, 0, 'YXZ');
      const ascenso = j < b.cuenta ? 1 : j === b.cuenta && volcar ? smoothstep(b.fase, 0.694, 1) : 0;
      const p = CALLAOS[j].puente;
      puentes[j].visible = ascenso > 0;
      puentes[j].position.set(xLaja(p), altoLaja(p) - (1 - ascenso) * 0.891, zLaja(p));
      const animal = fauna[j];
      animal.visible = fase > 0.144;
      if (!animal.visible) return;
      const i = CALLAOS[j].roca;
      const orientado = hallazgo && j === indice;
      const giro = orientado ? lateral + 0.48 : 0;
      const m = sin(t * (j === 0 ? 6.29 : 2.67) + j);
      const n = smoothstep(fase, 0.143, 0.541);
      const salir = orientado ? 0.147 : 0.271;
      animal.scale.setScalar((orientado ? 0.86 : 0.586) * n);
      animal.position.set(xLaja(i) + salir * sin(pos.giro) + (j === 0 ? m * 0.112 : 0),
        altoLaja(i) + 0.012, zLaja(i) + salir * cos(pos.giro) + (j === 1 ? m * 0.037 : 0));
      animal.rotation.set(j === 2 ? 0.108 * m : 0, giro - 0.429 + 0.171 * m, j === 0 ? m * 0.044 : 0);
    });

    puntoApoyo(b.apoyo, paso);
    if (b.volando && !reducir) {
      const f = b.fase;
      paso.lerp(puntoApoyo(b.destino, aterrizaje), smoothstep(f, 0, 1));
      paso.y += 4 * f * (1 - f) * (b.estado === 'retirada' ? 1.163 : 0.763);
    }
    const vuelo = b.volando && !reducir ? sin(PI * b.fase) : 0;
    const pendiente = Math.atan2(sin(b.rumbo - giro), cos(b.rumbo - giro));
    giro = mover(giro, giro + pendiente, 26);
    ave.rotation.y = giro;
    ave.position.copy(paso);
    const fuerza = palanca ? b.presion : volcar ? 1 - smoothstep(b.fase, 0.14, 0.343) : 0;
    posar(t, 0, 0, fuerza, vuelo, hallazgo ? -0.41 * cos(t * 3.13) : 0.24 * sin(t * 1.88));
    cinta.visible = b.volando;
    if (cinta.visible) cinta.position.set(xLaja(b.destino), altoLaja(b.destino) + 0.028, zLaja(b.destino));
    ultimo = b.apoyo;
    anterior = b.estado;
  }

  /** Radio del toque en píxeles de pantalla. Se busca la roca más
   * próxima, incluidos el canto del callao y el paso que está bajo agua. */
  function tocar(b: Bajamar, x: number, y: number, w: number, h: number) {
    let elegida = -1;
    let mejor = Math.max(22, 0.819 * escala);
    function probar(i: number, punto: T.Vector3, radio = 0) {
      pantalla.copy(punto).project(camara);
      const dx = (pantalla.x + 1) * w / 2 - x, dy = (1 - pantalla.y) * h / 2 - y;
      const d = Math.hypot(dx, dy);
      if (radio && d <= radio) { mejor = 0; elegida = i; return; }
      if (d < mejor) { mejor = d; elegida = i; }
    }
    for (const i of LAJAS) if (rocaAbierta(i, b.cuenta)) {
      probar(i, paso.set(xLaja(i), altoLaja(i), zLaja(i)));
    }
    if (b.cuenta < CALLAOS.length) probar(b.meta, piedras[b.cuenta].position);
    if (lucero.visible && !b.levantar) {
      // Dar prioridad a toda la estrella. En vistas pequeñas se amplía
      // el blanco sin alcanzar el centro de la laja de detrás.
      const radio = Math.min(.577 * escala, Math.max(12.5, lucero.scale.x * escala));
      probar(b.meta, lucero.position, radio);
    }
    probar(b.apoyo, ave.position);
    return elegida;
  }

  return {
    escena, camara, pintar, tocar,
    destruir() { sol.shadow.dispose(); contra.shadow.dispose(); desmontarPiezas(escena); },
  };
}

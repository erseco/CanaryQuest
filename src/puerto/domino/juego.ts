import type * as T from 'three';
import { TINO as t } from '../../data/dialogos';
import {
  MESAS,
  PartidaDomino,
  restaurarDomino,
  puntos,
  derecha,
  izquierda,
  type DominoGuardado,
  type Extremo,
  type Turno,
} from '../../sistemas/Domino';
import type { SalidaSilbo } from '../vozSilbo';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { escenaDomino } from './escena';
import { golpe } from './golpe';
import './juego.css';

export function abrirDomino(
  puerto: HTMLElement,
  guardado: DominoGuardado | undefined,
  conFicha: boolean,
  guardar: (estado: DominoGuardado, ganada: boolean) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama domino';
  panel.setAttribute('aria-labelledby', 'titulo-domino');
  panel.setAttribute('aria-describedby', 'ayuda-domino fichas-domino');
  panel.innerHTML = `<header>
   <div><small></small><h2 id="titulo-domino">${t.titulo}</h2></div>
   <div><button class="deshacer" aria-keyshortcuts="Z" aria-label="${t.deshacer}" title="${t.deshacer}">${t.atras}</button>
   <button class="salir">${t.cerrar}</button></div></header>
   <div class="tapete" aria-hidden="true"></div>
   <footer><span id="fichas-domino" aria-live="polite"></span><p id="ayuda-domino" role="status"></p>
   <div class="mandos">
      <button class="sol" aria-keyshortcuts="1"></button>
      <button class="luna" aria-keyshortcuts="2"></button>
      <button class="pista" aria-keyshortcuts="H">${t.pista}</button>
      <button class="revancha" aria-keyshortcuts="R">${t.revancha}</button>
      <button class="principal" aria-keyshortcuts="E"></button>
   </div><small></small></footer>`;
  const [undo, salir, sol, luna, pista, revancha, principal] = panel.querySelectorAll('button');
  const [contador, guia] = panel.querySelectorAll('small');
  const mano = panel.querySelector('#fichas-domino')!;
  const leer = (n: number) => izquierda(n) + '–' + derecha(n);
  const texto = panel.querySelector('p')!,
    zona = panel.querySelector<HTMLElement>('.tapete')!;
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let j = restaurarDomino(guardado ?? {}),
    modelo = escenaDomino(j);
  const primera = () => j.opciones()[0]?.id ?? j.viajero[0];
  let seleccion = primera(),
    ayuda: Extremo | undefined,
    anuncio = false;
  let callar: (() => void) | undefined;
  let ultimo: Turno | undefined;
  let dedo: { id: number; x: number; y: number; pieza?: number; lado?: Extremo; arrastra: boolean } | undefined;
  let w = 0,
    h = 0,
    medir = true,
    pintar = true,
    cuenta = 0;
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  const abierto = () => panel.open && !control.signal.aborted;
  const libre = () => abierto() && !modelo.moviendo;
  const turno = () => libre() && !j.resultado;
  const siguiente = () => (j.mesa + 1) % MESAS.length;
  const nombre = (lado: Extremo) => (lado === -1 ? t.sol : t.luna);
  function soltar() {
    dedo = undefined;
    modelo.soltar();
    pintar = true;
  }
  function parar() {
    soltar();
    callar?.();
    callar = undefined;
  }
  function cerrar() {
    if (!abierto()) return;
    parar();
    control.abort();
    volver();
    modelo.destruir();
  }
  function colocar(id: number) {
    seleccion = id;
    ayuda = undefined;
    mostrar();
  }
  function mostrar(mensaje?: string, error = false) {
    const antes = document.activeElement,
      fin = !!j.resultado;
    const opciones = j.opciones(),
      pasa = !fin && !opciones.length;
    const tiene = (lado: Extremo) => opciones.some(o => o.id === seleccion && o.lado === lado);
    const ambas = tiene(-1) && tiene(1);
    panel.classList.toggle('corregir', error);
    panel.classList.toggle('ganada', j.resultado === 'viajero');
    contador.textContent = t.ronda(j.mesa + 1, j.tino.length);
    guia.textContent = fin ? t.continuar : mensaje === t.accion ? t.clave : t.guia;
    mano.textContent = fin ? '' : t.manoCompleta(j.viajero.map(leer), leer(seleccion));
    sol.hidden = luna.hidden = pista.hidden = pasa || fin;
    sol.textContent = `☀ ${t.sol} · ${j.inicio}`;
    luna.textContent = `☾ ${t.luna} · ${j.fin}`;
    sol.classList.toggle('valida', tiene(-1));
    luna.classList.toggle('valida', tiene(1));
    sol.setAttribute('aria-pressed', String(ayuda === -1));
    luna.setAttribute('aria-pressed', String(ayuda === 1));
    undo.hidden = fin;
    undo.disabled = !j.jugadas.length;
    revancha.hidden = !fin;
    principal.hidden = !pasa && !fin && !ayuda;
    if (ayuda) pista.hidden = true;
    principal.textContent = fin ? t.nueva : pasa ? t.pasar : t.poner;
    if (fin) {
      const titulo = j.resultado === 'viajero' ? (anuncio ? t.premio : t.ganas) : j.resultado === 'tablas' ? t.empate : t.pierde;
      texto.textContent = titulo + ' ' + (j.cierre ? t.cierra(puntos(j.viajero), puntos(j.tino)) : t.final);
    } else {
      const a = izquierda(seleccion),
        b = derecha(seleccion);
      const detalle =
        tiene(-1) || tiene(1) ? t.ficha(a, b, ambas ? t.dos : tiene(-1) ? t.sol : t.luna) : t.mano(a, b) + '. ' + t.ninguna;
      texto.textContent = mensaje ?? (pasa ? t.pasa : ayuda ? t.sugiere(a, b, nombre(ayuda)) : detalle);
    }
    if (antes instanceof HTMLButtonElement && panel.contains(antes) && (antes.hidden || antes.disabled))
      (principal.hidden ? sol : principal).focus({ preventScroll: true });
    pintar = medir = true;
  }

  function cambiar(nueva: PartidaDomino) {
    parar();
    modelo.destruir();
    j = nueva;
    modelo = escenaDomino(j);
    ultimo = ayuda = undefined;
    anuncio = false;
    seleccion = primera();
    guardar(j.guardar(), false);
    mostrar(j.jugadas.length ? t.deshecho : t.accion);
  }
  function deshacer() {
    if (!turno() || !j.jugadas.length) return;
    cambiar(restaurarDomino({ mesa: j.mesa, jugadas: j.jugadas.slice(0, -1) }));
  }
  function jugar(lado?: Extremo) {
    if (!turno()) return;
    const antes = restaurarDomino(j.guardar());
    const turnos = j.jugar(lado ? { id: seleccion, lado } : undefined);
    if (!turnos.length) {
      soltar();
      ayuda = undefined;
      mostrar(t.toca, true);
      return;
    }
    modelo.mover(antes, turnos, j);
    soltar();
    anuncio = !conFicha && j.resultado === 'viajero';
    if (anuncio) conFicha = true;
    guardar(j.resultado ? { mesa: siguiente(), jugadas: [] } : j.guardar(), j.resultado === 'viajero');
    ultimo = turnos.at(-1);
    texto.textContent = t.turno;
    ayuda = undefined;
    seleccion = primera();
    medir = true;
  }
  function indicar() {
    if (!turno()) return;
    if (ayuda) return jugar(ayuda);
    const op = j.pista();
    if (!op) return jugar();
    seleccion = op.id;
    ayuda = op.lado;
    mostrar();
  }
  function aceptar() {
    if (!libre()) return;
    if (j.resultado) return cambiar(new PartidaDomino(siguiente()));
    const jugables = j.opciones();
    if (!jugables.length) return jugar();
    if (ayuda) return jugar(ayuda);
    const opciones = jugables.filter(o => o.id === seleccion);
    if (opciones.length === 1 || (opciones.length === 2 && j.inicio === j.fin)) return jugar(opciones[0].lado);
    mostrar(opciones.length ? t.ambas : t.toca, !opciones.length);
  }
  function revanchaActual() {
    if (libre() && j.resultado) cambiar(new PartidaDomino(j.mesa));
  }
  function seleccionar(n: number) {
    if (!turno() || !j.opciones().length) return;
    const lista = j.viajero;
    colocar(lista[(lista.indexOf(seleccion) + lista.length + n) % lista.length]);
  }
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  undo.onclick = deshacer;
  sol.onclick = () => jugar(-1);
  luna.onclick = () => jugar(1);
  pista.onclick = indicar;
  principal.onclick = aceptar;
  revancha.onclick = revanchaActual;
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.ctrlKey || e.altKey || e.metaKey) return;
      const k = e.code;
      if (k === 'Escape') {
        e.preventDefault();
        cerrar();
        return;
      }
      if (e.repeat || !libre() || dedo) return;
      if (k === 'KeyH') indicar();
      else if (k === 'KeyR') revanchaActual();
      else if (k === 'KeyZ' || k === 'Backspace') deshacer();
      else if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) aceptar();
      else if (k === 'ArrowLeft' || k === 'KeyA') seleccionar(-1);
      else if (k === 'ArrowRight' || k === 'KeyD') seleccionar(1);
      else if (k === 'Digit1' || k === 'Numpad1') jugar(-1);
      else if (k === 'Digit2' || k === 'Numpad2') jugar(1);
      else return;
      e.preventDefault();
    },
    opts,
  );
  zona.onpointerdown = e => {
    if (!turno() || dedo || e.button !== 0 || !j.opciones().length) return;
    const x = e.clientX,
      y = e.clientY;
    const pieza = modelo.fichaEn(j, x, y);
    const lado = pieza === undefined ? modelo.ladoEn(j, x, y) : undefined;
    if (pieza === undefined && lado === undefined) return;
    e.preventDefault();
    zona.setPointerCapture(e.pointerId);
    dedo = { id: e.pointerId, x, y, pieza, lado, arrastra: false };
    if (pieza !== undefined) colocar(pieza);
  };
  zona.onpointermove = e => {
    if (dedo?.id !== e.pointerId || dedo.pieza === undefined) return;
    if (!dedo.arrastra && Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) < 5) return;
    dedo.arrastra = true;
    modelo.arrastrar(e.clientX, e.clientY);
    pintar = true;
  };
  zona.onpointerup = e => {
    if (dedo?.id !== e.pointerId) return;
    const { pieza, lado, x, y } = dedo;
    const punta = modelo.ladoEn(j, e.clientX, e.clientY);
    if (punta && (lado === punta || (pieza !== undefined && Math.hypot(x - e.clientX, y - e.clientY) > 5))) jugar(punta);
    else soltar();
  };
  zona.onlostpointercapture = zona.onpointercancel = e => {
    if (dedo?.id === e.pointerId) soltar();
  };
  window.addEventListener('blur', parar, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) parar();
    },
    opts,
  );
  const ajustar = () => {
    medir = true;
    soltar();
  };
  window.addEventListener('resize', ajustar, opts);
  reducido.addEventListener('change', ajustar, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', ajustar, opts);
  const observador =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          medir = true;
        });
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  mostrar(j.jugadas.length ? undefined : t.accion);
  const volver = mostrarDiorama(puerto, panel, principal.hidden ? sol : principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, ancho: number, alto: number) {
      if (!abierto()) return;
      const quieto = reducido.matches;
      if (!modelo.moviendo && ultimo) {
        if (j.resultado === 'viajero') sonido(true);
        const mensaje =
          ultimo.quien === 'tino' && j.opciones().length
            ? ultimo.ficha
              ? t.juega(ultimo.ficha.a, ultimo.ficha.b, nombre(ultimo.lado))
              : t.noPuede
            : undefined;
        ultimo = undefined;
        mostrar(mensaje);
      }
      cuenta += dt;
      if (!medir && !pintar && !modelo.moviendo && w === ancho && h === alto && (quieto || j.resultado || cuenta < 1 / 24))
        return;
      if (medir || w !== ancho || h !== alto) {
        w = Math.max(1, ancho);
        h = Math.max(1, alto);
        marco = ventanaDiorama(zona, w, h);
        medir = false;
      }
      const impacto = modelo.render(j, cuenta, w, h, marco, quieto, seleccion, ayuda);
      if (impacto?.ficha) {
        callar?.();
        callar = golpe(salida?.(), impacto.quien === 'tino');
      }
      cuenta = 0;
      pintar = false;
      renderer.render(modelo.escena, modelo.camara);
    },
  };
}

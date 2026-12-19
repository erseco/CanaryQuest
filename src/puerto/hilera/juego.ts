import type * as T from 'three';
import { CANTERIA as t } from '../../data/dialogos';
import { Hilera, TOLERANCIA } from '../../sistemas/Hilera';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { toqueDeBronce } from '../correo/campana';
import { escenaHilera, type Pista } from './escena';
import { RECORRIDO } from './camino';
import './juego.css';

type Orden = 'accion' | 'ayuda' | 'pausa' | 'ritmo';
const eje = (tecla: string) => tecla === 'ArrowLeft' || tecla === 'KeyA' ? -1
  : tecla === 'ArrowRight' || tecla === 'KeyD' ? 1 : 0;

export function abrirHilera(
  puerto: HTMLElement, mundo: Pista, parada: number | undefined, completo: boolean,
  guardar: (parada: number, fin: boolean) => void, sonido: (fin: boolean) => void, faro: () => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama hilera';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'pista-hilera');
  panel.innerHTML = `<header><div><small></small><h2></h2>
      <progress aria-label="${t.senda}" max="100" value="0"></progress></div>
    <div><button class="ritmo">${t.calma}</button><button class="salir">${t.salir}</button></div></header>
    <div class="pista" aria-hidden="true"></div>
    <footer><p role="status" id="pista-hilera"></p>
      <div class="balanza">
        <button class="menos" aria-label="${t.izquierda}" aria-keyshortcuts="ArrowLeft">${t.menos}</button>
        <div class="guia">
          <div class="regla" aria-hidden="true"><i></i></div>
          <input type="range" min="-100" max="100" step="1" value="0" aria-label="${t.pesa}" aria-describedby="pista-hilera">
        </div>
        <button class="mas" aria-label="${t.derecha}" aria-keyshortcuts="ArrowRight">${t.mas}</button>
      </div>
      <div class="mandos">
        <button class="principal" aria-keyshortcuts="Space"></button>
        <button class="ayuda" aria-keyshortcuts="E">${t.ayuda}</button>
        <button class="pausa" aria-keyshortcuts="P">${t.pausa}</button>
        <button class="repetir">${t.repetir}</button>
      </div>
      <small></small></footer>`;
  const [ritmo, salir, menos, mas, accion, ayuda, pausa, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.pista')!;
  const [etapa, guia] = panel.querySelectorAll('small');
  const pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const medidor = panel.querySelector('progress')!;
  const peso = panel.querySelector('input')!, corchete = panel.querySelector('i')!;
  corchete.style.width = 100 * TOLERANCIA + '%';
  const barra = panel.querySelector<HTMLElement>('.balanza')!;
  const control = new AbortController(), opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const teclas = new Set<string>();
  let practica = completo, turnos = false;
  let j = new Hilera(RECORRIDO, practica ? 0 : parada, reducido.matches);
  let apuntado = j.tramo, anterior = '', objetivo = -999, valor = -999;
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let dedo: { id: number; x: number; inicio: number; arrastra: boolean } | undefined;
  const modelo = escenaHilera(mundo);

  let espera = 0, apagar: (() => void) | undefined;

  function silenciar() {
    apagar?.();
    apagar = undefined;
    espera = 0;
  }
  function soltar() {
    teclas.clear();
    dedo = undefined;
    dibujar = true;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    silenciar();
    soltar();
    volver();
    modelo.destruir();
  }

  function sincronizar() {
    const { tramo, fin, pausado, tranquilo, marcha, retenido, equilibrado } = j;
    if ((!marcha || tranquilo) && (apagar || espera)) silenciar();
    const recorrido = fin ? 100 : Math.min(99, Math.round(j.d / RECORRIDO * 100));
    if (medidor.value !== recorrido) medidor.value = recorrido;
    const meta = Math.round(j.centro * 100);
    const mando = Math.round(j.mando * 100);
    if (meta !== objetivo) {
      corchete.style.left = 50 + meta * 0.5 + '%';
      objetivo = meta;
    }
    const derecha = meta > mando;
    const indicacion = equilibrado ? t.centro : t.indicacion(derecha);
    if (valor !== mando || anterior !== indicacion) {
      valor = mando;
      peso.value = String(valor);
      peso.setAttribute('aria-valuetext', t.peso(valor) + '. ' + indicacion);
      anterior = indicacion;
    }
    if (tramo !== apuntado) {
      apuntado = tramo;
      soltar();
      if (!practica) guardar(tramo, fin);
      sonido(fin);
    }
    panel.classList.toggle('corregir', retenido && marcha);
    const frase = pausado ? t.alto : !marcha ? fin && practica ? t.otraVez : t.antes[tramo]
      : j.ayudando ? t.guiado : retenido ? t.inclina(derecha)
      : tranquilo && equilibrado ? t.enCalma : t.guiar;
    if (pista.textContent === frase && ritmo.hidden === (fin || reducido.matches)
      && ritmo.getAttribute('aria-pressed') === String(tranquilo)) return;
    pista.textContent = frase;
    titulo.textContent = fin ? practica ? t.titulo : t.recuerdo : t.tramos[tramo];
    etapa.textContent = fin ? t.titulo : t.camino(tramo);
    guia.textContent = marcha ? tranquilo ? t.turnos : t.guia : t.inicio;
    ritmo.hidden = fin || reducido.matches;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    barra.hidden = pausa.hidden = !marcha;
    otra.hidden = !fin;
    ayuda.hidden = !marcha || !tranquilo;
    accion.textContent = pausado ? t.seguir : fin ? t.faro : !marcha ? t.sale : tranquilo ? t.paso : t.ayuda;
    accion.setAttribute('aria-disabled', String(marcha && tranquilo && !equilibrado));
    panel.classList.toggle('andar', marcha);
    if (!marcha && abierto() && document.activeElement !== salir && document.activeElement !== ritmo)
      accion.focus({ preventScroll: true });
    medir = dibujar = true;
  }

  function mandar(orden: Orden) {
    if (!abierto()) return;
    soltar();
    if (orden === 'ritmo') {
      if (j.fin || reducido.matches) return;
      turnos = !j.tranquilo;
      j.ritmo(turnos);
    } else if (orden === 'pausa' || j.pausado) j.pausa();
    else if (j.fin) { cerrar(); faro(); return; }
    else if (!j.enMarcha) j.salir();
    else if (orden === 'ayuda' || !j.tranquilo) j.ayudar();
    else j.paso();
    sincronizar();
    if (orden !== 'ritmo') accion.focus({ preventScroll: true });
  }
  accion.onclick = () => mandar('accion');
  ayuda.onclick = () => mandar('ayuda');
  ritmo.onclick = () => mandar('ritmo');
  pausa.onclick = () => mandar('pausa');
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  otra.onclick = () => {
    if (!abierto() || !j.fin) return;
    soltar();
    practica = true;
    j = new Hilera(RECORRIDO, 0, reducido.matches || turnos);
    apuntado = 0;
    sincronizar();
    accion.focus({ preventScroll: true });
  };

  function mover(p: number) {
    if (!abierto() || !j.marcha) return;
    j.mover(p);
    dibujar = true;
    sincronizar();
  }
  peso.oninput = () => mover(Number(peso.value) / 100);
  mas.onclick = () => mover(j.mando + 0.145);
  menos.onclick = () => mover(j.mando - 0.145);

  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) cerrar();
      return;
    }
    const sentido = eje(e.code);
    if (sentido) {
      e.preventDefault();
      if (e.repeat || !j.marcha) return;
      mover(j.mando + sentido * (j.tranquilo ? 0.145 : 0.079));
      if (!j.tranquilo) teclas.add(e.code);
      return;
    }
    const orden = e.code === 'KeyP' ? 'pausa' : e.code === 'KeyE' ? 'ayuda'
      : e.code === 'Space' && (e.target === accion || !(e.target instanceof window.HTMLButtonElement)) ? 'accion'
      : undefined;
    if (orden === undefined) return;
    e.preventDefault();
    if (!e.repeat) mandar(orden);
  }, opts);
  window.addEventListener('keyup', e => { teclas.delete(e.code); }, opts);
  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ventana.w || dedo || !j.marcha) return;
    e.preventDefault();
    dedo = { id: e.pointerId, x: e.clientX, inicio: j.mando, arrastra: false };
    zona.setPointerCapture(e.pointerId);
  };
  function arrastrar(e: PointerEvent) {
    if (!dedo || dedo.id !== e.pointerId) return;
    const dx = e.clientX - dedo.x;
    if (Math.abs(dx) > 5) dedo.arrastra = true;
    if (dedo.arrastra) mover(dedo.inicio + dx / Math.min(ventana.w * 0.36, 211));
  }
  zona.onpointermove = arrastrar;
  zona.onpointerup = e => {
    if (!dedo || dedo.id !== e.pointerId) return;
    arrastrar(e);
    if (!dedo.arrastra) mover(2 * (e.clientX - ventana.x) / ventana.w);
    dedo = undefined;
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo?.id === e.pointerId) soltar();
  };
  function parar() {
    soltar();
    if (abierto() && !j.pausado && !j.fin) mandar('pausa');
  }
  window.addEventListener('blur', parar, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); }, opts);
  window.addEventListener('resize', () => { soltar(); medir = true; }, opts);
  reducido.addEventListener('change', () => {
    soltar();
    j.ritmo(reducido.matches || turnos);
    const foco = document.activeElement;
    if (foco === ritmo || foco === ayuda) accion.focus({ preventScroll: true });
    sincronizar();
  }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);
  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      w = Math.max(1, w);
      h = Math.max(1, h);
      if (!medir && !dibujar && ancho === w && alto === h && (j.tranquilo || j.pausado)) return;
      if (j.marcha && !j.tranquilo) {
        let lado = 0;
        for (const k of teclas) lado += eje(k);
        j.avanzar(dt, Math.sign(lado));
        // Un solo tintineo al recobrar el equilibrio después de esperar.
        if (j.retenido) espera += dt;
        else if (espera) {
          if (espera >= 0.72 && j.marcha) {
            apagar?.();
            apagar = toqueDeBronce(salida?.(), 622, 0.31);
          }
          espera = 0;
        }
        sincronizar();
      }
      if (medir || ancho !== w || alto !== h) {
        if (ancho && (ancho !== w || alto !== h)) soltar();
        ancho = w;
        alto = h;
        ventana = ventanaDiorama(zona, ancho, alto);
        medir = false;
      }
      modelo.pintar(j, dt, ancho, alto, ventana);
      renderer.render(mundo.escena, modelo.camara);
      dibujar = false;
    },
  };
}

import type * as T from 'three';
import { TUBO as t } from '../../data/dialogos';
import { TuboGuinea, type Luz } from '../../sistemas/TuboGuinea';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { escenaTubo } from './escena';
import { estampa } from './lamina';
import './juego.css';

const FLECHA: Record<string, [number, number]> = {
  KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
};

export function abrirTubo(
  puerto: HTMLElement, ganadas: number, entregado: boolean, guardar: (n: number, fin: boolean) => void,
  sonido: (fin: boolean) => void, visitar: () => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama tubo';
  panel.setAttribute('aria-labelledby', 'titulo-tubo');
  panel.setAttribute('aria-describedby', 'pista-tubo');
  panel.innerHTML = `<header><div><small aria-live="polite"></small><h2 id="titulo-tubo"></h2></div>
    <div><button class="ritmo">${t.calma}</button><button class="salir">${t.salir}</button></div></header>
    <div class="cueva"></div>
    <footer>
      <p role="status" id="pista-tubo"></p>
      <div class="mandos">
        <button class="principal" aria-keyshortcuts="E"></button>
        <button class="pausa" aria-keyshortcuts="P">${t.pausa}</button>
        <button class="dibujo"></button>
        <button class="lagarto">${t.ir}</button>
        <button class="repetir">${t.repetir}</button>
      </div>
      <small></small>
    </footer>`;
  const [ritmo, salir, accion, pausa, dibujo, lagarto, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.cueva')!;
  const [progreso, guia] = panel.querySelectorAll('small');
  const pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const control = new AbortController();
  const opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const modelo = escenaTubo(), { visor } = modelo;
  const lamina = estampa();
  zona.append(lamina);
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let practica = entregado, turnos = false, ver = false;
  let j = new TuboGuinea(entregado ? 0 : ganadas, reducido.matches);
  let dedo: number | undefined;
  const teclas = new Set<string>();
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let estado = '', hito = '', tiempoPulsado = 0;

  function soltar() {
    teclas.clear();
    dedo = undefined;
    j.parar();
    dibujar = true;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    soltar();
    volver();
    modelo.destruir();
  }

  function sincronizar() {
    const { indice, pausado, fin, estoy, tranquilo, visto, parada, conLuz } = j;
    const relato = estoy === 'relato', andar = estoy === 'camino';
    const marca = [indice, estoy, visto].join('/');
    if (hito && hito !== marca && !andar) {
      if (relato || !visto) {
        soltar();
        accion.focus({ preventScroll: true });
      }
      if (relato && !practica) guardar(j.ganadas, fin);
      if (visto) sonido(fin);
      if (fin) ver = true;
    }
    hito = marca;
    const nuevo = [marca, pausado, tranquilo, reducido.matches, !!j.destino, conLuz, ver].join('/');
    if (nuevo === estado) return;
    estado = nuevo;
    progreso.textContent = conLuz ? t.cuenta(visto, parada.puntos) : t.etapa(indice + 1);
    titulo.textContent = ver ? t.premio : andar ? t.titulo : t.tema[indice];
    guia.textContent = relato ? t.siguiente : andar ? t.ayuda : t.mover;
    const texto = pausado ? t.pausaTexto : relato ? fin && practica ? t.deNuevo : t.explicar[indice]
      : andar ? t.caminar[indice] : conLuz ? t.buscar[indice] : t.llegada;
    if (pista.textContent !== texto) pista.textContent = texto;
    ritmo.hidden = relato || reducido.matches;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    pausa.hidden = relato || pausado;
    lagarto.hidden = otra.hidden = dibujo.hidden = !fin;
    lamina.hidden = !ver;
    dibujo.setAttribute('aria-pressed', String(ver));
    dibujo.textContent = ver ? t.cerrar : t.ver;
    accion.textContent = fin ? t.terminar : pausado ? t.seguir : relato ? t.pasar : !andar ? t.iluminar
      : tranquilo ? t.paso : j.destino ? t.parar : t.avanzar;
    panel.classList.toggle('final', fin);
    panel.classList.toggle('linterna', conLuz);
    medir = dibujar = true;
  }

  function mandar(orden: 'accion' | 'pausa' | 'ritmo') {
    if (!abierto()) return;
    const andando = !!j.destino;
    soltar();
    if (orden === 'ritmo') {
      if (reducido.matches || j.estoy === 'relato') return;
      turnos = !turnos;
      j.ritmo(turnos);
    } else if (orden === 'pausa' || j.pausado) j.pausa();
    else if (j.fin) { cerrar(); return; }
    else if (j.estoy === 'relato') j.seguir();
    else if (!andando) j.ayudar(visor);
    sincronizar();
    accion.focus({ preventScroll: true });
  }
  accion.onclick = () => mandar('accion');
  pausa.onclick = () => mandar('pausa');
  ritmo.onclick = () => mandar('ritmo');
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  lagarto.onclick = () => {
    if (!abierto() || !j.fin) return;
    cerrar();
    visitar();
  };
  dibujo.onclick = () => {
    if (!abierto() || !j.fin) return;
    ver = !ver;
    sincronizar();
  };
  otra.onclick = () => {
    if (!abierto() || !j.fin) return;
    j = new TuboGuinea(0, j.tranquilo);
    ver = false;
    practica = true;
    sincronizar();
    accion.focus({ preventScroll: true });
  };

  function moverFoco(dx: number, dy: number, avance: number) {
    const d = Math.min(visor.w, visor.h) / Math.max(1, Math.hypot(dx, dy));
    const luz = { x: j.luz.x + d * dx * avance / visor.w, y: j.luz.y + d * dy * avance / visor.h };
    j.alumbrar(luz, visor, true);
  }
  function paso(dx: number, dy: number) {
    if (j.conLuz) moverFoco(dx, dy, 0.145);
    else j.irA({ x: j.x + dx * 0.238, s: j.s - dy * 0.678 });
    sincronizar();
    dibujar = true;
  }
  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (FLECHA[e.code]) {
      e.preventDefault();
      if (j.pausado || j.estoy === 'relato' || e.repeat) return;
      dedo = undefined;
      if (j.tranquilo) paso(...FLECHA[e.code]);
      else {
        teclas.add(e.code);
        tiempoPulsado = 0;
      }
    } else if (e.code === 'KeyP' || e.code === 'KeyE' || e.code === 'Escape' ||
        e.code === 'Space' && e.target === accion) {
      e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'Escape') cerrar();
      else mandar(e.code === 'KeyP' ? 'pausa' : 'accion');
    }
  }, opts);
  window.addEventListener('keyup', e => {
    if (!teclas.delete(e.code) || j.tranquilo || j.pausado || j.estoy === 'relato') return;
    if (!teclas.size && tiempoPulsado < 0.06) paso(...FLECHA[e.code]);
  }, opts);

  function apuntar(e: PointerEvent, arrastrar: boolean) {
    if (dedo !== e.pointerId || !abierto() || j.pausado) return;
    const luz: Luz = {
      x: 2 * (e.clientX - ventana.x) / ventana.w, y: 2 * (e.clientY - ventana.y) / ventana.h,
    };
    if (j.conLuz) j.alumbrar(luz, visor, arrastrar);
    else if (j.estoy === 'camino' && (!arrastrar || !j.tranquilo)) j.irA(modelo.pisar(luz, j.s));
    sincronizar();
    dibujar = true;
  }
  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || dedo !== undefined || j.pausado) return;
    if (!j.conLuz && (j.estoy !== 'camino' || j.enfoque > 0)) return;
    e.preventDefault();
    soltar();
    dedo = e.pointerId;
    zona.setPointerCapture(e.pointerId);
    apuntar(e, false);
  };
  zona.onpointermove = e => apuntar(e, true);
  zona.onpointerup = e => {
    if (e.pointerId !== dedo) return;
    if (j.conLuz) apuntar(e, true);
    dedo = undefined;
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo === e.pointerId) { soltar(); sincronizar(); }
  };
  function parar() {
    soltar();
    if (abierto() && !j.pausado && j.estoy !== 'relato') mandar('pausa');
  }
  window.addEventListener('blur', parar, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); }, opts);
  window.addEventListener('resize', () => { soltar(); sincronizar(); medir = true; }, opts);
  reducido.addEventListener('change', () => {
    soltar();
    j.ritmo(reducido.matches || turnos);
    if (reducido.matches && document.activeElement === ritmo) accion.focus({ preventScroll: true });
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
      if (!medir && !dibujar && ancho === w && alto === h && (j.pausado || reducido.matches)) return;
      if (!j.pausado && !j.tranquilo && j.estoy !== 'relato') {
        let dx = 0, dy = 0;
        for (const tecla of teclas) {
          dx += FLECHA[tecla][0];
          dy += FLECHA[tecla][1];
        }
        tiempoPulsado += dt;
        if (j.conLuz && (dx || dy)) moverFoco(dx, dy, 1.497 * dt);
        else j.avanzar(dt, dx, -dy);
        sincronizar();
      }
      if (medir || ancho !== w || alto !== h) {
        if (ancho && (w !== ancho || h !== alto)) soltar();
        ancho = w;
        alto = h;
        ventana = ventanaDiorama(zona, ancho, alto);
        medir = false;
      }
      modelo.pintar(j, dt, ancho, alto, ventana, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}

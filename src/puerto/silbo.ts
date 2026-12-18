import type * as T from 'three';
import { PUERTO, SILBO as t } from '../data/dialogos';
import { ECO, EJERCICIOS, VueloSilbo, leccion, type Leccion, type Tono } from '../sistemas/Silbo';
import { paisajeDelSilbo } from './arteVuelo';
import { sonarSilbo, type SalidaSilbo } from './vozSilbo';
import './silbo.css';

/** El cuaderno usa la misma superficie de dibujo del paseo. El diálogo deja
 * a la vista el lienzo y proporciona controles nativos, también sin audio. */
export function abrirSilbo(
  puerto: HTMLElement, estado: Leccion, practica: boolean,
  guardar: (s: Leccion, fin: boolean) => void, sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama vuelo-silbo';
  panel.setAttribute('aria-labelledby', 'titulo-silbo');
  panel.setAttribute('aria-describedby', 'guia-silbo');
  panel.innerHTML = `<header><div><small></small><h2 id="titulo-silbo"></h2></div>
    <div><button class="escuchar"></button><button class="ritmo"></button>
    <button class="salir">${PUERTO.cerrar}</button></div></header>
    <div class="aire" aria-hidden="true"></div>
    <footer><p id="guia-silbo" role="status"></p>
      <div class="mandos"><div class="tonos" role="group" aria-label="${t.zona}"></div>
      <button class="principal"></button></div>
      <small>${t.teclado}</small>
    </footer>`;
  const [escuchar, ritmo, salir, principal] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.aire')!;
  const tonos = panel.querySelector<HTMLElement>('.tonos')!;
  const pista = panel.querySelector('p')!;
  const pagina = panel.querySelector('small')!, titulo = panel.querySelector('h2')!;
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const arte = paisajeDelSilbo();
  let vuelo = new VueloSilbo(estado, reducido.matches);
  let voz: ReturnType<typeof sonarSilbo>;
  let muestra = -1, aviso = '', ancho = 0, alto = 0, medir = true;
  let dedo: number | undefined, anterior = -1;
  const activo = () => panel.open && !abort.signal.aborted;
  const enMarcha = () => vuelo.fase === 'vuelo' || vuelo.fase === 'corregir';
  const ultimo = () => vuelo.ronda === EJERCICIOS.length - 1 || (!practica && vuelo.ronda === ECO - 1);
  function callar() {
    voz?.parar();
    voz = undefined;
    muestra = -1;
    aviso = '';
  }
  function cerrar() {
    if (abort.signal.aborted) return;
    abort.abort();
    callar();
    panel.close();
    panel.remove();
    puerto.classList.remove('en-diorama');
    arte.destruir();
  }
  function texto() {
    const objetivo = vuelo.objetivo;
    if (aviso) return aviso;
    if (objetivo === undefined) return t.acierto[vuelo.ronda];
    if (vuelo.fase === 'inicio') {
      const pista = [t.guia, t.corte, t.eco][vuelo.ronda];
      return vuelo.porTurnos ? t.ayuda + ' ' + pista : pista;
    }
    if (vuelo.fase === 'corregir') return t.error(t.nombres[objetivo]);
    if (vuelo.fase === 'pausa') return practica ? t.practica : t.guardar;
    return t.proximo(t.nombres[objetivo], vuelo.pasados + 1, vuelo.modelo.length);
  }
  const botones = ([0, 1, 2, 3] as const).map(tono => {
    const b = document.createElement('button');
    b.innerHTML = `<b>${tono}</b> ${t.nombres[tono]}`;
    b.setAttribute('aria-keyshortcuts', String(tono));
    b.onclick = () => elegir(tono);
    tonos.append(b);
    return b;
  });
  function dibujar() {
    medir = true;
    pagina.textContent = t.pagina(vuelo.ronda + 1);
    titulo.textContent = t.vuelos[vuelo.ronda];
    ritmo.textContent = vuelo.porTurnos ? t.normal : t.lento;
    ritmo.disabled = vuelo.fase === 'completo';
    escuchar.textContent = muestra >= 0 ? t.parar : t.tocar;
    const mensaje = texto();
    if (pista.textContent !== mensaje) pista.textContent = mensaje;
    panel.classList.toggle('corregir', vuelo.fase === 'corregir');
    tonos.hidden = !enMarcha() && muestra < 0;
    for (const [i, boton] of botones.entries()) {
      boton.disabled = !enMarcha();
      boton.setAttribute('aria-pressed', String(i === (muestra >= 0 ? vuelo.modelo[muestra] : vuelo.tono)));
    }
    principal.textContent = vuelo.fase === 'completo' ? ultimo() ? t.fin : t.nuevo
      : enMarcha() ? t.pausa : vuelo.fase === 'pausa' ? t.seguir : t.vuelo;
  }
  function pausar() {
    if (!activo()) return;
    dedo = undefined;
    callar();
    vuelo.pausar();
    dibujar();
  }
  function avance(antes: number) {
    if (vuelo.pasados !== antes && !practica) guardar(vuelo.guardar(), false);
    if (vuelo.fase === 'completo') {
      dedo = undefined;
      sonido(ultimo());
      principal.focus({ preventScroll: true });
    }
    dibujar();
  }
  function elegir(tono: Tono) {
    if (!activo() || !enMarcha()) return;
    const antes = vuelo.pasados;
    callar();
    vuelo.elegir(tono);
    const previo = vuelo.modelo[antes - 1];
    voz = sonarSilbo(tono && previo ? [previo, tono] : [tono], salida?.(), 0.235);
    avance(antes);
  }
  function accionar() {
    if (!activo()) return;
    if (enMarcha()) return pausar();
    callar();
    if (vuelo.fase === 'completo') {
      const siguiente = leccion(vuelo.ronda + 1);
      const fin = ultimo();
      if (fin) cerrar();
      else {
        vuelo = new VueloSilbo(siguiente, vuelo.porTurnos);
        dibujar();
      }
      if (!practica) guardar(siguiente, fin);
      return;
    }
    vuelo.empezar();
    dibujar();
  }
  principal.onclick = accionar;
  salir.onclick = cerrar;
  panel.addEventListener('cancel', e => { e.preventDefault(); cerrar(); }, opts);
  panel.addEventListener('close', cerrar, opts);
  ritmo.onclick = () => {
    if (!activo()) return;
    pausar();
    vuelo.cambiarRitmo();
    dibujar();
    principal.focus({ preventScroll: true });
  };
  escuchar.onclick = () => {
    if (!activo()) return;
    const sonando = muestra >= 0;
    pausar();
    if (sonando) return;
    voz = sonarSilbo(vuelo.modelo, salida?.());
    if (voz) { muestra = 0; aviso = t.escuchar; }
    else aviso = t.sinAudio;
    dibujar();
  };
  function mover(e: PointerEvent) {
    if (e.pointerId !== dedo || !enMarcha()) return;
    const rect = zona.getBoundingClientRect();
    if (rect.height < 1) return;
    const fraccion = (e.clientY - rect.top) / rect.height;
    const tono = 3 - Math.max(0, Math.min(3, Math.floor(4 * fraccion))) as Tono;
    if (tono !== anterior) {
      anterior = tono;
      const paso = vuelo.porTurnos;
      elegir(tono);
      if (paso) dedo = undefined;
    }
  }
  zona.onpointerdown = e => {
    if (e.button !== 0 || !enMarcha() || dedo !== undefined) return;
    e.preventDefault();
    zona.setPointerCapture(e.pointerId);
    dedo = e.pointerId;
    anterior = -1;
    mover(e);
  };
  zona.onpointermove = mover;
  zona.onlostpointercapture = zona.onpointercancel = zona.onpointerup = e => {
    if (dedo === e.pointerId) dedo = undefined;
  };
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.altKey || e.ctrlKey || e.metaKey || !activo()) return;
    if (e.code === 'KeyE' || (e.code === 'Space' && (enMarcha() || e.target === principal))) {
      e.preventDefault();
      if (!e.repeat) accionar();
    } else if (enMarcha() && !e.repeat) {
      const numero = /^(Digit|Numpad)[0-3]$/.test(e.code);
      if (numero) elegir(Number(e.code.slice(-1)) as Tono);
      if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
        e.preventDefault();
        const tono = vuelo.tono + (e.code === 'ArrowUp' ? 1 : -1);
        if (tono >= 0 && tono <= 3) elegir(tono as Tono);
      }
    }
  }, opts);
  reducido.addEventListener('change', () => {
    if (reducido.matches && !vuelo.porTurnos && activo()) {
      pausar();
      vuelo.cambiarRitmo();
      dibujar();
    }
  }, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); }, opts);
  window.addEventListener('blur', pausar, opts);
  document.body.append(panel);
  puerto.classList.add('en-diorama');
  dibujar();
  panel.showModal();
  principal.focus({ preventScroll: true });

  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!activo()) return;
      if (muestra >= 0 && voz) {
        const i = voz.columna();
        if (i !== muestra) {
          if (i >= vuelo.modelo.length || !salida?.()) callar();
          else muestra = i;
          dibujar();
        }
      }
      if (vuelo.fase === 'vuelo' && !vuelo.porTurnos) {
        const antes = vuelo.pasados;
        vuelo.actualizar(dt);
        if (antes !== vuelo.pasados || vuelo.fase !== 'vuelo') avance(antes);
      }
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const rect = zona.getBoundingClientRect();
        const cielo = rect.height > 0 ? rect.top : alto * 0.19;
        const pie = rect.height > 0 ? alto - rect.bottom : alto * 0.25;
        arte.medir(ancho, alto, cielo, pie);
        medir = false;
      }
      arte.pintar(vuelo, dt, reducido.matches, muestra);
      renderer.render(arte.escena, arte.camara);
    },
  };
}

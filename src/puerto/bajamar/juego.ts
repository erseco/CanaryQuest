import type * as T from 'three';
import { BAJAMAR as t } from '../../data/dialogos';
import { Bajamar, CALLAOS, type Rumbo, VENTANA } from '../../sistemas/Bajamar';
import { mostrarDiorama } from '../diorama';
import { bajio } from './escena';
import './juego.css';

const direcciones: Record<string, Rumbo> = {
  ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arriba', ArrowDown: 'abajo',
  KeyA: 'izq', KeyD: 'der', KeyW: 'arriba', KeyS: 'abajo',
};

export function abrirBajamar(
  puerto: HTMLElement, n: number, completada: boolean,
  guardar: (n: number, fin: boolean) => void, sonido: (fin: boolean) => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama bajamar';
  panel.setAttribute('aria-labelledby', 'titulo-bajamar');
  panel.setAttribute('aria-describedby', 'pista-bajamar');
  panel.innerHTML = `<header><div><small></small><h2 id="titulo-bajamar"></h2></div>
    <div><button class="ritmo"></button><button class="salir">${t.salir}</button></div></header>
    <div class="lajas" aria-hidden="true"></div>
    <footer><p id="pista-bajamar" role="status"></p>
      <div class="palanca" aria-hidden="true" hidden><span></span><i></i></div>
      <div class="mandos"><button class="principal" aria-keyshortcuts="E"></button>
        <button class="repetir" hidden>${t.practicar}</button></div>
      <small>${t.tecla}</small></footer>`;
  const [ritmo, salir, accion, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.lajas')!;
  const barra = panel.querySelector<HTMLElement>('.palanca')!;
  const aguja = barra.querySelector('i')!, franja = barra.querySelector('span')!;
  franja.style.left = `${100 * VENTANA[0]}%`;
  franja.style.width = `${100 * (VENTANA[1] - VENTANA[0])}%`;
  const cuenta = panel.querySelector('small')!, pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const aire = bajio();
  const control = new AbortController();
  const opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  let juego = new Bajamar(completada ? 0 : n, false, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let practica = completada, inicio = juego.cuenta === 0;
  let ancho = 0, alto = 0, medir = true, dibujar = true, estado = '';
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let tacto: number | undefined;
  function cerrar() {
    if (control.signal.aborted) return;
    control.abort();
    tacto = undefined;
    volver();
    aire.destruir();
  }

  function sincronizar() {
    const { cuenta: n, estado: modo, aviso, levantar, tranquila, aTiempo } = juego;
    const fin = modo === 'fin', leer = modo === 'hallazgo', palanca = modo === 'pico';
    const nuevo = [modo, aviso, n, tranquila, levantar, palanca && aTiempo, inicio].join('/');
    if (nuevo === estado) return;
    estado = nuevo;
    const animal = leer ? CALLAOS[n - 1].animal : undefined;
    cuenta.textContent = t.cuenta(n);
    titulo.textContent = animal ? t.animales[animal] : fin ? t.fin : t.nombre;
    const camino = n >= CALLAOS.length ? t.vuelta : inicio ? t.inicio : t.camino;
    pista.textContent = animal ? t.pista[animal] : fin ? practica ? t.hecho : t.estreno
      : palanca ? t.pico : modo === 'vuelco' ? t.paso
      : aviso === 'hueco' && n >= CALLAOS.length ? t.huecoVuelta
      : aviso !== 'camino' ? t[aviso] : levantar ? t.levantar : camino;
    ritmo.hidden = fin;
    ritmo.textContent = t.calmar;
    ritmo.title = tranquila ? t.ritmo : t.calmar;
    ritmo.setAttribute('aria-pressed', String(tranquila));
    barra.hidden = !palanca;
    panel.classList.toggle('acierto', palanca && aTiempo);
    panel.classList.toggle('corregir', aviso === 'pronto' || aviso === 'tarde' || aviso === 'hueco');
    accion.textContent = fin ? t.volver : leer ? t.continuar : modo === 'vuelco' ? t.paso
      : palanca ? aTiempo ? t.ahora : t.fuerza : levantar ? t.bajar : aviso === 'ola' ? t.esperar : t.salto;
    accion.setAttribute('aria-disabled', String(juego.volando || modo === 'vuelco' || aviso === 'ola'));
    otra.hidden = !fin;
    medir = dibujar = true;
  }
  function actuar() {
    if (!abierto() || juego.volando || juego.estado === 'vuelco' || juego.aviso === 'ola') return;
    if (juego.estado === 'fin') return cerrar();
    tacto = undefined;
    inicio = false;
    juego.accion();
    sincronizar();
    accion.focus({ preventScroll: true });
  }
  accion.onclick = actuar;
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  ritmo.onclick = () => {
    if (!abierto()) return;
    tacto = undefined;
    juego.cambiarRitmo();
    sincronizar();
    accion.focus({ preventScroll: true });
  };
  otra.onclick = () => {
    if (!abierto() || juego.estado !== 'fin') return;
    juego = new Bajamar(0, false, juego.tranquila);
    practica = inicio = true;
    sincronizar();
    accion.focus({ preventScroll: true });
  };

  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      cerrar();
      return;
    }
    const giro = direcciones[e.code];
    if (giro) {
      tacto = undefined;
      if (juego.estado === 'libre') {
        inicio = false;
        juego.saltar(giro);
        sincronizar();
      }
    } else if (e.code === 'KeyE' || (e.code === 'Space' && e.target === accion)) {
      if (!e.repeat) actuar();
    } else return;
    e.preventDefault();
  }, opts);
  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || tacto !== undefined) return;
    e.preventDefault();
    tacto = e.pointerId;
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointerup = e => {
    if (tacto !== e.pointerId || !abierto()) return;
    tacto = undefined;
    if (Math.abs(e.clientX - ventana.x) > ventana.w / 2 || Math.abs(e.clientY - ventana.y) > ventana.h / 2) return;
    if (juego.estado === 'pico') return actuar();
    if (juego.estado !== 'libre') return;
    const i = aire.tocar(juego, e.clientX, e.clientY, ancho, alto);
    if (i < 0) return;
    inicio = false;
    juego.ir(i);
    sincronizar();
    accion.focus({ preventScroll: true });
  };
  zona.onpointercancel = zona.onlostpointercapture = e => { if (tacto === e.pointerId) tacto = undefined; };
  window.addEventListener('blur', () => { tacto = undefined; }, opts);
  window.addEventListener('resize', () => { tacto = undefined; medir = true; }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);
  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const antes = juego.estado;
      if (!dibujar && !medir && w === ancho && h === alto && juego.tranquila
        && (antes === 'hallazgo' || antes === 'fin' || (antes === 'libre' && !juego.ruta.length))) return;
      juego.avanzar(dt);
      if (juego.estado !== antes && (juego.estado === 'hallazgo' || juego.estado === 'fin')) {
        const fin = juego.estado === 'fin';
        if (!practica) guardar(juego.cuenta, fin);
        sonido(fin);
      }
      sincronizar();
      if (juego.estado === 'pico') aguja.style.left = `${100 * juego.presion}%`;
      if (medir || ancho !== w || alto !== h) {
        if (w !== ancho || h !== alto) tacto = undefined;
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const zonaLibre = zona.getBoundingClientRect();
        ventana = zonaLibre.width && zonaLibre.height ? {
          x: zonaLibre.left + zonaLibre.width / 2, y: zonaLibre.top + zonaLibre.height / 2,
          w: zonaLibre.width, h: zonaLibre.height,
        } : { x: ancho / 2, y: alto * 0.451, w: ancho * 0.93, h: alto * 0.626 };
        medir = false;
      }
      aire.pintar(juego, dt, ancho, alto, ventana);
      renderer.render(aire.escena, aire.camara);
      dibujar = false;
    },
  };
}

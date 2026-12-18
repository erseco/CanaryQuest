import type * as T from 'three';
import { COLADA as t } from '../../data/dialogos';
import { Colada, type PuntoPano } from '../../sistemas/Colada';
import { mostrarDiorama } from '../diorama';
import { escenaColada } from './escena';
import './juego.css';

const FLECHA: Record<string, [number, number]> = {
  KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
};

export function abrirColada(
  puerto: HTMLElement, puntadas: number[], entregado: boolean,
  guardar: (lista: number[], fin: boolean) => void, sonido: (fin: boolean) => void, verColada: () => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama colada';
  panel.setAttribute('aria-labelledby', 'titulo-colada');
  panel.setAttribute('aria-describedby', 'pista-colada');
  panel.innerHTML = `<header><div><small aria-live="polite"></small><h2 id="titulo-colada"></h2></div>
    <div><button class="ritmo">${t.calma}</button><button class="salir">${t.salir}</button></div></header>
    <div class="patio" aria-hidden="true"></div>
    <footer>
      <p role="status" id="pista-colada"></p>
      <div class="mandos">
        <button class="principal" aria-keyshortcuts="E"></button>
        <button class="pausa" aria-keyshortcuts="P"></button>
        <button class="charcos" hidden>${t.ruta}</button>
        <button class="repetir" hidden>${t.practicar}</button>
      </div>
      <small>${t.ayuda}</small>
    </footer>`;
  const [ritmo, salir, accion, pausa, charcos, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.patio')!;
  const cuenta = panel.querySelector('small')!, pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const control = new AbortController();
  const opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const modelo = escenaColada();
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const teclas = new Set<string>();
  let j = new Colada(entregado ? [] : puntadas, reducido.matches);
  let practica = entregado, turnos = false;
  let dedo: number | undefined, destino: PuntoPano | undefined;
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let estado = '', choque = 0, duracion = 0, quieta = 0;

  function soltar() {
    teclas.clear();
    destino = dedo = undefined;
    quieta = 0;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    soltar();
    volver();
    modelo.destruir();
  }

  function sincronizar() {
    const { pausado, fin, tranquilo, alPozo } = j;
    const n = j.puntadas.length, nudo = choque > 0;
    const nuevo = [pausado, fin, tranquilo, n, nudo, reducido.matches].join('/');
    if (nuevo === estado) return;
    estado = nuevo;
    titulo.textContent = fin ? t.premio : t.titulo;
    cuenta.textContent = !fin && alPozo ? t.alPozo : t.charcos(n);
    const texto = pausado ? t.pausa : fin ? practica ? t.otra : t.fin : nudo ? t.nudo
      : alPozo ? t.retorno : n === 2 ? t.falta : n ? t.eco : tranquilo ? t.paso : t.inicio;
    if (pista.textContent !== texto) pista.textContent = texto;
    pausa.hidden = fin;
    ritmo.hidden = fin || reducido.matches;
    ritmo.disabled = reducido.matches;
    ritmo.title = tranquilo ? t.normal : t.calma;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    pausa.textContent = pausado ? t.seguir : t.parar;
    charcos.hidden = otra.hidden = !fin;
    accion.textContent = fin ? t.volver : pausado ? t.seguir : t.ayudar;
    panel.classList.toggle('final', fin);
    panel.classList.toggle('corregir', !fin && nudo && !pausado);
    medir = dibujar = true;
  }

  let hechas = j.puntadas.length, dado = false;
  function comprobar() {
    if (hechas === j.puntadas.length && dado === j.fin) return;
    hechas = j.puntadas.length;
    dado = j.fin;
    choque = 0;
    if (!practica) guardar([...j.puntadas], j.fin);
    sonido(j.fin);
    if (j.fin) {
      soltar();
      accion.focus({ preventScroll: true });
    }
  }

  function mandar(orden: 'accion' | 'pausa' | 'ritmo') {
    if (!abierto()) return;
    soltar();
    choque = 0;
    if (j.fin) {
      if (orden === 'accion') cerrar();
      return;
    }
    if (orden === 'pausa' || orden === 'accion' && j.pausado) j.pausa();
    else if (orden === 'ritmo') {
      if (reducido.matches) return;
      turnos = !turnos;
      j.ritmo(turnos);
    } else {
      j.ayudar();
      comprobar();
    }
    sincronizar();
    dibujar = true;
    accion.focus({ preventScroll: true });
  }
  accion.onclick = () => mandar('accion');
  pausa.onclick = () => mandar('pausa');
  ritmo.onclick = () => mandar('ritmo');
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  charcos.onclick = () => {
    if (!abierto() || !j.fin) return;
    cerrar();
    verColada();
  };
  otra.onclick = () => {
    if (!abierto() || !j.fin) return;
    j = new Colada([], j.tranquilo);
    practica = true;
    hechas = choque = 0;
    dado = false;
    sincronizar();
    accion.focus({ preventScroll: true });
  };

  function paso(dx: number, dz: number) {
    const { x, z } = j;
    j.paso(dx, dz);
    choque = Math.hypot(j.x - x, j.z - z) < 0.051 && Math.hypot(dx, dz) > 0.107 ? 1 : 0;
    comprobar();
    sincronizar();
    dibujar = true;
  }

  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (FLECHA[e.code]) {
      e.preventDefault();
      if (j.pausado || j.fin || e.repeat) return;
      dedo = destino = undefined;
      if (j.tranquilo) paso(...FLECHA[e.code]);
      else {
        teclas.add(e.code);
        duracion = 0;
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
    if (!teclas.delete(e.code) || j.tranquilo || j.fin || j.pausado) return;
    // Un toque breve entre dos fotogramas también vence el rozamiento.
    if (!teclas.size && duracion < 0.06) {
      const [x, z] = FLECHA[e.code];
      j.avanzar(0.083 - duracion, x, z);
      comprobar();
      sincronizar();
    }
  }, opts);

  function apuntar(e: PointerEvent) {
    const hacia = modelo.tocar(e.clientX, e.clientY);
    if (!hacia) return;
    if (j.tranquilo) paso(hacia.x - j.x, hacia.z - j.z);
    else destino = hacia;
  }
  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || dedo !== undefined || j.pausado || j.fin) return;
    e.preventDefault();
    soltar();
    dedo = e.pointerId;
    zona.setPointerCapture(e.pointerId);
    apuntar(e);
  };
  zona.onpointermove = e => {
    if (abierto() && !j.tranquilo && dedo === e.pointerId) apuntar(e);
  };
  zona.onpointerup = e => {
    if (dedo !== e.pointerId) return;
    if (!j.tranquilo) apuntar(e);
    dedo = undefined;
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo === e.pointerId) soltar();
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
    if (reducido.matches && document.activeElement === ritmo) accion.focus({ preventScroll: true });
    sincronizar();
  }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);

  function mover(dt: number) {
    let dx = 0, dz = 0;
    if (destino) {
      const x = destino.x - j.x, z = destino.z - j.z;
      // Hay que enderezar el paño antes de la meta para frenar la canica.
      dx = (x - 0.163 * j.vx) * 3.74;
      dz = (z - 0.163 * j.vz) * 3.74;
      if (Math.hypot(x, z) < 0.062) destino = undefined;
    } else {
      for (const tecla of teclas) {
        dx += FLECHA[tecla][0];
        dz += FLECHA[tecla][1];
      }
      duracion += dt;
    }
    j.avanzar(dt, dx, dz);
    const lenta = Math.hypot(j.vx, j.vz) < 0.176;
    quieta = destino && lenta ? quieta + dt : 0;
    choque = Math.max(0, choque - dt);
    if (quieta > 0.43 || j.golpe > 0.83) {
      choque = 1.67;
      if (quieta > 0.43) destino = undefined;
    }
    comprobar();
    sincronizar();
  }

  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!medir && !dibujar && ancho === w && alto === h && (j.pausado || reducido.matches)) return;
      if (!j.fin && !j.pausado && !j.tranquilo) mover(dt);
      if (medir || ancho !== w || alto !== h) {
        if (w !== ancho || h !== alto) soltar();
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const libre = zona.getBoundingClientRect();
        ventana = libre.width && libre.height ? {
          x: libre.left + libre.width / 2, y: libre.top + libre.height / 2,
          w: libre.width, h: libre.height,
        } : { x: ancho / 2, y: alto * 0.46, w: ancho * 0.94, h: alto * 0.696 };
        medir = false;
      }
      modelo.pintar(j, dt, ancho, alto, ventana, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}

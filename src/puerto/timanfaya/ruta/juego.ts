import type * as T from 'three';
import { ALISIOS as t } from '../../../data/dialogos';
import { Alisios } from '../../../sistemas/Alisios';
import { TOTAL, type Pasaje } from '../../../sistemas/RutaVolcanes';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import type { SalidaSilbo } from '../../vozSilbo';
import { aire } from './aire';
import { vuelo } from './vuelo';
import './juego.css';

const ejes: Record<string, [number, number]> = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};
export function abrirAlisios(
  puerto: HTMLElement,
  desde: Pasaje | undefined,
  practica: boolean,
  guardar: (estado: Pasaje, fin: boolean) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama alisios';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'info-volcanes');
  panel.innerHTML = `<header>
  <div><small></small><h2></h2></div>
  <div><button class="pausa" aria-keyshortcuts="P"></button><button class="salir">${t.salir}</button></div>
 </header>
 <div class="cielo" aria-hidden="true"><span></span></div>
 <footer>
 <p role="status" id="info-volcanes"></p>
 <div class="mandos">
 <button class="pasos" aria-keyshortcuts="H"></button>
 <button class="reset" aria-label="${t.repeticion}" title="${t.repeticion}" aria-keyshortcuts="R">↺</button>
 <button class="principal" aria-keyshortcuts="E"></button>
 <button class="otra" hidden>${t.nuevo}</button>
 </div><small>${t.atajos}</small>
 </footer>`;
  const [pausa, salir, pasos, reinicio, principal, otra] = panel.querySelectorAll('button');
  const cuenta = panel.querySelector('small')!,
    nombre = panel.querySelector('h2')!,
    aviso = panel.querySelector('p')!,
    flecha = panel.querySelector('span')!,
    cielo = panel.querySelector<HTMLElement>('.cielo')!;
  const modelo = vuelo(),
    control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const abierto = () => panel.open && !control.signal.aborted;
  const teclas = new Set<string>();
  let j = new Alisios(practica ? undefined : desde, reducido.matches);
  let cruzadas = j.cruces,
    fallo = false,
    clave = '';
  let silenciar: (() => void) | undefined;
  let ancho = 0,
    alto = 0,
    medir = true,
    repintar = true,
    dedo: number | undefined;
  let rect = { x: 0, y: 0, w: 0, h: 0 };
  function efecto(e: Parameters<typeof aire>[1]) {
    silenciar?.();
    silenciar = aire(salida?.(), e, j.cruces + j.tramo);
    if (!silenciar && e !== 'despegar' && e !== 'fallo') sonido(e === 'vista');
  }
  function soltar() {
    teclas.clear();
    dedo = undefined;
    j.soltar();
    repintar = true;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    soltar();
    silenciar?.();
    modelo.destruir();
    restaurar();
  }
  function mensaje() {
    if (j.pausa) return t.quieto;
    if (j.llegada) return t.mirar[j.tramo];
    if (j.fallo) return t.fuera;
    if (j.pasos) return j.preciso ? t.listo : j.alineado ? t.logrado : t.guia;
    if (!j.volando) return j.cruces || j.tramo ? t.indicacion[j.tramo] : t.inicio;
    if (j.ultimo > 0) return j.centro ? t.dorada : t.recogida;
    return j.preciso ? t.centro : j.alineado ? t.cerca : t.indicacion[j.tramo];
  }
  function indicar() {
    if (fallo !== j.fallo) {
      fallo = j.fallo;
      if (fallo) {
        soltar();
        efecto('fallo');
        principal.focus({ preventScroll: true });
      }
    }
    if (j.cruces !== cruzadas) {
      cruzadas = j.cruces;
      dedo = undefined;
      efecto(j.llegada ? 'vista' : j.centro ? 'pluma' : 'paso');
      if (!practica) guardar(j.guardado, j.fin);
      if (j.llegada) {
        soltar();
        if (j.fin) practica = true;
        principal.focus({ preventScroll: true });
      }
    }
    const giro = Math.atan2(j.meta.y - j.pos.y, j.meta.x - j.pos.x);
    const rumbo = j.preciso ? t.acierto : j.alineado ? t.diana : t.rumbos[(Math.round((giro * 4) / Math.PI) + 8) % 8];
    const texto = mensaje();
    const marca = [j.estado, j.cruces, j.tramo, j.pausa, j.pasos, j.lento, texto, rumbo].join('/');
    if (marca === clave) return;
    clave = marca;
    repintar = true;
    panel.classList.toggle('corregir', j.fallo);
    panel.classList.toggle('objetivo', j.alineado && !j.fallo && !j.pausa);
    panel.classList.toggle('postal', j.llegada);
    panel.classList.toggle('parado', j.pausa);
    const titulo = j.fin ? t.plumas(j.plumas, TOTAL) : t.cuenta(j.tramo, j.cruces, j.marcas.length, j.plumas);
    if (cuenta.textContent !== titulo) cuenta.textContent = titulo;
    if (nombre.textContent !== t.zonas[j.tramo]) nombre.textContent = t.zonas[j.tramo];
    if (aviso.textContent !== texto) aviso.textContent = texto;
    flecha.hidden = !j.libre;
    flecha.textContent = rumbo;
    pausa.hidden = j.llegada;
    pausa.textContent = j.pausa ? t.vuelta : t.pausa;
    pasos.hidden = reinicio.hidden = j.llegada || j.pausa;
    reinicio.hidden ||= j.fallo;
    pasos.textContent = j.pasos ? t.directo : t.pasos;
    pasos.setAttribute('aria-pressed', String(j.pasos));
    principal.hidden = j.pausa;
    principal.textContent = j.fin
      ? t.volver
      : j.llegada
        ? t.continuar
        : j.fallo
          ? t.intento
          : j.pasos
            ? j.alineado
              ? t.cruzar
              : t.orientar
            : !j.volando
              ? t.volar
              : j.lento
                ? t.rapido
                : t.planear;
    otra.hidden = !j.fin;
  }
  function cambiar(repetir = false) {
    const lento = j.lento;
    j = new Alisios(repetir ? undefined : j.guardado, j.pasos);
    j.lento = lento;
    cruzadas = j.cruces;
    fallo = false;
    clave = '';
    medir = true;
    indicar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (j.fin) {
      cerrar();
      return;
    }
    if (j.llegada) {
      cambiar();
      return;
    }
    if (!j.pasos && j.estado === 'inicio') efecto('despegar');
    if (j.pasos) soltar();
    j.accion();
    indicar();
  }
  function pausar() {
    if (j.llegada) return;
    soltar();
    silenciar?.();
    j.detener();
    indicar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayuda(porPasos = !j.pasos) {
    soltar();
    j.ayudar(porPasos);
    indicar();
  }
  function volver() {
    soltar();
    j.repetir();
    indicar();
  }
  function dirigir() {
    let x = 0,
      y = 0;
    for (const k of teclas) {
      x += ejes[k][0];
      y += ejes[k][1];
    }
    j.andar(Math.sign(x), Math.sign(y));
    repintar = true;
  }
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  pausa.onclick = pausar;
  principal.onclick = accion;
  reinicio.onclick = volver;
  pasos.onclick = () => ayuda();
  otra.onclick = () => {
    if (j.fin) cambiar(true);
  };
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.code;
      if (ejes[k]) {
        e.preventDefault();
        if (j.libre && !e.repeat) {
          dedo = undefined;
          teclas.add(k);
          dirigir();
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'Escape') cerrar();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'KeyR' && !j.pausa && !j.llegada) volver();
      else if (k === 'KeyH' && !j.pausa && !j.llegada) ayuda();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      if (teclas.delete(e.code)) dirigir();
    },
    opts,
  );
  function apuntar(e: PointerEvent) {
    const d = modelo.tocar(j, e.clientX, e.clientY);
    j.tocar(d.x, d.y);
    repintar = true;
  }
  cielo.onpointerdown = e => {
    if (dedo !== undefined || e.button !== 0 || !j.libre || !ancho) return;
    e.preventDefault();
    teclas.clear();
    dedo = e.pointerId;
    cielo.setPointerCapture(dedo);
    apuntar(e);
  };
  cielo.onpointermove = e => {
    if (dedo === e.pointerId) apuntar(e);
  };
  cielo.onpointerup = e => {
    if (dedo === e.pointerId) {
      apuntar(e);
      dedo = undefined;
    }
  };
  cielo.onpointercancel = cielo.onlostpointercapture = e => {
    if (dedo === e.pointerId) soltar();
  };
  function reajustar() {
    medir = repintar = true;
  }
  window.addEventListener(
    'resize',
    () => {
      soltar();
      reajustar();
    },
    opts,
  );
  window.addEventListener(
    'blur',
    () => {
      if (!j.pausa) pausar();
    },
    opts,
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && !j.pausa) pausar();
    },
    opts,
  );
  reducido.addEventListener(
    'change',
    () => {
      ayuda(reducido.matches);
      reajustar();
    },
    opts,
  );
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', reajustar, opts);
  const observador = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(reajustar);
  observador?.observe(cielo);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const quieto = !j.libre || (reducido.matches && !j.mover);
      if (!repintar && !medir && quieto && ancho === w && alto === h) return;
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        rect = ventanaDiorama(cielo, ancho, alto);
        medir = false;
      }
      if (!quieto) {
        j.actualizar(dt);
        indicar();
      }
      modelo.presentar(j, ancho, alto, rect, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      repintar = false;
    },
  };
}

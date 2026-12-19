import type * as T from 'three';
import { OBRA as t } from '../../data/dialogos';
import { Mamposteria, type PasoCasa } from '../../sistemas/Mamposteria';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { trino } from '../sitios/trino';
import type { SalidaSilbo } from '../vozSilbo';
import { escenaCasa } from './escena';
import './juego.css';

export function abrirCasa(
  puerto: HTMLElement,
  guardado: PasoCasa[] | undefined,
  completa: boolean,
  guardar: (pasos: PasoCasa[], fin: boolean) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama casa-piedras';
  panel.setAttribute('aria-labelledby', 'titulo-casa');
  panel.setAttribute('aria-describedby', 'pista-casa');
  panel.innerHTML = `<header>
    <div><small></small><h2 id="titulo-casa"></h2></div>
    <div><button class="deshacer" aria-keyshortcuts="Z" aria-label="${t.cambio}" title="${t.cambio}">${t.deshacer}</button>
    <button class="salir">${t.salir}</button></div></header>
    <div class="taller" aria-hidden="true"></div>
    <footer><p id="pista-casa" role="status"></p>
      <div class="mandos">
      <button class="piedra" aria-keyshortcuts="ArrowUp ArrowDown" aria-label="${t.elegirPiedra}">${t.piedra}</button>
      <button class="hueco" aria-keyshortcuts="ArrowLeft ArrowRight" aria-label="${t.elegirHueco}">${t.hueco}</button>
      <button class="girar" aria-keyshortcuts="R"></button>
      <button class="principal" aria-keyshortcuts="E"></button>
      <button class="pista" aria-keyshortcuts="H"></button>
      <button class="repetir" hidden>${t.repetir}</button></div>
      <small></small>
    </footer>`;
  const [undo, salir, piedra, hueco, giro, poner, pista, repetir] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.taller')!;
  const [cuenta, guia] = panel.querySelectorAll('small');
  const texto = panel.querySelector('p')!,
    titulo = panel.querySelector('h2')!;
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenaCasa();
  let j = new Mamposteria(completa ? undefined : guardado);
  let ganada = completa,
    indicando = false,
    pendiente = false;
  let callar: (() => void) | undefined;
  let dedo: { id: number; x: number; y: number; piedra?: number; hueco?: number; arrastre: boolean } | undefined;
  let ancho = 0,
    alto = 0,
    medir = true,
    dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  const abierto = () => panel.open && !control.signal.aborted;
  const libre = () => abierto() && !modelo.moviendo && !dedo;
  if (completa) {
    for (let i = 0; i < t.piedras.length; i++) {
      j.ayudar();
      j.colocar();
    }
  }

  function soltar() {
    dedo = undefined;
    modelo.soltar();
    dibujar = true;
  }
  function silenciar() {
    soltar();
    callar?.();
    callar = undefined;
    pendiente = false;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    silenciar();
    volver();
    modelo.destruir();
  }
  function seleccion() {
    return t.elegida(t.piedras[j.piedra], j.actual.giro * 90, t.sitios[j.hueco]);
  }
  function mostrar(mensaje?: string, fallo = false) {
    const antes = document.activeElement;
    const fin = j.lista;
    panel.classList.toggle('corregir', fallo);
    panel.classList.toggle('acabada', fin);
    cuenta.textContent = t.cuenta(j.pasos.length);
    titulo.textContent = fin ? t.titulo : t.fases[j.tramo];
    texto.textContent = fin ? t.fin : (mensaje ?? t.inicio[j.tramo]);
    guia.textContent = fin ? t.mover : t.guia;
    undo.hidden = piedra.hidden = hueco.hidden = pista.hidden = fin;
    undo.disabled = !j.pasos.length;
    repetir.hidden = !fin;
    giro.textContent = fin ? t.vuelta : t.girar;
    poner.textContent = fin ? t.volver : t.colocar;
    pista.textContent = indicando ? t.seguir : t.sugerir;
    if (antes instanceof HTMLButtonElement && panel.contains(antes) && (antes.hidden || antes.disabled))
      (fin ? poner : giro).focus({ preventScroll: true });
    medir = dibujar = true;
  }
  function recordar() {
    if (!ganada)
      guardar(
        j.pasos.map(p => ({ ...p })),
        j.lista,
      );
    if (j.lista) ganada = true;
  }
  function colocar() {
    if (!libre()) return;
    if (j.lista) {
      cerrar();
      return;
    }
    indicando = false;
    const paso = j.actual;
    const error = j.colocar();
    if (error) {
      modelo.sacudir();
      mostrar(t.fallo[error], true);
      return;
    }
    modelo.colocar(paso);
    recordar();
    sonido(j.lista);
    pendiente = j.lista;
    mostrar();
  }
  function sugerir() {
    if (!libre() || j.lista) return;
    if (indicando) {
      colocar();
      return;
    }
    j.ayudar();
    indicando = true;
    mostrar(t.pista(t.sitios[j.hueco]));
  }
  function deshacer() {
    if (!libre() || j.lista || !j.pasos.length) return;
    j.deshacer();
    indicando = false;
    recordar();
    mostrar(seleccion());
  }
  function elegir(tipo: 'piedra' | 'hueco' | 'giro', n = 1) {
    if (!libre()) return;
    if (j.lista) {
      if (tipo !== 'piedra') modelo.girar((n * Math.PI) / 4);
      dibujar = true;
      return;
    }
    if (tipo === 'piedra') j.avanzarPiedra(n);
    else if (tipo === 'hueco') j.avanzarHueco(n);
    else j.girar();
    indicando = false;
    mostrar(seleccion());
  }
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  undo.onclick = deshacer;
  poner.onclick = colocar;
  pista.onclick = sugerir;
  piedra.onclick = () => elegir('piedra');
  hueco.onclick = () => elegir('hueco');
  giro.onclick = () => elegir('giro');
  repetir.onclick = () => {
    if (!libre() || !j.lista) return;
    silenciar();
    j = new Mamposteria();
    indicando = false;
    mostrar();
  };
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
      if (e.repeat || !libre()) return;
      if (k === 'ArrowUp' || k === 'KeyW') elegir('piedra', -1);
      else if (k === 'ArrowDown' || k === 'KeyS') elegir('piedra');
      else if (k === 'ArrowLeft' || k === 'KeyA') elegir('hueco', -1);
      else if (k === 'ArrowRight' || k === 'KeyD') elegir('hueco');
      else if (k === 'KeyR') elegir('giro');
      else if (k === 'KeyH') sugerir();
      else if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) colocar();
      else if (k === 'KeyZ' || k === 'Backspace') deshacer();
      else return;
      e.preventDefault();
    },
    opts,
  );
  zona.onpointerdown = e => {
    if (!libre() || e.button !== 0) return;
    const x = e.clientX,
      y = e.clientY;
    const n = j.lista ? undefined : modelo.piedraEn(x, y, j);
    const h = j.lista || n !== undefined ? undefined : modelo.huecoEn(x, y);
    if (!j.lista && n === undefined && h === undefined) return;
    e.preventDefault();
    dedo = { id: e.pointerId, x, y, piedra: n, hueco: h, arrastre: false };
    zona.setPointerCapture(e.pointerId);
    if (n !== undefined) {
      indicando = false;
      j.elegirPiedra(n);
      mostrar(seleccion());
    }
  };
  zona.onpointermove = e => {
    if (!dedo || dedo.id !== e.pointerId) return;
    const x = e.clientX,
      y = e.clientY;
    if (j.lista) {
      modelo.girar(((x - dedo.x) * 6) / Math.max(1, ventana.w));
      dedo.x = x;
      dibujar = true;
      return;
    }
    if (!dedo.arrastre && Math.hypot(x - dedo.x, y - dedo.y) < 6) return;
    dedo.arrastre = true;
    if (dedo.piedra === undefined) return;
    modelo.arrastrar(x, y);
    const h = modelo.huecoEn(x, y);
    if (h !== undefined) j.elegirHueco(h);
    dibujar = true;
  };
  zona.onpointerup = e => {
    if (!dedo || dedo.id !== e.pointerId) return;
    const anterior = dedo;
    soltar();
    if (j.lista || !libre()) return;
    const h = modelo.huecoEn(e.clientX, e.clientY);
    const lanzar =
      anterior.piedra !== undefined && (anterior.arrastre || Math.hypot(e.clientX - anterior.x, e.clientY - anterior.y) > 6);
    if (h !== undefined && (lanzar || (h === anterior.hueco && !anterior.arrastre))) {
      j.elegirHueco(h);
      colocar();
    } else if (anterior.arrastre) mostrar(seleccion());
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (e.pointerId === dedo?.id) soltar();
  };
  window.addEventListener('blur', silenciar, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) silenciar();
    },
    opts,
  );
  window.addEventListener(
    'resize',
    () => {
      soltar();
      medir = true;
    },
    opts,
  );
  reducido.addEventListener('change', silenciar, opts);
  puerto.querySelector('canvas')?.addEventListener(
    'webglcontextrestored',
    () => {
      dibujar = true;
    },
    opts,
  );
  const observador =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          medir = true;
        });
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  mostrar();
  const volver = mostrarDiorama(puerto, panel, j.lista ? giro : piedra);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const quieto = reducido.matches;
      if (quieto && !medir && !dibujar && !modelo.moviendo && ancho === w && alto === h) return;
      if (medir || ancho !== w || alto !== h) {
        if (ancho !== w || alto !== h) soltar();
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        ventana = ventanaDiorama(zona, ancho, alto);
        medir = false;
      }
      modelo.presentar(j, dt, ancho, alto, ventana, quieto, indicando);
      if (pendiente && modelo.enTejado) {
        pendiente = false;
        callar = trino(salida?.());
      }
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}

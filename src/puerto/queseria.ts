import type * as T from 'three';
import { PUERTO, QUESERIA as t } from '../data/dialogos';
import { Molde } from '../sistemas/Queso';
import { tablaDePinta } from './mesaQuesera';
import './queseria.css';

export function abrirQueseria(
  puerto: HTMLElement, pasos: number, practica: boolean,
  guardar: (pasos: number, fin: boolean) => void, sonido: (fin: boolean) => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama queseria';
  panel.setAttribute('aria-labelledby', 'titulo-queso');
  panel.setAttribute('aria-describedby', 'guia-queso');
  panel.innerHTML = `<header><div><small>${t.taller}</small><h2 id="titulo-queso"></h2></div>
    <button>${PUERTO.cerrar}</button></header>
    <div class="banco" aria-hidden="true"></div>
    <footer><p id="guia-queso" role="status"></p>
      <div class="mandos">
        <button class="sentido" aria-label="${t.izquierda}" aria-keyshortcuts="ArrowLeft">←</button>
        <button class="principal" aria-keyshortcuts="E"></button>
        <button class="sentido" aria-label="${t.derecha}" aria-keyshortcuts="ArrowRight">→</button>
        <button hidden>${t.repetir}</button>
      </div>
      <small>${t.recordatorio}</small>
    </footer>`;
  const [salir, izq, accion, der, repetir] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.banco')!;
  const pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  const mesa = tablaDePinta();
  let molde = new Molde(practica ? 0 : pasos);
  let gesto: { id: number; x: number; y: number; salto: number } | undefined;
  let error = false, medir = true, ancho = 0, alto = 0, espera = 0;
  const abierto = () => panel.open && !abort.signal.aborted;
  function cerrar() {
    if (abort.signal.aborted) return;
    abort.abort();
    panel.close();
    panel.remove();
    puerto.classList.remove('en-diorama');
    mesa.destruir();
  }
  function dibujar() {
    const fase = molde.fase;
    const fin = fase === 'listo';
    titulo.textContent = t.fases[fase];
    accion.textContent = t.acciones[fase];
    izq.hidden = der.hidden = fin || fase === 'vuelta';
    repetir.hidden = !fin;
    panel.classList.toggle('corregir', error);
    pista.textContent = fin ? practica ? t.repaso : t.listo
      : fase === 'pleita' ? t.pleita(molde.pasos)
        : fase === 'vuelta' ? t.vuelta : molde.alineada ? t.apretar
          : (error ? t.error : '') + t.ajuste(molde.hora);
    medir = true;
  }
  function avanzar(antes: number) {
    if (molde.pasos === antes) return;
    const fin = molde.fase === 'listo';
    if (!practica) guardar(molde.pasos, fin);
    if (fin || molde.fase === 'vuelta' || molde.fase === 'arriba') gesto = undefined;
    if (molde.fase !== 'pleita' || molde.pasos % 3 === 0) sonido(fin);
  }
  function girar(giros: number) {
    if (!abierto() || espera > 0) return;
    const antes = molde.pasos, hora = molde.hora;
    molde.girar(giros);
    if (molde.pasos === antes && molde.hora === hora) return;
    error = false;
    avanzar(antes);
    if (molde.alineada && hora !== 0) sonido(false);
    dibujar();
  }
  function actuar() {
    if (!abierto() || espera > 0) return;
    if (molde.fase === 'listo') return cerrar();
    if (molde.fase === 'pleita') return girar(1);
    const antes = molde.pasos;
    gesto = undefined;
    error = false;
    if (molde.voltear()) espera = 0.56;
    else if (molde.prensar()) {
      espera = 0.43;
      mesa.prensar();
    } else error = true;
    if (reducido.matches) espera = 0;
    avanzar(antes);
    dibujar();
    accion.focus({ preventScroll: true });
  }
  salir.onclick = cerrar;
  izq.onclick = () => girar(-1);
  der.onclick = () => girar(1);
  accion.onclick = actuar;
  repetir.onclick = () => {
    if (!abierto() || molde.fase !== 'listo') return;
    practica = true;
    molde = new Molde();
    espera = 0;
    dibujar();
    accion.focus({ preventScroll: true });
  };
  panel.addEventListener('cancel', e => { e.preventDefault(); cerrar(); }, opts);
  panel.addEventListener('close', cerrar, opts);
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.altKey || e.ctrlKey || e.metaKey || !abierto()) return;
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault();
      girar(e.code === 'ArrowLeft' ? -1 : 1);
    } else if (e.code === 'KeyE' || (e.code === 'Space' && e.target === accion)
      || (e.code === 'ArrowUp' && molde.fase === 'vuelta')
      || (e.code === 'ArrowDown' && (molde.fase === 'arriba' || molde.fase === 'abajo'))) {
      e.preventDefault();
      if (!e.repeat) actuar();
    }
  }, opts);
  zona.onpointerdown = e => {
    if (gesto || e.button !== 0 || !abierto() || espera > 0 || molde.fase === 'listo') return;
    e.preventDefault();
    zona.setPointerCapture(e.pointerId);
    const salto = Math.max(19, Math.min(42, zona.getBoundingClientRect().width / 14));
    gesto = { id: e.pointerId, x: e.clientX, y: e.clientY, salto };
  };
  zona.onpointermove = e => {
    if (!gesto || gesto.id !== e.pointerId) return;
    const dx = e.clientX - gesto.x, dy = e.clientY - gesto.y;
    if (molde.fase === 'vuelta') {
      if (dy < -32) actuar();
      return;
    }
    if (dy > 34 && dy > Math.abs(dx) && molde.alineada) return actuar();
    const pasos = Math.trunc(dx / gesto.salto);
    if (pasos) {
      gesto.x += pasos * gesto.salto;
      gesto.y = e.clientY;
      girar(pasos);
    }
  };
  zona.onlostpointercapture = zona.onpointercancel = zona.onpointerup = e => {
    if (gesto?.id === e.pointerId) gesto = undefined;
  };
  window.addEventListener('blur', () => { gesto = undefined; }, opts);
  document.body.append(panel);
  puerto.classList.add('en-diorama');
  dibujar();
  panel.showModal();
  accion.focus({ preventScroll: true });
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (medir || w !== ancho || h !== alto) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const rect = zona.getBoundingClientRect();
        mesa.medir(ancho, alto, rect.height ? rect.top : alto * 0.18, rect.height ? alto - rect.bottom : alto * 0.28);
        medir = false;
      }
      espera = Math.max(0, espera - dt);
      mesa.pintar(molde, dt, reducido.matches);
      renderer.render(mesa.escena, mesa.camara);
    },
  };
}

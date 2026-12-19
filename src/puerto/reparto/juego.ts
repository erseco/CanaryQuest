import type * as T from 'three';
import { REPARTO as t } from '../../data/dialogos';
import { CARGAS, Reparto, RUMBOS, vecino, type RepartoGuardado, type PlanCarro, type Rumbo } from '../../sistemas/Reparto';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { escenaReparto } from './escena';
import './juego.css';

const teclas: Record<string, Rumbo> = {
  ArrowDown: 9,
  ArrowUp: -9,
  ArrowLeft: -1,
  ArrowRight: 1,
  KeyS: 9,
  KeyW: -9,
  KeyA: -1,
  KeyD: 1,
};

export function abrirReparto(
  puerto: HTMLElement,
  guardado: RepartoGuardado | undefined,
  guardar: (estado: RepartoGuardado, fin: boolean) => void,
  sonido: (fin: boolean) => void,
  irConRosa: () => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama reparto';
  panel.setAttribute('aria-labelledby', 'titulo-reparto');
  panel.setAttribute('aria-describedby', 'ayuda-reparto');
  panel.innerHTML = `<header>
  <div><small></small><h2 id="titulo-reparto"></h2></div>
  <div><button class="deshacer" title="${t.deshacer}" aria-label="${t.deshacer}" aria-keyshortcuts="Z">${t.atras}</button>
  <button class="salir">${t.salir}</button></div></header>
  <div class="plaza" aria-hidden="true"></div>
  <footer>
    <p id="ayuda-reparto" role="status"></p>
    <div class="mandos">
      <button class="pista" aria-keyshortcuts="H"></button>
      <button class="voltear" aria-keyshortcuts="V">${t.volver}</button>
      <button class="otra" aria-keyshortcuts="X">${t.otra}</button>
      <button class="principal" aria-keyshortcuts="E"></button>
      <button class="repetir">${t.repetir}</button>
    </div>
    <small></small>
  </footer>`;
  const [undo, salir, pista, girar, otra, principal, repetir] = panel.querySelectorAll('button');
  const [cuenta, guia] = panel.querySelectorAll('small');
  const titulo = panel.querySelector('h2')!,
    texto = panel.querySelector('p')!;
  const zona = panel.querySelector<HTMLElement>('.plaza')!;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = new AbortController(),
    opts = { signal: control.signal };
  let j = new Reparto(guardado),
    modelo = escenaReparto(j);
  let ganada = guardado?.entregas === CARGAS.length,
    sinSalida = false;
  let ancho = 0,
    alto = 0,
    medir = true,
    dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let consejo: PlanCarro | undefined, ruta: PlanCarro | undefined;
  let pulso: Rumbo | undefined;
  let dedo: { id: number; x: number; y: number } | undefined;
  let ultimaEntrega = false;
  const abierto = () => panel.open && !control.signal.aborted;
  const libre = () => abierto() && !modelo.moviendo && !ruta;
  const empuje = () => RUMBOS.find(d => vecino(j.jugador, d) === j.carro && j.prepararEmpuje(d));
  function parar() {
    pulso = undefined;
    dedo = undefined;
    ruta = undefined;
  }
  function cerrar() {
    if (!abierto()) return;
    if (!j.entregado) recordar();
    parar();
    control.abort();
    volver();
    modelo.destruir();
  }
  function recordar() {
    if (!ganada) guardar(j.guardar(), j.fin);
    if (j.fin) ganada = true;
  }
  function mostrar(mensaje?: string, error = false) {
    const antes = document.activeElement;
    const inspeccion = j.abierta !== undefined;
    const ambas = inspeccion && j.vistas === 2;
    const elegida = j.elegida !== undefined;
    const entregado = j.entregado;
    panel.classList.toggle('corregir', error);
    panel.classList.toggle('entregada', entregado);
    cuenta.textContent = j.fin ? t.hechas : t.cuenta(j.lote + 1);
    titulo.textContent = inspeccion ? t.cajas : t.tramos[j.lote];
    undo.hidden = inspeccion || entregado;
    undo.disabled = !j.empujes.length;
    pista.hidden = entregado;
    pista.textContent = inspeccion ? t.dejar : t.pista;
    girar.hidden = otra.hidden = !ambas;
    repetir.hidden = !j.fin;
    principal.textContent = entregado
      ? j.fin
        ? t.salirRosa
        : t.siguiente
      : inspeccion
        ? ambas
          ? t.elegir
          : t.volver
        : sinSalida
          ? t.deshacer
          : consejo
            ? t.guiame
            : !elegida
              ? t.ver
              : empuje()
                ? t.empujar
                : t.guia;
    if (consejo || sinSalida) pista.hidden = true;
    texto.textContent = entregado
      ? j.fin
        ? t.fin
        : t.entrega
      : (mensaje ?? (inspeccion ? t.cara(j.vuelta, j.rayos!, ambas) : elegida ? t.baldosas : t.inicio));
    guia.textContent = inspeccion ? t.girar : entregado ? t.mover : t.guiado;
    if (antes instanceof HTMLButtonElement && panel.contains(antes) && (antes.hidden || antes.disabled))
      principal.focus({ preventScroll: true });
    medir = dibujar = true;
  }
  function cambiar(s: RepartoGuardado | undefined) {
    parar();
    modelo.destruir();
    j = new Reparto(s);
    modelo = escenaReparto(j);
    ultimaEntrega = sinSalida = false;
    consejo = undefined;
    mostrar();
  }
  function voltear() {
    if (libre() && j.voltear()) {
      pulso = undefined;
      sonido(false);
      mostrar();
    }
  }
  function elegir(ajena = false) {
    if (!libre() || j.abierta === undefined) return;
    if (ajena) {
      if (!j.descartar()) return mostrar(t.coincide, true);
      recordar();
      mostrar(t.bien);
      return;
    }
    const r = j.elegir();
    if (r === 'mira-debajo') return voltear();
    if (r === 'seleccion') sonido(false);
    recordar();
    mostrar(r === 'otra' ? t.cuidado : undefined, r === 'otra');
  }
  function dejar() {
    if (!abierto() || j.abierta === undefined) return;
    j.cerrar();
    mostrar();
  }
  function deshacer() {
    if (!libre() || !j.deshacer()) return;
    parar();
    consejo = undefined;
    sinSalida = false;
    recordar();
    mostrar(t.deshecho);
  }

  function mover(d: Rumbo) {
    consejo = undefined;
    sinSalida = false;
    const r = j.mover(d);
    if (r === 'tope') {
      parar();
      const caja = j.cajas.indexOf(vecino(j.jugador, d));
      return mostrar(j.otras.has(caja) ? t.tachado : caja >= 0 ? t.bloqueadoCarro : t.bloqueado, true);
    }
    if (r === 'mirar') {
      parar();
      modelo.orientar(d);
      mostrar();
      return;
    }
    const empujado = r !== 'andar';
    modelo.mover(d, empujado);
    if (empujado) {
      recordar();
      ultimaEntrega = j.entregado;
      if (j.entregado) parar();
      else sonido(false);
    }
    mostrar();
  }
  function seguir() {
    if (!ruta || modelo.moviendo) return;
    const d = ruta.camino.shift();
    if (d) {
      mover(d);
      return;
    }
    const { caja, empujar } = ruta;
    ruta = undefined;
    if (caja !== undefined) {
      const dir = RUMBOS.find(a => vecino(j.jugador, a) === j.cajas[caja]);
      if (dir && j.mirar(caja)) modelo.orientar(dir);
      mostrar();
    } else if (empujar) mover(empujar);
  }
  function ir(plan: PlanCarro | undefined, falta = t.bloqueado) {
    consejo = undefined;
    pulso = undefined;
    sinSalida = false;
    if (!plan) return mostrar(falta, true);
    ruta = { ...plan, camino: [...plan.camino] };
    seguir();
  }
  function sugerir() {
    if (!libre() || j.entregado) return;
    if (j.abierta !== undefined) return dejar();
    if (consejo) return ir(consejo);
    if (sinSalida) return deshacer();
    pulso = undefined;
    consejo = j.pista();
    sinSalida = !consejo;
    if (!consejo) return mostrar(t.atascado, true);
    mostrar(consejo.empujar ? t.empuje(t.lado[RUMBOS.indexOf(consejo.empujar)]) : t.cerca);
  }
  function actuar() {
    if (!libre()) return;
    if (j.fin) {
      cerrar();
      irConRosa();
      return;
    }
    if (j.entregado) return cambiar(j.guardar());
    if (j.abierta !== undefined) return elegir();
    if (sinSalida || consejo) return sugerir();
    if (j.elegida === undefined) return ir(j.pista());
    const d = empuje();
    if (d) return mover(d);
    sugerir();
  }
  function tocar(x: number, y: number) {
    if (!libre() || j.entregado) return;
    if (j.abierta !== undefined) return voltear();
    const i = modelo.tocar(x, y);
    if (i < 0) return;
    const caja = j.cajas.indexOf(i);
    if (caja >= 0) {
      if (j.otras.has(caja)) return mostrar(t.tachado);
      if (j.elegida === undefined) return ir(j.acercar(caja));
      if (caja === j.elegida) return sugerir();
      return mostrar(t.bloqueadoCarro, true);
    }
    if (j.carro !== undefined) {
      const d = RUMBOS.find(a => vecino(j.carro!, a) === i);
      if (d) {
        const plan = j.prepararEmpuje(d);
        if (plan) return ir(plan);
      }
    }
    const camino = j.camino(i);
    ir(camino ? { camino } : undefined);
  }
  panel.oncancel = e => {
    e.preventDefault();
    if (j.abierta !== undefined) dejar();
    else cerrar();
  };
  salir.onclick = cerrar;
  undo.onclick = deshacer;
  pista.onclick = sugerir;
  otra.onclick = () => elegir(true);
  principal.onclick = actuar;
  girar.onclick = voltear;
  repetir.onclick = () => {
    if (libre() && j.fin) cambiar(undefined);
  };
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.ctrlKey || e.altKey || e.metaKey) return;
      const k = e.code,
        d = teclas[k];
      if (k === 'Escape') {
        e.preventDefault();
        if (e.repeat) return;
        if (j.abierta !== undefined) dejar();
        else cerrar();
        return;
      }
      if (
        !d &&
        !['KeyE', 'KeyH', 'KeyV', 'KeyX', 'KeyZ', 'Backspace'].includes(k) &&
        !(k === 'Space' && !(e.target instanceof HTMLButtonElement))
      )
        return;
      e.preventDefault();
      if (e.repeat) return;
      if (k === 'KeyE' || k === 'Space') actuar();
      else if (k === 'KeyH') sugerir();
      else if (k === 'KeyV') voltear();
      else if (k === 'KeyZ' || k === 'Backspace') deshacer();
      else if (k === 'KeyX' && j.abierta !== undefined && j.vistas === 2) elegir(true);
      else if (d && j.abierta !== undefined) voltear();
      else if (d && !j.entregado) {
        ruta = undefined;
        pulso = d;
        if (!modelo.moviendo) mover(d);
      }
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      if (pulso === teclas[e.code]) pulso = undefined;
    },
    opts,
  );
  zona.onpointerdown = e => {
    if (!libre() || dedo || e.button !== 0) return;
    e.preventDefault();
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY };
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointerup = e => {
    if (dedo?.id !== e.pointerId) return;
    const { x, y } = dedo;
    dedo = undefined;
    if (!libre() || j.entregado) return;
    const dx = e.clientX - x,
      dy = e.clientY - y;
    const a = modelo.tocar(x, y);
    if (j.abierta !== undefined || Math.hypot(dx, dy) < 11) return tocar(x, y);
    if (j.carro !== undefined && a === j.carro) {
      const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : -1) : dy > 0 ? 9 : -9;
      ir(j.prepararEmpuje(d), t.bloqueadoCarro);
    }
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo?.id === e.pointerId) dedo = undefined;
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
    dedo = undefined;
  };
  window.addEventListener('resize', ajustar, opts);
  reducido.addEventListener('change', ajustar, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', ajustar, opts);
  const observador = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(ajustar);
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  mostrar();
  const volver = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!modelo.moviendo) {
        if (ultimaEntrega) {
          ultimaEntrega = false;
          sonido(true);
        }
        if (ruta) seguir();
        else if (pulso && j.abierta === undefined && !j.entregado) mover(pulso);
      }
      const fijo = reducido.matches;
      if (fijo && !medir && !dibujar && !modelo.moviendo && ancho === w && alto === h) return;
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        ventana = ventanaDiorama(zona, ancho, alto);
        medir = false;
      }
      const moviendo = modelo.moviendo;
      modelo.presentar(dt, ancho, alto, ventana, fijo, consejo);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = moviendo && !modelo.moviendo;
    },
  };
}

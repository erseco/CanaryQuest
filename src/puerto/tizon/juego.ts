import type * as T from 'three';
import { TIZON as t } from '../../data/dialogos';
import {
  DIBUJOS,
  empezarTizon,
  intento,
  iluminado,
  metaTizon,
  opciones,
  rumbo,
  deshacerTizon,
  moverLuz,
  sugerenciaTizon,
  saltoTizon,
  completadoTizon,
  type RumboTizon,
  type Trazado,
} from '../../sistemas/Tizon';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { escenaTizon } from './escena';
import { mecanismo } from './sonido';
import './juego.css';

const flechas: Record<string, RumboTizon> = {
  KeyW: 'arriba',
  KeyS: 'abajo',
  KeyD: 'derecha',
  KeyA: 'izquierda',
  ArrowUp: 'arriba',
  ArrowDown: 'abajo',
  ArrowRight: 'derecha',
  ArrowLeft: 'izquierda',
};

export function abrirTizon(
  puerto: HTMLElement,
  inicio: Trazado,
  practica: boolean,
  guardar: (estado: Trazado) => void,
  irTerraza: () => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama tizon';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'consejo-tizon');
  panel.innerHTML = `<header>
  <div><small><b>${t.titulo} · </b><span></span></small><h2></h2></div>
  <div><button class="reinicio" aria-keyshortcuts="Backspace" aria-label="${t.empezar}" title="${t.empezar}">↺</button>
    <button class="salir" aria-keyshortcuts="Escape">${t.salir}</button></div>
  </header>
  <div class="piedra" aria-hidden="true"></div>
  <footer>
    <p id="consejo-tizon" role="status"></p>
    <div class="mandos">
      <button class="luz" aria-keyshortcuts="Q R" title="${t.girar}">${t.luz}</button>
      <button class="atras" aria-keyshortcuts="Z">${t.deshacer}</button>
      <button class="ayuda" aria-keyshortcuts="H">${t.pista}</button>
      <button class="principal" aria-keyshortcuts="E"></button>
    </div>
    <small>${t.instrucciones}</small>
  </footer>`;
  const [reinicio, salir, luz, atras, ayuda, principal] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.piedra')!;
  const titulo = panel.querySelector('h2')!,
    avance = panel.querySelector('small span')!,
    consejo = panel.querySelector('p')!;
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = new AbortController(),
    opts = { signal: control.signal };
  const modelo = escenaTizon(inicio);
  let estado = inicio,
    pista: number | undefined,
    dedo: { id: number; x: number; y: number } | undefined;
  let ancho = 0,
    alto = 0,
    medir = true,
    dibujar = true,
    rect = { x: 0, y: 0, w: 1, h: 1 };
  let callar: (() => void) | undefined;
  const abierto = () => panel.open && !control.signal.aborted;
  const fin = () => completadoTizon(estado);
  const ultima = () => estado.pagina === DIBUJOS.length - 1;
  const disponible = () => abierto() && !modelo.enSalto && !fin();
  function sonar(efecto: Parameters<typeof mecanismo>[1]) {
    callar?.();
    callar = mecanismo(salida?.(), efecto, estado.viaje.length - 1);
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    callar?.();
    volver();
    modelo.destruir();
  }
  function visibles() {
    const m = DIBUJOS[estado.pagina],
      desde = estado.viaje.at(-1)!;
    return opciones(m, estado.viaje).filter(i => iluminado(m, [desde, i], estado.luz));
  }
  function texto() {
    const { viaje, pagina } = estado,
      desde = viaje.at(-1)!,
      m = DIBUJOS[pagina];
    if (fin()) return practica && ultima() ? t.practica : t.logrado[pagina];
    if (pista === -1) return t.volverAtras;
    if (pista !== undefined) return t.hacia(t.direcciones[rumbo(m, desde, pista)]);
    if (!opciones(m, viaje).length) return t.sinCamino;
    const destinos = visibles();
    if (!destinos.length) return t.iluminar;
    if (!pagina && viaje.length === 1) return t.uno;
    if (pagina === 1 && viaje.length === 1) return t.explicacion;
    const abiertas = destinos.map(i => t.direcciones[rumbo(m, desde, i)]).join(t.enlace);
    return destinos.length > 1 ? t.varias(abiertas) : t.hacia(abiertas);
  }
  function mostrar(aviso?: string) {
    const m = DIBUJOS[estado.pagina],
      hecha = fin();
    const foco = document.activeElement;
    titulo.textContent = t.hojas[estado.pagina];
    avance.textContent = t.hoja(estado.pagina, estado.viaje.length - 1, m.surcos.length);
    panel.classList.toggle('corregir', !!aviso || pista === -1);
    panel.classList.toggle('hecha', hecha);
    consejo.textContent = aviso ?? texto();
    reinicio.hidden = hecha;
    atras.disabled = estado.viaje.length === 1;
    const opcionesDeSalto = visibles();
    principal.textContent = hecha
      ? ultima()
        ? practica
          ? t.volver
          : t.llevar
        : t.otra
      : pista === -1 || !opciones(m, estado.viaje).length
        ? t.deshacer
        : opcionesDeSalto.length === 1 || pista !== undefined
          ? t.salto
          : !opcionesDeSalto.length
            ? t.luz
            : t.pista;
    for (const boton of [luz, atras, ayuda]) {
      boton.hidden = hecha || boton.textContent === principal.textContent;
      if (foco === boton && boton.hidden) principal.focus({ preventScroll: true });
    }
    if (hecha || (foco === atras && atras.disabled)) principal.focus({ preventScroll: true });
    medir = dibujar = true;
  }
  function guardarCambio() {
    if (!practica) guardar(estado);
    mostrar();
  }
  function mover(i: number) {
    if (!disponible()) return;
    pista = undefined;
    const resultado = intento(estado, i);
    if (resultado !== 'salta') {
      sonar('freno');
      modelo.negar(i);
      mostrar(t[resultado]);
      return;
    }
    modelo.mover(estado.viaje.at(-1)!, i, false);
    estado = saltoTizon(estado, i);
    sonar(fin() ? 'fin' : 'salto');
    guardarCambio();
  }
  function girar(signo: 1 | -1) {
    if (!disponible()) return;
    pista = undefined;
    estado = moverLuz(estado, signo);
    sonar('lampara');
    guardarCambio();
  }
  function deshacer() {
    if (!disponible()) return;
    pista = undefined;
    const paso = deshacerTizon(estado);
    if (paso === estado) {
      mostrar(t.inicio);
      return;
    }
    modelo.mover(estado.viaje.at(-1)!, paso.viaje.at(-1)!, true);
    estado = paso;
    sonar('atras');
    guardarCambio();
  }
  function empezar() {
    if (!disponible()) return;
    pista = undefined;
    estado = empezarTizon(estado.pagina);
    modelo.cambiar(estado);
    sonar('atras');
    guardarCambio();
  }
  function sugerir() {
    if (!disponible()) return;
    pista = sugerenciaTizon(estado);
    if (pista >= 0 && intento(estado, pista) === 'sombra') estado = moverLuz(estado);
    sonar(pista < 0 ? 'freno' : 'lampara');
    guardarCambio();
  }
  function confirmar() {
    if (!abierto() || modelo.enSalto) return;
    if (fin()) {
      if (!ultima()) {
        estado = empezarTizon(estado.pagina + 1);
        pista = undefined;
        modelo.cambiar(estado);
        sonar('lampara');
        guardarCambio();
        return;
      }
      cerrar();
      if (!practica) irTerraza();
    } else if (pista === -1 || !opciones(DIBUJOS[estado.pagina], estado.viaje).length) deshacer();
    else if (pista !== undefined) mover(pista);
    else {
      const lista = visibles();
      if (lista.length === 1) mover(lista[0]);
      else if (!lista.length) girar(1);
      else sugerir();
    }
  }

  salir.onclick = cerrar;
  reinicio.onclick = empezar;
  luz.onclick = () => girar(1);
  atras.onclick = deshacer;
  ayuda.onclick = sugerir;
  principal.onclick = confirmar;
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code;
      if (!flechas[k] && !['KeyR', 'KeyQ', 'KeyH', 'KeyE', 'KeyZ', 'Escape', 'Backspace'].includes(k)) return;
      e.preventDefault();
      if (e.repeat) return;
      if (k === 'Escape') cerrar();
      else if (k === 'KeyR' || k === 'KeyQ') girar(k === 'KeyR' ? 1 : -1);
      else if (k === 'KeyH') sugerir();
      else if (k === 'KeyE') confirmar();
      else if (k === 'KeyZ') deshacer();
      else if (k === 'Backspace') empezar();
      else mover(metaTizon(estado, flechas[k]));
    },
    opts,
  );

  zona.onpointerdown = e => {
    if (!disponible() || dedo || e.button !== 0) return;
    e.preventDefault();
    dedo = { x: e.clientX, y: e.clientY, id: e.pointerId };
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointerup = e => {
    if (e.pointerId !== dedo?.id) return;
    const { x, y } = dedo;
    dedo = undefined;
    if (!disponible()) return;
    const dx = e.clientX - x,
      dy = e.clientY - y;
    const origen = modelo.tocar(x, y, estado);
    if (origen === -2) {
      girar(1);
      return;
    }
    if (Math.hypot(dx, dy) > 16) {
      mover(metaTizon(estado, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'derecha' : 'izquierda') : dy > 0 ? 'abajo' : 'arriba'));
    } else if (origen === estado.viaje.at(-1)) sugerir();
    else mover(origen);
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo?.id === e.pointerId) dedo = undefined;
  };
  function ajustar() {
    medir = dibujar = true;
    dedo = undefined;
  }
  window.addEventListener('resize', ajustar, opts);
  window.addEventListener('blur', ajustar, opts);
  document.addEventListener('visibilitychange', ajustar, opts);
  reducir.addEventListener('change', ajustar, opts);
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
      if (reducir.matches && !medir && !dibujar && !modelo.enSalto && w === ancho && h === alto) return;
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        rect = ventanaDiorama(zona, ancho, alto);
        medir = false;
      }
      const salto = modelo.enSalto;
      modelo.presentar(estado, dt, ancho, alto, rect, reducir.matches, pista ?? -1);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = salto && !modelo.enSalto;
    },
  };
}

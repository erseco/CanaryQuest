import type * as T from 'three';
import { SOMBRAS as t } from '../../../data/dialogos';
import { Sombras } from '../../../sistemas/Sombras';
import type { Huella } from '../../../sistemas/Grietas';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import type { SalidaSilbo } from '../../vozSilbo';
import { laguna } from './laguna';
import { gotas } from './gotas';
import './juego.css';

const ejes: Record<string, [number, number]> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

export function abrirSombras(
  puerto: HTMLElement,
  desde: Huella | undefined,
  practica: boolean,
  guardar: (estado: Huella, fin: boolean) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama sombras-lago';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'info-jameito');
  panel.innerHTML = `<header>
  <div><small></small><h2></h2></div>
  <div><button class="pausa" aria-keyshortcuts="P"></button><button class="salir">${t.salir}</button></div>
 </header>
 <div class="cueva" aria-hidden="true"></div>
 <footer>
 <p role="status" id="info-jameito"></p>
 <div class="mandos">
 <button class="calma"></button>
 <button class="pista" aria-keyshortcuts="H"></button>
 <button class="reset" aria-label="${t.reinicio}" title="${t.reinicio}" aria-keyshortcuts="R">↺</button>
 <button class="principal" aria-keyshortcuts="E"></button>
 <button class="otra" hidden>${t.otra}</button>
 </div><small>${t.atajos}</small>
 </footer>`;
  const [pausa, salir, calma, pista, volver, accion, otra] = panel.querySelectorAll('button');
  const cuenta = panel.querySelector('small')!,
    nombre = panel.querySelector('h2')!,
    texto = panel.querySelector('p')!;
  const zona = panel.querySelector<HTMLElement>('.cueva')!;
  const modelo = laguna();
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const teclas = new Set<string>();
  const abierto = () => panel.open && !control.signal.aborted;
  let j = new Sombras(practica ? undefined : desde, reducido.matches);
  let n = j.comidas.length,
    justo = false,
    estreno = false,
    retroceso = false;
  let ancho = 0,
    alto = 0,
    medir = true,
    dibujar = true;
  let rect = { x: 0, y: 0, w: 0, h: 0 },
    estado = '';
  let dedo: number | undefined, puntero: { x: number; z: number } | undefined;
  let silenciar: (() => void) | undefined;
  function efecto(e: Parameters<typeof gotas>[1]) {
    silenciar?.();
    silenciar = gotas(salida?.(), e, n);
    if (!silenciar && (e === 'comer' || e === 'grieta')) sonido(e === 'grieta');
  }
  function soltar() {
    teclas.clear();
    dedo = undefined;
    puntero = undefined;
    j.soltar();
    dibujar = true;
  }
  function cerrar() {
    if (!abierto()) return;
    soltar();
    control.abort();
    silenciar?.();
    modelo.destruir();
    restaurar();
  }
  function mensaje() {
    if (j.fin) return estreno ? t.fin : t.practica;
    if (j.llegado) return t.listo;
    if (j.pausada) return t.parar;
    if (j.aviso > 0) return t.foco;
    if (j.retrocede) return t.volver;
    if (j.guiando) return t.dirige;
    if (j.ayuda) return t.guia;
    if (j.meta) return t.salida;
    if (j.comiendo) return t.alga;
    if (j.calmada) return t.fija;
    return j.indice || j.comidas.length ? t.instruccion : t.inicio;
  }
  function indicar() {
    if (j.retrocede && !retroceso) efecto('sombra');
    retroceso = j.retrocede;
    if (n !== j.comidas.length || (!justo && j.llegado)) {
      n = j.comidas.length;
      justo = j.llegado;
      efecto(j.llegado ? 'grieta' : 'comer');
      if (!practica) guardar(j.guardado, j.fin);
      if (j.fin && !practica) {
        estreno = true;
        practica = true;
      }
      if (j.llegado) {
        soltar();
        accion.focus({ preventScroll: true });
      }
    }
    const aviso = mensaje();
    const clave = [aviso, j.indice, n, j.llegado, j.ayuda, j.impulsoListo, j.calmada, j.pausada].join('/');
    if (estado === clave) return;
    estado = clave;
    dibujar = true;
    panel.classList.toggle('recogido', j.llegado);
    panel.classList.toggle('parado', j.pausada);
    panel.classList.toggle('luz', j.aviso > 0);
    nombre.textContent = t.zonas[j.indice];
    cuenta.textContent = t.cuenta(j.indice, n, j.mapa.comida.length);
    texto.textContent = aviso;
    pausa.hidden = j.llegado;
    pausa.textContent = j.pausada ? t.reanudacion : t.pausa;
    calma.hidden = pista.hidden = volver.hidden = j.llegado || j.pausada;
    calma.textContent = j.calmada ? t.mover : t.calma;
    pista.textContent = j.ayuda ? t.soltar : t.traza;
    pista.setAttribute('aria-pressed', String(j.ayuda));
    accion.hidden = j.pausada;
    accion.textContent = j.fin
      ? t.ocultar
      : j.llegado
        ? t.proxima
        : j.ayuda
          ? j.guiando
            ? t.andando
            : t.guiar
          : j.impulsoListo
            ? t.ir
            : t.espera;
    accion.setAttribute('aria-disabled', String(!j.llegado && (j.ayuda ? j.guiando : !j.impulsoListo)));
    otra.hidden = !j.fin;
  }
  function cambiar(repetir = false) {
    const ayuda = j.ayuda;
    j = new Sombras(repetir ? undefined : j.guardado, j.calmada);
    if (ayuda) j.sugerencia();
    n = 0;
    justo = estreno = retroceso = false;
    indicar();
    accion.focus({ preventScroll: true });
    medir = true;
  }
  function hacer() {
    if (!abierto() || j.pausada) return;
    if (j.fin) {
      cerrar();
      return;
    }
    if (j.llegado) {
      cambiar();
      return;
    }
    if (!j.ayuda && j.impulsoListo) efecto('rapido');
    j.accion();
    indicar();
  }
  function detener() {
    if (!abierto() || j.llegado) return;
    soltar();
    j.pausa();
    silenciar?.();
    indicar();
    (j.pausada ? pausa : accion).focus({ preventScroll: true });
  }
  function ayudar() {
    soltar();
    j.sugerencia();
    indicar();
  }
  function reiniciar() {
    soltar();
    j.volver();
    indicar();
  }
  function colocarVelocidad() {
    let dx = 0,
      dz = 0;
    for (const k of teclas) {
      dx += ejes[k][0];
      dz += ejes[k][1];
    }
    const d = modelo.direccion(Math.sign(dx), Math.sign(dz));
    j.andar(d.x, d.z);
    dibujar = true;
  }
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  pausa.onclick = detener;
  accion.onclick = hacer;
  volver.onclick = reiniciar;
  otra.onclick = () => {
    if (j.fin) cambiar(true);
  };
  calma.onclick = () => {
    soltar();
    j.calma(!j.calmada);
    indicar();
  };
  pista.onclick = ayudar;
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.metaKey || e.altKey || e.ctrlKey) return;
      const k = e.code;
      if (ejes[k]) {
        e.preventDefault();
        if (!j.llegado && !j.pausada && !e.repeat) {
          dedo = undefined;
          puntero = undefined;
          teclas.add(k);
          colocarVelocidad();
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'Escape') cerrar();
      else if (k === 'KeyP') detener();
      else if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) hacer();
      else if (k === 'KeyH' && !j.pausada && !j.llegado) ayudar();
      else if (k === 'KeyR' && !j.pausada && !j.llegado) reiniciar();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      if (teclas.delete(e.code)) colocarVelocidad();
    },
    opts,
  );
  function apuntar(e: PointerEvent) {
    const p = modelo.tocar(e.clientX, e.clientY);
    if (puntero && Math.hypot(p.x - puntero.x, p.z - puntero.z) < 0.212) return;
    puntero = p;
    j.tocar(p.x, p.z);
    dibujar = true;
  }
  zona.onpointerdown = e => {
    if (dedo !== undefined || e.button !== 0 || j.pausada || j.llegado) return;
    e.preventDefault();
    teclas.clear();
    dedo = e.pointerId;
    puntero = undefined;
    zona.setPointerCapture(dedo);
    apuntar(e);
  };
  zona.onpointermove = e => {
    if (dedo === e.pointerId) apuntar(e);
  };
  zona.onpointerup = e => {
    if (dedo === e.pointerId) {
      apuntar(e);
      dedo = undefined;
      puntero = undefined;
    }
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo === e.pointerId) soltar();
  };
  function reajustar() {
    medir = true;
    dibujar = true;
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
      if (!j.pausada) detener();
    },
    opts,
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && !j.pausada) detener();
    },
    opts,
  );
  reducido.addEventListener(
    'change',
    () => {
      soltar();
      j.calma(reducido.matches);
      indicar();
      reajustar();
    },
    opts,
  );
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', reajustar, opts);
  const observador = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(reajustar);
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, accion);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const quieto = j.pausada || j.llegado;
      const conservar = quieto || (reducido.matches && j.enReposo);
      if (!medir && !dibujar && conservar && ancho === w && alto === h) return;
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(w, 1);
        alto = Math.max(h, 1);
        rect = ventanaDiorama(zona, ancho, alto);
        modelo.encuadrar(ancho, alto, rect);
        medir = false;
        if (teclas.size) colocarVelocidad();
      }
      if (!quieto) {
        j.actualizar(dt);
        indicar();
      }
      modelo.presentar(j, ancho, alto, rect, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}

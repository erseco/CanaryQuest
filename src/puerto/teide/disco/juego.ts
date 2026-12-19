import type { WebGLRenderer } from 'three';
import { DISCO as t } from '../../../data/dialogos';
import { ALCANCE, aTiro, casillaSol, type HuellaSol } from '../../../sistemas/Galerias';
import { SolDeMadera } from '../../../sistemas/SolDeMadera';
import type { SalidaSilbo } from '../../vozSilbo';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { escenaSol } from './vista';
import { acordes } from './acordes';
import './juego.css';

const dir: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  KeyD: [1, 0],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
};
export function abrirSol(
  puerto: HTMLElement,
  desde: HuellaSol | undefined,
  practica: boolean,
  guardar: (avance: HuellaSol, fin: boolean) => void,
  sonido: (fin: boolean) => void,
  canal?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama sol-madera';
  panel.setAttribute('aria-label', t.nombre);
  panel.setAttribute('aria-describedby', 'info-sol');
  panel.innerHTML = `<header>
  <div><small></small><h2></h2></div>
  <div><button class="pausa" aria-keyshortcuts="P"></button><button class="cerrar">${t.cerrar}</button></div>
 </header>
 <div class="campo"></div>
 <footer>
 <p role="status" id="info-sol"></p>
 <div class="mandos">
 <button class="guia" aria-keyshortcuts="H"></button>
 <button class="volver" aria-label="${t.reiniciar}" title="${t.reiniciar}" aria-keyshortcuts="R">↺</button>
 <button class="principal" aria-keyshortcuts="E"></button>
 <button class="otra" hidden>${t.otra}</button>
 </div><small>${t.mandos}</small>
 </footer>`;
  const [pausa, salir, guia, reinicio, principal, otra] = panel.querySelectorAll('button');
  const cuenta = panel.querySelector('small')!,
    nombre = panel.querySelector('h2')!,
    aviso = panel.querySelector('p')!;
  const campo = panel.querySelector<HTMLElement>('.campo')!;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = new AbortController(),
    opts = { signal: control.signal },
    teclas = new Set<string>();
  const abierto = () => panel.open && !control.signal.aborted;
  const musica = acordes(() => canal?.(), sonido);
  let j = new SolDeMadera(practica ? undefined : desde, reducido.matches);
  let modelo = escenaSol(j),
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    rect = { x: 0, y: 0, w: 0, h: 0 };
  let ultima = '',
    finalReciente = false;
  let dedo: { id: number; x: number; y: number; arrastre: boolean } | undefined;
  function marcar() {
    if (practica) return;
    const h = j.guardado,
      clave = [h.sala, h.luces, h.celda, j.fin].join('-');
    if (ultima === clave) return;
    ultima = clave;
    guardar(h, j.fin);
    if (j.fin) {
      practica = true;
      finalReciente = true;
    }
  }
  function soltar() {
    dedo = undefined;
    teclas.clear();
    j.soltar();
    cambio = true;
  }
  function cerrar() {
    if (!abierto()) return;
    marcar();
    control.abort();
    soltar();
    musica.callar();
    modelo.destruir();
    restaurar();
  }
  function mensaje() {
    if (j.pausa) return t.pausar;
    if (j.fin) return finalReciente ? t.final : t.practica;
    if (j.salida) return practica ? t.repetir : t.completada;
    if (j.listo) return t.mensajes.salir;
    if (j.aviso) return t.mensajes[j.aviso];
    if (j.guia) {
      if (j.disco) return t.vuelo;
      return j.camino.length || j.pista?.camino.length ? t.conGuia : t.listo;
    }
    if (!j.luces) return t.inicios[j.sala];
    const tiro = j.datos.campanas[j.objetivo()];
    return aTiro(j.pos, tiro) ? t.apuntar[j.sala] : t.buscar[j.sala];
  }
  function rotulo() {
    if (j.fin) return t.paseo;
    if (j.salida) return t.avanzar;
    if (j.disco) return j.guia ? t.volando : t.recobrar;
    if (j.guia) {
      if (j.listo) return t.cruzar;
      if (j.camino.length || j.pista?.camino.length) return t.andar;
    }
    if (j.listo && !j.carbones.some(c => !c.apagado && Math.hypot(j.pos.x - c.pos.x, j.pos.z - c.pos.z) < ALCANCE))
      return t.cruzar;
    return t.tirar;
  }
  const texto = (n: Element, s: string) => {
    if (n.textContent !== s) n.textContent = s;
  };
  let interfaz = '';
  function indicar() {
    const m = mensaje(),
      r = rotulo();
    const id = [j.sala, m, r, j.cantidad, j.guia, j.pausa, j.salida, j.fin].join('|');
    if (id === interfaz) return;
    interfaz = id;
    texto(cuenta, t.resumen(j.sala, j.cantidad));
    texto(nombre, t.salas[j.sala]);
    texto(aviso, m);
    texto(pausa, j.pausa ? t.continuar : t.pausa);
    texto(guia, j.guia ? t.libre : t.ayuda);
    texto(principal, r);
    panel.classList.toggle('cruzar', j.salida || j.listo);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia);
    guia.setAttribute('aria-pressed', String(j.guia));
    pausa.hidden = j.salida;
    guia.hidden = reinicio.hidden = j.salida || j.pausa;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(!!j.disco && j.guia));
    otra.hidden = !j.fin;
    medir = cambio = true;
  }
  function otraSala(desde?: HuellaSol) {
    soltar();
    modelo.destruir();
    musica.callar();
    j = new SolDeMadera(desde, j.guia);
    modelo = escenaSol(j);
    finalReciente = false;
    indicar();
    marcar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (j.fin) {
      cerrar();
      return;
    }
    if (j.salida) {
      otraSala(j.guardado);
      return;
    }
    j.accion();
    cambio = true;
    indicar();
  }
  function volver() {
    if (!j.jugando) return;
    otraSala({ ...j.guardado, celda: casillaSol(j.datos.entrada) });
  }
  function pausar() {
    if (j.salida) return;
    soltar();
    musica.callar();
    j.detener();
    indicar();
    if (j.pausa) marcar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar(b = !j.guia) {
    soltar();
    j.ayuda(b);
    indicar();
  }
  function teclado() {
    let x = 0,
      z = 0;
    for (const k of teclas) {
      x += dir[k][0];
      z += dir[k][1];
    }
    j.mover(Math.sign(x), Math.sign(z));
    cambio = true;
  }

  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  pausa.onclick = pausar;
  principal.onclick = accion;
  guia.onclick = () => ayudar();
  reinicio.onclick = volver;
  otra.onclick = () => {
    if (j.fin) otraSala();
  };
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.metaKey || e.altKey || e.ctrlKey) return;
      const k = e.code;
      if (dir[k]) {
        e.preventDefault();
        if (!e.repeat && j.jugando) {
          dedo = undefined;
          teclas.add(k);
          teclado();
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'Escape') cerrar();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'KeyR') volver();
      else if (k === 'KeyH' && j.jugando) ayudar();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      if (teclas.delete(e.code)) teclado();
    },
    opts,
  );
  campo.onpointerdown = e => {
    if (!j.jugando || e.button !== 0 || dedo || !ancho) return;
    e.preventDefault();
    soltar();
    dedo = { x: e.clientX, y: e.clientY, id: e.pointerId, arrastre: false };
    campo.setPointerCapture(e.pointerId);
  };
  campo.onpointermove = e => {
    if (dedo?.id !== e.pointerId || !j.jugando) return;
    const dx = e.clientX - dedo.x,
      dz = e.clientY - dedo.y;
    if (Math.hypot(dx, dz) > 10) dedo.arrastre = true;
    if (dedo.arrastre) j.mover(dx / 26, dz / 26);
    cambio = true;
  };
  campo.onpointerup = e => {
    if (dedo?.id !== e.pointerId) return;
    const breve = !dedo.arrastre;
    soltar();
    if (j.jugando && breve) modelo.tocar(e.clientX, e.clientY);
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (dedo?.id === e.pointerId) soltar();
  };
  const reajustar = () => {
    cambio = medir = true;
  };
  window.addEventListener(
    'blur',
    () => {
      if (!j.pausa) pausar();
    },
    opts,
  );
  window.addEventListener(
    'resize',
    () => {
      soltar();
      reajustar();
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
      ayudar(reducido.matches);
      reajustar();
    },
    opts,
  );
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', reajustar, opts);
  const observador = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(reajustar);
  observador?.observe(campo);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!cambio && !medir && ancho === w && alto === h && !j.jugando) return;
      const luces = j.luces,
        salida = j.salida;
      j.actualizar(dt);
      if (luces !== j.luces || j.salida !== salida) marcar();
      if (j.salida && !salida) {
        soltar();
        principal.focus({ preventScroll: true });
      }
      for (const n of j.sonidos.splice(0)) musica.sonar(n, j.sala, j.cantidad);
      indicar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        rect = ventanaDiorama(campo, w, h);
        medir = false;
      }
      modelo.presentar(dt, w, h, rect, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      cambio = false;
    },
  };
}

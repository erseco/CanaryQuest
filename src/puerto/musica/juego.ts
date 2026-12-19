import type { WebGLRenderer } from 'three';
import { CAJA as texto } from '../../data/dialogos';
import { CajaDeCosta, NOTAS } from '../../sistemas/CajaDeCosta';
import { toqueDeBronce } from '../correo/campana';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { PARADAS_CAJA } from './costa';
import { escenaCaja } from './escena';
import './juego.css';

/** El vapor es un recuerdo que se puede sacar en cualquier isla.
 * Solo desde el estante del hotel se sale a caminar por el sendero. */
export function abrirCaja(
  puerto: HTMLElement,
  boton: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  pasear: ((nombre: string) => void) | undefined,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama caja-musical';
  panel.setAttribute('aria-labelledby', 'nombre-caja');
  panel.setAttribute('aria-describedby', 'pista-caja');
  panel.innerHTML = `<header><div><h2 id="nombre-caja">${texto.titulo}</h2>
      <span id="pista-caja"></span></div><button>${texto.volver}</button></header>
    <div class="cilindro" aria-hidden="true"></div>
    <footer><p role="status" aria-atomic="true"><span></span><strong></strong></p><div class="mandos">
      <button aria-label="${texto.anterior}" aria-keyshortcuts="ArrowLeft">${texto.menos}</button>
      <button class="principal" aria-keyshortcuts="E Space"></button>
      <button aria-label="${texto.siguiente}" aria-keyshortcuts="ArrowRight">${texto.mas}</button>
      <button class="pasear">${texto.paseo}</button>
    </div><small>${texto.ayuda}</small></footer>`;

  const [guardar, anterior, cuerda, siguiente, ir] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.cilindro')!;
  const pista = panel.querySelector('#pista-caja')!;
  const numero = panel.querySelector('p span')!;
  const parada = panel.querySelector('strong')!;
  const j = new CajaDeCosta(),
    modelo = escenaCaja();
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const abierto = () => panel.open && !control.signal.aborted;
  let medir = true,
    sucio = true,
    t = 0,
    ancho = 0,
    alto = 0;
  let cuadro = { x: 0, y: 0, w: 1, h: 1 };
  let dedo: { id: number; x: number; y: number; i?: number; gira: boolean } | undefined;
  let apagar: (() => void) | undefined;
  let indice = -1,
    tocando = false;

  function leyenda(oir = true) {
    const cambio = indice !== j.seleccion;
    const iniciar = j.suena && !tocando;
    if (!cambio && !iniciar && j.suena === tocando) return;
    const nombre = PARADAS_CAJA[j.seleccion].nombre;
    if (cambio) {
      numero.textContent = texto.contador(j.seleccion + 1, PARADAS_CAJA.length);
      parada.textContent = nombre;
      ir.setAttribute('aria-label', texto.paseoHasta(nombre));
    }
    if (tocando !== j.suena || indice === -1) {
      cuerda.textContent = j.suena ? texto.pausar : texto.mirar;
      pista.textContent = j.suena ? texto.viajando : texto.indicacion;
    }
    apagar?.();
    apagar = oir && (cambio || iniciar) ? toqueDeBronce(salida?.(), NOTAS[j.seleccion][0], 0.943) : undefined;
    indice = j.seleccion;
    tocando = j.suena;
    medir = true;
  }
  function cerrar() {
    if (control.signal.aborted) return;
    control.abort();
    apagar?.();
    libro?.classList.remove('cubierto');
    volver();
    modelo.destruir();
    if (boton.isConnected) boton.focus({ preventScroll: true });
  }
  function parar() {
    dedo = undefined;
    j.detener();
    apagar?.();
    apagar = undefined;
    leyenda(false);
    sucio = true;
  }
  function actuar(n: number) {
    if (!abierto()) return;
    dedo = undefined;
    if (n === 0) j.tocar();
    else j.girar(n);
    leyenda();
    sucio = true;
  }
  ir.hidden = !pasear;
  ir.onclick = () => {
    if (!abierto() || !pasear) return;
    const nombre = PARADAS_CAJA[j.seleccion].nombre;
    cerrar();
    pasear(nombre);
  };
  guardar.onclick = cerrar;
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  panel.onclose = cerrar;
  anterior.onclick = () => actuar(-1);
  siguiente.onclick = () => actuar(1);
  cuerda.onclick = () => actuar(0);
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        if (!e.repeat) cerrar();
        return;
      }
      const n =
        e.code === 'ArrowLeft' || e.code === 'KeyA'
          ? -1
          : e.code === 'ArrowRight' || e.code === 'KeyD'
            ? 1
            : e.code === 'KeyE' ||
                (e.code === 'Space' && (e.target === cuerda || !(e.target instanceof window.HTMLButtonElement)))
              ? 0
              : undefined;
      if (n === undefined) return;
      e.preventDefault();
      if (n || !e.repeat) actuar(n);
    },
    opts,
  );
  zona.onpointerdown = e => {
    if (!abierto() || dedo || e.button !== 0 || !e.isPrimary || !ancho) return;
    e.preventDefault();
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, i: modelo.tocar(e.clientX, e.clientY), gira: false };
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointermove = e => {
    if (!dedo || dedo.id !== e.pointerId) return;
    const dx = e.clientX - dedo.x;
    if (!dedo.gira && Math.abs(dx) < 6) return;
    dedo.x = e.clientX;
    dedo.gira = true;
    j.arrastrar(-dx / Math.max(58, Math.min(cuadro.w * 0.432, cuadro.h * 0.5)));
    leyenda();
    sucio = true;
  };
  zona.onpointerup = e => {
    if (!dedo || dedo.id !== e.pointerId) return;
    const { gira, i, y } = dedo;
    dedo = undefined;
    if (gira) j.detener();
    else if (i !== undefined && Math.abs(y - e.clientY) < 19) {
      if (i < 0 || i === j.seleccion) j.tocar();
      else j.elegir(i);
    }
    leyenda();
    sucio = true;
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (e.pointerId === dedo?.id) parar();
  };
  window.addEventListener('blur', parar, opts);
  window.addEventListener(
    'resize',
    () => {
      if (dedo) parar();
      medir = true;
    },
    opts,
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) parar();
    },
    opts,
  );
  reducido.addEventListener('change', parar, opts);
  puerto.querySelector('canvas')?.addEventListener(
    'webglcontextrestored',
    () => {
      sucio = true;
    },
    opts,
  );
  leyenda(false);
  const volver = mostrarDiorama(puerto, panel, cuerda);
  libro?.classList.add('cubierto');
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto() || document.hidden) return;
      const antes = j.posicion;
      j.avanzar(dt, reducido.matches);
      leyenda();
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        cuadro = ventanaDiorama(zona, ancho, alto);
        medir = false;
        sucio = true;
      }
      if (!reducido.matches && j.suena) t += dt;
      else if (!sucio && antes === j.posicion) return;
      modelo.pintar(j, t, ancho, alto, cuadro, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      sucio = false;
    },
  };
}

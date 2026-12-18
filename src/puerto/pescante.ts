import type * as T from 'three';
import { GOLFO, PESCANTE as t } from '../data/dialogos';
import { FLETES, PASO_GRUA, Pescante } from '../sistemas/Pescante';
import { escenaPescante } from './artePescante';
import './pescante.css';

export function abrirPescante(
  puerto: HTMLElement, entregas: number, practica: boolean,
  guardar: (n: number, fin: boolean) => void, sonido: (fin: boolean) => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama pescante';
  panel.setAttribute('aria-labelledby', 'titulo-grua');
  panel.setAttribute('aria-describedby', 'guia-grua');
  panel.innerHTML = `<header><div><small></small><h2 id="titulo-grua"></h2></div>
    <div><button class="ritmo">${t.calmar}</button>
    <button class="salir">${t.cerrar}</button></div></header>
    <div class="cuerda" aria-hidden="true"></div>
    <footer><p id="guia-grua" role="status"></p>
      <div class="mandos">
        <button class="sentido" aria-label="${t.izquierda}" aria-keyshortcuts="ArrowLeft">←</button>
        <button class="principal" aria-keyshortcuts="E"></button>
        <button class="sentido" aria-label="${t.derecha}" aria-keyshortcuts="ArrowRight">→</button>
        <button class="repetir" hidden>${t.otra}</button>
      </div>
      <small>${t.guia}</small>
    </footer>`;
  const [ritmo, salir, izq, accion, der, repetir] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.cuerda')!;
  const pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const cuenta = panel.querySelector('small')!;
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  const mesa = escenaPescante();
  let grua = new Pescante(practica ? 0 : entregas, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let descargados = grua.entregas;
  let gesto: { id: number; y: number } | undefined;
  let inicio = true, error = false, medir = true, ancho = 0, alto = 0, estado = '';
  const abierto = () => panel.open && !abort.signal.aborted;
  function cerrar() {
    if (abort.signal.aborted) return;
    abort.abort();
    panel.close();
    panel.remove();
    puerto.classList.remove('en-diorama');
    mesa.destruir();
  }
  function indicacion() {
    if (inicio) return descargados ? t.proximo(descargados) : GOLFO.muelle;
    switch (grua.fase) {
      case 'enganchar': return t.baja;
      case 'izar': return t.levantar;
      case 'depositar': return t.apoyar;
      case 'recoger': return t.izado;
      case 'listo': return practica ? t.repaso : t.premio;
    }
    const guia = grua.guia, buscar = grua.fase === 'buscar';
    if (guia === 'centro') return buscar ? t.centrado : t.dejar;
    if (guia === 'frenar') return t.frenar;
    const pasos = Math.round(Math.abs(grua.blanco.x - grua.gancho.x) / PASO_GRUA);
    const ayuda = grua.tranquilo ? t.paso(pasos, t.hacia[guia]) : t.hacia[guia] + '.';
    return `${error ? t.corrijo + ' ' : ''}${buscar ? t.buscar : t.llevar} · ${ayuda}`;
  }
  function sincronizar() {
    const { fase, tranquilo, entregas } = grua;
    if (entregas !== descargados) {
      descargados = entregas;
      const fin = entregas === FLETES.length;
      if (!practica) guardar(entregas, fin);
      sonido(fin);
    }
    const frase = indicacion(), fin = fase === 'listo';
    const nuevo = `${frase}/${fase}/${tranquilo}/${entregas}`;
    if (estado === nuevo) return;
    estado = nuevo;
    if (pista.textContent !== frase) pista.textContent = frase;
    cuenta.textContent = inicio ? t.lugar : t.cuenta(entregas);
    const carga = fase === 'recoger' ? FLETES[entregas - 1] : grua.flete;
    titulo.textContent = inicio ? t.nombre : fin ? t.fin : t.bultos[carga.id];
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    ritmo.title = tranquilo ? t.activarOleaje : t.activarCalma;
    accion.textContent = inicio ? practica ? t.practica : descargados ? t.continuar : t.jugar : t.fases[fase];
    accion.setAttribute('aria-disabled', String(!fin && !grua.libre));
    izq.hidden = der.hidden = inicio || fin;
    izq.disabled = der.disabled = !grua.libre;
    repetir.hidden = !fin;
    panel.classList.toggle('corregir', error && grua.guia !== 'centro');
    panel.classList.toggle('maniobra', !inicio && !fin);
    medir = true;
  }
  function mover(paso: number) {
    if (!abierto() || inicio || !grua.libre) return;
    error = false;
    grua.mover(paso);
    sincronizar();
  }
  function actuar() {
    if (!abierto()) return;
    if (grua.fase === 'listo') return cerrar();
    if (!grua.libre) return;
    gesto = undefined;
    error = false;
    if (inicio) inicio = false;
    else if (!grua.accionar()) error = true;
    else if (grua.entregas === descargados) sonido(false);
    sincronizar();
    accion.focus({ preventScroll: true });
  }
  salir.onclick = cerrar;
  izq.onclick = () => mover(-1);
  der.onclick = () => mover(1);
  accion.onclick = actuar;
  ritmo.onclick = () => {
    if (!abierto()) return;
    gesto = undefined;
    error = false;
    grua.sinPrisa(!grua.tranquilo);
    sincronizar();
  };
  repetir.onclick = () => {
    if (!abierto() || grua.fase !== 'listo') return;
    practica = true;
    descargados = 0;
    grua = new Pescante(0, grua.tranquilo);
    sincronizar();
    accion.focus({ preventScroll: true });
  };
  panel.addEventListener('cancel', e => { e.preventDefault(); cerrar(); }, opts);
  panel.addEventListener('close', cerrar, opts);
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.altKey || e.ctrlKey || e.metaKey || !abierto()) return;
    if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
      e.preventDefault();
      mover(e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 1);
    } else if (e.code === 'KeyE' || e.code === 'ArrowDown' || (e.code === 'Space' && e.target === accion)) {
      e.preventDefault();
      if (!e.repeat) actuar();
    }
  }, opts);
  function apuntar(x: number) {
    error = false;
    grua.apuntar(mesa.abscisa(x - ancho / 2));
    sincronizar();
  }
  zona.onpointerdown = e => {
    if (gesto || inicio || !grua.libre || !abierto() || !ancho || e.button !== 0) return;
    e.preventDefault();
    zona.setPointerCapture(e.pointerId);
    gesto = { id: e.pointerId, y: e.clientY };
    apuntar(e.clientX);
  };
  zona.onpointermove = e => {
    if (!gesto || e.pointerId !== gesto.id || !abierto()) return;
    apuntar(e.clientX);
    if (e.clientY - gesto.y > 38 && grua.guia === 'centro') actuar();
  };
  zona.onlostpointercapture = zona.onpointercancel = zona.onpointerup = e => {
    if (gesto?.id === e.pointerId) gesto = undefined;
  };
  window.addEventListener('blur', () => { gesto = undefined; }, opts);
  document.body.append(panel);
  puerto.classList.add('en-diorama');
  sincronizar();
  panel.showModal();
  accion.focus({ preventScroll: true });
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      grua.actualizar(dt);
      sincronizar();
      if (medir || w !== ancho || h !== alto) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const rect = zona.getBoundingClientRect();
        mesa.medir(ancho, alto, rect.height ? rect.top : alto * 0.15, rect.height ? alto - rect.bottom : alto * 0.26);
        medir = false;
      }
      mesa.pintar(grua, inicio);
      renderer.render(mesa.escena, mesa.camara);
    },
  };
}

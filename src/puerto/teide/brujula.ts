import * as T from 'three';
import { DISCO, AGUJA as t, OBJETIVOS } from '../../data/dialogos';
import { PUEBLOS, type Pueblo } from '../../data/pueblos';
import { MISIONES } from '../../data/misiones';
import { ISLAS } from '../../data/islas';
import type { Partida } from '../../sistemas/SaveManager';
import { giroAguja, orientacion } from '../../sistemas/AgujaTeide';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { desmontarPiezas } from '../piezas';
import { rueda } from './rueda';
import { sonarBronce } from './notas';
import './brujula.css';

export function abrirBrujula(
  puerto: HTMLElement,
  partida: Partida,
  buscar: (lugar: Pueblo) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
  jugar?: () => void,
  volcan = DISCO.pedestal,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama brujula';
  panel.setAttribute('aria-label', t.nombre);
  panel.setAttribute('aria-describedby', 'pista-brujula');
  const { piezas, total, siguiente } = orientacion(partida);
  panel.innerHTML = `<header>
 <div><small>${t.resumen(total)}</small><h2>${t.nombre}</h2></div>
 <button class="salir">${t.salir}</button></header>
 <div class="rueda" role="group" aria-label="${t.rotulo}"></div>
 <footer>
 <div class="pista" role="status" id="pista-brujula"><div></div><h2></h2><p></p></div>
 <div class="mandos">
 <button class="anterior" aria-keyshortcuts="ArrowLeft" aria-label="${t.antes}">←</button>
 <button class="principal" aria-keyshortcuts="E">${t.carta}</button>
 <button class="siguiente" aria-keyshortcuts="ArrowRight" aria-label="${t.despues}">→</button></div>
 <small>${t.teclas}</small>
 </footer>`;
  const [salir, antes, principal, despues] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.rueda')!,
    etiqueta = panel.querySelector('.pista div')!,
    titulo = panel.querySelector('.pista h2')!,
    pista = panel.querySelector('.pista p')!;
  const brujula = rueda();
  brujula.iluminar(partida.simbolos);
  const escena = new T.Scene();
  escena.background = new T.Color('#10283b');
  const sol = new T.DirectionalLight('#fff0cb', 2.57);
  sol.position.set(-5.3, 7.77, 3.257);
  const filo = new T.DirectionalLight('#9aeaff', 1.431);
  filo.position.set(1.776, 2.113, -3.882);
  escena.add(brujula.g, sol, filo, new T.HemisphereLight('#fff5df', '#f8ae82', 1.477));
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 85);
  camara.position.set(0, 16.337, 13.921);
  camara.lookAt(0, 0, 0);
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const abierto = () => panel.open && !control.signal.aborted;
  let indice = Math.max(0, siguiente);
  let angulo = giroAguja(0, indice),
    destino = angulo,
    tiempo = 0;
  let medir = true,
    ancho = 0,
    alto = 0,
    anchoFicha = 0;
  let rect = { x: 0, y: 0, w: 0, h: 0 };
  let silenciar: (() => void) | undefined;
  const botones = piezas.map(({ isla, hecha }, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', t.situacion(ISLAS[isla].nombre, hecha ? t.hallado : t.piezas[isla]));
    b.onclick = () => elegir(i);
    zona.append(b);
    return b;
  });
  function abrirVolcan() {
    if (!abierto() || !jugar) return;
    cerrar();
    jugar();
  }
  const centro = document.createElement('button');
  if (jugar) {
    centro.className = 'boton-del-sol';
    centro.setAttribute('aria-keyshortcuts', 'B');
    centro.setAttribute('aria-label', volcan);
    centro.title = volcan;
    centro.onclick = abrirVolcan;
    zona.append(centro);
  }
  function ver() {
    const v = piezas[indice],
      isla = ISLAS[v.isla].nombre;
    const n = OBJETIVOS[v.mision];
    etiqueta.textContent = [isla, v.hecha ? t.hallado : v.activa ? t.encargo : t.pendiente].join(' · ');
    titulo.textContent = MISIONES[v.mision].titulo;
    pista.textContent = v.hecha ? n.completada : n.pasos[v.paso];
    panel.classList.toggle('con-luz', v.hecha);
    botones.forEach((b, i) => b.setAttribute('aria-pressed', String(i === indice)));
    principal.setAttribute('aria-label', t.destino(PUEBLOS[v.destino].nombre));
    medir = true;
  }
  function elegir(k: number) {
    if (!abierto()) return;
    indice = (k + piezas.length) % piezas.length;
    destino = giroAguja(angulo, indice);
    silenciar?.();
    silenciar = sonarBronce(salida?.(), indice, piezas[indice].hecha);
    if (!silenciar) sonido(false);
    ver();
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    silenciar?.();
    desmontarPiezas(escena);
    restaurar();
  }
  function abrirCarta() {
    if (!abierto()) return;
    cerrar();
    buscar(piezas[indice].destino);
  }

  function reajustar() {
    medir = true;
  }
  salir.onclick = cerrar;
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  antes.onclick = () => elegir(indice - 1);
  despues.onclick = () => elegir(indice + 1);
  principal.onclick = abrirCarta;
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.metaKey || e.altKey || e.ctrlKey) return;
      const k = e.code;
      if (k === 'ArrowLeft' || k === 'KeyA') elegir(indice - 1);
      else if (k === 'ArrowRight' || k === 'KeyD') elegir(indice + 1);
      else if (k === 'KeyE' && !e.repeat) abrirCarta();
      else if (k === 'KeyB' && !e.repeat && jugar) abrirVolcan();
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener('resize', reajustar, opts);
  reducido.addEventListener('change', reajustar, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', reajustar, opts);
  const observador = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(reajustar);
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  ver();
  const restaurar = mostrarDiorama(puerto, panel, antes);
  function encuadrar(w: number, h: number) {
    ancho = w;
    alto = h;
    rect = ventanaDiorama(zona, w, h);
    const escala = Math.max(0.025, Math.min(rect.w / 11.866, rect.h / 10.155));
    camara.left = -rect.x / escala;
    camara.right = (w - rect.x) / escala;
    camara.top = rect.y / escala;
    camara.bottom = (rect.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    anchoFicha = Math.max(44, Math.round(escala * 2.174));
    for (const b of botones) b.style.width = b.style.height = anchoFicha + 'px';
    centro.style.width = centro.style.height = anchoFicha + 'px';
    centro.style.left = (rect.w - anchoFicha) * 0.5 + 'px';
    centro.style.top = (rect.h - anchoFicha) * 0.5 - escala * 0.94 + 'px';
    medir = false;
  }
  const foco = new T.Vector3();
  brujula.situar(angulo, indice, 0, true, 0);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const quieto = reducido.matches;
      if (!medir && w === ancho && h === alto && quieto) return;
      if (medir || w !== ancho || h !== alto) encuadrar(w, h);
      if (!quieto) tiempo += dt;
      angulo = quieto || Math.abs(angulo - destino) < 0.00025 ? destino : T.MathUtils.damp(angulo, destino, 9.13, dt);
      brujula.situar(angulo, indice, dt, quieto, quieto ? 0 : tiempo);
      brujula.piezas.forEach(({ guia }, i) => {
        foco.copy(guia).project(camara);
        const x = ((foco.x + 1) * w) / 2 - rect.x + rect.w / 2;
        const y = ((1 - foco.y) * h) / 2 - rect.y + rect.h / 2;
        const estilo = botones[i].style;
        const l = Math.round(x - anchoFicha / 2) + 'px',
          t = Math.round(y - anchoFicha / 2) + 'px';
        if (estilo.left !== l) estilo.left = l;
        if (estilo.top !== t) estilo.top = t;
      });
      renderer.render(escena, camara);
    },
  };
}

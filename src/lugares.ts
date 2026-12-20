import { CARTA, LUGARES as t } from './data/dialogos';
import { PUEBLOS, type Pueblo } from './data/pueblos';
import type { IslaId } from './data/islas';
import { ESCALAS, islaEnCarta, proporcionCarta, type DestinoCarta } from './atlas/destinos';
import { dibujarCarta } from './atlas/relieve';
import { irA } from './sistemas/saltar';
import { SaveManager, type Partida } from './sistemas/SaveManager';
import './lugares.css';

interface Opciones {
  isla?: IslaId;
  pueblo?: Pueblo;
  /** null centra la entrada principal incluso si seguimos dentro de una escala del mismo pueblo. */
  escala?: string | null;
  visitar?: (destino: DestinoCarta) => void;
  volver?: () => void;
}

/** La portada, los pueblos y la carta 2D comparten la misma ventana.
 * Las coordenadas de las visitas nunca se emplean como botones diminutos. */
export function abrirLugares(opciones: Opciones = {}): HTMLDialogElement {
  const abierta = document.querySelector<HTMLDialogElement>('dialog.lugares[open]');
  if (abierta) return abierta;
  const enCurso: Partida | undefined = window.game.registry.get('partida');
  const partida = enCurso ?? SaveManager.cargar();
  const actual = partida?.pueblo;
  const origen = opciones.isla ?? (opciones.pueblo && PUEBLOS[opciones.pueblo].isla)
    ?? partida?.islaActual ?? 'gran-canaria';
  const elegido = opciones.pueblo ?? actual;
  const escala = opciones.escala === null ? undefined
    : opciones.escala ?? (elegido === actual ? partida?.escala : undefined);
  const aqui = (d: DestinoCarta) => d.pueblo === actual && d.escala === partida?.escala;
  const ventana = document.createElement('dialog');
  ventana.className = 'lugares';
  ventana.setAttribute('aria-labelledby', 'titulo-carta');
  ventana.innerHTML = `<header>
    <div><h2 id="titulo-carta">${CARTA.titulo}</h2><p>${t.intro}</p></div>
    <button class="lugares-cerrar" aria-label="${t.cerrar}">✕</button>
    </header>
    <div class="lugares-cuerpo">
      <figure><canvas role="img" aria-label="${CARTA.titulo}"></canvas>
        <figcaption>${CARTA.fuente}</figcaption>
      </figure>
      <div class="lugares-panel">
        <nav aria-label="${t.islas}">
          <button data-paso="-1" aria-label="${t.anterior}">‹</button>
          <select aria-label="${t.escoger}">${ESCALAS.map(({ isla }) =>
            `<option value="${isla.id}">${isla.nombre}</option>`).join('')}</select>
          <button data-paso="1" aria-label="${t.siguiente}">›</button>
        </nav>
        ${ESCALAS.map(({ isla, lugares }) => `<section hidden aria-label="${t.visitas} ${isla.nombre}">
          ${lugares.map(d => `<button data-pueblo="${d.pueblo}" data-escala="${d.escala ?? ''}"${aqui(d) ? ' aria-current="location"' : ''}>
              <span>${d.nombre}<small>${d.municipio}${aqui(d) ? ' · ' + (enCurso ? t.aqui : t.ultima) : ''}</small></span><i aria-hidden="true">›</i>
            </button>`).join('')}</section>`).join('')}
        <p>${t.tecla}</p>
      </div>
    </div>`;

  const mapa = ventana.querySelector('canvas')!;
  const selector = ventana.querySelector('select')!;
  const paneles = [...ventana.querySelectorAll('section')];
  const botones = paneles.map(panel => [...panel.querySelectorAll('button')]);
  const fondo = window.game.textures.get('mapa-mundo').getSourceImage() as HTMLImageElement;
  let grupo = 0, indice = 0, fin = false;
  function pintar() {
    const ancho = mapa.clientWidth;
    if (ancho <= 0 || fin || !ventana.open) return;
    const { isla, lugares } = ESCALAS[grupo];
    dibujarCarta(mapa, fondo, ancho, isla.id, lugares[indice].punto, window.devicePixelRatio);
  }
  function senalar(i: number, foco = false) {
    const lista = botones[grupo];
    indice = (i + lista.length) % lista.length;
    lista.forEach((b, n) => b.classList.toggle('elegido', n === indice));
    pintar();
    if (foco && document.activeElement !== lista[indice]) lista[indice].focus();
  }
  function seleccionar(g: number, foco: boolean) {
    grupo = (g + ESCALAS.length) % ESCALAS.length;
    selector.value = ESCALAS[grupo].isla.id;
    paneles.forEach((panel, i) => { panel.hidden = grupo !== i; });
    const pos = ESCALAS[grupo].lugares.findIndex(d => d.pueblo === elegido && d.escala === escala);
    senalar(Math.max(0, pos), foco);
    if (!foco) paneles[grupo].scrollTop = Math.max(0, botones[grupo][indice].offsetTop - 8);
  }
  const medidas = new window.ResizeObserver(pintar);
  function cerrar(destino?: DestinoCarta) {
    if (fin) return;
    fin = true;
    medidas.disconnect();
    ventana.close();
    ventana.remove();
    if (!destino) opciones.volver?.();
    else if (opciones.visitar) opciones.visitar(destino);
    else irA('Puerto', { pueblo: destino.pueblo, escala: destino.escala });
  }
  function cambiar(id: string) {
    const i = ESCALAS.findIndex(g => g.isla.id === id);
    if (i !== -1) seleccionar(i, true);
  }
  ventana.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  ventana.addEventListener('close', () => cerrar());
  ventana.addEventListener('click', e => {
    if (e.target === ventana) cerrar();
  });
  ventana.querySelector('.lugares-cerrar')!.addEventListener('click', () => cerrar());
  ventana.querySelectorAll<HTMLButtonElement>('[data-paso]').forEach(b =>
    b.addEventListener('click', () => seleccionar(grupo + Number(b.dataset.paso), false)));
  selector.addEventListener('change', () => cambiar(selector.value));
  mapa.addEventListener('click', e => {
    const r = mapa.getBoundingClientRect();
    const id = islaEnCarta(e.clientX - r.left, (e.clientY - r.top) * r.width * proporcionCarta / r.height, r.width);
    if (id) cambiar(id);
  });
  botones.forEach((lista, g) => lista.forEach((boton, i) => {
    const destino = ESCALAS[g].lugares[i];
    boton.addEventListener('click', () => cerrar(destino));
    const mostrar = () => { if (g === grupo && i !== indice) senalar(i); };
    boton.addEventListener('focus', mostrar);
    // Mientras haya un destino con foco, el marcador debe coincidir con
    // el viaje que va a confirmar Intro, aunque se mueva el puntero.
    boton.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' && !paneles[g].contains(document.activeElement)) mostrar();
    });
  }));
  ventana.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.target === selector || e.ctrlKey || e.metaKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowLeft': seleccionar(grupo - 1, true); break;
      case 'ArrowRight': seleccionar(grupo + 1, true); break;
      case 'ArrowUp': senalar(indice - 1, true); break;
      case 'ArrowDown': senalar(indice + 1, true); break;
      case 'Home': senalar(0, true); break;
      case 'End': senalar(botones[grupo].length - 1, true); break;
      case 'Escape': cerrar(); break;
      default: return;
    }
    e.preventDefault();
  });
  ventana.addEventListener('keyup', e => e.stopPropagation());
  document.body.append(ventana);
  ventana.showModal();
  seleccionar(Math.max(0, ESCALAS.findIndex(g => g.isla.id === origen)), true);
  medidas.observe(mapa);
  return ventana;
}

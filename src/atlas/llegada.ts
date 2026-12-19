import type { Punto } from '../data/islas';
import { LLEGADA as t, POSTALES } from '../data/dialogos';
import { PUEBLOS, type Pueblo } from '../data/pueblos';
import { ISLAS } from '../data/islas';
import { medallon } from './medallon';
import './llegada.css';

type Mapa = { imagen: HTMLImageElement; punto?: Punto };

export function crearPostal(pueblo: Pueblo, sellada = false) {
  const { nombre, isla } = PUEBLOS[pueblo];
  const postal = document.createElement('figure');
  postal.className = 'postal-viaje';
  const foto = new Image(640, 400);
  foto.alt = '';
  foto.src = `assets/postales/${pueblo}.webp`;
  const pie = document.createElement('figcaption');
  pie.textContent = nombre;
  const sello = document.createElement('small');
  sello.textContent = ISLAS[isla].nombre;
  pie.append(sello);
  postal.append(foto, pie);
  if (sellada) {
    const marca = document.createElement('span');
    marca.textContent = POSTALES.sello;
    postal.append(marca);
  }
  return { postal, foto };
}

/** No se impone ningún tiempo mínimo de espera. Con el lugar en memoria
 * ni se pinta el mapa ni se cambia el foco. */
export function esperarLlegada(
  destino: string, municipio: string, isla: string, leerMapa: () => Mapa, volver: () => void,
  recuerdo?: Pueblo, sellada?: boolean,
) {
  let panel: HTMLDialogElement | undefined;
  let vigente = true;
  function cerrar() {
    if (!vigente) return;
    vigente = false;
    window.clearTimeout(timer);
    panel?.close();
    panel?.remove();
  }
  function cancelar() {
    if (!vigente) return;
    cerrar();
    volver();
  }
  const timer = window.setTimeout(() => {
    if (!vigente) return;
    panel = document.createElement('dialog');
    panel.className = 'llegada';
    panel.setAttribute('aria-labelledby', 'destino-llegada');
    panel.innerHTML = `<div aria-hidden="true"><canvas></canvas></div>
      <section>
        <h1 id="destino-llegada" tabindex="-1" autofocus><small>${t.viaje}</small> </h1>
        <p></p><button aria-keyshortcuts="Escape">${t.mapa}</button>
      </section>`;
    panel.querySelector('h1')!.append(destino);
    panel.querySelector('p')!.textContent = municipio === destino || municipio === isla ? isla : municipio + ' · ' + isla;
    panel.querySelector('button')!.onclick = cancelar;
    panel.oncancel = e => { e.preventDefault(); cancelar(); };
    try {
      const { imagen, punto } = leerMapa();
      medallon(panel.querySelector('canvas')!, imagen, punto);
    } catch {
      // Si falla el dibujo, el nombre y la salida siguen disponibles.
      panel.querySelector('div')!.remove();
    }
    document.body.append(panel);
    panel.showModal();
    if (recuerdo) {
      const { postal, foto } = crearPostal(recuerdo, sellada);
      postal.setAttribute('aria-label', POSTALES.recuerdo);
      foto.onload = () => {
        if (!vigente) return;
        panel?.querySelector('div')?.remove();
        panel?.prepend(postal);
      };
    }
  }, 185);
  return cerrar;
}

/** El mapa, el ferry o la zona 2D siguen accesibles si falla la vista. */
export function avisarSinVista(nombre: string) {
  const aviso = document.createElement('p');
  aviso.className = 'sin-vista';
  aviso.setAttribute('role', 'status');
  aviso.textContent = t.sinVista(nombre);
  const control = new AbortController();
  const opts = { signal: control.signal };
  function quitar() {
    control.abort();
    window.clearTimeout(timer);
    aviso.remove();
  }
  const timer = window.setTimeout(quitar, 4600);
  window.addEventListener('keydown', quitar, opts);
  window.addEventListener('pointerdown', quitar, opts);
  document.body.append(aviso);
}

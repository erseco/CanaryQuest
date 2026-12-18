import { PORTADA as t } from '../data/dialogos';
import { ISLAS } from '../data/islas';
import { PANORAMAS as vistas, type Panorama } from '../data/panoramas';
import { PUEBLOS } from '../data/pueblos';

/** El paisaje visible y el botón de entrar siempre corresponden a la
 * misma visita. Se conserva la vista anterior hasta tener lista la nueva. */
export function escaparate(panel: HTMLElement, entrar: (vista: Panorama) => void) {
  const flecha = '<svg aria-hidden="true" width="17" height="22" viewBox="0 0 17 22"><path d="M4 3l9 8-9 8" stroke="currentColor" fill="none" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  panel.setAttribute('aria-label', t.desde);
  panel.innerHTML = `<button aria-label="${t.atras}" aria-keyshortcuts="ArrowLeft">${flecha}</button>
    <button class="portada-viajar"><small></small><b></b><span>${t.ver} →</span></button>
    <button aria-label="${t.adelante}" aria-keyshortcuts="ArrowRight">${flecha}</button>
    <p role="status"></p>`;
  const [antes, destino, despues] = panel.querySelectorAll('button');
  const nombre = panel.querySelector('b')!, zona = panel.querySelector('small')!;
  const estado = panel.querySelector('p')!, accion = destino.querySelector('span')!;
  const nada = () => {};
  let indice = Math.floor(Math.random() * vistas.length), visible = -1;
  let vista: { destruir(): void } | undefined;
  let viaje = new AbortController();
  let demora: number | undefined;
  let cerrado = false;

  function pendiente(esperar: boolean) {
    if (esperar) {
      panel.setAttribute('aria-busy', 'true');
      destino.setAttribute('aria-disabled', 'true');
      accion.textContent = t.cargando + '…';
      estado.textContent = t.preparando;
    } else {
      panel.removeAttribute('aria-busy');
      destino.removeAttribute('aria-disabled');
      accion.textContent = t.ver + ' →';
    }
  }

  async function cargar(signal: AbortSignal) {
    const i = indice;
    const plano = vistas[i], { pueblo, escala } = plano;
    const lugar = PUEBLOS[pueblo];
    const isla = ISLAS[lugar.isla].nombre;
    const llegada = escala ? lugar.rincones.find(r => r.acceso === escala) : undefined;
    const titulo = llegada?.nombre ?? lugar.nombre;
    try {
      const modulo = await import('../puerto/vista');
      if (signal.aborted) return;
      const nueva = await modulo.abrirPuerto(nada, nada, () => '', pueblo, nada, llegada,
        undefined, undefined, plano, undefined, signal);
      if (signal.aborted) return nueva.destruir();
      vista?.destruir();
      vista = nueva;
      visible = i;
      panel.hidden = false;
      nombre.textContent = titulo;
      zona.textContent = lugar.municipio === titulo || lugar.municipio === isla ? isla : lugar.municipio + ' · ' + isla;
      destino.setAttribute('aria-label', t.conocer(titulo, isla));
      estado.textContent = titulo + ' · ' + isla;
    } catch (error) {
      if (signal.aborted) return;
      console.warn('Portada sin fondo 3D de', pueblo, error);
      // Mantener la acción de la vista anterior. Otra pulsación en la
      // misma dirección salta el destino que no se pudo descargar.
      estado.classList.add('aviso');
      estado.textContent = t.sinPaisaje;
    } finally {
      if (!signal.aborted) pendiente(false);
    }
  }

  function pasar(paso: number) {
    if (cerrado || visible < 0) return;
    indice = (indice + paso + vistas.length) % vistas.length;
    viaje.abort();
    window.clearTimeout(demora);
    estado.classList.remove('aviso');
    if (indice === visible) {
      pendiente(false);
      estado.textContent = nombre.textContent;
      return;
    }
    viaje = new AbortController();
    pendiente(true);
    const { signal } = viaje;
    // Pasar deprisa sobre varias flechas no descarga las visitas intermedias.
    demora = window.setTimeout(() => { if (!signal.aborted) void cargar(signal); }, 145);
  }
  antes.onclick = () => pasar(-1);
  despues.onclick = () => pasar(1);
  destino.onclick = () => {
    if (!cerrado && visible >= 0 && !destino.hasAttribute('aria-disabled')) entrar(vistas[visible]);
  };
  void cargar(viaje.signal);
  return {
    pasar,
    cerrar() {
      cerrado = true;
      viaje.abort();
      window.clearTimeout(demora);
      vista?.destruir();
    },
  };
}

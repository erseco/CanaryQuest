import { SUBIDA as t } from '../data/dialogos';
import { ISLAS } from '../data/islas';
import type { Partida } from '../sistemas/SaveManager';
import { resolverSubida } from '../sistemas/Viajero';
import { medallon } from './medallon';
import './subida.css';

export function prepararSubida(p: Partida, isla: HTMLImageElement, guardar: () => void, salir: (subir: boolean) => void) {
  const panel = document.createElement('dialog');
  panel.className = 'subida-teide';
  panel.setAttribute('aria-labelledby', 'titulo-subida');
  panel.innerHTML = `<div class="piezas"><canvas aria-hidden="true"></canvas><strong></strong></div>
    <section><small>${t.ruta}</small><h1 id="titulo-subida" tabindex="-1" autofocus></h1>
    <p role="status"></p><div class="respuestas"></div>
    <button class="volver">${t.volver}</button></section>`;
  medallon(panel.querySelector('canvas')!, isla);
  const opciones = panel.querySelector('.respuestas')!;
  const titulo = panel.querySelector('h1')!;
  const pista = panel.querySelector('p')!;
  function cerrar() {
    panel.close();
    panel.remove();
  }
  function terminar(subir: boolean) {
    if (!panel.open) return;
    cerrar();
    salir(subir);
  }
  function mostrar() {
    const n = p.mapaTeide ?? 0;
    panel.dataset.trozos = String(n);
    panel.querySelector('strong')!.textContent = t.piezas(n);
    titulo.textContent = [t.isla, t.frio, t.fin][n];
    pista.textContent = [t.inicio, t.primera, t.premio][n];
    opciones.replaceChildren();
    const respuestas: [string, string][] = n === 0
      ? (['gran-canaria', 'tenerife', 'la-gomera'] as const).map(id => [id, ISLAS[id].nombre])
      : n === 1 ? ['4', '16', '8'].map(id => [id, t.grados(id)]) : [['subir', t.subir]];
    for (const [id, texto] of respuestas) {
      const b = document.createElement('button');
      b.value = id;
      b.textContent = texto;
      b.onclick = () => {
        if (id === 'subir') return terminar(true);
        if (!resolverSubida(p, id)) {
          pista.textContent = n ? t.pistaFrio : t.pistaIsla;
          b.classList.add('intento');
          return;
        }
        guardar();
        mostrar();
        titulo.focus();
      };
      opciones.append(b);
    }
  }
  panel.querySelector<HTMLButtonElement>('.volver')!.onclick = () => terminar(false);
  panel.oncancel = e => { e.preventDefault(); terminar(false); };
  mostrar();
  document.body.append(panel);
  panel.showModal();
  return cerrar;
}

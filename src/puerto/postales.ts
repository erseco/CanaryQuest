import { crearPostal } from '../atlas/llegada';
import { POSTALES as t, PUERTO } from '../data/dialogos';
import { PUEBLOS } from '../data/pueblos';
import type { Partida } from '../sistemas/SaveManager';
import { postalActiva } from '../sistemas/Viajero';

export function abrirPostales(root: HTMLElement, partida: Partida, guardar: () => void) {
  const lugares = partida.visitas;
  if (!lugares?.length) return;
  const panel = document.createElement('dialog');
  panel.className = 'menu-paseo postales';
  panel.setAttribute('aria-label', t.titulo);
  panel.innerHTML = `<div class="cabecera-menu">
      <strong>${t.titulo} · ${lugares.length}</strong><button aria-label="${PUERTO.cerrar}">×</button>
    </div>
    <div class="recuerdo"></div>
    <div class="pasar-postal">
      <button aria-label="${t.anterior}">‹</button><select aria-label="${t.paisaje}"></select>
      <button aria-label="${t.siguiente}">›</button>
    </div>
    <div class="eleccion-postal">
      <button class="seguir">${t.elegir}</button>
      <button>${t.ultima}</button><button>${t.mapa}</button>
      <div role="status"></div>
    </div>`;
  const [cerrar, antes, despues, elegir, ultima, mapa] = panel.querySelectorAll('button');
  const fotos = panel.querySelector('.recuerdo')!;
  const estado = panel.querySelector('[role=status]')!;
  const lista = panel.querySelector('select')!;
  for (const id of lugares) lista.add(new Option(PUEBLOS[id].nombre, id));
  lista.value = postalActiva(partida) ?? lugares[lugares.length - 1];
  const seleccion = () => lugares[lista.selectedIndex];
  function mostrar() {
    const id = seleccion();
    const { foto, postal } = crearPostal(id, partida.selladas?.includes(id));
    foto.onerror = () => foto.replaceWith(t.error);
    fotos.replaceChildren(postal);
  }
  function informar() {
    estado.textContent = partida.postal === 'mapa' ? t.conMapa
      : partida.postal ? t.seleccion(PUEBLOS[partida.postal].nombre) : t.automatico;
  }
  function cambiar(valor: Partida['postal']) {
    partida.postal = valor;
    guardar();
    informar();
  }
  function pasar(paso: number) {
    lista.selectedIndex = (lista.selectedIndex + paso + lista.length) % lista.length;
    mostrar();
  }
  antes.disabled = despues.disabled = lugares.length === 1;
  antes.onclick = () => pasar(-1);
  despues.onclick = () => pasar(1);
  lista.onchange = mostrar;
  elegir.onclick = () => cambiar(seleccion());
  ultima.onclick = () => cambiar(undefined);
  mapa.onclick = () => cambiar('mapa');
  cerrar.onclick = () => panel.close();
  panel.onclose = () => panel.remove();
  mostrar();
  informar();
  root.append(panel);
  panel.showModal();
  return panel;
}

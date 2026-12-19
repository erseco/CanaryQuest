import { PUERTO as t, PORTADA, LUGARES, CUADERNO, VIAJERO, POSTALES, AULA } from '../data/dialogos';
import { AjustesStore } from '../sistemas/Ajustes';
import './menuPaseo.css';

export interface AjustesPaseo {
  ajustar: () => void;
  silencio: boolean;
  silenciar: () => boolean;
}

export function menuPaseo(audio?: AjustesPaseo) {
  const menu = document.createElement('dialog');
  menu.className = 'menu-paseo';
  menu.setAttribute('aria-label', t.menu);
  menu.innerHTML = `<div class="cabecera-menu">
      <strong><span aria-hidden="true">✥</span> ${t.menu}</strong>
      <button data-accion="cerrar-menu" aria-label="${t.cerrar}">×</button>
    </div>
    <div class="opciones-paseo">
      <button data-accion="lugares">${LUGARES.boton}</button>
      <button data-accion="viajero">${VIAJERO.titulo}</button>
      <button data-accion="inventario">${CUADERNO.inventario}</button>
      <button data-accion="misiones">${CUADERNO.misiones}</button>
      <button data-accion="postales">${POSTALES.titulo}</button>
      ${audio && document.querySelector('meta[name="canaryquest-aula"]') ? `<button data-accion="aula">${AULA.titulo}</button>` : ''}
      <button data-accion="luz" aria-label="${t.luz}"></button>
      <button data-accion="pantalla" ${document.fullscreenEnabled ? '' : 'hidden'}>${t.pantalla}</button>
    </div>
    <div class="audio-paseo"><button type="button"></button></div>
    <details><summary>${t.controles}</summary><p>${t.ayuda}</p></details>
    <button class="seguir" data-accion="cerrar-menu">${t.volver}</button>`;
  if (!audio) return menu;
  const ajustes = AjustesStore.cargar();
  const controles = menu.querySelector('.audio-paseo')!;
  const sonido = controles.querySelector('button')!;
  const rotular = (mute: boolean) => {
    sonido.textContent = mute ? t.activar : PORTADA.silencio;
    sonido.classList.toggle('silencio', mute);
  };
  rotular(audio.silencio);
  sonido.onclick = () => rotular(audio.silenciar());
  for (const clave of ['volumen', 'musica'] as const) {
    const fila = document.createElement('label');
    fila.innerHTML = `${t[clave]} <input type="range" min="0" max="100" value="${Math.round(ajustes[clave] * 100)}"><output></output>`;
    const control = fila.querySelector('input')!;
    const nivel = fila.querySelector('output')!;
    nivel.value = control.value + '%';
    control.oninput = () => {
      nivel.value = control.value + '%';
      ajustes[clave] = control.valueAsNumber / 100;
      AjustesStore.guardar(ajustes);
      audio.ajustar();
    };
    controles.before(fila);
  }
  return menu;
}

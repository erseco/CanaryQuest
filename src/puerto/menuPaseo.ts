import { PUERTO as t, PORTADA, LUGARES, CUADERNO, VIAJERO, POSTALES, AULA, LAVA, PAUSA } from '../data/dialogos';
import { AjustesStore } from '../sistemas/Ajustes';
import './menuPaseo.css';

export interface AjustesPaseo {
  ajustar: () => void;
  silencio: boolean;
  silenciar: () => boolean;
}

export function menuPaseo(audio?: AjustesPaseo, pausa?: 'mapa' | 'detalle') {
  const menu = document.createElement('dialog');
  menu.className = 'menu-paseo';
  menu.setAttribute('aria-label', t.menu);
  menu.innerHTML = `<div class="cabecera-menu">
      <strong><span aria-hidden="true">✥</span> ${t.menu}</strong>
      ${pausa ? '<p class="estado-partida" role="status"></p>' : ''}
      <button data-accion="cerrar-menu" aria-label="${t.cerrar}">×</button>
    </div>
    <div class="columnas-menu"><div class="opciones-paseo">
      <button data-accion="lugares">${LUGARES.boton}</button>
      <button data-accion="viajero">${VIAJERO.titulo}</button>
      <button data-accion="inventario">${CUADERNO.inventario}</button>
      <button data-accion="misiones">${CUADERNO.misiones}</button>
      <button data-accion="postales">${POSTALES.titulo}</button>
      ${!pausa && audio ? `<button data-accion="aula">${AULA.titulo}</button>
      <button data-accion="lava">${LAVA.menu}</button>` : ''}
      ${pausa ? `<button data-accion="guardar">${PAUSA.guardar}</button>` : `<button data-accion="luz" aria-label="${t.luz}"></button>`}
      ${document.fullscreenEnabled ? `<button data-accion="pantalla">${t.pantalla}</button>` : ''}
    </div>
    <div class="ajustes-menu">
      <div class="audio-paseo"><button type="button"></button></div>
      <details><summary>${t.controles}</summary><p>${pausa ? PAUSA[pausa] : t.ayuda}</p></details>
      ${pausa ? `<div class="salidas-partida">
        <button data-accion="salir">${PAUSA.salir}</button><button data-accion="reiniciar">${PAUSA.reiniciar}</button>
      </div>` : ''}
    </div></div>
    <button class="seguir" data-accion="cerrar-menu">${pausa ? t.seguir : t.volver}</button>`;
  menu.querySelector('[data-accion="pantalla"]')?.addEventListener('click', () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
  });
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

import type * as T from 'three';
import { AULA as t, PUERTO } from '../../data/dialogos';
import { PUEBLOS, type Pueblo, type Rincon } from '../../data/pueblos';
import type { Partida } from '../../sistemas/SaveManager';
import { CODIGO, encuentro, MINUTOS, PLAZAS, nombreEnSala, reunidos, sellarPostal } from '../../sistemas/Aula';
import { atuendo, paraPasear, PERSONAJES, type Atuendo, type Personaje } from '../../sistemas/Viajero';
import { figurasAula } from './figuras';
import { irA } from '../../sistemas/saltar';
import { enlaceSala } from '../../sistemas/Invitacion';
import { redAula } from './red';
import { selectorPersonaje } from '../personajes';
import './sala.css';

export function prepararAula(root: HTMLElement, exterior: T.Group, pueblo: Pueblo, jugador: T.Group,
  partida: Partida, premiar: () => void, caminar: (r: Rincon) => void, signal: AbortSignal, vestir: (a: Atuendo) => void, guardar: () => void) {
  const centro = !!document.querySelector('meta[name="canaryquest-aula"]');
  const meta = encuentro(pueblo);
  const mando = root.querySelector<HTMLButtonElement>('[data-accion="aula"]')!;
  const figuras = figurasAula(root, exterior, pueblo);
  const panel = document.createElement('dialog');
  panel.className = 'menu-paseo sala-aula';
  panel.setAttribute('aria-label', t.titulo);
  panel.innerHTML = `<div class="cabecera-menu">
      <strong>${t.titulo}</strong><button aria-label="${PUERTO.cerrar}">×</button>
    </div>
    <div class="sitio-aula">${PUEBLOS[pueblo].nombre}</div>
    <div class="eleccion-viajero">${t.personaje}</div>
    <form>
      <p>${t.privacidad}</p>
      ${centro ? '' : `<p>${t.p2p}</p>`}
      <button class="seguir" type="button">${t.crear}</button>
      <label for="clave-aula">${t.codigo}</label>
      <div class="unirse-aula">
        <input id="clave-aula" autocapitalize="characters" spellcheck="false" autocomplete="off" maxlength="9" placeholder="${t.ejemplo}" required>
        <button>${t.entrar}</button>
      </div>
    </form>
    <div class="grupo-aula" hidden>
      <div class="codigo-aula"><span></span><b></b></div>
      <div class="acciones-aula">
        <button>${t.copiar}</button><button aria-expanded="false">${t.qr}</button>
      </div>
      <input class="enlace-aula" aria-label="${t.enlace}" readonly hidden>
      <img class="qr-aula" alt="${t.imagen}" hidden>
      <p>${t.invitar(MINUTOS)}</p>
      <div class="equipo-aula" aria-live="polite"></div>
      <p class="meta-aula"></p>
      <button class="seguir">${t.ir}</button>
      <div class="acciones-aula"><button>${t.senalar}</button><button></button></div>
    </div>
    <div role="status"></div>
    <button class="viajar-aula" hidden></button>
    <button class="seguir-aula">${t.volver}</button>`;
  const [cerrar, crear, entrar, copiar, qr, ir, avisar, salir, viajar, volver] = panel.querySelectorAll('button');
  const acceso = panel.querySelector('form')!;
  const input = panel.querySelector('input')!;
  const enlace = panel.querySelector<HTMLInputElement>('.enlace-aula')!;
  const imagen = panel.querySelector<HTMLImageElement>('.qr-aula')!;
  const grupo = panel.querySelector<HTMLElement>('.grupo-aula')!;
  const estado = panel.querySelector<HTMLElement>('[role=status]')!;
  const equipo = panel.querySelector<HTMLElement>('.equipo-aula')!;
  const aviso = document.createElement('div');
  aviso.className = 'aviso-aula';
  aviso.setAttribute('role', 'status');
  root.append(panel, aviso);
  let timer = 0, exteriorLibre = true, siguiente = 0;
  function decir(texto: string) {
    estado.textContent = texto;
    aviso.textContent = panel.open ? '' : texto;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { aviso.textContent = ''; }, 4300);
  }
  function estiloActual() {
    const estilo = atuendo(partida);
    const id = red.sala.personaje;
    if (id && id !== estilo.personaje) {
      if (estilo.personaje || !partida.atuendo) estilo.camisa = PERSONAJES[id].camisa;
      estilo.personaje = id;
    }
    return estilo;
  }
  const aspecto = () => paraPasear(partida, estiloActual());
  let pendiente: Atuendo | undefined;
  let ocupados: Personaje[] = [];
  function aplicar(estilo: Atuendo) {
    partida.atuendo = estilo;
    guardar();
    vestir(aspecto());
    compartir();
  }
  function elegir(estilo: Atuendo) {
    if (red.sala.conectando || pendiente) return;
    if (red.sala.numero && estilo.personaje && estilo.personaje !== red.sala.personaje) {
      pendiente = estilo;
      red.elegir(estilo.personaje);
    } else aplicar(estilo);
    pintar();
  }
  // Los navegadores pueden suspender los fotogramas de una pestaña en segundo plano.
  // Al entrar o cambiar de personaje, publicar el aspecto sin esperar al próximo paso.
  let visible = jugador.visible;
  function compartir() {
    const { x, z } = jugador.position;
    const a = jugador.rotation.y;
    red.enviar(visible ? { x, z, giro: Math.atan2(Math.sin(a), Math.cos(a)), ropa: aspecto() } : null);
  }
  const marcar = selectorPersonaje(panel.querySelector('.eleccion-viajero')!, id => {
    elegir({ ...atuendo(partida), personaje: id, camisa: PERSONAJES[id].camisa });
  });
  let plaza = 0, invitado = false;
  function pintar() {
    const { sala } = red;
    const dentro = !!sala.numero;
    root.classList.toggle('en-equipo', dentro);
    const invitacion = invitado && !dentro;
    panel.classList.toggle('invitacion', invitacion);
    panel.querySelector('strong')!.textContent = invitacion ? t.invitado : t.titulo;
    crear.hidden = invitacion;
    entrar.classList.toggle('seguir', invitacion);
    entrar.textContent = invitacion ? (sala.conectando ? estado.textContent : t.unirme) : t.entrar;
    volver.textContent = !dentro && sala.conectando ? t.cancelar : t.volver;
    ocupados = sala.grupo.flatMap(m => m.numero !== sala.numero && m.personaje ? [m.personaje] : []);
    marcar(aspecto().personaje, ocupados, !!pendiente || sala.conectando);
    if (plaza !== sala.numero) vestir(aspecto());
    plaza = sala.numero;
    acceso.hidden = dentro;
    viajar.hidden = true;
    grupo.hidden = !dentro;
    crear.disabled = entrar.disabled = input.disabled = sala.conectando;
    mando.textContent = dentro ? t.sala(sala.grupo.length, PLAZAS) : t.titulo;
    if (!dentro) {
      enlace.hidden = imagen.hidden = true;
      enlace.value = '';
      imagen.removeAttribute('src');
      qr.textContent = t.qr;
      qr.setAttribute('aria-expanded', 'false');
      return;
    }
    enlace.value = enlaceSala(location.href, pueblo, sala.codigo);
    equipo.textContent = nombres();
    panel.querySelector('.codigo-aula span')!.textContent = t.tu(t.jugadores[sala.personaje!]);
    panel.querySelector('.codigo-aula b')!.textContent = sala.codigo.slice(0, 4) + ' ' + sala.codigo.slice(4);
    panel.querySelector('.meta-aula')!.textContent = !exteriorLibre ? t.pausa : meta ? t.punto(meta.nombre) : '';
    ir.hidden = avisar.hidden = !meta;
    ir.disabled = !exteriorLibre;
    avisar.disabled = sala.conectando;
    salir.textContent = sala.numero === 1 ? t.cerrar : t.salir;
  }
  const nombres = () => red.sala.grupo.map(m => nombreEnSala(red.sala.grupo, m.numero)).join(' · ');
  const red = redAula(pueblo, centro, texto => {
    const { sala } = red;
    if (!sala.numero || sala.conectando || texto === t.elegido) pendiente = undefined;
    if (pendiente && pendiente.personaje === sala.personaje) {
      aplicar(pendiente);
      pendiente = undefined;
      decir('');
    }
    if (texto !== undefined) {
      decir(texto);
      if (sala.numero && !sala.conectando) compartir();
    }
    figuras.reunir(sala.grupo, sala.numero);
    if (texto !== undefined || equipo.textContent !== nombres()) pintar();
    if (reunidos(pueblo, sala.grupo) && sellarPostal(partida, pueblo)) {
      premiar();
      decir(t.logrado);
    }
  }, n => {
    if (meta) decir(t.mira(nombreEnSala(red.sala.grupo, n), meta.nombre));
  }, (destino, codigo) => {
    const lugar = PUEBLOS[destino].nombre;
    decir(t.otro(lugar));
    viajar.hidden = false;
    viajar.textContent = t.invitacion(lugar);
    viajar.onclick = () => irA('Puerto', { pueblo: destino, grupo: codigo });
    viajar.focus();
  });
  input.oninput = () => { viajar.hidden = true; };
  crear.onclick = () => red.conectar('', atuendo(partida).personaje);
  acceso.onsubmit = e => {
    e.preventDefault();
    const codigo = input.value.replace(/[ -]/g, '').toUpperCase();
    if (!CODIGO.test(codigo)) { decir(t.invalida); input.focus(); return; }
    red.conectar(codigo, atuendo(partida).personaje);
  };
  copiar.onclick = async () => {
    try {
      await navigator.clipboard.writeText(enlace.value);
      decir(t.copiado);
    } catch {
      enlace.hidden = false;
      enlace.select();
    }
  };
  qr.onclick = async () => {
    const url = enlace.value;
    if (imagen.hidden) {
      try {
        const { renderSVG } = await import('uqr');
        if (signal.aborted || url !== enlace.value) return;
        const svg = renderSVG(url, { border: 4, pixelSize: 6 });
        imagen.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      } catch { decir(t.sinQR); return; }
    }
    imagen.hidden = !imagen.hidden;
    qr.textContent = imagen.hidden ? t.qr : t.ocultar;
    qr.setAttribute('aria-expanded', String(!imagen.hidden));
    if (!imagen.hidden) imagen.scrollIntoView({ block: 'nearest' });
  };
  ir.onclick = () => {
    if (!exteriorLibre || !meta) return;
    panel.close();
    caminar(meta);
  };
  avisar.onclick = red.indicar;
  salir.onclick = () => { red.dejar(''); panel.close(); };
  volver.onclick = cerrar.onclick = () => panel.close();
  panel.onclose = () => {
    // El evento de cierre se entrega en diferido y puede pertenecer a la visita anterior.
    if (panel.open) return;
    if (!red.sala.numero && red.sala.conectando) red.dejar('');
    input.value = '';
    invitado = false;
  };
  signal.addEventListener('abort', () => {
    red.dejar();
    window.clearTimeout(timer);
    panel.remove();
    aviso.remove();
  }, { once: true });
  return {
    get plaza() { return red.sala.numero; },
    get ocupados() { return ocupados; },
    estiloActual, elegir,
    abrir(libre: boolean, codigo?: string) {
      exteriorLibre = libre;
      invitado = !!codigo;
      visible = jugador.visible && libre;
      aviso.textContent = '';
      if (!red.sala.conectando) estado.textContent = '';
      pintar();
      panel.showModal();
      input.value = codigo ?? '';
      if (codigo) entrar.focus();
      return panel;
    },
    actualizar(dt: number, tiempo: number, camara: T.Camera, ver: boolean, reducir: boolean, ancho: number, alto: number) {
      visible = ver;
      if (!red.sala.numero) return;
      if (tiempo >= siguiente) {
        siguiente = tiempo + .1;
        compartir();
      }
      figuras.animar(dt, tiempo, camara, ver, reducir, ancho, alto);
    },
  };
}

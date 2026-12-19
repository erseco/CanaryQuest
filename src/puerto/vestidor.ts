import * as T from 'three';
import { VIAJERO as t } from '../data/dialogos';
import { PUEBLOS } from '../data/pueblos';
import { atuendo, CAMISAS, paraPasear, PREMIOS, type Camisa } from '../sistemas/Viajero';
import type { Partida } from '../sistemas/SaveManager';
import type { Diorama } from './cargarJuego';
import { mostrarDiorama, ventanaDiorama } from './diorama';
import { persona } from './persona';
import { desmontarPiezas, tallerDePiezas } from './piezas';
import { prepararRopa } from './ropa';
import './vestidor.css';

export function abrirVestidor(root: HTMLElement, partida: Partida, guardar: () => void): Diorama {
  const estilo = atuendo(partida);
  const n = partida.visitas?.length ?? 0;
  const cumbre = partida.pueblo === 'teide';
  const panel = document.createElement('dialog');
  panel.className = 'diorama vestidor';
  panel.setAttribute('aria-labelledby', 'titulo-vestidor');
  panel.innerHTML = `<header>
      <div><small>${t.viajes(n, Object.keys(PUEBLOS).length)}</small><h2 id="titulo-vestidor">${t.titulo}</h2></div>
      <button class="volver">${t.volver}</button>
    </header>
    <div class="probador"><div></div><button class="giro">↻ ${t.girar}</button></div>
    <section>
      <strong>${t.camisa} · <span aria-live="polite"></span></strong>
      <div class="camisas"></div>
      <strong>${t.complementos}</strong>
      <div class="prendas"></div>
      <button class="compania"></button>
      ${cumbre ? `<p>${t.enCumbre}</p>` : ''}
      <button class="principal">${t.guardar}</button>
    </section>`;
  const escena = new T.Scene();
  escena.background = new T.Color('#88c8cd');
  const luz = new T.DirectionalLight('#fff0c8', 2.25);
  luz.position.set(-3, 5, 4);
  const perfil = new T.DirectionalLight('#fee39e', 2.35);
  perfil.position.set(1, 2, -3);
  const modelo = persona(0, 0, false);
  modelo.rotation.y = -0.29;
  const vestir = prepararRopa(modelo);
  escena.add(new T.HemisphereLight('#fff9ec', '#dda379', 1.65), luz, perfil, modelo);
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
  camara.position.set(0, 2.27, 6);
  camara.lookAt(0, 0.84, 0);
  const { pieza, reunir, bola } = tallerDePiezas();
  const peana = new T.CylinderGeometry(0.5, 0.5, 1, 40);
  pieza('#955933', 0, -0.126, 0, 1.54, 0.186, 1.54, peana);
  pieza('#ffbc5c', 0, -0.067, 0, 1.57, 0.045, 1.57, peana);
  pieza('#f9daa3', 0, -0.024, 0, 1.52, 0.048, 1.52, peana);
  pieza('#be8959', 0, 0.001, -0.03, 0.89, 0.004, 0.62, peana);
  // Mar, islotes y nubes detrás de la peana.
  pieza('#247f91', 0, -0.81, 0, 60, 0.2, 14.8);
  for (let i = -7; i <= 7; i++) {
    pieza(i % 2 ? '#829a89' : '#669382', i * 1.72, -0.97, -6.8 + Math.cos(i), 4, 1.2 + Math.sin(i * 5), 2, bola);
    if (i !== 0) {
      const x = i * 1.53, y = 0.42 + 0.24 * Math.cos(i * 7);
      pieza('#fff1d2', x, y, -5.8, 1.54, 0.24, 0.43, bola);
      pieza('#fff5d5', x - 0.13, y + 0.07, -5.75, 0.65, 0.31, 0.45, bola);
    }
    for (let j = 0; j < 5; j++) {
      pieza('#8ed5cd', i * 1.45 + Math.sin(j * 7 + i), -0.708, -4.5 + j * 1.25, 0.36 + j * 0.09, 0.008, 0.04);
    }
  }
  const fondo = new T.Group();
  reunir(fondo, false);
  escena.add(fondo);

  const camisas = panel.querySelector('.camisas')!;
  const prendas = panel.querySelector('.prendas')!;
  function actualizar() {
    const puesto = paraPasear(partida, estilo);
    vestir(puesto);
    panel.querySelector('strong span')!.textContent = t.colores[estilo.camisa];
    for (const b of camisas.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.value === estilo.camisa));
    for (const b of prendas.querySelectorAll('button')) b.setAttribute('aria-pressed', String(!!puesto[b.value as keyof typeof puesto]));
  }
  for (const color of Object.keys(CAMISAS) as Camisa[]) {
    const b = document.createElement('button');
    b.value = color;
    b.setAttribute('aria-label', t.colores[color]);
    b.style.setProperty('--color', CAMISAS[color]);
    b.onclick = () => {
      estilo.camisa = color;
      if (!cumbre) delete estilo.abrigo;
      actualizar();
    };
    camisas.append(b);
  }
  for (const id of ['gafas', 'sombrero', 'abrigo', 'gorro'] as const) {
    const b = document.createElement('button');
    b.value = id;
    b.textContent = t[id];
    const falta = id === 'gafas' || id === 'sombrero' ? n < PREMIOS[id]
      : (partida.mapaTeide ?? 0) < (id === 'abrigo' ? 1 : 2);
    b.disabled = falta || (cumbre && id !== 'gafas');
    if (falta) {
      const pista = document.createElement('small');
      pista.textContent = id === 'gafas' || id === 'sombrero' ? t.descubre(PREMIOS[id]) : t.subida;
      b.append(pista);
    }
    b.onclick = () => {
      estilo[id] = !estilo[id];
      if (id === 'sombrero') delete estilo.gorro;
      if (id === 'gorro') estilo.sombrero = false;
      actualizar();
    };
    prendas.append(b);
  }
  actualizar();
  const compania = panel.querySelector<HTMLButtonElement>('.compania')!;
  let chispa = partida.chispa;
  compania.disabled = chispa === undefined;
  compania.textContent = chispa === undefined ? t.pistaPerro : t.chispa;
  if (chispa !== undefined) compania.setAttribute('aria-pressed', String(chispa));
  compania.onclick = () => {
    chispa = !chispa;
    compania.setAttribute('aria-pressed', String(chispa));
  };
  const zona = panel.querySelector<HTMLElement>('.probador div')!;
  const volver = panel.querySelector<HTMLButtonElement>('.volver')!;
  const quitar = mostrarDiorama(root, panel, volver);
  function cerrar() {
    if (!panel.open) return;
    quitar();
    desmontarPiezas(escena);
  }
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  volver.onclick = cerrar;
  panel.querySelector<HTMLButtonElement>('.principal')!.onclick = () => {
    partida.atuendo = estilo;
    if (chispa !== undefined) partida.chispa = chispa;
    guardar();
    cerrar();
  };
  let giro = modelo.rotation.y, origen = 0;
  panel.querySelector<HTMLButtonElement>('.giro')!.onclick = () => { giro += Math.PI / 2; };
  zona.onpointerdown = e => {
    origen = e.clientX;
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointermove = e => {
    if (!zona.hasPointerCapture(e.pointerId)) return;
    giro += (e.clientX - origen) * 0.022;
    origen = e.clientX;
  };
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  let tiempo = 0;
  return {
    panel, cerrar,
    actualizar(dt, renderer, w, h) {
      tiempo += dt;
      const r = ventanaDiorama(zona, w, h);
      const escala = Math.min(r.h / 2.18, r.w / 1.8);
      camara.left = -r.x / escala;
      camara.right = (w - r.x) / escala;
      camara.top = r.y / escala;
      camara.bottom = (r.y - h) / escala;
      camara.updateProjectionMatrix();
      modelo.rotation.y = reducir.matches ? giro : T.MathUtils.damp(modelo.rotation.y, giro, 13, dt);
      modelo.caminar(0, 0, 0, reducir.matches ? 0 : tiempo);
      renderer.render(escena, camara);
    },
  };
}

import * as T from 'three';
import { AULA, VIAJERO as t } from '../data/dialogos';
import { PUEBLOS } from '../data/pueblos';
import { atuendo, CAMISAS, PERSONAJES, paraPasear, PREMIOS, type Camisa } from '../sistemas/Viajero';
import type { Partida } from '../sistemas/SaveManager';
import type { Diorama } from './cargarJuego';
import { mostrarDiorama, ventanaDiorama } from './diorama';
import { persona } from './persona';
import { desmontarPiezas, tallerDePiezas } from './piezas';
import { ASPECTOS, aspectoCan } from '../sistemas/Chispa';
import { CHAPA } from '../sistemas/ParejasSantaAna';
import { probarChapa } from './chispa';
import { crearGatito } from './sitios/gatito';
import { prepararRopa } from './ropa';
import './diorama.css';
import type { prepararAula } from './aula/sala';
import { selectorPersonaje } from './personajes';
import './vestidor.css';

/** En el mapa no está cargada la maqueta del paseo. El lienzo solo vive mientras te pruebas la ropa. */
export function vestidorMapa(root: HTMLElement, partida: Partida, guardar: () => void, signal: AbortSignal) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  root.append(renderer.domElement);
  const probador = abrirVestidor(root, partida, guardar);
  let anterior = performance.now(), ancho = 0, alto = 0;
  renderer.setAnimationLoop(t => {
    if (ancho !== root.clientWidth || alto !== root.clientHeight) {
      ancho = root.clientWidth;
      alto = root.clientHeight;
      renderer.setSize(ancho, alto, false);
    }
    probador.actualizar(Math.min(0.1, Math.max(0, t - anterior) / 1000), renderer, ancho, alto);
    anterior = t;
  });
  signal.addEventListener('abort', probador.cerrar, { once: true });
  probador.panel.addEventListener('close', () => {
    signal.removeEventListener('abort', probador.cerrar);
    renderer.setAnimationLoop(null);
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }, { once: true });
}

export function abrirVestidor(root: HTMLElement, partida: Partida, guardar: () => void, aula?: ReturnType<typeof prepararAula>): Diorama {
  const estilo = aula?.estiloActual() ?? atuendo(partida);
  let ocupados = aula?.ocupados;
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
      <div class="ajustes">
      <div class="eleccion-viajero"><strong>${AULA.personaje}</strong></div>
      <strong>${t.camisa} · <span aria-live="polite"></span></strong>
      <div class="camisas"></div>
      <strong>${t.complementos}</strong>
      <div class="prendas"></div>
      <div class="mascotas">
        <button class="compania" value="chispa"></button>
        <button class="compania" value="bizcocho"></button>
      </div>
      <div class="collar" hidden></div>
      ${cumbre ? `<p>${t.enCumbre}</p>` : ''}
      </div>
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
  camara.position.set(0, 2.145, 6);
  camara.lookAt(0, 0.715, 0);
  const { pieza, reunir, bola } = tallerDePiezas();
  const peana = new T.CylinderGeometry(0.5, 0.5, 1, 40);
  pieza('#955933', 0, -0.126, 0, 1.54, 0.186, 1.54, peana);
  pieza('#ffbc5c', 0, -0.067, 0, 1.57, 0.045, 1.57, peana);
  pieza('#f9daa3', 0, -0.024, 0, 1.52, 0.048, 1.52, peana);
  const plataforma = new T.Group();
  reunir(plataforma, false);
  escena.add(plataforma);
  // Mar, islotes y nubes detrás de la peana.
  pieza('#247f91', 0, -0.81, 0, 60, 0.2, 14.8);
  for (let i = -7; i <= 7; i++) {
    pieza(i % 2 ? '#829a89' : '#669382', i * 1.72, -0.97, -6.8 + Math.cos(i), 4, 1.2 + Math.sin(i * 5), 2, bola);
    if (i !== 0) {
      const x = i * 1.53,
        y = 0.42 + 0.24 * Math.cos(i * 7);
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
  const marcar = selectorPersonaje(panel.querySelector('.eleccion-viajero')!, id => {
    estilo.personaje = id;
    estilo.camisa = PERSONAJES[id].camisa;
    actualizar();
  });
  function actualizar() {
    marcar(estilo.personaje ?? 'airam', ocupados);
    const puesto = paraPasear(partida, estilo);
    vestir(puesto);
    panel.querySelector('strong span')!.textContent = t.colores[estilo.camisa];
    for (const b of camisas.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.value === estilo.camisa));
    for (const b of prendas.querySelectorAll('button'))
      b.setAttribute('aria-pressed', String(!!puesto[b.value as keyof typeof puesto]));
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
    const falta =
      id === 'gafas' || id === 'sombrero' ? n < PREMIOS[id] : (partida.mapaTeide ?? 0) < (id === 'abrigo' ? 1 : 2);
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
  const [compania, felino] = panel.querySelectorAll<HTMLButtonElement>('.compania');
  let chispa = partida.chispa;
  let bizcocho = partida.bizcocho;
  const michi = bizcocho === undefined ? undefined : crearGatito();
  const perro = probarChapa();
  escena.add(perro.grupo);
  perro.grupo.position.set(0.56, 0.012, 0.135);
  perro.grupo.scale.setScalar(0.927);
  const conChapa = partida.inventario.includes(CHAPA);
  const collar = panel.querySelector<HTMLElement>('.collar')!;
  let aspecto = aspectoCan(partida);
  const sombra = new T.Mesh(
    new T.CircleGeometry(0.331, 20).rotateX(-Math.PI * 0.5),
    new T.MeshBasicMaterial({ color: '#bb8756' }),
  );
  sombra.position.set(0.562, 0.006, 0.134);
  const apoyo = sombra.clone();
  apoyo.scale.set(1.34, 1, 0.913);
  apoyo.position.set(0, 0.006, -0.03);
  escena.add(sombra, apoyo);
  const sombraGato = sombra.clone();
  if (michi) escena.add(michi.gato, sombraGato);
  function probar() {
    sombra.visible = perro.grupo.visible = !!chispa;
    if (chispa) perro.poner(aspecto);
    if (michi) {
      sombraGato.visible = michi.gato.visible = !!bizcocho;
      michi.gato.position.set(chispa ? -0.845 : 0.56, 0.012, 0.135);
      sombraGato.position.x = michi.gato.position.x;
      felino.setAttribute('aria-pressed', String(bizcocho));
    }
    perro.grupo.position.x = sombra.position.x = chispa && bizcocho ? 0.845 : 0.56;
    plataforma.scale.x = chispa && bizcocho ? 1.89 : chispa || bizcocho ? 1.586 : 1;
    modelo.position.x = apoyo.position.x = !!chispa !== !!bizcocho ? -0.456 : 0;
    collar.hidden = !chispa;
    if (chispa !== undefined) compania.setAttribute('aria-pressed', String(chispa));
    for (const b of collar.querySelectorAll('button')) b.setAttribute('aria-pressed', String(aspecto === b.value));
  }
  if (conChapa) {
    const leyenda = document.createElement('strong');
    leyenda.textContent = t.cara;
    collar.setAttribute('role', 'group');
    collar.setAttribute('aria-label', t.cara);
    collar.append(leyenda);
    for (const a of ASPECTOS) {
      const b = document.createElement('button');
      b.value = a;
      b.textContent = t.aspecto[a];
      b.onclick = () => {
        aspecto = a;
        probar();
      };
      collar.append(b);
    }
  } else {
    const aviso = document.createElement('small');
    aviso.textContent = t.pistaChapa;
    collar.append(aviso);
  }
  compania.disabled = chispa === undefined;
  compania.textContent = chispa === undefined ? t.pistaPerro : t.chispa;
  felino.disabled = bizcocho === undefined;
  felino.textContent = michi ? t.bizcocho : partida.misiones.bizcocho?.estado === 'completada' ? t.cesta : t.pistaGato;
  felino.onclick = () => {
    bizcocho = !bizcocho;
    probar();
  };
  probar();
  compania.onclick = () => {
    chispa = !chispa;
    probar();
  };
  const zona = panel.querySelector<HTMLElement>('.probador div')!;
  const volver = panel.querySelector<HTMLButtonElement>('.volver')!;
  const quitar = mostrarDiorama(root, panel, volver);
  function cerrar() {
    if (!panel.open) return;
    quitar();
    desmontarPiezas(escena);
  }
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  volver.onclick = cerrar;
  panel.querySelector<HTMLButtonElement>('.principal')!.onclick = () => {
    if (aula?.plaza) aula.elegir(estilo);
    else partida.atuendo = estilo;
    if (chispa !== undefined) partida.chispa = chispa;
    if (bizcocho !== undefined) partida.bizcocho = bizcocho;
    if (aspecto === 'playa') delete partida.chapa;
    else partida.chapa = aspecto;
    guardar();
    cerrar();
  };
  let giro = modelo.rotation.y,
    origen = 0;
  panel.querySelector<HTMLButtonElement>('.giro')!.onclick = () => {
    giro += Math.PI / 2;
  };
  zona.onpointerdown = e => {
    origen = e.clientX;
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointermove = e => {
    if (!zona.hasPointerCapture(e.pointerId)) return;
    giro += (e.clientX - origen) * 0.022;
    origen = e.clientX;
  };
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
  let tiempo = 0;
  return {
    panel,
    cerrar,
    actualizar(dt, renderer, w, h) {
      if (ocupados !== aula?.ocupados) {
        ocupados = aula?.ocupados;
        marcar(estilo.personaje, ocupados);
      }
      tiempo += dt;
      const r = ventanaDiorama(zona, w, h);
      const escala = Math.min(r.h / 2.24, r.w / (chispa && bizcocho ? 3.12 : chispa || bizcocho ? 2.585 : 1.8));
      camara.left = -r.x / escala;
      camara.right = (w - r.x) / escala;
      camara.top = r.y / escala;
      camara.bottom = (r.y - h) / escala;
      camara.updateProjectionMatrix();
      modelo.rotation.y = reducir.matches ? giro : T.MathUtils.damp(modelo.rotation.y, giro, 13, dt);
      modelo.caminar(0, 0, 0, reducir.matches ? 0 : tiempo);
      if (chispa) {
        perro.grupo.rotation.y = modelo.rotation.y - 0.139;
        perro.animar(reducir.matches ? 0 : tiempo, 0, 0);
      }
      if (michi && bizcocho) {
        michi.gato.rotation.y = modelo.rotation.y + (chispa ? 0.58 : -0.14);
        michi.animar(dt, tiempo, 0, 0, false, false, reducir.matches);
      }
      renderer.render(escena, camara);
    },
  };
}

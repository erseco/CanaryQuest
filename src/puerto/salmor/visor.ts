import type { WebGLRenderer } from 'three';
import { RAFAGAS as d } from '../../data/dialogos';
import { FOTOS_POR_AVE, RADIO, Rafagas } from '../../sistemas/Rafagas';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { camaraDeSalmor, lado, type Costa } from './camara';
import { obturador } from './obturador';
import './visor.css';

/** Las fotos se revelan de tres en tres. Cada toma se guarda en el
 * momento de apretar el disparador, aunque se cierre el visor a mitad. */
export function abrirVisor(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  costa: Costa | undefined,
  guardadas: number[],
  guardar: (fotos: number[]) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama rafagas';
  panel.setAttribute('aria-label', d.titulo);
  panel.setAttribute('aria-describedby', 'pie-salmor');
  panel.innerHTML = `<header>
   <div><small aria-live="polite"></small><h2 aria-live="polite"></h2></div>
   <div class="tira" aria-hidden="true"><i></i><i></i><i></i></div>
   <button class="salir" aria-label="${d.salir}" aria-keyshortcuts="Escape">${d.volver}</button>
 </header>
 <div class="objetivo" aria-hidden="true">
   <div class="marco"></div><div class="mira"></div><div class="guia"></div>
 </div>
 <footer>
   <p role="status" id="pie-salmor"></p>
   <div class="mandos disparo">
     <button class="pausa" aria-keyshortcuts="P"></button>
     <button class="principal foto" aria-keyshortcuts="E Space">${d.foto}</button>
     <button class="asistir" aria-keyshortcuts="H"></button>
   </div>
   <div class="mandos carrete" hidden>
     <button class="anterior" aria-label="${d.atras}" aria-keyshortcuts="ArrowLeft">←</button>
     <button class="animar" aria-keyshortcuts="V"></button>
     <button class="siguiente" aria-label="${d.delante}" aria-keyshortcuts="ArrowRight">→</button>
     <button class="girar" aria-keyshortcuts="G"></button>
     <button class="principal avanzar" aria-keyshortcuts="E"></button>
   </div>
   <small></small>
 </footer>`;
  const [salir, pausa, foto, ayuda, anterior, animar, siguiente, girar, avanzar] = panel.querySelectorAll('button');
  const [contador, teclas] = panel.querySelectorAll('small');
  const nombre = panel.querySelector('h2')!,
    pie = panel.querySelector('p')!;
  const zona = panel.querySelector<HTMLElement>('.objetivo')!,
    mira = panel.querySelector<HTMLElement>('.mira')!,
    guia = panel.querySelector<HTMLElement>('.guia')!;
  const huecos = panel.querySelectorAll('i');
  const [disparo, carrete] = panel.querySelectorAll<HTMLElement>('.mandos');
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const j = new Rafagas(guardadas, reducido.matches);
  const modelo = camaraDeSalmor(costa),
    clic = obturador(salida);
  const abierto = () => panel.open && !control.signal.aborted;
  const pulsadas = new Set<string>();
  let detalle = !!libro,
    repitiendo = false,
    medir = true,
    sucio = true,
    ancho = 0,
    alto = 0,
    reloj = 0,
    marca = '',
    aviso = '';
  let instante: number | undefined;
  let marco = { x: 0, y: 0, w: 1, h: 1 };
  let dedo: { id: number; x: number; y: number; tomadas: number } | undefined;
  function soltar() {
    dedo = undefined;
    pulsadas.clear();
  }
  function cerrar() {
    if (control.signal.aborted) return;
    control.abort();
    soltar();
    clic.callar();
    libro?.classList.remove('cubierto');
    volver();
    modelo.cerrar();
    if (origen.isConnected) origen.focus({ preventScroll: true });
  }
  function mostrar() {
    sucio = true;
    const viendo = j.viendo >= 0;
    const id = [j.fotos.length, j.viendo, detalle, j.quieto, j.ayuda, instante !== undefined, aviso, repitiendo].join('/');
    if (id === marca) return;
    marca = id;
    medir = true;
    const ave = d.especies[j.ave];
    const indice = j.fotos.length % FOTOS_POR_AVE;
    if (nombre.textContent !== ave.nombre) nombre.textContent = ave.nombre;
    contador.textContent = viendo ? d.hoja(j.viendo + 1, j.fotos.length) : d.serie(j.indice + 1) + ' · ' + d.cuenta(indice);
    huecos.forEach((f, i) => {
      f.classList.toggle('lleno', viendo || i < indice);
      f.classList.toggle('actual', viendo && j.viendo % FOTOS_POR_AVE === i);
    });
    disparo.hidden = viendo;
    carrete.hidden = !viendo;
    panel.classList.toggle('album', viendo);
    panel.classList.toggle('cerca', detalle);
    panel.classList.toggle('con-guia', j.ayuda);
    teclas.textContent = viendo ? d.teclaVer : d.tecla;
    if (viendo) {
      girar.hidden = !!libro;
      girar.textContent = detalle ? d.volverFoto : d.detalle;
      girar.setAttribute('aria-pressed', String(detalle));
      animar.textContent = instante === undefined ? d.mostrar : d.parar;
      animar.setAttribute('aria-pressed', String(instante !== undefined));
      avanzar.hidden = !!libro;
      avanzar.textContent = j.lleno ? d.repetir : d.jugar;
      avanzar.title = j.lleno ? d.repetirAyuda : d.jugar;
      pie.textContent = (j.lleno && !libro ? d.premio + ' ' : '') + (detalle ? ave.rasgo : ave.pista);
    } else {
      pausa.textContent = j.quieto ? d.volar : d.pausa;
      pausa.setAttribute('aria-pressed', String(j.quieto));
      ayuda.textContent = j.ayuda ? d.seguirSolo : d.guiar;
      ayuda.setAttribute('aria-pressed', String(j.ayuda));
      pie.textContent =
        aviso || (j.ayuda ? d.ayuda : j.quieto ? d.fija : repitiendo && !j.fotos.length ? d.repite : indice ? d.toma : d.foco);
    }
  }
  function actualizarMira() {
    const k = lado(marco);
    const centro = (n: HTMLElement, x: number, y: number) => {
      n.style.transform = `translate(-50%, -50%) translate(${x * k}px, ${y * k}px)`;
    };
    const r = RADIO * 2 * k;
    mira.style.width = mira.style.height = r + 'px';
    centro(mira, j.x, j.y);
    if (j.ayuda) {
      const p = j.blanco;
      centro(guia, p.u, p.v);
    }
    foto.classList.toggle('lista', j.dentro && j.lista);
    mira.classList.toggle('enfocada', j.dentro);
    mira.classList.toggle('lista', j.dentro && j.lista);
  }
  function detener() {
    if (!abierto()) return;
    soltar();
    instante = undefined;
    if (j.viendo < 0) j.detener();
    aviso = '';
    mostrar();
  }

  function disparar(auto = false) {
    if (!abierto() || j.viendo >= 0) return;
    if (auto && (!j.dentro || !j.lista)) return;
    const toma = j.disparar();
    if (toma === 'serie' || toma === 'foto') {
      guardar([...j.fotos]);
      clic.sonar((j.fotos.length - 1) % FOTOS_POR_AVE);
      aviso = '';
      if (toma === 'serie') {
        soltar();
        detalle = false;
        mostrar();
        animar.focus({ preventScroll: true });
        return;
      }
    } else aviso = toma === 'mover' ? d.mover : toma === 'seguir' ? d.espera : d.fuera;
    mostrar();
  }
  function seguir() {
    if (!abierto() || j.viendo < 0 || libro) return;
    soltar();
    instante = undefined;
    aviso = '';
    repitiendo = j.lleno || repitiendo;
    j.continuar();
    detalle = false;
    mostrar();
    foto.focus({ preventScroll: true });
  }
  function cambiarPausa(guia: boolean) {
    if (!abierto() || j.viendo >= 0) return;
    soltar();
    aviso = '';
    if (guia) j.guiar();
    else j.alternar();
    mostrar();
  }
  function pasar(n: number) {
    if (!abierto() || j.viendo < 0) return;
    instante = undefined;
    j.ver(n);
    mostrar();
  }
  function acercar() {
    if (!abierto() || j.viendo < 0 || libro) return;
    detalle = !detalle;
    mostrar();
  }
  function reproducir() {
    if (!abierto() || j.viendo < 0) return;
    if (instante === undefined) {
      j.viendo = j.indice * FOTOS_POR_AVE;
      instante = j.fotos[j.viendo];
      reloj = 0;
    } else instante = undefined;
    mostrar();
  }
  function animacion(dt: number) {
    if (instante === undefined) return;
    reloj += dt;
    const a = j.fotos[j.viendo],
      b = j.fotos[j.viendo + 1];
    const intervalo = Math.min(3, Math.max(1.63, (b - a) * 1.13));
    // Tras una espera larga, mostrar la salida y la entrada del
    // siguiente plano sin acelerar en exceso el batido de las alas.
    const u = reloj / intervalo;
    instante = b - a > 3.183 ? (u < 0.5 ? a + u * 1.68 : b - (1 - u) * 1.68) : a + u * (b - a);
    if (u >= 1) {
      j.viendo++;
      reloj = 0;
      instante = (j.viendo + 1) % FOTOS_POR_AVE === 0 ? undefined : b;
      mostrar();
    }
    sucio = true;
  }
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  pausa.onclick = () => cambiarPausa(false);
  foto.onclick = () => disparar();
  ayuda.onclick = () => cambiarPausa(true);
  anterior.onclick = () => pasar(-1);
  siguiente.onclick = () => pasar(1);
  animar.onclick = reproducir;
  girar.onclick = acercar;
  avanzar.onclick = seguir;
  function apuntar(e: PointerEvent) {
    const k = lado(marco);
    j.apuntar((e.clientX - marco.x) / k, (e.clientY - marco.y) / k);
    sucio = true;
  }
  zona.onpointerdown = e => {
    if (!abierto() || dedo || e.button !== 0 || !ancho) return;
    e.preventDefault();
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, tomadas: j.fotos.length };
    zona.setPointerCapture(e.pointerId);
    if (j.viendo < 0) {
      apuntar(e);
      disparar();
    } else if (!detalle) {
      dedo = undefined;
      acercar();
    }
  };
  zona.onpointermove = e => {
    if (!abierto() || !dedo || dedo.id !== e.pointerId) return;
    if (j.viendo < 0) {
      apuntar(e);
      if (!j.quieto) disparar(true);
    } else if (detalle) {
      const u = 4.16 / lado(marco);
      modelo.girar((dedo.x - e.clientX) * u, (e.clientY - dedo.y) * u);
      dedo.x = e.clientX;
      dedo.y = e.clientY;
      sucio = true;
    }
  };
  zona.onpointerup = e => {
    if (!dedo || dedo.id !== e.pointerId) return;
    if (j.quieto && j.viendo < 0 && j.fotos.length === dedo.tomadas && Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) > 5) {
      apuntar(e);
      disparar(true);
    }
    dedo = undefined;
  };
  zona.onlostpointercapture = zona.onpointercancel = e => {
    if (dedo?.id === e.pointerId) dedo = undefined;
  };
  function tecla(k: string) {
    if (k === 'Escape') {
      cerrar();
      return;
    }
    if (j.viendo >= 0) {
      if (k === 'ArrowRight') pasar(1);
      else if (k === 'ArrowLeft') pasar(-1);
      else if (k === 'KeyE' && !libro) seguir();
      else if (k === 'KeyG') acercar();
      else if (k === 'KeyV' || k === 'Space' || k === 'KeyE') reproducir();
      else if (detalle && ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown'].includes(k)) pulsadas.add(k);
      else return false;
      return;
    }
    if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(k)) pulsadas.add(k);
    else if (k === 'KeyP') cambiarPausa(false);
    else if (k === 'KeyH') cambiarPausa(true);
    else if (k === 'KeyE' || k === 'Space') {
      pulsadas.add(k);
      disparar();
    } else return false;
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
      if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return;
      if (tecla(e.code) !== false) e.preventDefault();
    },
    opts,
  );
  window.addEventListener('keyup', e => pulsadas.delete(e.code), opts);
  window.addEventListener(
    'resize',
    () => {
      soltar();
      medir = true;
    },
    opts,
  );
  window.addEventListener('blur', detener, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) detener();
    },
    opts,
  );
  reducido.addEventListener('change', detener, opts);
  puerto.querySelector('canvas')?.addEventListener(
    'webglcontextrestored',
    () => {
      sucio = true;
    },
    opts,
  );
  const observador =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          medir = true;
        });
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  const usar = (k: string, a: string) => Number(pulsadas.has(k) || pulsadas.has(a));
  mostrar();
  const volver = mostrarDiorama(puerto, panel, libro || j.viendo >= 0 ? animar : foto);
  libro?.classList.add('cubierto');
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto() || document.hidden) return;
      const dx = usar('KeyD', 'ArrowRight') - usar('KeyA', 'ArrowLeft');
      const dy = usar('KeyS', 'ArrowDown') - usar('KeyW', 'ArrowUp');
      if (j.viendo < 0) {
        if (!j.quieto) {
          j.avanzar(dt);
          sucio = true;
        }
        if (dx || dy) {
          j.mover(dx, dy, Math.min(dt, 0.097));
          sucio = true;
        }
        if (!j.quieto && (dedo || pulsadas.has('KeyE') || pulsadas.has('Space'))) disparar(true);
        if ((aviso === d.espera && j.lista) || (aviso === d.fuera && j.dentro)) {
          aviso = '';
          mostrar();
        }
      } else {
        if (detalle && (dx || dy)) {
          modelo.girar(dx * dt * 2.824, dy * dt * 2.176);
          sucio = true;
        }
        animacion(dt);
      }
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        marco = ventanaDiorama(zona, ancho, alto);
        medir = false;
        sucio = true;
      }
      if (!sucio) return;
      if (j.viendo < 0) actualizarMira();
      const { vista, camara } = modelo.dibujar(j, marco, ancho, alto, detalle, instante);
      renderer.render(vista, camara);
      sucio = false;
    },
  };
}

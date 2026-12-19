import type * as T from 'three';
import { A_PUNTO, Budare, PASADA, SECTORES, QUESO, AGUACATE, type TurnoArepas } from '../../sistemas/Arepas';
import { MIREYA as t } from '../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { coccion, type Ruido } from './coccion';
import { escenaBudare, type Gesto } from './escena';
import './juego.css';

export function abrirBudare(
  puerto: HTMLElement,
  guardado: TurnoArepas | undefined,
  conReceta: boolean,
  guardar: (estado: TurnoArepas) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama budare';
  panel.setAttribute('aria-labelledby', 'titulo-budare');
  panel.setAttribute('aria-describedby', 'pedido-budare ayuda-budare');
  panel.innerHTML = `<header>
  <div><h2 id="titulo-budare">${t.titulo}</h2><strong id="pedido-budare" aria-live="polite"></strong></div>
  <div><button class="pausa" aria-keyshortcuts="P"></button><button class="salir">${t.salida}</button></div>
 </header>
 <div class="tabla" aria-hidden="true"></div>
 <footer><p id="ayuda-budare" role="status"></p><div class="mandos">
 <button class="calma" aria-keyshortcuts="H">${t.calma}</button>
 <button class="queso" aria-keyshortcuts="1">${t.queso}</button>
 <button class="aguacate" aria-keyshortcuts="2">${t.aguacate}</button>
 <button class="principal" aria-keyshortcuts="E"></button>
 </div><small>${t.guia}</small></footer>`;
  const [pausa, salir, calma, queso, aguacate, principal] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.tabla')!,
    pedido = panel.querySelector('strong')!,
    mensaje = panel.querySelector('p')!;
  const control = new AbortController(),
    opts = { signal: control.signal },
    reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenaBudare();
  let juego = new Budare(guardado),
    parado = juego.fase === 'asar';
  function nueva() {
    const libre = juego.turno.sinPrisa;
    juego = new Budare();
    juego.turno.sinPrisa = libre;
    parado = false;
  }
  if (!guardado) juego.turno.sinPrisa = reducido.matches;
  if (juego.fase === 'fin') nueva();
  let marco = { x: 0, y: 0, w: 0, h: 0 },
    w = 0,
    h = 0,
    medir = true,
    pintar = true,
    cuenta = 0;
  let callar: (() => void) | undefined;
  let dedo: { id: number; x: number; y: number; fase: string; ingrediente: number; arrastra: boolean } | undefined;
  let premio = false;
  const abierto = () => panel.open && !control.signal.aborted;
  const libre = () => abierto() && !modelo.moviendo && !parado;
  function sonar(tipo: Ruido, i = 0) {
    callar?.();
    callar = coccion(salida?.(), tipo, i);
  }
  function soltar() {
    dedo = undefined;
    modelo.soltar();
    pintar = true;
  }
  function callarse() {
    callar?.();
    callar = undefined;
    soltar();
  }
  function cerrar() {
    if (!abierto()) return;
    if (juego.fase === 'asar') guardar(juego.guardar());
    callarse();
    control.abort();
    volver();
    modelo.destruir();
  }
  function cambiarPausa(forzar = false) {
    if (!abierto() || juego.fase !== 'asar') return;
    callarse();
    parado = forzar || !parado;
    if (parado) guardar(juego.guardar());
    mostrar();
  }
  function parar() {
    callarse();
    if (juego.fase === 'asar' && !parado) cambiarPausa(true);
  }
  function alternar() {
    if (!abierto() || juego.fase === 'fin') return;
    soltar();
    juego.turno.sinPrisa = !juego.turno.sinPrisa;
    guardar(juego.guardar());
    mostrar();
  }
  function etapa() {
    const n = juego.cociendo;
    return n >= 1.457 ? 3 : n >= A_PUNTO ? 2 : n >= 0.733 ? 1 : 0;
  }
  function aviso() {
    if (parado) return t.parada;
    switch (juego.fase) {
      case 'masa': {
        let n = 0;
        for (let i = 0; i < SECTORES; i++) if (!(juego.turno.borde & (1 << i))) n++;
        return n === SECTORES ? t.masa : t.bordes(n);
      }
      case 'redonda':
        return t.redonda;
      case 'asar':
        if (juego.doradas) return etapa() === 3 && !juego.turno.sinPrisa ? t.sacala : t.ahora;
        if (juego.cociendo >= A_PUNTO) return etapa() === 3 && !juego.turno.sinPrisa ? t.aviso : t.lista;
        if (juego.turno.sinPrisa) return t.tranquila;
        if (etapa() === 1) return t.casi;
        return juego.turno.calor.some(x => x >= A_PUNTO) ? t.espera2 : t.espera;
      case 'pasada':
        return t.pasada;
      case 'rellenar':
        return t.faltan[juego.falta];
      case 'servir':
        return juego.parejas ? t.pareja : t.hecha;
      case 'fin':
        return t.resumen(juego.turno.parejas) + (premio ? ' ' + t.premio : '');
    }
  }
  function mostrar(error = '') {
    const f = juego.fase,
      anterior = document.activeElement,
      rellenar = f === 'rellenar',
      fin = f === 'fin';
    const dorar = juego.turno.sinPrisa && juego.cociendo < A_PUNTO;
    const accion = {
      masa: t.palmear,
      redonda: t.plancha,
      asar: juego.doradas ? t.sacar : dorar ? t.dorar : t.vuelta,
      pasada: t.repetir,
      rellenar: '',
      servir: t.servir,
      fin: t.nueva,
    };
    const titulo = fin ? t.fin : t.pedido(juego.turno.pedido);
    if (pedido.textContent !== titulo) pedido.textContent = titulo;
    const texto = error || aviso();
    if (mensaje.textContent !== texto) mensaje.textContent = texto;
    panel.classList.toggle(
      'corregir',
      !!error || f === 'pasada' || (f === 'asar' && !parado && !juego.turno.sinPrisa && etapa() === 3),
    );
    panel.classList.toggle('punto', !parado && f === 'asar' && etapa() === 2);
    panel.classList.toggle('servida', fin);
    pausa.hidden = f !== 'asar';
    pausa.textContent = parado ? t.seguirAsando : t.pausa;
    calma.hidden = fin || rellenar || f === 'servir';
    calma.setAttribute('aria-pressed', String(juego.turno.sinPrisa));
    principal.hidden = rellenar;
    principal.textContent = parado ? t.seguirAsando : accion[f];
    queso.hidden = aguacate.hidden = !rellenar;
    queso.disabled = !!(juego.turno.relleno & QUESO);
    aguacate.disabled = !!(juego.turno.relleno & AGUACATE);
    if (anterior instanceof HTMLButtonElement && panel.contains(anterior) && (anterior.hidden || anterior.disabled))
      (rellenar ? (queso.disabled ? aguacate : queso) : principal).focus({ preventScroll: true });
    medir = true;
    pintar = true;
  }
  function anotar(tipo: Gesto, antes: TurnoArepas) {
    modelo.mover(tipo, antes);
    if (juego.fase === 'fin') {
      premio = !conReceta;
      conReceta = true;
      sonido(true);
    }
    guardar(juego.guardar());
    mostrar();
  }
  function palmear(i: number) {
    if (!juego.palmear(i)) return;
    modelo.palmear();
    sonar('palmada', i);
    guardar(juego.guardar());
    mostrar();
  }
  function poner(id: number) {
    if (!libre() || juego.fase !== 'rellenar') return;
    const antes = juego.guardar();
    if (!juego.rellenar(id)) {
      const falta = juego.falta === QUESO ? t.queso : t.aguacate;
      mostrar(t.error(falta.toLowerCase()));
      return;
    }
    sonar('palmada', 4);
    anotar(id === QUESO ? 'queso' : 'aguacate', antes);
  }
  function accion() {
    if (parado) {
      cambiarPausa();
      return;
    }
    if (!libre()) return;
    const antes = juego.guardar();
    switch (juego.fase) {
      case 'masa':
        palmear(juego.siguiente);
        return;
      case 'redonda':
        juego.poner();
        sonar('palmada');
        anotar('plancha', antes);
        return;
      case 'asar':
        if (juego.doradas) {
          juego.sacar();
          sonar('plato');
          anotar('plato', antes);
        } else if (juego.dorar()) {
          sonar('lista');
          guardar(juego.guardar());
          mostrar();
        } else {
          juego.voltear();
          sonar('vuelta');
          anotar('voltear', antes);
        }
        return;
      case 'pasada':
        juego.otraMasa();
        sonar('palmada');
        anotar('masa', antes);
        return;
      case 'rellenar':
        return;
      case 'servir':
        juego.servir();
        sonar('plato');
        anotar('servir', antes);
        return;
      case 'fin':
        premio = false;
        nueva();
        sonar('palmada');
        anotar('masa', antes);
        return;
    }
  }
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  principal.onclick = accion;
  calma.onclick = alternar;
  pausa.onclick = () => cambiarPausa();
  queso.onclick = () => poner(QUESO);
  aguacate.onclick = () => poner(AGUACATE);
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.code;
      if (k === 'Escape') {
        e.preventDefault();
        cerrar();
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyP') cambiarPausa();
      else if (k === 'KeyH') alternar();
      else if (dedo) return;
      else if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'Digit1' || k === 'Numpad1') poner(QUESO);
      else if (k === 'Digit2' || k === 'Numpad2') poner(AGUACATE);
      else return;
      e.preventDefault();
    },
    opts,
  );
  zona.onpointerdown = e => {
    if (!libre() || dedo || e.button !== 0 || juego.fase === 'fin') return;
    const x = e.clientX,
      y = e.clientY,
      fase = juego.fase;
    const ingrediente = fase === 'rellenar' ? modelo.cuenco(x, y) : 0;
    if (fase === 'rellenar') {
      if (!ingrediente || juego.turno.relleno & ingrediente) return;
    } else if (fase !== 'masa' && !modelo.enMasa(x, y)) return;
    zona.setPointerCapture(e.pointerId);
    dedo = { id: e.pointerId, x, y, fase, ingrediente, arrastra: false };
    if (fase === 'masa') palmear(modelo.sector(x, y));
  };
  function trazar(x: number, y: number) {
    if (!dedo) return;
    const a = dedo.x,
      b = dedo.y;
    const pasos = Math.min(24, Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 10)));
    for (let i = 1; i <= pasos; i++) palmear(modelo.sector(a + ((x - a) * i) / pasos, b + ((y - b) * i) / pasos));
    dedo.x = x;
    dedo.y = y;
  }
  zona.onpointermove = e => {
    if (dedo?.id !== e.pointerId) return;
    if (dedo.fase === 'masa') trazar(e.clientX, e.clientY);
    else if (dedo.ingrediente) {
      if (!dedo.arrastra && Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) < 6) return;
      dedo.arrastra = true;
      modelo.arrastrar(dedo.ingrediente, e.clientX, e.clientY);
      pintar = true;
    }
  };
  zona.onpointerup = e => {
    if (dedo?.id !== e.pointerId) return;
    const { fase, ingrediente, arrastra, y } = dedo;
    if (fase === 'masa') {
      trazar(e.clientX, e.clientY);
      soltar();
      return;
    }
    soltar();
    if (juego.fase !== fase) return;
    const centro = modelo.enMasa(e.clientX, e.clientY);
    if (ingrediente) {
      if (centro || (!arrastra && modelo.cuenco(e.clientX, e.clientY) === ingrediente)) poner(ingrediente);
    } else if (centro || (fase === 'asar' && e.clientY < y - 16)) accion();
  };
  zona.onlostpointercapture = zona.onpointercancel = e => {
    if (dedo?.id === e.pointerId) soltar();
  };
  const ajustar = () => {
    soltar();
    medir = true;
  };
  window.addEventListener('blur', parar, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) parar();
    },
    opts,
  );
  window.addEventListener('resize', ajustar, opts);
  reducido.addEventListener('change', ajustar, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', ajustar, opts);
  const observador =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          medir = true;
        });
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  mostrar();
  const volver = mostrarDiorama(puerto, panel, principal.hidden ? (queso.disabled ? aguacate : queso) : principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, ancho: number, alto: number) {
      if (!abierto()) return;
      const quieto = reducido.matches;
      if (!parado && !modelo.moviendo && juego.fase === 'asar' && !juego.turno.sinPrisa) {
        const n = etapa();
        juego.calentar(Math.min(0.16, dt));
        if (n !== etapa() || juego.cociendo >= PASADA) {
          if (n < 2 && etapa() === 2) sonar('lista');
          if (juego.cociendo >= PASADA) {
            soltar();
            guardar(juego.guardar());
          }
          mostrar();
        }
      }
      cuenta += dt;
      if (
        !medir &&
        !pintar &&
        (parado || !modelo.moviendo) &&
        w === ancho &&
        h === alto &&
        (parado || quieto || juego.fase === 'fin' || cuenta < 1 / 30)
      )
        return;
      if (medir || w !== ancho || h !== alto) {
        w = Math.max(1, ancho);
        h = Math.max(1, alto);
        marco = ventanaDiorama(zona, w, h);
        medir = false;
      }
      const ataque = modelo.moviendo;
      modelo.render(juego, parado ? 0 : Math.min(0.16, cuenta), w, h, marco, quieto);
      if (ataque && !modelo.moviendo && juego.fase === 'asar' && !parado) sonar('chispa');
      cuenta = 0;
      pintar = false;
      renderer.render(modelo.escena, modelo.camara);
    },
  };
}

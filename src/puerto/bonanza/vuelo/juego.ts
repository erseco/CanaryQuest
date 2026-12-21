import type { WebGLRenderer } from 'three';
import { PLATA as t, DISCO as b } from '../../../data/dialogos';
import { VueloBonanza } from '../../../sistemas/VueloBonanza';
import type { EscalaVuelo } from '../../../sistemas/PlumaDePlata';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { conducir } from '../../bajon/mandos';
import { paisaje } from './escena';
import { mecanismo } from './talla';
import { sonidosDelVuelo } from './sonido';
import './vuelo.css';

function explicar(j: VueloBonanza, tactil: boolean) {
  if (j.final) return t.final;
  const a = j.maniobra;
  if (a?.tipo === 'paso') return j.fase === 1 ? t.pasa : t.lado;
  if (a?.tipo === 'picado') return t.pico;
  if (j.aviso || a) return j.pesca ? t.falloPez : t.falloArco;
  if (j.centrado) return j.pesca ? t.listo : t.cruza;
  if (j.guia) return j.pesca ? t.apuntar : t.alinear;
  if (tactil) return j.pesca ? t.dedo : t.dedoArco;
  return [t.inicio, t.arco, t.agua, t.estrecho][j.fase];
}
function teclaPrincipal(j: VueloBonanza) {
  if (j.ocupado) return t.espera;
  if (j.final) return t.premio;
  if (j.guia && !j.centrado) return t.colocar;
  return j.pesca ? t.bajar : t.entrar;
}
export function volar(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  desde: EscalaVuelo | undefined,
  guardar: (n?: EscalaVuelo) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const {
    panel,
    pausa,
    guia,
    reinicio,
    principal,
    cuenta,
    nombre,
    aviso,
    campo,
    reducido,
    control,
    abierto,
    vincular,
    observar,
  } = tableroDisco(libro ? t.regalo : t.titulo, t.reiniciar, t.teclado);
  panel.classList.add('vuelo-plata');
  const pie = panel.querySelector('footer small')!;
  const j = new VueloBonanza(desde, reducido.matches);
  const tactil = window.matchMedia('(pointer: coarse)');
  const audio = sonidosDelVuelo(salida);
  let mundo = libro ? undefined : paisaje(),
    premio = libro ? mecanismo() : undefined;
  let medir = true,
    sucio = true,
    w = 0,
    h = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 };
  let guardado = j.fase,
    previo = '';
  function ajustar() {
    medir = sucio = true;
  }
  function pintar() {
    if (!premio && j.fase !== guardado) {
      guardado = j.fase;
      guardar(j.registro);
    }
    const cerca = premio?.cerca();
    const texto = j.pausa
      ? premio
        ? t.quieto
        : t.pausa
      : premio
        ? t.ficha[premio.postura()]
        : explicar(j, tactil.matches);
    const tecla = premio ? t.cuerda : teclaPrincipal(j);

    const pieTexto = premio
      ? t.girar
      : j.guia
        ? t.accesible
        : j.reducido
          ? t.sinMovimiento
          : tactil.matches
            ? t.tactil
            : t.teclado;
    const dato = premio ? t.regalo : t.cuenta(Math.min(4, j.fase + 1));
    const listo = !j.ocupado,
      ahora = !premio && j.centrado && !j.pausa;
    const clave = [texto, tecla, pieTexto, dato, listo, ahora, j.fase, j.guia, j.pausa, cerca, j.reducido].join('|');
    if (previo === clave) return;
    previo = clave;
    ajustar();
    nombre.textContent = premio ? t.posturas[premio.postura()] : t.nombres[j.fase];
    cuenta.textContent = dato;
    if (aviso.textContent !== texto) aviso.textContent = texto;
    pausa.textContent = j.pausa ? b.continuar : b.pausa;
    principal.textContent = tecla;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(!listo));
    guia.hidden = j.pausa || (!premio && j.final);
    guia.setAttribute('aria-disabled', String(j.ocupado));
    guia.textContent = premio ? (cerca ? t.menos : t.mas) : j.guia ? (j.reducido ? t.manual : t.libre) : t.guia;
    guia.setAttribute('aria-pressed', String(premio ? cerca : j.guia));
    reinicio.hidden = !!premio || j.pausa || j.final;
    reinicio.setAttribute('aria-disabled', String(j.ocupado));
    pie.textContent = pieTexto;
    panel.classList.toggle('cruzar', ahora);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('pluma', !!premio);
  }
  function emitir() {
    for (const nota of new Set(j.sonidos.splice(0))) {
      if (!audio.sonar(nota) && ['pluma', 'presa', 'arco'].includes(nota)) sonido(nota === 'pluma');
    }
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    audio.callar();
    premio?.cerrar();
    mundo?.cerrar();
    libro?.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && !origen.hidden && (!libro || libro.open)) origen.focus({ preventScroll: true });
  }
  function continuar() {
    sucio = true;
    emitir();
    pintar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function pausar() {
    if (!abierto()) return;
    mando.soltar();
    j.pausar();
    audio.callar();
    continuar();
  }
  function ayudar() {
    if (!abierto() || guia.hidden || j.ocupado) return;
    mando.soltar();
    if (premio) premio.acercar();
    else j.alternar();
    continuar();
  }
  function volver() {
    if (!abierto() || reinicio.hidden || j.ocupado) return;
    mando.soltar();
    audio.callar();
    j.volver();
    continuar();
  }
  function accion() {
    if (!abierto() || j.pausa || (!premio && j.ocupado)) return;
    mando.soltarPuntero();
    if (premio) {
      premio.cambiar();
      if (!audio.sonar('pluma')) sonido(true);
    } else if (j.final) {
      mando.soltar();
      mundo?.cerrar();
      mundo = undefined;
      premio = mecanismo();
      if (!audio.sonar('pluma')) sonido(true);
      panel.setAttribute('aria-label', t.regalo);
    } else {
      j.accion();
    }
    continuar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  const mando = conducir(panel, campo, principal, control.signal, j, {
    cerrar,
    pausar,
    accion,
    guia: ayudar,
    volver,
    maqueta: () => !!premio,
    leer: (x, y) => mundo?.leer(x, y) ?? { x: j.x, y: j.y },
    cambiar: continuar,
    mover: radianes => {
      premio?.girar(radianes);
      sucio = true;
    },
  });
  observar(
    puerto,
    () => j.pausa,
    pausar,
    mando.soltar,
    activo => {
      mando.soltar();
      j.reducir(activo);
      emitir();
      pintar();
      ajustar();
    },
    ajustar,
  );
  pintar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  libro?.classList.add('cubierto');
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, ancho: number, alto: number) {
      if (!abierto()) return;
      const quieta = j.reducido;
      const aviso = j.aviso;
      if (!premio) j.avanzar(dt);
      if (!medir && !sucio && w === ancho && h === alto && (j.pausa || (quieta && aviso === j.aviso))) return;
      if (!j.pausa) premio?.avanzar(dt, j.reducido);
      emitir();
      pintar();
      if (medir || ancho !== w || alto !== h) {
        w = ancho;
        h = alto;
        marco = ventanaDiorama(campo, w, h);
        medir = false;
      }
      if (premio) {
        premio.presentar(w, h, marco);
        renderer.render(premio.escena, premio.camara);
      } else if (mundo) {
        mundo.presentar(j, w, h, marco);
        renderer.render(mundo.escena, mundo.camara);
      }
      sucio = false;
    },
  };
}

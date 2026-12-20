import type { WebGLRenderer } from 'three';
import { RESPUESTA as t, DISCO as b } from '../../../data/dialogos';
import { PULSOS_LIBRES, type Pulso } from '../../../sistemas/Coplas';
import type { Timbre } from '../../../sistemas/ToqueDelPozo';
import { RespuestaFonda } from '../../../sistemas/RespuestaFonda';
import { TamborBolsillo } from '../../../sistemas/TamborBolsillo';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { patioDeNela } from './escena';
import { recuerdo } from './recuerdo';
import { escuchar } from './sonidos';
import { manos } from './mandos';
import './juego.css';

function explicar(j: RespuestaFonda, practica: boolean) {
  switch (j.parte) {
    case 'lista':
      return j.turnos ? t.introduccionTurnos : t.introduccion;
    case 'nela':
      return t.ejemplo;
    case 'preparar':
      return t.avisos[j.aviso - 1];
    case 'eco':
      return j.turnos ? t.turno(j.cursor, j.notas.length, j.falta) : t.responder;
    case 'ensayo': {
      const i = j.marcas.findIndex(m => m === 'sobra' || m === 'falta');
      return t.fallo(i, j.notas[i] === null);
    }
    case 'verso':
      return t.bien;
    case 'final':
      return practica ? t.finPractica : t.premio;
  }
}
function indicar(j: RespuestaFonda) {
  switch (j.parte) {
    case 'lista':
      return t.oir;
    case 'nela':
    case 'preparar':
      return t.espera;
    case 'eco':
      return t.sonar;
    case 'ensayo':
      return t.otra;
    case 'verso':
      return t.seguir;
    case 'final':
      return t.ir;
  }
}
function encabezar(j: RespuestaFonda) {
  switch (j.parte) {
    case 'lista':
      return t.ritmo[j.indice];
    case 'nela':
      return t.llamada;
    case 'preparar':
      return t.prepara;
    case 'eco':
      return t.contesta;
    case 'ensayo':
      return t.repetir;
    case 'verso':
      return t.letra[j.indice];
    case 'final':
      return t.final;
  }
}

export function responder(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  inicio: number | undefined,
  practica: boolean,
  ritmo: Pulso[] | undefined,
  guardar: (n?: number) => void,
  recordar: (notas: Pulso[]) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const {
    panel,
    pausa,
    guia,
    reinicio,
    principal,
    otra,
    cuenta,
    nombre,
    aviso,
    campo,
    reducido,
    control,
    abierto,
    vincular,
    observar,
  } = tableroDisco(libro ? t.misNotas : t.titulo, libro ? t.atras : t.volver, libro ? t.componer : t.teclado);
  panel.classList.add('respuesta');
  const j = new RespuestaFonda(inicio, reducido.matches);
  const tambor = new TamborBolsillo(ritmo);
  let mundo = libro ? undefined : patioDeNela();
  let libre = libro ? recuerdo() : undefined;
  const audio = escuchar(salida);
  const instrumento = document.createElement('div'),
    cinta = document.createElement('div');
  instrumento.className = 'instrumento';
  cinta.className = 'compas';
  cinta.setAttribute('role', 'group');
  cinta.setAttribute('aria-label', t.pieza);
  campo.append(instrumento, cinta);
  const fila = Array.from({ length: PULSOS_LIBRES }, (_, i) => {
    const boton = document.createElement('button');
    boton.onclick = () => seleccionar(i);
    cinta.append(boton);
    return boton;
  });
  otra.setAttribute('aria-keyshortcuts', 'D');
  const pie = panel.querySelector('footer small')!;
  let guardado = j.resueltas,
    cache = '',
    dibujar = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    m = { x: 0, y: 0, w: 0, h: 0 };
  function ajustar() {
    dibujar = medir = true;
  }
  function notas() {
    if (!libre) return;
    for (const [i, pulso] of fila.entries()) {
      const p = tambor.notas[i];
      pulso.textContent = p === undefined ? '·' : p === null ? '—' : p === 'grave' ? '●' : p === 'seco' ? '◌' : '◉';
      pulso.disabled = i > tambor.notas.length || j.pausa;
      pulso.setAttribute(
        'aria-label',
        t.ficha(i, p === undefined ? t.hueco : p === null ? t.silencio : t.nombres[p]),
      );
      pulso.setAttribute('aria-pressed', String((tambor.sonando ? tambor.indice : tambor.cursor) === i));
      pulso.classList.toggle('lleno', p !== undefined);
    }
  }
  function pintar() {
    if (!libre && j.resueltas > guardado) {
      guardado = j.resueltas;
      guardar(j.final ? undefined : guardado);
    }
    const llena = tambor.cursor === PULSOS_LIBRES;
    const oir = tambor.sonando;
    const texto = j.pausa
      ? t.pausa
      : !libre
        ? explicar(j, practica)
        : oir
          ? t.oyendo
          : llena
            ? t.llena
            : tambor.cursor < tambor.notas.length
              ? t.mordente
              : t.caja;
    const clave = [
      texto,
      j.indice,
      j.parte,
      j.turnos,
      !!libre,
      tambor.cursor,
      tambor.indice,
      tambor.notas.length,
    ].join('|');
    if (clave === cache) return;
    cache = clave;
    const remate = !libre && (j.parte === 'verso' || j.final);
    const nueva = !libre && j.parte === 'eco';
    nombre.textContent = libre ? t.misNotas : encabezar(j);
    cuenta.textContent = libre ? t.pieza : j.parte === 'nela' || j.final ? t.letra[j.indice] : t.frase(j.indice);
    aviso.textContent = texto;
    pausa.textContent = j.pausa ? b.continuar : b.pausa;
    guia.textContent = libre ? (oir ? t.parar : t.escuchar) : j.turnos ? t.normal : t.guia;
    guia.setAttribute('aria-pressed', String(libre ? oir : j.turnos));
    guia.hidden = j.pausa || remate;
    guia.disabled = !!libre && !tambor.notas.length;
    principal.textContent = libre ? t.sonar : indicar(j);
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(!libre && (j.parte === 'nela' || j.parte === 'preparar')));
    otra.hidden = j.pausa || (libre ? llena : !j.espera);
    otra.textContent = t.aire;
    reinicio.hidden = j.pausa || remate || (!libre && j.parte === 'lista');
    reinicio.disabled = !!libre && !tambor.notas.length;
    reinicio.title = libre ? t.atras : t.volver;
    reinicio.setAttribute('aria-label', reinicio.title);
    pie.textContent = libre ? t.componer : remate ? t.letra[j.indice] : j.turnos ? t.directo : t.teclado;
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('tu-turno', nueva);
    panel.classList.toggle('recuerdo', !!libre);
    panel.classList.toggle('logro', remate);
    cinta.hidden = !libre;
    notas();
    ajustar();
  }
  function emitir() {
    for (const s of (libre ? tambor.sonidos : j.sonidos).splice(0)) {
      if (!audio.sonar(s) && (s === 'verso' || s === 'copla')) sonido(s === 'copla');
    }
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    audio.callar();
    mundo?.cerrar();
    libre?.cerrar();
    libro?.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && !origen.hidden && (!libro || libro.open)) origen.focus({ preventScroll: true });
  }
  function pausar() {
    if (!abierto()) return;
    j.pausar();
    audio.callar();
    pintar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function continuar() {
    dibujar = true;
    emitir();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function ayudar() {
    if (!abierto() || j.pausa || guia.hidden) return;
    if (libre) {
      audio.callar();
      tambor.escuchar();
    } else j.ayudar();
    continuar();
  }
  function repetir() {
    if (!abierto() || j.pausa || reinicio.hidden) return;
    audio.callar();
    if (libre) {
      if (tambor.deshacer()) recordar(tambor.notas);
    } else if (j.parte !== 'verso') j.repetir();
    continuar();
  }
  function seleccionar(i: number) {
    if (!abierto() || j.pausa || !libre) return;
    audio.callar();
    tambor.elegir(i);
    continuar();
  }
  function aire() {
    if (!abierto() || j.pausa) return;
    if (libre) {
      if (tambor.tocar(null)) recordar(tambor.notas);
    } else j.aire();
    continuar();
  }
  function tocar(zona?: Timbre, punteria = false) {
    if (!abierto() || j.pausa) return;
    if (libre) {
      if (!punteria) libre.automatico();
      if (tambor.tocar(zona ?? 'grave')) recordar(tambor.notas);
    } else if (j.final) {
      audio.callar();
      mundo?.cerrar();
      mundo = undefined;
      libre = recuerdo();
      panel.setAttribute('aria-label', t.misNotas);
    } else {
      if (!punteria) mundo?.automatico();
      j.tocar(zona);
    }
    continuar();
  }
  function raton(x: number, y: number) {
    if (j.pausa) return;
    if (libre) {
      const nota = libre.tocar(x, y, ancho, alto);
      if (nota) tocar(nota, true);
    } else if (j.parte === 'eco') {
      tocar(mundo?.tocar(x, y, ancho, alto), true);
    } else if (!j.suena) tocar();
  }
  vincular(cerrar, pausar, () => tocar(), ayudar, repetir);
  otra.onclick = aire;
  manos(panel, instrumento, principal, control.signal, {
    salir: cerrar,
    tocar,
    raton,
    pausar,
    ayudar,
    repetir,
    aire,
    elegir: d => seleccionar(tambor.cursor + d),
  });
  observar(
    puerto,
    () => j.pausa,
    pausar,
    () => undefined,
    activo => {
      j.reducir(activo);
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
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (
        !dibujar &&
        !medir &&
        w === ancho &&
        h === alto &&
        (j.pausa ||
          (j.reducido &&
            (libre ? !tambor.sonando && !librePendiente() : (!j.suena || j.espera) && !patioPendiente())))
      )
        return;
      if (libre) {
        if (!j.pausa) tambor.actualizar(dt);
      } else j.actualizar(dt);
      emitir();
      pintar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        m = ventanaDiorama(instrumento, w, h);
        medir = false;
      }
      if (libre) {
        libre.presentar(tambor, j.reducido, w, h, m);
        renderer.render(libre.escena, libre.camara);
      } else if (mundo) {
        mundo.presentar(j, w, h, m);
        renderer.render(mundo.escena, mundo.camara);
      }
      dibujar = false;
    },
  };
  function librePendiente() {
    return tambor.t - tambor.golpe < 0.321;
  }
  function patioPendiente() {
    return j.t - j.premio < 2 || j.t - j.respuesta < 0.281 || j.t - j.mano < 0.275;
  }
}

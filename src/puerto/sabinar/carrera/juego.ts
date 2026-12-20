import type { WebGLRenderer } from 'three';
import { Caminero } from '../../../sistemas/Caminero';
import { POR_PRADO } from '../../../sistemas/Picoteos';
import { PICOTEO as t, DISCO as botones } from '../../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { mandos } from './mandos';
import { paisajeCaminero } from './maqueta';
import { sonidosCaminero } from './sonido';
import './juego.css';

export function abrirCarrera(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  inicio: number | undefined,
  practica: boolean,
  guardar: (n?: number) => void,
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
  } = tableroDisco(t.titulo, t.volver, t.mandos);
  panel.classList.add('caminero');
  const audio = sonidosCaminero(salida);
  let j = new Caminero(practica ? 0 : inicio, reducido.matches);
  let v = paisajeCaminero(j);
  let guardados = j.hechos,
    premio = false,
    previo = '',
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 };

  function recordar() {
    if (practica || guardados >= j.hechos) return;
    guardados = j.hechos;
    guardar(j.marca);
    if (j.fin) practica = premio = true;
  }
  function cerrar() {
    if (!abierto()) return;
    soltar();
    control.abort();
    audio.callar();
    v.cerrar();
    restaurar();
    if (origen.isConnected && !origen.hidden) origen.focus({ preventScroll: true });
  }
  function mensaje() {
    if (j.pausa) return t.pausa;
    if (j.completo) return j.fin && !premio ? t.practica : t.terminado[j.prado];
    if (j.celebrar) return t.bien;
    if (j.guia) return t.guiada;
    if (j.salto) return j.salto.acierto ? t.picar : t.saltando;
    if (j.oculto) return t.huida;
    if (j.aTiro) return t.cerca;
    if (j.tropiezo > 0.088) return t.salto;
    if (j.inquieto) return t.vuelo;
    return t.pista[j.prado];
  }
  function pintar() {
    recordar();
    const msg = mensaje();
    const mando = j.completo
      ? j.fin
        ? t.salir
        : t.siguiente
      : j.guia
        ? j.asistido
          ? t.auto
          : t.paso
        : j.salto || j.celebrar
          ? j.salto?.acierto || j.celebrar
            ? t.picar
            : t.saltando
          : j.oculto
            ? t.parar
            : j.aTiro
              ? t.picar
              : t.brincar;
    const ocupado = !j.completo && (!j.libre || j.asistido);
    const aTiro = j.aTiro && j.libre;
    const id = [j.hechos, j.prado, j.guia, ocupado, mando, msg, aTiro].join('|');
    if (id === previo) return;
    previo = id;
    cuenta.textContent = t.marcador(j.prado, j.hechos - j.prado * POR_PRADO) + ' ' + t.especies[j.prado];
    nombre.textContent = j.fin ? t.trofeo : t.prados[j.prado];
    aviso.textContent = msg;
    pausa.textContent = j.pausa ? botones.continuar : botones.pausa;
    guia.textContent = j.guia ? t.libre : t.guia;
    principal.textContent = mando;
    otra.textContent = t.repetir;
    guia.setAttribute('aria-pressed', String(j.guia));
    guia.setAttribute('aria-disabled', String(!j.libre));
    principal.setAttribute('aria-disabled', String(ocupado));
    reinicio.setAttribute('aria-disabled', String(!!j.celebrar));
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia);
    panel.classList.toggle('listo', aTiro || j.completo);
    guia.hidden = reinicio.hidden = j.pausa || j.completo;
    pausa.hidden = j.completo;
    principal.hidden = j.pausa;
    otra.hidden = !(j.completo && j.fin);
    medir = cambio = true;
  }
  function montar(n = 0) {
    soltar();
    audio.callar();
    const anterior = j.prado;
    j = new Caminero(n, reducido.matches, j.guia);
    if (j.prado !== anterior) {
      v.cerrar();
      v = paisajeCaminero(j);
    }
    if (n === 0) premio = false;
    previo = '';
    pintar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (j.completo) {
      if (j.fin) return cerrar();
      return montar(j.hechos);
    }
    j.accion();
    pintar();
  }
  function pausar() {
    if (!abierto() || j.completo) return;
    soltar();
    j.pausar();
    audio.callar();
    pintar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar() {
    if (!j.libre) return;
    soltar();
    j.cambiarGuia();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function volver() {
    if (j.activa && !j.celebrar) montar(j.hechos);
  }
  const soltar = mandos(
    panel,
    campo,
    control.signal,
    () => j,
    () => v,
    accion,
    pausar,
    ayudar,
    volver,
    cerrar,
  );
  vincular(cerrar, pausar, accion, ayudar, volver);
  otra.onclick = () => montar();
  const ajustar = () => {
    medir = cambio = true;
  };
  observar(
    puerto,
    () => j.pausa,
    pausar,
    soltar,
    activo => {
      soltar();
      j.movimientoReducido(activo);
      pintar();
      ajustar();
    },
    ajustar,
  );
  pintar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!cambio && !medir && w === ancho && h === alto && (j.pausa || (j.completo && j.escenaFinal > 1.653))) return;
      const antes = j.completo,
        hechos = j.hechos;
      j.actualizar(dt);
      if (hechos !== j.hechos || (!antes && j.completo)) {
        soltar();
        principal.focus({ preventScroll: true });
      }
      for (const efecto of j.sonidos.splice(0)) {
        if (!audio.sonar(efecto) && efecto === 'picoteo') sonido(j.fin);
      }
      pintar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        marco = ventanaDiorama(campo, w, h);
        medir = false;
      }
      v.presentar(j, w, h, marco);
      renderer.render(v.escena, v.camara);
      cambio = false;
    },
  };
}

import type { WebGLRenderer } from 'three';
import { Merienda } from '../../sistemas/Merienda';
import { MERIENDA as t, DISCO as botones } from '../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { tableroDisco } from '../teide/disco/tablero';
import type { SalidaSilbo } from '../vozSilbo';
import { escenaMerienda, type Muelle } from './escena';
import { equilibrar } from './mandos';
import { sonidosMerienda } from './sonido';
import './juego.css';

export function abrirMerienda(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  muelle: Muelle,
  inicio: number | undefined,
  amiga: boolean,
  entregada: boolean,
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
  panel.classList.add('merienda');
  const j = new Merienda(inicio, reducido.matches);
  const d = escenaMerienda(muelle),
    audio = sonidosMerienda(salida);
  let hecho = j.hechos,
    practica = entregada,
    previo = '',
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    m = { x: 0, y: 0, w: 0, h: 0 };
  function ajustar() {
    cambio = medir = true;
  }
  function explicar() {
    if (j.pausa) return t.pausa;
    if (j.fin) return practica ? t.practica : amiga ? t.conocida : t.fin;
    if (j.enMeta) return t.vista[j.tramo];
    if (j.fase === 'listo') return j.guia ? t.leccion : t.previo;
    if (j.guia) return t.turno(j.turno, j.calle.cambios, j.corregir);
    if (j.parada) return t.tope[j.corregir > 0 ? 1 : 0];
    if (j.resguardo) return t.apoyo;
    return j.protegido ? t.compensar : t.sostener;
  }
  function pintar() {
    if (j.hechos > hecho) {
      hecho = j.hechos;
      if (!practica) guardar(j.fin ? undefined : hecho);
      soltar();
      principal.focus({ preventScroll: true });
    }
    mostrar();
    const texto = explicar();
    const orden = j.fin
      ? t.salir
      : j.enMeta
        ? t.avanzar
        : j.fase === 'listo'
          ? t.iniciar
          : j.guia
            ? t.paso
            : j.protegido
              ? t.usado
              : t.agarrar;
    const clave = [texto, orden, j.pausa, j.guia, j.hechos, j.tramo].join('|');
    if (previo === clave) return;
    previo = clave;
    cuenta.textContent = t.etapa(j.tramo);
    nombre.textContent = j.fin ? t.premio : t.tramos[j.tramo];
    aviso.textContent = texto;
    pausa.textContent = j.pausa ? botones.continuar : botones.pausa;
    guia.textContent = j.guia ? t.directo : t.guia;
    guia.setAttribute('aria-pressed', String(j.guia));
    principal.textContent = orden;
    principal.setAttribute('aria-disabled', String(!j.enMeta && j.protegido && !j.guia));
    otra.textContent = t.otra;
    otra.hidden = j.pausa || !j.fin;
    guia.hidden = reinicio.hidden = j.pausa || j.enMeta;
    principal.hidden = j.pausa;
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia);
    panel.classList.toggle('cruzar', j.enMeta);
    panel.classList.toggle('alerta', !j.pausa && j.parada);
    ajustar();
  }
  function cerrar() {
    if (!abierto()) return;
    soltar();
    control.abort();
    audio.callar();
    d.cerrar();
    restaurar();
    if (origen.isConnected && !origen.hidden) origen.focus({ preventScroll: true });
  }
  function pausaJuego() {
    if (!abierto()) return;
    soltar();
    j.pausar();
    audio.callar();
    pintar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (j.fin) return cerrar();
    if (j.andando && !j.guia && j.protegido) return;
    if (!j.andando || j.guia) soltar();
    j.accion();
    pintar();
  }
  function porPasos() {
    if (!abierto() || j.pausa || j.enMeta) return;
    soltar();
    j.alternar();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function repetir() {
    if (!abierto() || j.pausa || (j.enMeta && !j.fin)) return;
    if (j.fin) {
      practica = true;
      hecho = 0;
    }
    soltar();
    audio.callar();
    j.repetir();
    pintar();
    ajustar();
    principal.focus({ preventScroll: true });
  }
  const { soltar, mostrar } = equilibrar(panel, campo, control.signal, j, {
    salir: cerrar,
    accion,
    guia: porPasos,
    pausa: pausaJuego,
    repetir,
    actualizar: pintar,
  });
  vincular(cerrar, pausaJuego, accion, porPasos, repetir);
  otra.onclick = repetir;
  observar(
    puerto,
    () => j.pausa,
    pausaJuego,
    soltar,
    activo => {
      soltar();
      j.reducir(activo);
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
      const quieto = j.pausa || (j.reducido && (j.guia || j.enMeta || j.fase === 'listo'));
      if (quieto && !cambio && !medir && !j.sonidos.length && w === ancho && h === alto) return;
      j.actualizar(dt);
      for (const s of j.sonidos.splice(0)) {
        if (!audio.sonar(s) && (s === 'llegar' || s === 'regalo')) sonido(s === 'regalo');
      }
      pintar();
      if (medir || w !== ancho || h !== alto) {
        ancho = w;
        alto = h;
        m = ventanaDiorama(campo, w, h);
        medir = false;
      }
      d.presentar(j, w, h, m, dt);
      renderer.render(muelle.escena, d.camara);
      cambio = false;
    },
  };
}

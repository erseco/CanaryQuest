import type { WebGLRenderer } from 'three';
import { EstrellaGuia } from '../../../sistemas/EstrellaGuia';
import { ESTRELLA as t, DISCO as botones } from '../../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { mandos } from './mandos';
import { pupitre } from './maqueta';
import { sonidosGtc } from './sonido';
import './juego.css';

export function abrirPupitre(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  inicio: number | undefined,
  practica: boolean,
  guardar: (n?: number) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
  libro?: HTMLDialogElement,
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
  } = tableroDisco(libro ? t.visor : t.titulo, libro ? t.mirar : t.reintentar, libro ? t.visorPie : t.mandos);
  panel.classList.add('pupitre');
  const audio = sonidosGtc(salida);
  let j = libro ? EstrellaGuia.paraVisor(0, reducido.matches) : new EstrellaGuia(practica ? 0 : inicio, reducido.matches);
  let v = pupitre(j.turno);
  let guardados = j.hechos,
    premio = false,
    previo = '',
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 };
  let giro = 0,
    inclinacion = 0;

  function recordar() {
    if (libro || practica || guardados >= j.hechos) return;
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
    libro?.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && !origen.hidden && (!libro || libro.open)) origen.focus({ preventScroll: true });
  }
  function mensaje() {
    if (j.pausa) return j.completo ? t.reposo : t.pausa;
    if (j.completo) return j.fin && premio ? t.fin : t.textos[j.turno];
    if (j.fijando) return j.fijas === 3 ? t.listo : t.acierto;
    if (j.guia) return j.cerca && !j.asistido ? t.dentroGuia : t.ayuda;
    if (j.cerca) return t.dentro;
    if (j.pista) return t.pista;
    return t.mover(t.formas[j.pieza], j.turno);
  }
  function pintar() {
    recordar();
    const msg = mensaje();
    const mando = j.completo
      ? libro
        ? t.recorrer
        : j.fin
          ? t.cerrar
          : t.siguiente
      : j.asistido
        ? t.girando
        : j.guia && !j.cerca
          ? t.centrar
          : t.fijar;
    const cerca = j.cerca && j.libre && !j.asistido;
    const id = [j.hechos, j.turno, j.guia, j.completo, cerca, mando, msg].join('|');
    if (id === previo) return;
    previo = id;
    cuenta.textContent = j.completo ? t.nombres[j.turno] : t.ronda(j.turno, j.fijas);
    nombre.textContent = j.completo ? t.astros[j.turno] : t.rotulos[j.turno];
    aviso.textContent = msg;
    pausa.textContent = j.pausa ? botones.continuar : botones.pausa;
    guia.textContent = j.completo ? t.giro : j.guia ? t.libre : t.guia;
    principal.textContent = mando;
    otra.textContent = t.otra;
    if (j.completo) guia.removeAttribute('aria-pressed');
    else guia.setAttribute('aria-pressed', String(j.guia));
    guia.setAttribute('aria-disabled', String(!!j.fijando));
    principal.setAttribute('aria-disabled', String(!!j.fijando || j.asistido));
    reinicio.setAttribute('aria-disabled', String(!!j.fijando));
    reinicio.title = j.completo ? t.mirar : t.reintentar;
    reinicio.setAttribute('aria-label', reinicio.title);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia && !j.completo);
    panel.classList.toggle('listo', cerca || j.completo);
    panel.classList.toggle('visor', j.completo);
    guia.hidden = reinicio.hidden = principal.hidden = j.pausa;
    otra.hidden = !!libro || j.pausa || !(j.completo && j.fin);
    panel.querySelector('footer small')!.textContent = j.completo ? t.visorPie : t.mandos;
    medir = cambio = true;
  }
  function girar(x: number, y: number) {
    giro += x;
    inclinacion -= y;
    cambio = true;
  }
  function frontal() {
    giro = inclinacion = 0;
    cambio = true;
  }
  function montar(otra: EstrellaGuia) {
    soltar();
    frontal();
    audio.callar();
    if (j.turno !== otra.turno) {
      v.cerrar();
      v = pupitre(otra.turno);
    }
    j = otra;
    if (j.hechos === 0) premio = false;
    previo = '';
    pintar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (j.completo) {
      if (libro) {
        montar(EstrellaGuia.paraVisor((j.turno + 1) % 3, reducido.matches));
        audio.sonar('giro');
      } else if (j.fin) cerrar();
      else montar(new EstrellaGuia(j.hechos, reducido.matches, j.guia));
      return;
    }
    if (j.cerca && !j.asistido) soltar();
    j.accion();
    pintar();
  }
  function pausar() {
    if (!abierto()) return;
    soltar();
    j.pausar();
    audio.callar();
    pintar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar() {
    if (j.pausa || j.fijando) return;
    soltar();
    if (j.completo) girar(Math.PI / 4, 0);
    else j.cambiarGuia();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function volver() {
    if (j.pausa || j.fijando) return;
    if (j.completo) {
      soltar();
      frontal();
    } else montar(new EstrellaGuia(j.hechos, reducido.matches, j.guia));
  }
  const { soltar, rotar } = mandos(
    panel,
    campo,
    control.signal,
    () => j,
    () => v,
    girar,
    accion,
    pausar,
    ayudar,
    volver,
    cerrar,
  );
  vincular(cerrar, pausar, accion, ayudar, volver);
  otra.onclick = () => {
    if (!libro && j.fin && !j.pausa && j.completo) montar(new EstrellaGuia(0, reducido.matches, j.guia));
  };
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
  libro?.classList.add('cubierto');
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      rotar(dt);
      if (!cambio && !medir && w === ancho && h === alto && (j.pausa || (j.completo && j.reducido && j.revelar === 1)))
        return;
      const antes = j.completo,
        hechos = j.hechos;
      j.actualizar(dt);
      if (j.hechos !== hechos || (!antes && j.completo)) {
        soltar();
        principal.focus({ preventScroll: true });
      }
      for (const efecto of j.sonidos.splice(0)) {
        if (!audio.sonar(efecto) && ['primero', 'segundo', 'tercero'].includes(efecto)) sonido(j.fin);
      }
      pintar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        marco = ventanaDiorama(campo, w, h);
        medir = false;
      }
      v.presentar(j, w, h, marco, giro, inclinacion);
      renderer.render(v.escena, v.camara);
      cambio = false;
    },
  };
}

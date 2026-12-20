import type { WebGLRenderer } from 'three';
import { Brega, SALUDO } from '../../../sistemas/Brega';
import { BREGA as t, DISCO as rotulo } from '../../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { sonidosBrega } from './sonido';
import { montarBrega, type Terrero } from './maqueta';
import { mandosBrega } from './mandos';
import './juego.css';

export function abrirBrega(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  mundo: Terrero,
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
  panel.classList.add('brega');
  const teclas = panel.querySelector('footer small')!;
  const audio = sonidosBrega(salida),
    maqueta = montarBrega(mundo);
  let j = new Brega(practica ? 0 : inicio, false, reducido.matches);
  let guardados = j.hechos,
    premio = false,
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    previa = '';
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  maqueta.reiniciar(j);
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
    maqueta.cerrar();
    restaurar();
    if (origen.isConnected && !origen.hidden) origen.focus({ preventScroll: true });
  }
  function mensaje() {
    if (j.pausa) return t.pausa;
    if (j.completa) return j.fin && !premio ? t.practicar : t.finales[j.serie];
    if (j.ayuda) return t.caida;
    if (j.saludo < SALUDO) return t.inicio;
    if (j.apoyo) return t.firme;
    if (j.recobro) return t.consiguen;
    if (j.guiada) return j.asistido ? t.avance : t.guiada;
    if (j.cerca) return t.pisa;
    if (Math.hypot(j.pareja.x, j.pareja.z) > 2.24) return t.borde;
    if (j.despiste) return t.seguir;
    return t.pistas[j.serie];
  }
  const texto = (obj: Element, v: string) => {
    if (obj.textContent !== v) obj.textContent = v;
  };
  function indicar() {
    recordar();
    const msg = mensaje();
    const s = j.completa
      ? j.fin
        ? t.salir
        : t.siguiente
      : j.guiada
        ? j.asistido
          ? t.espera
          : t.paso
        : j.saludo < SALUDO
          ? t.saludar
          : t.frenar;
    const pendiente = !!(j.ayuda || j.apoyo || j.recobro || j.asistido);
    const id = [j.hechos, msg, s, j.guiada, j.serie, pendiente].join('-');
    if (previa === id) return;
    previa = id;
    texto(cuenta, t.marcador(j.serie, j.paso, j.pasos.length));
    texto(nombre, j.fin ? t.recogido : t.series[j.serie]);
    texto(aviso, msg);
    texto(teclas, j.guiada ? t.ayuda : t.mandos);
    texto(pausa, j.pausa ? rotulo.continuar : rotulo.pausa);
    texto(guia, j.guiada ? t.desactivar : t.guia);
    texto(principal, s);
    texto(otra, t.otra);
    guia.setAttribute('aria-pressed', String(j.guiada));
    principal.setAttribute('aria-disabled', String(pendiente && !j.completa));
    panel.classList.toggle('cruzar', j.completa);
    panel.classList.toggle('ayudando', j.guiada);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('plantada', !!j.apoyo);
    guia.hidden = reinicio.hidden = j.pausa || j.completa;
    pausa.hidden = j.completa;
    principal.hidden = j.pausa;
    otra.hidden = !j.fin;
    medir = cambio = true;
  }
  function montar(n = 0) {
    soltar();
    audio.callar();
    j = new Brega(n, j.guiada, reducido.matches);
    maqueta.reiniciar(j);
    if (!n) premio = false;
    cambio = true;
    indicar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa || j.ayuda || j.asistido) return;
    if (j.fin) return cerrar();
    if (j.completa) return montar(j.hechos);
    if (j.recobro || j.apoyo) return;
    soltar();
    j.accion();
    indicar();
  }
  function pausar() {
    if (!abierto() || j.completa) return;
    soltar();
    j.pausar();
    audio.callar();
    indicar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar() {
    if (!j.activa) return;
    soltar();
    j.cambiarGuia();
    indicar();
    principal.focus({ preventScroll: true });
  }
  function volver() {
    if (j.activa) montar(j.hechos);
  }
  const soltar = mandosBrega(panel, campo, control.signal, maqueta, () => j, accion, pausar, ayudar, volver, cerrar);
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
      indicar();
      ajustar();
    },
    ajustar,
  );
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (
        !cambio &&
        !medir &&
        w === ancho &&
        h === alto &&
        (j.pausa || (j.completa && j.salida >= 1.79 && !j.sonidos.length))
      )
        return;
      const fin = j.completa,
        antes = j.ayuda;
      j.actualizar(dt);
      if ((!fin && j.completa) || (!antes && j.ayuda)) {
        soltar();
        principal.focus({ preventScroll: true });
      }
      for (const efecto of j.sonidos.splice(0)) {
        if (!audio.sonar(efecto) && efecto === 'apoyo') sonido(j.fin);
      }
      indicar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        marco = ventanaDiorama(campo, w, h);
        medir = false;
      }
      maqueta.presentar(j, w, h, marco);
      renderer.render(mundo.escena, maqueta.camara);
      cambio = false;
    },
  };
}

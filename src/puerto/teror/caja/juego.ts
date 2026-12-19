import type { WebGLRenderer } from 'three';
import { DOMINGO as t, DISCO as boton } from '../../../data/dialogos';
import { Domingo } from '../../../sistemas/Domingo';
import { RONDAS, type MarcaDomingo } from '../../../sistemas/TablasDomingo';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { teatroDeSaro } from './maqueta';
import { mandosDelDomingo } from './mandos';
import { sonidosDomingo } from './sonido';
import './juego.css';

export function abrirCaja(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  marca: MarcaDomingo | undefined,
  conCaja: boolean,
  guardar: (estado?: MarcaDomingo) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const noche = !!libro;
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
  } = tableroDisco(noche ? t.feria : t.nombre, t.reiniciar, t.mandos);
  panel.classList.add('domingo');
  const teclas = panel.querySelector('footer small')!;
  const audio = sonidosDomingo(salida);
  let j = new Domingo(conCaja ? undefined : marca, noche, reducido.matches);
  let modelo = teatroDeSaro(j);
  let cambio = true,
    medir = true,
    ancho = 0,
    alto = 0;
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  let previa = '',
    premio = false;
  function cerrar() {
    if (!abierto()) return;
    soltar();
    control.abort();
    audio.callar();
    modelo.destruir();
    libro?.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && !origen.hidden) origen.focus({ preventScroll: true });
  }
  function mensaje() {
    if (j.pausa) return t.pausa;
    if (j.fin) return noche ? t.noche : premio ? t.final : t.practica;
    if (j.salida) return t.listo[j.ronda];
    if (j.guia) return j.esperaCarro ? t.esperarCarro : j.paso ? t.cruzar : t.guiar;
    if (j.resorte) return t.rebote;
    if (j.apoyo > 0 && j.datos.tablas[j.apoyo].tipo === 'carro') return t.carro;
    if (j.apoyo === 0 && j.golpe > 0 && j.t - j.golpe < 1.73) return t.caer;
    if (j.apoyo === 0 && j.golpe <= 0) return t.inicios[j.ronda];
    return t.correr;
  }
  const texto = (elemento: Element, s: string) => {
    if (elemento.textContent !== s) elemento.textContent = s;
  };
  function indicar() {
    const msg = mensaje();
    const accion = j.fin
      ? t.salir
      : j.salida
        ? t.siguiente
        : j.guia
          ? j.esperaCarro
            ? t.esperar
            : j.paso
              ? t.jugando
              : t.paso
          : j.resorte
            ? t.lona
            : t.salto;
    const clave = [msg, accion, j.guia, j.cantidad, j.ronda].join('-');
    if (previa === clave) return;
    previa = clave;
    texto(cuenta, t.cuenta(j.ronda, j.cantidad));
    texto(nombre, t.tardes[j.ronda]);
    texto(aviso, msg);
    texto(pausa, j.pausa ? boton.continuar : boton.pausa);
    texto(guia, j.guia ? t.libre : t.pasos);
    texto(principal, accion);
    texto(otra, t.otra);
    texto(teclas, j.guia ? t.guiado : t.mandos);
    panel.classList.toggle('cruzar', j.salida);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia);
    guia.setAttribute('aria-pressed', String(j.guia));
    principal.setAttribute('aria-disabled', String(!!j.paso));
    pausa.hidden = j.salida;
    guia.hidden = reinicio.hidden = j.pausa || j.salida;
    principal.hidden = j.pausa;
    otra.hidden = !j.fin;
    grupo.hidden = j.pausa || j.guia || j.salida;
    cambio = medir = true;
  }
  function montar(estado?: MarcaDomingo) {
    soltar();
    modelo.destruir();
    audio.callar();
    j = new Domingo(estado, noche, j.guia);
    modelo = teatroDeSaro(j);
    premio = false;
    indicar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa || j.paso) return;
    if (j.fin) return cerrar();
    if (j.salida) {
      montar(j.guardado);
      return;
    }
    j.accion();
    indicar();
  }
  function volver() {
    if (!j.jugando) return;
    soltar();
    j.volver();
    indicar();
    principal.focus({ preventScroll: true });
  }
  function ayudar() {
    if (!j.jugando) return;
    soltar();
    j.ayudar();
    indicar();
    principal.focus({ preventScroll: true });
  }
  function pausar() {
    if (!abierto() || j.salida) return;
    soltar();
    j.pausar();
    audio.callar();
    indicar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ajustar() {
    cambio = medir = true;
  }
  const { soltar, grupo } = mandosDelDomingo({
    panel,
    campo,
    control,
    jugador: () => j,
    toque: (x, y) => {
      if (ancho) modelo.tocar(x, y);
    },
    accion,
    cerrar,
    ayudar,
    pausar,
    volver,
  });
  vincular(cerrar, pausar, accion, ayudar, volver);
  otra.onclick = () => montar();
  observar(
    puerto,
    () => j.pausa,
    pausar,
    soltar,
    activo => {
      if (activo && !j.guia && j.jugando) ayudar();
      ajustar();
    },
    ajustar,
  );
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  libro?.classList.add('cubierto');
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!cambio && !medir && w === ancho && h === alto && (j.pausa || (j.salida && j.apoyo >= 0 && j.celebracion > 2.475)))
        return;
      const piezas = j.piezas,
        fin = j.salida;
      j.actualizar(dt);
      if (piezas !== j.piezas && !conCaja && j.ronda < RONDAS) {
        guardar(j.guardado);
        if (j.fin) conCaja = premio = true;
      }
      if (!fin && j.salida) {
        soltar();
        principal.focus({ preventScroll: true });
      }
      for (const efecto of j.sonidos.splice(0)) {
        if (!audio.sonar(efecto) && ['primer', 'segundo', 'ultimo', 'fiesta'].includes(efecto))
          sonido(efecto === 'fiesta' && j.fin);
      }
      indicar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        marco = ventanaDiorama(campo, w, h);
        medir = false;
      }
      modelo.presentar(j.pausa ? 0 : dt, w, h, marco, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      cambio = false;
    },
  };
}

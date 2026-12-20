import type { WebGLRenderer } from 'three';
import { Cesteria, comienzos } from '../../../sistemas/Cesteria';
import { CESTERIA as t, DISCO as botones } from '../../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { sonidosCesto } from './sonido';
import { manos } from './manos';
import { taller } from './taller';
import './juego.css';

export function abrirCesteria(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  inicio: number | undefined,
  practica: boolean,
  guardar: (paso: number) => void,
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
  } = tableroDisco(t.titulo, t.deNuevo, t.teclas);
  panel.classList.add('cesteria');
  const teclas = panel.querySelector('footer small')!;
  campo.setAttribute('role', 'group');
  campo.setAttribute('aria-label', t.girar);
  cuenta.setAttribute('aria-live', 'polite');
  const v = taller(),
    audio = sonidosCesto(salida);
  let j = new Cesteria(practica ? undefined : inicio, reducido.matches);
  let ultimo = j.paso,
    otraVez = practica;
  let firma = '',
    redimensionar = true,
    ancho = 0,
    alto = 0;
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  function recordar() {
    if (practica || ultimo === j.paso) return;
    ultimo = j.paso;
    guardar(j.paso);
    if (j.fin) practica = true;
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
  function instruccion() {
    if (j.pausa) return t.pausa;
    if (j.fin && otraVez) return t.practica;
    if (j.desliz) return j.fase === 0 ? t.fallo : t.rectificar;
    if (j.fase === 0 && j.guiada) return t.guiada;
    if (j.fase === 0 && j.paso >= 8) return t.alternar;
    return t.pistas[j.fase];
  }
  function rota(d: number) {
    j.girar((d * Math.PI) / 4);
  }
  function presentar() {
    recordar();
    const id = [j.paso, j.pausa, j.guiada, !!j.desliz, j.entrada < 1].join('-');
    if (firma === id) return;
    firma = id;
    const fase = j.fase,
      fondo = !fase,
      dos = fondo && !j.guiada,
      lista = j.entrada >= 1;
    cuenta.textContent = t.contar(fase, j.paso - comienzos[fase], (comienzos[fase + 1] ?? j.paso) - comienzos[fase]);
    nombre.textContent = t.fases[fase];
    const frase = instruccion();
    if (aviso.textContent !== frase) aviso.textContent = frase;
    teclas.textContent = j.fin ? t.inspeccion : fondo && !j.guiada ? t.teclas : t.orientacion;
    pausa.textContent = j.pausa ? botones.continuar : botones.pausa;
    pausa.hidden = j.fin;
    principal.hidden = j.pausa;
    principal.textContent = j.fin
      ? t.volver
      : fondo
        ? dos || j.guia === 0
          ? t.sobre
          : t.bajo
        : t.sentido[j.guia] + ' ' + t.gesto[fase];
    principal.setAttribute('aria-disabled', String(!lista));
    otra.hidden = j.pausa || (!j.fin && !dos) || !lista;
    otra.textContent = j.fin ? t.otra : t.bajo;
    otra.setAttribute('aria-keyshortcuts', j.fin ? 'R' : 'ArrowDown S');
    guia.hidden = j.pausa || (!fondo && !j.fin);
    reinicio.hidden = j.pausa;
    guia.textContent = j.fin ? '↶' : j.guiada ? t.sinAyuda : t.ayuda;
    guia.setAttribute('aria-label', j.fin ? t.izquierda : guia.textContent);
    guia.setAttribute('aria-keyshortcuts', j.fin ? 'ArrowLeft' : 'H');
    if (j.fin) guia.removeAttribute('aria-pressed');
    else guia.setAttribute('aria-pressed', String(j.guiada));
    reinicio.textContent = j.fin ? '↷' : '↺';
    reinicio.setAttribute('aria-keyshortcuts', j.fin ? 'ArrowRight' : 'R');
    reinicio.setAttribute('aria-label', (reinicio.title = j.fin ? t.derecha : t.deNuevo));
    panel.classList.toggle('cruzar', j.fin);
    panel.classList.toggle('ayudando', j.guiada && fondo);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('dos-varas', dos);
    redimensionar = true;
  }
  function accion() {
    if (!abierto() || j.pausa || j.entrada < 1) return;
    if (j.fin) return cerrar();
    soltar();
    j.pasar(j.fase === 0 && !j.guiada ? 0 : j.guia);
    presentar();
  }
  function pausar() {
    if (!abierto() || j.fin) return;
    soltar();
    j.pausar();
    audio.callar();
    presentar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar() {
    if (!j.lista || j.fase !== 0) return;
    soltar();
    j.guiada = !j.guiada;
    presentar();
    principal.focus({ preventScroll: true });
  }
  function volver() {
    if (j.pausa || j.entrada < 1) return;
    soltar();
    audio.callar();
    if (j.fin) {
      otraVez = true;
      j = new Cesteria(0, reducido.matches);
    } else j.reiniciar();
    presentar();
    principal.focus({ preventScroll: true });
  }
  const soltar = manos(panel, campo, control.signal, v.tiro, () => j, accion, pausar, ayudar, volver, cerrar, presentar);
  vincular(
    cerrar,
    pausar,
    accion,
    () => (j.fin ? rota(-1) : ayudar()),
    () => (j.fin ? rota(1) : volver()),
  );
  otra.onclick = () => {
    if (j.fin) return volver();
    if (!j.lista || j.fase !== 0 || j.guiada) return;
    soltar();
    j.pasar(2);
    presentar();
    if (otra.hidden) principal.focus({ preventScroll: true });
  };
  observar(
    puerto,
    () => j.pausa,
    pausar,
    soltar,
    b => {
      soltar();
      j.reducida = b;
      redimensionar = true;
    },
    () => {
      redimensionar = true;
      v.renovarLuz();
    },
  );
  presentar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!redimensionar && ancho === w && alto === h && j.pausa) return;
      const forma = j.forma,
        angulo = j.giro;
      j.actualizar(dt);
      for (const efecto of j.sonidos.splice(0)) {
        if (!audio.sonar(efecto) && (efecto === 'cruje' || efecto === 'fin')) sonido(j.fin);
      }
      presentar();
      if (j.reducida && !redimensionar && ancho === w && alto === h && forma === j.forma && angulo === j.giro) return;
      if (redimensionar || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        redimensionar = false;
        marco = ventanaDiorama(campo, w, h);
      }
      v.presentar(j, w, h, marco);
      renderer.render(v.escena, v.camara);
    },
  };
}

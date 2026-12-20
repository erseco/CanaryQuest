import type { WebGLRenderer } from 'three';
import { Aguadas } from '../../../sistemas/Aguadas';
import { columna, fila, type Surco } from '../../../sistemas/Surcos';
import type { Atuendo } from '../../../sistemas/Viajero';
import { AGUADA as t, DISCO as rotulo } from '../../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { sonidosAguada } from './sonido';
import { montarAguada } from './maqueta';
import { mandosAguada } from './mandos';
import './juego.css';

export function abrirAguada(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  estilo: Atuendo,
  inicio: Surco | undefined,
  practica: boolean,
  guardar: (estado?: Surco) => void,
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
  panel.classList.add('aguada');
  const teclas = panel.querySelector('footer small')!;
  const lectura = document.createElement('span');
  lectura.className = 'posicion-aguada';
  lectura.id = 'aguada-casillas';
  lectura.setAttribute('role', 'status');
  campo.setAttribute('role', 'group');
  campo.setAttribute('aria-label', t.terreno);
  campo.append(lectura);
  principal.setAttribute('aria-describedby', lectura.id);
  const audio = sonidosAguada(salida),
    maqueta = montarAguada(estilo);
  let j = new Aguadas(practica ? undefined : inicio, false, reducido.matches);
  let cambios = 0,
    premio = false,
    previa = '',
    ajustar = true,
    ancho = 0,
    alto = 0;
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  let ultima = j.celda;
  function recordar(forzar = false) {
    if (practica || (!forzar && cambios === j.cambios)) return;
    cambios = j.cambios;
    ultima = j.celda;
    guardar(j.marca);
    if (j.fin) practica = premio = true;
  }
  function cerrar() {
    if (!abierto()) return;
    if (!j.completa && !j.reservado) recordar(ultima !== j.celda);
    mandos.soltar();
    control.abort();
    audio.callar();
    maqueta.cerrar();
    restaurar();
    if (origen.isConnected && !origen.hidden) origen.focus({ preventScroll: true });
  }
  function mensaje() {
    if (j.pausa) return t.pausa;
    if (j.completa) return j.fin && !premio ? t.practica : t.finales[j.ronda];
    if (j.guiada) return t.sugerencia(j.foco, j.gesto() === 'recoger');
    if (j.aviso === 'lleno') return t.falta;
    if (j.aviso === 'piedra') return t.piedra;
    if (!j.libres) return t.mover;
    if (j.aviso === 'recoger') return t.recogido;
    if (j.aviso === 'doblado') return t.doblado;
    if (j.aviso === 'plantar') return t.acierto;
    return t.pistas[j.ronda];
  }
  function describir() {
    const sinCubrir = j.plano.vientos.filter(v => j.cortes[v] === 4);
    const vientos = (lado: number) =>
      sinCubrir
        .filter(v => Math.floor(v / 4) === lado)
        .map(v => 1 + (v % 4))
        .join(', ') || t.protegidas;
    const macetas =
      j.plano.macetas
        .filter(i => fila(i) === fila(j.foco))
        .map(i => columna(i) + 1)
        .join(', ') || '—';
    return [
      t.donde(j.foco),
      t.macetas + ' ' + macetas,
      t.izquierda + ' ' + vientos(0),
      t.arriba + ' ' + vientos(1),
      j.matos.length ? t.ocupadas + ' ' + j.matos.map(t.donde).join('. ') : t.libre,
    ].join('. ');
  }
  const texto = (obj: Element, v: string) => {
    if (obj.textContent !== v) obj.textContent = v;
  };
  function enCurso() {
    return j.completa && !j.reducida && j.lluvia < (j.fin ? 1.85 : 0.48);
  }
  function actualizarPanel() {
    recordar();
    const gesto = j.gesto(),
      cargando = j.reservado || enCurso();
    const s = j.fin
      ? t.salir
      : j.completa
        ? t.siguiente
        : j.reservado
          ? t.espera
          : j.guiada
            ? gesto === 'recoger'
              ? t.levantar
              : t.resolver
            : gesto === 'recoger'
              ? t.recoger
              : gesto === 'plantar'
                ? t.plantar
                : t.buscar;
    const mensajeActual = mensaje();
    const id = [j.ronda, j.foco, cambios, j.guiada, cargando, s, mensajeActual].join('-');
    if (id === previa) return;
    previa = id;
    texto(cuenta, t.marca(j.ronda, j.limpios, j.plano.vientos.length));
    texto(nombre, j.fin ? t.fin : t.fases[j.ronda] + (j.completa ? '' : ' · ' + t.reserva(j.libres)));
    texto(aviso, mensajeActual);
    texto(lectura, j.completa || j.pausa ? '' : describir());
    texto(teclas, j.guiada ? t.guiaActiva : t.mandos);
    texto(pausa, j.pausa ? rotulo.continuar : rotulo.pausa);
    texto(guia, j.guiada ? t.ocultar : t.guia);
    texto(principal, s);
    texto(otra, t.otra);
    guia.setAttribute('aria-pressed', String(j.guiada));
    principal.setAttribute('aria-disabled', String(cargando));
    panel.classList.toggle('cruzar', j.completa);
    panel.classList.toggle('ayudando', j.guiada && !j.completa);
    panel.classList.toggle('pausado', j.pausa);
    guia.hidden = reinicio.hidden = j.pausa || j.completa;
    pausa.hidden = j.completa;
    principal.hidden = j.pausa;
    otra.hidden = !j.fin || cargando;
    ajustar = true;
  }
  function montar(s?: Surco, reiniciar = false) {
    mandos.soltar();
    audio.callar();
    j = new Aguadas(s, j.guiada, reducido.matches);
    cambios = 0;
    ultima = j.celda;
    premio = false;
    previa = '';
    if (reiniciar) recordar(true);
    actualizarPanel();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa || j.reservado || enCurso()) return;
    if (j.fin) return cerrar();
    if (j.completa) return montar(j.marca);
    if (j.gesto() === 'piedra' || j.gesto() === 'lleno') return ayudar();
    mandos.soltar();
    j.accion();
    actualizarPanel();
  }
  function pausar() {
    if (!abierto() || j.completa) return;
    mandos.soltar();
    j.pausar();
    audio.callar();
    actualizarPanel();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar() {
    if (!j.activa) return;
    mandos.soltar();
    j.cambiarGuia();
    actualizarPanel();
    principal.focus({ preventScroll: true });
  }
  function volver() {
    if (j.activa) montar({ ronda: j.ronda, celda: j.plano.inicio, matos: [] }, true);
  }
  const mandos = mandosAguada(
    panel,
    campo,
    control.signal,
    maqueta,
    () => j,
    accion,
    pausar,
    ayudar,
    volver,
    cerrar,
    actualizarPanel,
  );
  vincular(cerrar, pausar, accion, ayudar, volver);
  otra.onclick = () => montar();
  observar(
    puerto,
    () => j.pausa,
    pausar,
    mandos.soltar,
    b => {
      j.reducida = b;
      mandos.soltar();
      ajustar = true;
    },
    () => {
      ajustar = true;
    },
  );
  actualizarPanel();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!ajustar && ancho === w && alto === h && (j.pausa || (j.lluvia >= 2.45 && !j.sonidos.length))) return;
      mandos.avanzar(dt);
      j.actualizar(dt);
      if (j.completa) mandos.soltar();
      for (const efecto of j.sonidos.splice(0)) {
        if (!audio.sonar(efecto) && (efecto === 'canal' || efecto === 'lluvia')) sonido(j.fin);
      }
      actualizarPanel();
      if (ajustar || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        marco = ventanaDiorama(campo, w, h);
        ajustar = false;
      }
      maqueta.presentar(j, w, h, marco);
      renderer.render(maqueta.escena, maqueta.camara);
    },
  };
}

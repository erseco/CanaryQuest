import type { WebGLRenderer } from 'three';
import { VIAJE_GOTA as t, DISCO as b } from '../../../data/dialogos';
import { GotaDeNiebla } from '../../../sistemas/GotaDeNiebla';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { paisaje } from './escena';
import { frasco } from './frasco';
import { conducir } from './mandos';
import { sonidosDeAgua } from './sonido';
import './juego.css';

function explicar(j: GotaDeNiebla, tactil: boolean) {
  if (j.final) return t.final;
  if (j.fase === 'llegada') return t.paso[j.etapa];
  if (j.fase === 'poro') return t.vuelo;
  if (j.guia) {
    if (j.accionGuia === 'poro') return t.cruzar;
    const a = j.pasos[1];
    const hacia = a.x > j.x ? t.derecha : a.x < j.x ? t.izquierda : a.z > j.z ? t.abajo : t.arriba;
    return j.accionGuia === 'salto' ? t.brinco(hacia) : t.guiada(j.pasoSugerido, hacia);
  }
  if (j.enPoro !== -1 && j.zonaActual === 'cruzar') return t.cruzar;
  if (j.t - j.choque < 0.995 && j.h < 0.08) return t.tope;
  if (j.abierta) {
    if (j.zonaActual === 'salida') return t.fondo;
    return t.pasa[j.etapa];
  }
  if (j.t - j.borde < 1.356) return t.aun;
  if (j.corriente) return t.movimiento;
  if (j.zonaActual === 'cruzar') return t.vuelveAlPoro;
  if (j.zonaActual === 'abajo') return t.otraAbajo;
  if (j.zonaActual === 'arriba') return j.gotasDeMiLado === 1 ? t.otraArriba : t.lapilli;
  if (j.etapa === 2) return t.paleosuelo;
  if (j.fase === 'inicio' || j.cantidad === 0) return tactil ? t.yema : t.inicio;
  return t.buscar;
}
function accionSiguiente(j: GotaDeNiebla) {
  if (j.final) return t.mirar;
  if (j.fase === 'llegada') return t.seguirViaje;
  if (j.fase === 'poro') return t.entrar;
  if (j.guia) return j.accionGuia === 'salto' ? t.saltar : j.accionGuia === 'poro' ? t.entrar : t.avanzar;
  return j.enPoro === -1 ? t.saltar : j.zonaActual === 'cruzar' ? t.entrar : t.volverPoro;
}
export function rodar(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  desde: number | undefined,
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
    cuenta,
    nombre,
    aviso,
    campo,
    reducido,
    control,
    abierto,
    vincular,
    observar,
  } = tableroDisco(libro ? t.regalo : t.titulo, t.volver, t.teclado);
  panel.classList.add('gota');
  const pie = panel.querySelector('footer small')!;
  const j = new GotaDeNiebla(desde, reducido.matches);
  const tactil = window.matchMedia('(pointer: coarse)');
  const audio = sonidosDeAgua(salida);
  let mundo = libro ? undefined : paisaje(),
    premio = libro ? frasco() : undefined;
  let medir = true,
    sucio = true,
    w = 0,
    h = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 };
  let guardado = j.etapa,
    previo = '';
  function ajustar() {
    medir = sucio = true;
  }
  function pintar() {
    if (!premio && (j.fase === 'llegada' || j.final) && j.etapa + 1 > guardado) {
      guardado = j.etapa + 1;
      guardar(j.final ? undefined : guardado);
    }
    const cerca = premio?.cerca();
    const texto = j.pausa ? t.pausa : premio ? (cerca ? t.agua : t.til) : explicar(j, tactil.matches);
    const tecla = premio ? t.lluvia : accionSiguiente(j);
    const pieTexto = premio ? t.dedos : j.guia ? t.accesible : tactil.matches ? t.tactil : t.teclado;
    const escala = j.etapa;
    const clave = [texto, tecla, pieTexto, escala, j.cantidad, j.fase, j.guia, j.pausa, cerca].join('|');
    if (previo === clave) return;
    previo = clave;
    ajustar();
    nombre.textContent = premio ? (cerca ? t.corte : t.frasco) : t.estratos[escala];
    cuenta.textContent = premio ? t.fecha : t.cuenta(escala, j.cantidad);
    aviso.textContent = texto;
    pausa.textContent = j.pausa ? b.continuar : b.pausa;
    principal.textContent = tecla;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(j.fase === 'poro'));
    guia.hidden = j.pausa || (!premio && !j.enMarcha);
    guia.textContent = premio ? (cerca ? t.conjunto : t.detalle) : j.guia ? t.libre : t.guia;
    guia.setAttribute('aria-pressed', String(premio ? cerca : j.guia));
    reinicio.hidden = !!premio || j.pausa || !j.enMarcha || j.fase === 'inicio';
    pie.textContent = pieTexto;
    panel.classList.toggle('cruzar', !premio && j.abierta);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('frasco', !!premio);
    panel.classList.toggle('porPasos', j.guia && !premio);
  }
  function emitir() {
    for (const s of j.sonidos.splice(0)) {
      if (!audio.sonar(s) && (s === 'perla' || s === 'salida' || s === 'final')) sonido(s === 'final');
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
    if (!abierto() || guia.hidden) return;
    mando.soltar();
    if (premio) premio.acercar();
    else j.alternar();
    continuar();
  }
  function volver() {
    if (!abierto() || reinicio.hidden) return;
    mando.soltar();
    audio.callar();
    j.repetir();
    continuar();
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (premio) {
      premio.llover(j.reducido);
      if (!audio.sonar('lluvia')) sonido(true);
    } else if (j.final) {
      mando.soltar();
      mundo?.cerrar();
      mundo = undefined;
      premio = frasco();
      panel.setAttribute('aria-label', t.regalo);
    } else {
      j.accion();
      if (!j.enMarcha) mando.soltar();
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
    leer: (x, z) => mundo?.leer(x, z, j) ?? { x: j.x, z: j.z },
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
      const quieta = premio ? !premio.enMarcha() : j.reducido && (j.guia || j.final || j.fase === 'llegada');
      if (!medir && !sucio && w === ancho && h === alto && (j.pausa || quieta)) return;
      const rodando = j.enMarcha;
      if (!premio) j.avanzar(dt);
      if (rodando && !j.enMarcha) mando.soltar();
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

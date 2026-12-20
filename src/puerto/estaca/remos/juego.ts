import type { WebGLRenderer } from 'three';
import { REMOS as t, DISCO as b } from '../../../data/dialogos';
import { LanchaCaletera } from '../../../sistemas/LanchaCaletera';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { bahia } from './escena';
import { miniatura } from './miniatura';
import { remos } from './mandos';
import { sonidosABordo } from './sonido';
import './juego.css';

function explicar(j: LanchaCaletera, tactil: boolean) {
  switch (j.fase) {
    case 'muelle':
      if (j.guia) return t.accesible;
      if (j.entregas) return tactil ? t.tocar : t.partir;
      return tactil ? t.puerto : t.inicio;
    case 'remar':
      if (j.guia) return t.libre;
      if (j.golpe) return t.rocas;
      if (j.aconsejado > j.x + 0.61) return t.derecha;
      if (j.aconsejado < j.x - 0.61) return t.izquierda;
      if (j.falta < 4.197) return j.tramo === 2 ? t.entrega : t.entrar;
      return t.frente;
    case 'apuntar':
      if (j.guia) return t.quieto;
      if (j.centrado) return t.dentro;
      return j.t - j.fallo < 0.65 ? t.otra : t.cabo;
    case 'lanzar':
      return t.vuelo;
    case 'izar':
      return t.atado;
    case 'descanso':
      return t.relatos[j.entregas - 1];
    case 'fin':
      return t.llegada;
  }
}
function accionSiguiente(j: LanchaCaletera) {
  switch (j.fase) {
    case 'muelle':
      return t.salir;
    case 'remar':
      return t.remar;
    case 'apuntar':
      return t.lanzar;
    case 'lanzar':
      return t.alVuelo;
    case 'izar':
      return t.izando;
    case 'descanso':
      return t.continuar;
    case 'fin':
      return t.mirar;
  }
}
export function bogar(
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
  panel.classList.add('caletera');
  const pie = panel.querySelector('footer small')!;
  const j = new LanchaCaletera(desde, reducido.matches);
  const tactil = window.matchMedia('(pointer: coarse)');
  const audio = sonidosABordo(salida);
  let mundo = libro ? undefined : bahia(),
    premio = libro ? miniatura() : undefined;
  let medir = true,
    sucio = true,
    w = 0,
    h = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 };
  let guardado = j.entregas,
    previo = '';
  function ajustar() {
    medir = sucio = true;
  }
  function pintar() {
    if (!premio && j.entregas > guardado) {
      guardado = j.entregas;
      guardar(j.final ? undefined : guardado);
    }
    const cerca = premio?.cerca();
    const texto = j.pausa ? t.pausa : premio ? (cerca ? t.embolos : t.vapor) : explicar(j, tactil.matches);
    const tecla = premio ? t.cuerda : accionSiguiente(j);
    const pieTexto = premio ? t.dedos : j.guia ? t.accesible : tactil.matches ? t.tactil : t.teclado;
    const escala = j.fase === 'descanso' ? j.entregas - 1 : j.tramo;
    const clave = [texto, tecla, pieTexto, escala, j.fase, j.guia, j.pausa, cerca].join('|');
    if (previo === clave) return;
    previo = clave;
    ajustar();
    nombre.textContent = premio ? (cerca ? t.motor : t.buque) : t.escala[escala];
    cuenta.textContent = premio ? t.fecha : t.cuenta(escala);
    aviso.textContent = texto;
    pausa.textContent = j.pausa ? b.continuar : b.pausa;
    principal.textContent = tecla;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(j.fase === 'lanzar' || j.fase === 'izar'));
    guia.hidden = j.pausa || (!premio && (j.final || j.fase === 'lanzar' || j.fase === 'izar'));
    guia.textContent = premio ? (cerca ? t.conjunto : t.detalle) : j.guia ? t.normal : t.guia;
    guia.setAttribute('aria-pressed', String(premio ? cerca : j.guia));
    reinicio.hidden = !!premio || j.pausa || j.final || j.fase === 'muelle' || j.fase === 'descanso';
    pie.textContent = pieTexto;
    panel.classList.toggle('cruzar', !premio && j.fase === 'apuntar' && j.centrado);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('volante', !!premio);
    panel.classList.toggle('lanzar', j.fase === 'apuntar');
  }
  function emitir() {
    for (const s of j.sonidos.splice(0)) {
      if (!audio.sonar(s) && (s === 'acercar' || s === 'carga' || s === 'sirena')) sonido(s === 'sirena');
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
    else j.ayudar();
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
      premio.cuerda(j.reducido);
      if (!audio.sonar('sirena')) sonido(true);
    } else if (j.final) {
      mando.soltar();
      mundo?.cerrar();
      mundo = undefined;
      premio = miniatura();
      panel.setAttribute('aria-label', t.regalo);
    } else j.accion();
    continuar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  const mando = remos(panel, campo, principal, control.signal, j, {
    cerrar,
    pausar,
    accion,
    guia: ayudar,
    volver,
    maqueta: () => !!premio,
    leer: x => mundo?.leer(x) ?? j.x,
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
      const quieta = premio
        ? !premio.enMarcha()
        : j.reducido && (j.fase === 'muelle' || j.fase === 'descanso' || j.final);
      if (!medir && !sucio && w === ancho && h === alto && (j.pausa || quieta)) return;
      const remando = j.fase === 'remar';
      j.actualizar(dt);
      if (remando && j.fase !== 'remar') mando.soltar();
      if (!j.pausa && premio?.avanzar(dt, j.reducido)) audio.sonar('maquina');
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

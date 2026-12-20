import type { WebGLRenderer } from 'three';
import { Quesadillas } from '../../../sistemas/Quesadillas';
import { QUESADILLAS as t, DISCO as botones } from '../../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { mandos } from './mandos';
import { cocina } from './maqueta';
import { sonidosCocina } from './sonido';
import './juego.css';

function explicar(j: Quesadillas) {
  if (j.pausa) return t.pausa;
  if (j.etapa === 0) return j.completo ? t.molido : j.guia ? t.molinoGuia : t.molino;
  if (j.etapa === 1) {
    if (j.completo) return t.alHorno;
    if (j.movimiento?.gesto === 'cucharada') return t.vertiendo;
    if (j.centrada >= 0) return t.llenar;
    if (j.aviso) return t.lleno;
    return j.guia ? t.alinearGuia : t.alinear;
  }
  if (j.movimiento?.gesto === 'pala') return t.fuera;
  if (j.caliente >= 0) return t.prisa;
  if (j.dorada >= 0) return t.dorada;
  if (j.rescate >= 0) return t.rescate;
  if (j.guia) return j.centrada >= 0 ? t.sinPrisa : t.hornoGuia;
  return j.alFuego ? t.espera : t.horno;
}
function orden(j: Quesadillas) {
  if (j.completo) return t.siguiente[j.etapa];
  if (j.movimiento) return t.paso;
  if (j.etapa === 0) return t.vueltas[Number(j.guia)];
  if (j.etapa === 2 && j.dorada >= 0) return t.sacar;
  if (j.centrada < 0) return t.mover;
  if (j.etapa === 1) return t.verter;
  return j.guia ? t.dorar : t.esperar;
}

export function abrirCocina(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  inicio: number | undefined,
  practica: boolean,
  guardar: (n?: number) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
  libro?: HTMLDialogElement,
  verHotel?: () => void,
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
  } = tableroDisco(libro ? t.regalo : t.titulo, libro ? t.mirar : t.reintentar, libro ? t.libro : t.mandos);
  panel.classList.add('quesadillas');
  const audio = sonidosCocina(salida);
  let j = libro ? Quesadillas.paraCaja(reducido.matches) : new Quesadillas(practica ? 0 : inicio, reducido.matches);
  let v = cocina(j.fin ? 3 : j.etapa);
  let guardados = j.hechos,
    premio = false,
    previo = '',
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 };
  let pagina = 0,
    giro = 0,
    angulo = 0;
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
  function pintar() {
    recordar();
    const msg = j.pausa ? t.pausa : j.fin ? (libro ? t.receta[pagina] : premio ? t.lista : t.repeticion) : explicar(j);
    const mando = j.fin ? (libro ? t.leer : t.cerrar) : orden(j);
    const id = [j.hechos, j.etapa, j.guia, j.completo, msg, mando, !!j.movimiento, j.caliente].join('|');
    if (previo === id) return;
    previo = id;
    cuenta.textContent = libro ? t.hoja(pagina) : t.rotulo(j.etapa, j.cuenta);
    nombre.textContent = j.fin ? t.regalo : t.nombres[j.etapa];
    aviso.textContent = msg;
    pausa.textContent = j.pausa ? botones.continuar : botones.pausa;
    guia.textContent = j.fin ? t.girar : j.guia ? t.libre : t.guiar;
    principal.textContent = mando;
    otra.textContent = libro ? t.mapaHotel : t.otra;
    if (j.fin) guia.removeAttribute('aria-pressed');
    else guia.setAttribute('aria-pressed', String(j.guia));
    for (const b of [guia, principal, reinicio]) b.setAttribute('aria-disabled', String(!!j.movimiento));
    reinicio.title = j.fin ? t.mirar : t.reintentar;
    reinicio.setAttribute('aria-label', reinicio.title);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia && !j.completo);
    panel.classList.toggle('listo', j.completo || j.dorada >= 0 || (j.etapa === 1 && j.centrada >= 0));
    panel.classList.toggle('prisa', j.caliente >= 0 && !j.pausa);
    guia.hidden = reinicio.hidden = j.pausa || (j.completo && !j.fin);
    principal.hidden = j.pausa;
    otra.hidden = (!!libro && !verHotel) || j.pausa || !j.fin;
    panel.querySelector('footer small')!.textContent = libro ? t.libro : j.fin ? t.recuerdo : t.mandos;
    medir = cambio = true;
  }
  function girar(x: number, y: number) {
    giro += x;
    angulo = Math.max(-0.32, Math.min(0.32, angulo + y));
    cambio = true;
  }
  function instalar(otra: Quesadillas) {
    soltar();
    audio.callar();
    giro = angulo = 0;
    if (otra.etapa !== j.etapa || otra.fin !== j.fin) {
      v.cerrar();
      v = cocina(otra.fin ? 3 : otra.etapa);
    }
    j = otra;
    previo = '';
    pintar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa || j.movimiento) return;
    if (j.fin) {
      if (libro) {
        pagina = (pagina + 1) % t.receta.length;
        pintar();
        audio.sonar('centrado');
      } else cerrar();
    } else if (j.completo) instalar(new Quesadillas(j.hechos, reducido.matches, j.guia));
    else {
      soltar();
      j.accion();
      pintar();
    }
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
    if (j.pausa || j.movimiento) return;
    soltar();
    if (j.fin) girar(-Math.PI / 4, 0);
    else j.cambiarGuia();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function volver() {
    if (j.pausa || j.movimiento) return;
    if (j.fin) {
      soltar();
      giro = angulo = 0;
      cambio = true;
    } else if (!j.completo) instalar(new Quesadillas(j.hechos, reducido.matches, j.guia));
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
    recordar,
  );
  vincular(cerrar, pausar, accion, ayudar, volver);
  otra.onclick = () => {
    if (!abierto() || j.pausa || !j.fin) return;
    if (libro && verHotel) {
      cerrar();
      libro.close();
      verHotel();
    } else if (!libro) {
      premio = false;
      instalar(new Quesadillas(0, reducido.matches, j.guia));
    }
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
      if (!cambio && !medir && w === ancho && h === alto && (j.pausa || (j.fin && j.reducido))) return;
      const hechos = j.hechos;
      j.actualizar(dt);
      if (hechos !== j.hechos) {
        if (j.fin) {
          v.cerrar();
          v = cocina(3);
        }
        if (j.completo) {
          soltar();
          principal.focus({ preventScroll: true });
        }
      }
      for (const s of j.sonidos.splice(0)) {
        if (!audio.sonar(s) && ['queso', 'timbre', 'caja'].includes(s)) sonido(j.fin);
      }
      pintar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        marco = ventanaDiorama(campo, w, h);
        medir = false;
      }
      v.presentar(j, w, h, marco, giro, angulo);
      renderer.render(v.escena, v.camara);
      cambio = false;
    },
  };
}

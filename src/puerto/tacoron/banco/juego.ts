import type { WebGLRenderer } from 'three';
import { GUELDES as t, DISCO as b } from '../../../data/dialogos';
import { BancoDeGueldes } from '../../../sistemas/BancoDeGueldes';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { ensenada } from './escena';
import { movil } from './movil';
import { timon } from './mandos';
import { sonidosCalmas, VIDRIOS } from './sonido';
import './juego.css';

function explicar(j: BancoDeGueldes) {
  if (j.parte === 'lista') return j.guia ? t.sinPrisa : t.inicio;
  if (j.final) return t.llegada;
  if (j.parte === 'respiro') return t.descanso[j.tramo];
  if (j.cruzando) return j.abrir ? t.cruzando : t.unirse;
  if (j.enPaso) return t.saliendo;
  if (j.siguiente.tipo === 'sombra' && j.orden === 'abrir') return t.sombra;
  if (j.guia && j.orden === 'bien') return t.cruzar;
  if (j.espera && (j.orden === 'derecha' || j.orden === 'izquierda')) {
    return j.abrir ? t.doble : t.espera;
  }
  return t.orden[j.orden];
}
function accionSiguiente(j: BancoDeGueldes) {
  if (j.parte === 'lista') return t.listo;
  if (j.final) return t.tocar;
  if (j.parte === 'respiro') return t.seguirTramo;
  if (j.enPaso) return t.paso;
  if (j.guia && j.orden === 'bien') return t.avanzar;
  return j.abrir ? t.cerrar : t.abrir;
}
export function nadar(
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
  panel.classList.add('gueldes');
  const pie = panel.querySelector('footer small')!;
  const j = new BancoDeGueldes(desde, reducido.matches);
  const tactil = window.matchMedia('(pointer: coarse)');
  const audio = sonidosCalmas(salida);
  let mundo = libro ? undefined : ensenada(),
    premio = libro ? movil() : undefined;
  let medir = true,
    sucio = true,
    w = 0,
    h = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 };
  let guardado = j.tramos,
    previo = '',
    nota = -1,
    siguiente = 5,
    instante = 0,
    ultimaNota = -2;
  function ajustar() {
    medir = sucio = true;
  }
  function pintar() {
    if (!premio && j.tramos > guardado) {
      guardado = j.tramos;
      guardar(j.final ? undefined : guardado);
    }
    const texto = j.pausa ? t.pausa : premio ? (nota < 0 ? t.libre : t.nota(t.notas[nota])) : explicar(j);
    const tecla = premio ? t.soplar : accionSiguiente(j);
    const pieTexto = premio ? t.tocarPeces : j.guia ? t.accesible : tactil.matches ? t.tactil : t.teclado;
    const clave = [texto, tecla, pieTexto, j.tramo, j.paso, j.parte, j.guia, j.pausa].join('|');
    if (previo === clave) return;
    previo = clave;
    ajustar();
    nombre.textContent = premio ? t.regalo : t.tramos[j.tramo];
    cuenta.textContent = premio
      ? t.rotulo
      : t.cuenta(j.tramo, Math.min(j.paso + 1, j.canales.length), j.canales.length);
    aviso.textContent = texto;
    pausa.textContent = j.pausa ? b.continuar : b.pausa;
    principal.textContent = tecla;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(!premio && j.enPaso));
    guia.hidden = !!premio || j.pausa || j.final;
    guia.textContent = j.guia ? t.normal : t.guia;
    guia.setAttribute('aria-pressed', String(j.guia));
    reinicio.hidden = !!premio || j.pausa || !j.nadando;
    pie.textContent = pieTexto;
    panel.classList.toggle('cruzar', !premio && j.nadando && j.orden === 'bien');
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('carillon', !!premio);
  }
  function emitir() {
    for (const s of j.olas.splice(0)) {
      if (!audio.sonar(s) && (s === 'alivio' || s === 'movil')) sonido(s === 'movil');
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
    j.ayudar();
    continuar();
  }
  function volver() {
    if (!abierto() || reinicio.hidden) return;
    mando.soltar();
    audio.callar();
    j.repetir();
    continuar();
  }
  function sonidoPez(i: number) {
    if (!premio || j.pausa || !abierto()) return;
    audio.sonar(VIDRIOS[i]);
    premio.nota(i);
    nota = i;
    ultimaNota = j.t;
    sucio = true;
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (premio) {
      siguiente = 1;
      instante = j.t + 0.153;
      sonidoPez(0);
    } else if (j.final) {
      mando.soltar();
      mundo?.cerrar();
      mundo = undefined;
      premio = movil();
      panel.setAttribute('aria-label', t.regalo);
    } else j.accion();
    continuar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  const mando = timon(panel, campo, principal, control.signal, j, {
    cerrar,
    pausar,
    accion,
    guia: ayudar,
    volver,
    libre: () => !!premio,
    pez: x => premio?.tocar(x),
    sonar: i => {
      siguiente = 5;
      sonidoPez(i);
      pintar();
    },
    punto: (x, y) => mundo?.leer(x, y) ?? { x: j.x, s: 0 },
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
      if (
        !medir &&
        !sucio &&
        w === ancho &&
        h === alto &&
        (j.pausa || (j.reducido && (premio ? siguiente === 5 && j.t - ultimaNota > 1.3 : !j.nadando)))
      )
        return;
      j.actualizar(dt);
      if (!j.pausa && premio && siguiente < 5 && j.t >= instante) {
        sonidoPez(siguiente++);
        instante += 0.153;
      }
      emitir();
      pintar();
      if (medir || ancho !== w || alto !== h) {
        w = ancho;
        h = alto;
        marco = ventanaDiorama(campo, w, h);
        medir = false;
      }
      if (premio) {
        premio.presentar(j.t, j.reducido, w, h, marco);
        renderer.render(premio.escena, premio.camara);
      } else if (mundo) {
        mundo.presentar(j, w, h, marco);
        renderer.render(mundo.escena, mundo.camara);
      }
      sucio = false;
    },
  };
}

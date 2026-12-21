import type { WebGLRenderer } from 'three';
import { BAJON as t, DISCO as b } from '../../data/dialogos';
import { ElBajon } from '../../sistemas/ElBajon';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { tableroDisco } from '../teide/disco/tablero';
import type { SalidaSilbo } from '../vozSilbo';
import type { Inmersion } from '../../sistemas/Campana';
import { explorar } from './escena';
import { campana } from './campana';
import { conducir } from './mandos';
import { sonidosDelMar } from './sonido';
import './juego.css';

function explicar(j: ElBajon, tactil: boolean) {
  if (j.hallazgo) return t.libreta[j.zona];
  if (j.ocupado) return j.enViaje ? t.viajando : j.ecos ? t.espera : t.anclando;
  if (j.amarrado) {
    if (j.centrado) return t.listo;
    if (!j.guia && !tactil && j.aviso === 'fallo') return j.error > 0 ? t.izquierda : t.derecha;
    const tarea = j.ecos === 0 ? t.apuntando[j.zona] : j.zona === 1 ? t.subiendo : j.ecos === 1 ? t.manchas : t.aleta;
    return tarea + ' ' + (j.guia ? t.guiaGiro : tactil ? t.tocar : t.mover);
  }
  if (j.guia) return t.pasos;
  if (j.aviso === 'rumbo') return t.sonar;
  if (j.aviso === 'roce') return t.atasco;
  if (!j.faltan) return t.amarrar;
  if (j.paso) return t.proximo;
  if (j.zona === 2) return t.finalRuta;
  if (j.zona === 1) return t.rapida;
  return tactil ? t.inicioTacto : t.inicio;
}
function teclaPrincipal(j: ElBajon) {
  if (j.ocupado) return t.esperaBreve;
  if (j.final) return t.premio;
  if (j.hallazgo) return t.sigue;
  if (j.amarrado) return j.centrado ? t.registra : j.guia ? t.apunta : t.pista;
  return j.guia ? t.avanzar : t.sonda;
}
export function sumergir(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  desde: Inmersion | undefined,
  guardar: (n?: Inmersion) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
  aLaPlaza?: () => void,
) {
  const {
    panel,
    pausa,
    guia,
    reinicio,
    principal,
    otra: plaza,
    cuenta,
    nombre,
    aviso,
    campo,
    reducido,
    control,
    abierto,
    vincular,
    observar,
  } = tableroDisco(libro ? t.regalo : t.titulo, t.reiniciar, t.teclado);
  panel.classList.add('bajon');
  const pie = panel.querySelector('footer small')!;
  const j = new ElBajon(desde, reducido.matches);
  const tactil = window.matchMedia('(pointer: coarse)');
  const audio = sonidosDelMar(salida);
  let mundo = libro ? undefined : explorar(),
    premio = libro ? campana() : undefined;
  let medir = true,
    sucio = true,
    w = 0,
    h = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 };
  let guardado = j.version,
    previo = '';
  function ajustar() {
    medir = sucio = true;
  }
  function pintar() {
    if (!premio && j.version !== guardado) {
      guardado = j.version;
      guardar(j.registro);
    }
    const cerca = premio?.cerca();
    const texto = j.pausa
      ? premio
        ? t.quieto
        : t.pausa
      : premio
        ? t.ficha[premio.especie()]
        : explicar(j, tactil.matches);
    const tecla = premio ? t.recorre : teclaPrincipal(j);
    const pieTexto = premio
      ? t.girar
      : j.guia
        ? t.accesible
        : j.amarrado
          ? tactil.matches
            ? t.dedo
            : t.camara
          : tactil.matches
            ? t.tactil
            : t.teclado;
    const dato = premio ? t.regalo : j.amarrado ? t.pulsos(j.ecos, j.zona + 1) : t.cuenta(j.zona + 1);
    const listo = !!premio || !j.ocupado,
      ahora = !premio && j.centrado && !j.pausa;
    const clave = [texto, tecla, pieTexto, dato, listo, ahora, j.zona, j.guia, j.pausa, cerca].join('|');
    if (previo === clave) return;
    previo = clave;
    ajustar();
    nombre.textContent = premio ? t.especies[premio.especie()] : t.tramos[j.zona];
    cuenta.textContent = dato;
    if (aviso.textContent !== texto) aviso.textContent = texto;
    pausa.textContent = j.pausa ? b.continuar : b.pausa;
    principal.textContent = tecla;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(!listo));
    guia.hidden = j.pausa || (!premio && j.hallazgo);
    guia.textContent = premio ? (cerca ? t.menos : t.mas) : j.guia ? t.libre : t.guia;
    guia.setAttribute('aria-pressed', String(premio ? cerca : j.guia));
    reinicio.hidden = !!premio || j.pausa || j.hallazgo;
    plaza.hidden = !premio || j.pausa || !aLaPlaza;
    pie.textContent = pieTexto;
    panel.classList.toggle('lectura', ahora);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('cristal', !!premio);
  }
  function emitir() {
    for (const s of new Set(j.sonidos.splice(0))) {
      if (!audio.sonar(s) && ['murion', 'banco', 'turbina', 'mero', 'amarre'].includes(s)) sonido(s === 'mero');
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
    j.volver();
    continuar();
  }
  function accion() {
    if (!abierto() || j.pausa || (!premio && j.ocupado)) return;
    mando.soltarPuntero();
    if (premio) {
      premio.cambiar();
      if (!audio.sonar('campana')) sonido(true);
    } else if (j.final) {
      mando.soltar();
      mundo?.cerrar();
      mundo = undefined;
      premio = campana();
      if (!audio.sonar('campana')) sonido(true);
      panel.setAttribute('aria-label', t.regalo);
    } else {
      j.accion();
    }
    continuar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  plaza.textContent = t.plaza;
  plaza.setAttribute('aria-label', t.buscar);
  plaza.onclick = () => {
    if (!abierto() || plaza.hidden) return;
    cerrar();
    aLaPlaza?.();
  };
  const mando = conducir(panel, campo, principal, control.signal, j, {
    cerrar,
    pausar,
    accion,
    guia: ayudar,
    volver,
    maqueta: () => !!premio,
    leer: (x, y) => mundo?.leer(x, y) ?? { x: j.x, y: j.y },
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
      emitir();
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
      const quieta = j.reducido && (!!premio || (!j.activo && !j.ocupado));
      const aviso = j.aviso;
      if (!premio) j.avanzar(dt);
      if (!medir && !sucio && w === ancho && h === alto && (j.pausa || (quieta && aviso === j.aviso))) return;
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

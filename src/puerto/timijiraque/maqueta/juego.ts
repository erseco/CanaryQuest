import type { WebGLRenderer } from 'three';
import { SALINAS as t, DISCO as b } from '../../../data/dialogos';
import { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import type { Salinas } from '../../../sistemas/Salinas';
import type { Atuendo } from '../../../sistemas/Viajero';
import { maqueta } from './escena';
import { molinillo } from './molinillo';
import { conducir } from './mandos';
import { sonidosDeSal } from './sonido';
import './juego.css';

function explicar(j: AguaQueSube, tactil: boolean) {
  if (j.final) return t.final;
  if (j.fase === 'bomba') return t.bombeando;
  if (j.fase === 'llave') return t.giro;
  if (j.fase === 'sal') return t.cosecha;
  if (j.fase === 'salto' || j.viaje) return t.sobre;
  const paso = j.sugerencia;
  if (j.cruce < 2) {
    if (paso.tipo === 'andar') return tactil && !j.guia ? t.tocaBomba : t.inicio;
    if (j.golpes < 2) {
      if (j.quieto) return j.golpes ? t.otraVez : j.cruce ? t.segunda : t.aMano;
      if (j.aTiempo) return t.sube;
      if (j.tiempo - j.fallo < 1.38) return t.baja;
      return j.cruce ? t.arriba : t.aqui;
    }
    if (!j.conectado) return t.cruzando;
    if (j.indice % 3 === 2) return t.llegas;
    return j.quieto ? t.sinPrisa : tactil ? t.tocaCorcho : t.salto;
  }
  if (j.tiempo - j.fallo < 1.18) return t.fuera;
  if (paso.tipo === 'soplar') {
    if (j.hayBrisa) return t.brisa;
    if (j.tiempo - j.cambio < 1.198) return t.alSol;
    if (j.accionLocal.tipo === 'soplar' && !j.guia) return t.sopla;
    return j.lluvias[paso.k] === 1 ? t.secando : t.regar(t.nombra[paso.k]);
  }
  if (paso.tipo === 'barrer') return t.recoger;
  if (paso.tipo === 'andar' && paso.hasta.z !== 0)
    return tactil && !j.guia ? t.salLista : t.andarSal(t.nombra[j.cuece]);
  if (paso.tipo === 'andar' && !j.guia && j.cercaDeRueda() === -1) return t.pasaRueda;
  if (j.cuece === 0 && (!j.retirado(2) || !j.retirado(3))) return t.derecha;
  if (j.cuece > 1 && !j.retirado(j.cuece ^ 1)) return t.sigue;
  return t.llena;
}
function teclaPrincipal(j: AguaQueSube) {
  switch (j.accionLocal.tipo) {
    case 'andar':
      return j.cruce < 2 ? t.palanca : t.pisar;
    case 'impulsar':
      return t.bombear;
    case 'saltar':
      return t.saltar;
    case 'barrer':
      return t.barrer;
    case 'girar':
      return t.abrir;
    case 'soplar':
      return t.soplar;
    case 'mirar':
      return t.premio;
  }
}
export function cosechar(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  ropa: Atuendo,
  desde: Salinas | undefined,
  guardar: (n?: Salinas) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
  alHotel?: () => void,
) {
  const {
    panel,
    pausa,
    guia,
    reinicio,
    principal,
    otra: hotel,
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
  panel.classList.add('salinas');
  const pie = panel.querySelector('footer small')!;
  const j = new AguaQueSube(desde, reducido.matches);
  const tactil = window.matchMedia('(pointer: coarse)');
  const audio = sonidosDeSal(salida);
  let mundo = libro ? undefined : maqueta(ropa),
    premio = libro ? molinillo() : undefined;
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
      guardar(j.recuerdo);
    }
    const cerca = premio?.cerca();
    const texto = j.pausa
      ? premio
        ? t.quieto
        : t.pausa
      : premio
        ? cerca
          ? t.atras
          : t.aire
        : explicar(j, tactil.matches);
    const tecla = premio ? t.accionar : teclaPrincipal(j);
    const pieTexto = premio ? t.girar : j.guia ? t.accesible : tactil.matches ? t.tactil : t.teclado;
    const dato = premio ? t.efemeride : j.cruce === 2 ? t.cestos(j.recogidos) : t.cuenta(j.golpes);
    const listo = !!premio || j.final || (j.libre && !j.anda && !j.hayBrisa);
    const ahora =
      !premio &&
      listo &&
      !j.pausa &&
      (j.cruce < 2
        ? j.golpes < 2
          ? j.aTiempo && j.accionLocal.tipo === 'impulsar'
          : j.conectado
        : j.accionLocal.tipo === 'barrer');
    const clave = [texto, tecla, pieTexto, dato, listo, ahora, j.cruce, j.guia, j.pausa, cerca].join('|');
    if (previo === clave) return;
    previo = clave;
    ajustar();
    nombre.textContent = premio ? (cerca ? t.mecanismo : t.regalo) : t.tramos[j.cruce];
    cuenta.textContent = dato;
    if (aviso.textContent !== texto) aviso.textContent = texto;
    pausa.textContent = j.pausa ? b.continuar : b.pausa;
    principal.textContent = tecla;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(!listo));
    guia.hidden = j.pausa || (!premio && j.final);
    guia.textContent = premio ? (cerca ? t.todo : t.pieza) : j.guia ? t.libre : t.guia;
    guia.setAttribute('aria-pressed', String(premio ? cerca : j.guia));
    reinicio.hidden = !!premio || j.pausa || j.final;
    hotel.hidden = !premio || j.pausa || !alHotel;
    pie.textContent = pieTexto;
    panel.classList.toggle('aTiempo', ahora);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('molino', !!premio);
  }
  function emitir() {
    for (const s of new Set(j.sonidos.splice(0))) {
      if (!audio.sonar(s) && (s === 'cobre' || s === 'cesto' || s === 'cristal' || s === 'salina'))
        sonido(s === 'salina');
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
      premio.soplar(j.reducido);
      if (!audio.sonar('aspas')) sonido(true);
    } else if (j.final) {
      mando.soltar();
      mundo?.cerrar();
      mundo = undefined;
      premio = molinillo();
      panel.setAttribute('aria-label', t.regalo);
    } else {
      j.accion();
    }
    continuar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  hotel.textContent = t.hotel;
  hotel.setAttribute('aria-label', t.buscarHotel);
  hotel.onclick = () => {
    if (!abierto() || hotel.hidden) return;
    cerrar();
    alHotel?.();
  };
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
      const quieta = premio ? !premio.enMarcha() : j.reducido && !j.anda && (j.libre || j.final);
      if (!medir && !sucio && w === ancho && h === alto && (j.pausa || quieta)) return;
      if (!premio) j.avanzar(dt);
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

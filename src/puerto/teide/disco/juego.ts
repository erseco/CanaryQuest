import type { WebGLRenderer } from 'three';
import { mandosDelDisco } from './mandos';
import { DISCO as t, GUAYOTA } from '../../../data/dialogos';
import { ALCANCE, aTiro, casillaSol, type HuellaSol } from '../../../sistemas/Galerias';
import { SolDeMadera } from '../../../sistemas/SolDeMadera';
import type { SalidaSilbo } from '../../vozSilbo';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { escenaSol } from './vista';
import { acordes } from './acordes';
import { tableroDisco } from './tablero';

export function abrirSol(
  puerto: HTMLElement,
  desde: HuellaSol | undefined,
  practica: boolean,
  guardar: (avance: HuellaSol, fin: boolean) => void,
  sonido: (fin: boolean) => void,
  canal?: () => SalidaSilbo | undefined,
  alVolcan?: () => void,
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
  } = tableroDisco(t.nombre, t.reiniciar, t.mandos);
  const musica = acordes(() => canal?.(), sonido);
  let j = new SolDeMadera(practica ? undefined : desde, reducido.matches);
  let modelo = escenaSol(j),
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    rect = { x: 0, y: 0, w: 0, h: 0 };
  let ultima = '',
    finalReciente = false;
  function marcar() {
    if (practica) return;
    const h = j.guardado,
      clave = [h.sala, h.luces, h.celda, j.fin].join('-');
    if (ultima === clave) return;
    ultima = clave;
    guardar(h, j.fin);
    if (j.fin) {
      practica = true;
      finalReciente = true;
    }
  }
  function cerrar() {
    if (!abierto()) return;
    marcar();
    control.abort();
    soltar();
    musica.callar();
    modelo.destruir();
    restaurar();
  }
  function mensaje() {
    if (j.pausa) return t.pausar;
    if (j.fin && alVolcan) return GUAYOTA.salida;
    if (j.fin) return finalReciente ? t.final : t.practica;
    if (j.salida) return practica ? t.repetir : t.completada;
    if (j.listo) return t.mensajes.salir;
    if (j.aviso) return t.mensajes[j.aviso];
    if (j.guia) {
      if (j.disco) return t.vuelo;
      return j.camino.length || j.pista?.camino.length ? t.conGuia : t.listo;
    }
    if (!j.luces) return t.inicios[j.sala];
    const tiro = j.datos.campanas[j.objetivo()];
    return aTiro(j.pos, tiro) ? t.apuntar[j.sala] : t.buscar[j.sala];
  }
  function rotulo() {
    if (j.fin) return alVolcan ? GUAYOTA.entrar : t.paseo;
    if (j.salida) return t.avanzar;
    if (j.disco) return j.guia ? t.volando : t.recobrar;
    if (j.guia) {
      if (j.listo) return t.cruzar;
      if (j.camino.length || j.pista?.camino.length) return t.andar;
    }
    if (j.listo && !j.carbones.some(c => !c.apagado && Math.hypot(j.pos.x - c.pos.x, j.pos.z - c.pos.z) < ALCANCE))
      return t.cruzar;
    return t.tirar;
  }
  const texto = (n: Element, s: string) => {
    if (n.textContent !== s) n.textContent = s;
  };
  let interfaz = '';
  function indicar() {
    const m = mensaje(),
      r = rotulo();
    const id = [j.sala, m, r, j.cantidad, j.guia, j.pausa, j.salida, j.fin].join('|');
    if (id === interfaz) return;
    interfaz = id;
    texto(cuenta, t.resumen(j.sala, j.cantidad));
    texto(nombre, t.salas[j.sala]);
    texto(aviso, m);
    texto(pausa, j.pausa ? t.continuar : t.pausa);
    texto(guia, j.guia ? t.libre : t.ayuda);
    texto(principal, r);
    panel.classList.toggle('cruzar', j.salida || j.listo);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia);
    guia.setAttribute('aria-pressed', String(j.guia));
    pausa.hidden = j.salida;
    guia.hidden = reinicio.hidden = j.salida || j.pausa;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(!!j.disco && j.guia));
    otra.hidden = !j.fin;
    medir = cambio = true;
  }
  function otraSala(desde?: HuellaSol) {
    soltar();
    modelo.destruir();
    musica.callar();
    j = new SolDeMadera(desde, j.guia);
    modelo = escenaSol(j);
    finalReciente = false;
    indicar();
    marcar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (j.fin) {
      cerrar();
      alVolcan?.();
      return;
    }
    if (j.salida) {
      otraSala(j.guardado);
      return;
    }
    j.accion();
    cambio = true;
    indicar();
  }
  function volver() {
    if (!j.jugando) return;
    otraSala({ ...j.guardado, celda: casillaSol(j.datos.entrada) });
  }
  function pausar() {
    if (j.salida) return;
    soltar();
    musica.callar();
    j.detener();
    indicar();
    if (j.pausa) marcar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar(b = !j.guia) {
    soltar();
    j.ayuda(b);
    indicar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  otra.onclick = () => {
    if (j.fin) otraSala();
  };
  const soltar = mandosDelDisco({
    panel,
    campo,
    control,
    partida: () => j,
    activo: () => !!ancho,
    tocar: (x, y) => modelo.tocar(x, y),
    cambiar: () => {
      cambio = true;
    },
    cerrar,
    pausar,
    accion,
    volver,
    ayudar,
  });
  const reajustar = () => {
    cambio = medir = true;
  };
  observar(puerto, () => j.pausa, pausar, soltar, ayudar, reajustar);
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!cambio && !medir && ancho === w && alto === h && !j.jugando) return;
      const luces = j.luces,
        salida = j.salida;
      j.actualizar(dt);
      if (luces !== j.luces || j.salida !== salida) marcar();
      if (j.salida && !salida) {
        soltar();
        principal.focus({ preventScroll: true });
      }
      for (const n of j.sonidos.splice(0)) musica.sonar(n, j.sala, j.cantidad);
      indicar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        rect = ventanaDiorama(campo, w, h);
        medir = false;
      }
      modelo.presentar(dt, w, h, rect, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      cambio = false;
    },
  };
}

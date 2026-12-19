import type { WebGLRenderer } from 'three';
import { RONDA as t, DISCO as botones } from '../../../data/dialogos';
import { inicioCanes, otro, type HuellaCanes } from '../../../sistemas/ParejasSantaAna';
import { RondaCanes } from '../../../sistemas/RondaCanes';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import { mandosDelDisco } from '../../teide/disco/mandos';
import type { SalidaSilbo } from '../../vozSilbo';
import { maquetaDeRonda } from './maqueta';
import { ladridos } from './ladrido';
import './juego.css';

export function abrirRonda(
  puerto: HTMLElement,
  desde: HuellaCanes | undefined,
  practica: boolean,
  guardar: (avance: HuellaCanes, fin: boolean) => void,
  sonido: (fin: boolean) => void,
  canal?: () => SalidaSilbo | undefined,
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
  panel.classList.add('ronda');
  const mandos = panel.querySelector('footer small')!;
  const audio = ladridos(canal);
  let j = new RondaCanes(practica ? undefined : desde),
    m = maquetaDeRonda(j);
  let cambio = true,
    medir = true,
    ancho = 0,
    alto = 0,
    marco = { x: 0, y: 0, w: 0, h: 0 },
    fiesta = 0;
  let anterior = '',
    ultima = '',
    premio = false;
  function marcar() {
    if (practica) return;
    const h = j.guardado,
      clave = [h.plaza, ...h.patas, h.turno, j.fin].join('-');
    if (clave === ultima) return;
    ultima = clave;
    guardar(h, j.fin);
    if (j.fin) practica = premio = true;
  }
  function cerrar() {
    if (!abierto()) return;
    marcar();
    control.abort();
    soltar();
    m.destruir();
    audio.callar();
    restaurar();
  }
  function mensaje() {
    if (j.pausa) return t.pausa;
    if (j.fin) return premio ? t.fin : t.practica;
    if (j.salida) return t.finales[j.plaza];
    if (j.guia) return j.pista ? t.ayuda(t.can[j.pista.quien]) : t.guia;
    if (j.aviso) return t.aviso[j.aviso];
    if (j.activa(j.turno)) return j.llego(j.turno) ? t.aviso.cambiar : t.aviso[j.turno === 0 ? 'lumbre' : 'sombra'];
    if (j.turno === j.datos.turno && j.patas.every((v, i) => v === j.datos.inicial[i])) return t.comienzo[j.plaza];
    return t.reglas[j.turno];
  }
  function rotulo() {
    if (j.fin) return t.salir;
    if (j.salida) return t.avanzar;
    if (j.guia) return j.pista ? t.ir(t.can[j.pista.quien]) : t.jugando;
    return t.cambiar(t.can[otro(j.turno)]);
  }
  const texto = (n: Element, s: string) => {
    if (n.textContent !== s) n.textContent = s;
  };
  function indicar() {
    const msg = mensaje(),
      r = rotulo();
    const clave = [j.plaza, j.turno, j.salida, j.pausa, j.guia, msg, r].join('|');
    if (anterior === clave) return;
    anterior = clave;
    texto(cuenta, t.marca(j.plaza, j.salida ? t.nombre : t.can[j.turno]));
    texto(nombre, t.plaza[j.plaza]);
    texto(aviso, msg);
    texto(pausa, j.pausa ? botones.continuar : botones.pausa);
    texto(guia, j.guia ? botones.libre : botones.ayuda);
    texto(principal, r);
    texto(mandos, j.guia ? t.mandosGuia : t.mandos);
    panel.classList.toggle('cruzar', j.salida);
    panel.classList.toggle('luna', (!j.guia ? otro(j.turno) : j.pista?.quien) === 1 && !j.salida);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia);
    guia.setAttribute('aria-pressed', String(j.guia));
    pausa.hidden = j.salida;
    guia.hidden = reinicio.hidden = j.salida || j.pausa;
    principal.hidden = j.pausa;
    principal.setAttribute('aria-disabled', String(j.guia && !j.quieto));
    otra.hidden = !j.fin;
    cambio = medir = true;
  }
  function plaza(h?: HuellaCanes) {
    soltar();
    m.destruir();
    audio.callar();
    j = new RondaCanes(h, j.guia);
    m = maquetaDeRonda(j);
    fiesta = 0;
    premio = false;
    indicar();
    marcar();
    principal.focus({ preventScroll: true });
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (j.fin) {
      cerrar();
      return;
    }
    if (j.salida) {
      plaza(j.guardado);
      return;
    }
    if (j.guia && !j.quieto) return;
    soltar();
    j.accion();
    indicar();
  }
  function volver() {
    if (j.jugando) plaza(inicioCanes(j.plaza));
  }
  function pausar() {
    if (j.salida) return;
    soltar();
    audio.callar();
    j.detener();
    indicar();
    if (j.pausa) marcar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar() {
    soltar();
    j.ayuda();
    indicar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  otra.onclick = () => {
    if (j.fin) plaza();
  };
  const soltar = mandosDelDisco({
    panel,
    campo,
    control,
    partida: () => j,
    activo: () => !!ancho,
    tocar: (x, y) => m.tocar(x, y),
    cambiar: () => {
      cambio = true;
    },
    cerrar,
    pausar,
    accion,
    volver,
    ayudar,
  });
  const ajustar = () => {
    medir = cambio = true;
  };
  observar(puerto, () => j.pausa, pausar, soltar, ajustar, ajustar);
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!cambio && !medir && w === ancho && h === alto && (j.pausa || (j.salida && (reducido.matches || fiesta > 2.475))))
        return;
      const salida = j.salida,
        quieto = j.quieto;
      j.actualizar(dt);
      if (j.salida) fiesta += dt;
      if ((!quieto && j.quieto) || (!salida && j.salida)) marcar();
      if (!salida && j.salida) {
        soltar();
        principal.focus({ preventScroll: true });
      }
      for (const s of j.sonidos.splice(0)) {
        if (!audio.sonar(s) && (s === 'fin' || s === 'coro' || s === 'puente' || s === 'cerrojo')) sonido(s === 'fin');
      }
      indicar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        marco = ventanaDiorama(campo, w, h);
        medir = false;
      }
      m.presentar(j.pausa ? 0 : dt, w, h, marco, reducido.matches);
      renderer.render(m.escena, m.camara);
      cambio = false;
    },
  };
}

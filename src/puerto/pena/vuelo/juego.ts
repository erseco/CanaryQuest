import type { WebGLRenderer } from 'three';
import { VueloCernicalo } from '../../../sistemas/VueloCernicalo';
import { CERNIDO as t, DISCO as botones } from '../../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { bajar, type Valle } from './escena';
import { veleta } from './veleta';
import { dirigirAve } from './mandos';
import { sonidosAire } from './sonido';
import './juego.css';

function explicar(j: VueloCernicalo) {
  if (j.vista) return t.historias[j.indice];
  if (j.libre) return t.juegoLibre;
  if (j.guia) return j.mirando ? t.observar : t.guia;
  if (j.fase === 'salida') return t.inicio;
  if (j.mirando) return t.vigila;
  if (j.cerca) return t.aTiempo;
  if (j.fase === 'cernido') return j.error < 6 ? t.falta : t.lejos;
  return t.vuelo;
}
function orden(j: VueloCernicalo) {
  if (j.vista) return j.fin ? t.libre : t.siguiente;
  if (j.fase === 'salida') return t.volar;
  if (j.guia) return j.mirando ? t.mirar : t.guiando;
  return j.fase === 'planeo' ? t.frenar : t.planear;
}

export function abrirCernido(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  valle: Valle,
  inicio: number | undefined,
  guardar: (n?: number) => void,
  ir: (piscinas: boolean) => void,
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
  } = tableroDisco(libro ? t.regalo : t.titulo, libro ? t.centrar : t.volver, libro ? t.juguete : t.instrucciones);
  panel.classList.add('cernido');
  const flecha = document.createElement('span');
  flecha.className = 'rumbo-ave';
  flecha.setAttribute('aria-hidden', 'true');
  flecha.hidden = true;
  campo.append(flecha);
  const j = new VueloCernicalo(inicio, reducido.matches);
  const vuelo = libro ? undefined : bajar(valle);
  const juguete = libro ? veleta() : undefined;
  const audio = sonidosAire(salida);
  let guardado = j.vistos,
    postura = 0,
    previo = '',
    cambio = true,
    medir = true;
  let ancho = 0,
    alto = 0,
    m = { x: 0, y: 0, w: 0, h: 0 };
  const ajustar = () => {
    cambio = medir = true;
  };
  function pintar() {
    if (!libro && j.vistos > guardado) {
      guardado = j.vistos;
      guardar(j.fin ? undefined : j.vistos);
    }
    const texto = j.pausa ? t.pausa : libro ? t.pies[postura] : explicar(j);
    const mando = libro ? t.postura : orden(j);
    const id = [texto, mando, j.guia, j.indice, postura, j.cerca].join('|');
    if (previo === id) return;
    previo = id;
    nombre.textContent = libro ? t.posturas[postura] : j.libre ? t.libre : j.fin ? t.fin : t.sitios[j.indice];
    cuenta.textContent = libro ? t.regalo : j.libre ? t.titulo : t.etapa(j.indice);
    aviso.textContent = texto;
    pausa.textContent = j.pausa ? botones.continuar : botones.pausa;
    guia.textContent = libro ? t.girar : j.fin ? t.hotel : j.guia ? t.dirigir : t.guiar;
    principal.textContent = mando;
    otra.textContent = t.piscinas;
    if (j.fin) {
      guia.removeAttribute('aria-keyshortcuts');
      guia.removeAttribute('aria-pressed');
    } else if (!libro) guia.setAttribute('aria-pressed', String(j.guia));
    principal.setAttribute('aria-disabled', String(!libro && j.guia && j.fase === 'planeo'));
    guia.hidden = j.pausa || (!j.fin && j.vista);
    reinicio.hidden = j.pausa || j.vista || j.libre;
    principal.hidden = j.pausa;
    otra.hidden = j.pausa || !j.fin;
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('recuerdo', !!libro);
    panel.classList.toggle('cerca', j.cerca && !j.vista);
    panel.classList.toggle('mirando', j.mirando || j.vista);
    panel.classList.toggle('completado', j.fin);
    panel.querySelector('footer small')!.textContent = libro ? t.juguete : j.fin ? t.mandosFin : t.instrucciones;
    ajustar();
  }
  function cerrar() {
    if (!abierto()) return;
    soltar();
    control.abort();
    audio.callar();
    vuelo?.cerrar();
    juguete?.cerrar();
    libro?.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && !origen.hidden && (!libro || libro.open)) origen.focus({ preventScroll: true });
  }
  function bajarACosta(piscinas: boolean) {
    if (!abierto() || j.pausa || libro || !j.fin) return;
    cerrar();
    ir(piscinas);
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (libro) {
      soltar();
      postura = (postura + 1) % 3;
      audio.sonar(postura === 2 ? 'freno' : 'salto');
    } else if (j.vista && j.fin) j.volarLibre();
    else maniobrar();
    pintar();
    principal.focus({ preventScroll: true });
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
    if (!abierto() || j.pausa || j.fin) return;
    soltar();
    if (libro) girar(-Math.PI / 4, 0);
    else j.ayudar();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function repetir() {
    if (!abierto() || j.pausa || j.vista) return;
    soltar();
    audio.callar();
    if (juguete) juguete.centrar();
    else j.repetir();
    pintar();
    ajustar();
    principal.focus({ preventScroll: true });
  }
  function girar(x: number, y: number) {
    juguete?.girar(x, y);
    cambio = true;
  }
  const { soltar, rotar, maniobrar } = dirigirAve(panel, campo, control.signal, j, {
    salir: cerrar,
    accion,
    pausa: pausar,
    ayuda: ayudar,
    repetir,
    girar: libro ? girar : undefined,
    destino: (x, y) => vuelo!.tocar(j, x, y),
  });
  vincular(cerrar, pausar, accion, () => (j.fin ? bajarACosta(false) : ayudar()), repetir);
  otra.onclick = () => bajarACosta(true);
  observar(
    puerto,
    () => j.pausa,
    pausar,
    soltar,
    activo => {
      soltar();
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
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      rotar(dt);
      if (!cambio && !medir && w === ancho && h === alto && (j.pausa || (j.reducido && (libro || j.guia)))) return;
      if (!libro) {
        const antes = j.vistos;
        j.actualizar(dt);
        if (antes !== j.vistos) {
          soltar();
          principal.focus({ preventScroll: true });
        }
      }
      for (const s of j.sonidos.splice(0)) {
        if (!audio.sonar(s) && (s === 'hallazgo' || s === 'premio')) sonido(j.fin);
      }
      pintar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        m = ventanaDiorama(campo, w, h);
        medir = false;
      }
      if (juguete) {
        juguete.presentar(j.pausa ? 0 : dt, postura, j.reducido, w, h, m);
        renderer.render(juguete.escena, juguete.camara);
      } else if (vuelo) {
        const r = vuelo.presentar(j, w, h, m, dt);
        flecha.hidden = j.vista || j.libre || j.pausa || !r.mostrar;
        if (!flecha.hidden)
          flecha.style.transform = 'translate(' + r.x + 'px,' + r.y + 'px) rotate(' + r.angulo + 'rad)';
        renderer.render(valle.escena, vuelo.camara);
      }
      cambio = false;
    },
  };
}

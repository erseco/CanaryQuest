import type { WebGLRenderer } from 'three';
import { DISCO as botones, NORTE as t } from '../../../data/dialogos';
import { DIA_SIDEREO, distanciaAngular, proyectar } from '../../../sistemas/CartaPolar';
import { HORA_CARRO, TRANSCURSO, RumboNorte } from '../../../sistemas/RumboNorte';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { orientar } from './manos';
import { planetario } from './planetario';
import { timbresNorte } from './sonido';
import './juego.css';

export function abrirCarta(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  paso: number | undefined,
  conCarta: boolean,
  guardar: (fase: number) => void,
  sonido: (premio: boolean) => void,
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
  } = tableroDisco(t.titulo, t.repetir, t.teclas);
  panel.classList.add('polar');
  const anterior = document.createElement('button'),
    siguiente = document.createElement('button');
  anterior.textContent = '←';
  siguiente.textContent = '→';
  anterior.className = 'atras';
  siguiente.className = 'adelante';
  anterior.setAttribute('aria-keyshortcuts', 'ArrowLeft A');
  siguiente.setAttribute('aria-keyshortcuts', 'ArrowRight D');
  principal.before(anterior);
  principal.after(siguiente);
  const teclas = panel.querySelector('footer small')!;
  campo.setAttribute('role', 'group');
  campo.setAttribute('aria-label', t.campo);
  cuenta.setAttribute('aria-live', 'polite');
  cuenta.setAttribute('aria-atomic', 'true');
  const j = new RumboNorte(paso, reducido.matches, conCarta),
    v = planetario(),
    audio = timbresNorte(salida);
  let guardada = j.fase,
    estreno = false;
  let ancho = 0,
    alto = 0,
    sucio = true,
    firma = '';
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  function medida() {
    if (j.fin) return t.reloj(Math.round((j.valor * DIA_SIDEREO * 60) / 96));
    if (j.fase === 0) return t.reloj(j.valor * 15);
    if (j.fase === 1) return t.angulo(j.valor);
    if (j.fase === 2) return t.tramos(j.valor);
    if (j.fase === 3) {
      const grados = distanciaAngular(proyectar(j.indice, HORA_CARRO), proyectar(j.indice, HORA_CARRO + TRANSCURSO));
      return t.estela(grados, j.coincide || j.aviso ? t.estrellas[j.indice] : undefined);
    }
    return t.posicion(j.valor);
  }
  function pista() {
    if (j.pausa) return j.fin ? t.pausaCarta : t.pausa;
    if (j.fin) return estreno ? t.pistas[5] : t.carta;
    if (j.coincide) return t.acertadas[j.fase];
    if (j.aviso) return j.fase === 0 && j.valor > j.meta ? t.antes : t.errores[j.fase];
    return t.pistas[j.fase];
  }
  function pintar() {
    const firmaNueva = [j.fase, j.valor, j.pausa, j.guiar, j.figuras, !!j.aviso, j.libre, estreno].join('-');
    if (firma === firmaNueva) return;
    firma = firmaNueva;
    nombre.textContent = t.fases[j.fase];
    const dato = t.cuenta(j.fase, medida());
    if (cuenta.textContent !== dato) cuenta.textContent = dato;
    const leyenda = pista();
    if (aviso.textContent !== leyenda) aviso.textContent = leyenda;
    teclas.textContent = j.fin ? t.finTeclas : t.teclas;
    pausa.textContent = j.pausa ? botones.continuar : botones.pausa;
    guia.textContent = j.fin ? t.figuras : j.guiar ? t.sinAyuda : t.ayuda;
    guia.setAttribute('aria-pressed', String(j.fin ? j.figuras : j.guiar));
    reinicio.setAttribute('aria-label', (reinicio.title = j.fin ? t.reto : t.repetir));
    anterior.setAttribute('aria-label', (anterior.title = t.izquierda[j.fase]));
    siguiente.setAttribute('aria-label', (siguiente.title = t.derecha[j.fase]));
    principal.textContent = t.botones[j.fase];
    for (const b of [guia, reinicio, anterior, siguiente, principal]) {
      b.hidden = j.pausa;
      b.setAttribute('aria-disabled', String(!j.libre));
    }
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('cruzar', j.coincide);
    panel.classList.toggle('corregir', !!j.aviso);
    panel.classList.toggle('ganada', j.fin);
    sucio = true;
  }
  function ajustar() {
    sucio = true;
  }
  function cerrar() {
    if (!abierto()) return;
    manos.soltar();
    control.abort();
    audio.callar();
    v.cerrar();
    libro?.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && !origen.hidden) origen.focus({ preventScroll: true });
  }
  function pausaCarta() {
    if (!abierto()) return;
    manos.soltar();
    j.pausar();
    audio.callar();
    pintar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayuda() {
    if (!abierto() || !j.libre) return;
    manos.soltar();
    j.ayuda();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function repetir() {
    if (!abierto() || !j.libre) return;
    manos.soltar();
    j.reiniciar();
    estreno = false;
    audio.callar();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function actuar() {
    if (!abierto() || !j.libre) return;
    if (j.fin) return cerrar();
    manos.soltar();
    if (j.confirmar() && !conCarta && j.fase !== guardada) {
      guardada = j.fase;
      guardar(j.fase);
      if (j.fin) estreno = conCarta = true;
    }
    pintar();
  }
  const manos = orientar(
    panel,
    campo,
    control.signal,
    anterior,
    siguiente,
    v,
    j,
    actuar,
    pausaCarta,
    ayuda,
    repetir,
    cerrar,
    pintar,
  );
  vincular(cerrar, pausaCarta, actuar, ayuda, repetir);
  observar(
    puerto,
    () => j.pausa,
    pausaCarta,
    manos.soltar,
    b => {
      j.reducida = b;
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
      manos.actualizar(dt);
      j.actualizar(dt);
      for (const efecto of j.sonidos) {
        if (!audio.sonar(efecto) && (efecto === 'encaje' || efecto === 'norte')) sonido(efecto === 'norte');
      }
      j.sonidos.length = 0;
      pintar();
      if (!sucio && w === ancho && h === alto && (j.reducida || j.pausa)) return;
      if (sucio || w !== ancho || h !== alto) {
        ancho = w;
        alto = h;
        sucio = false;
        marco = ventanaDiorama(campo, w, h);
      }
      v.dibujo(j, w, h, marco);
      renderer.render(v.escena, v.camara);
    },
  };
}

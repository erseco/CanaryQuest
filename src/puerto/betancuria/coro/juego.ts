import type { WebGLRenderer } from 'three';
import { DISCO as botones, CORO as t } from '../../../data/dialogos';
import { TONOS, VozBarro } from '../../../sistemas/VozBarro';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { mesa } from './mesa';
import { moverArena } from './manos';
import { soplosDelTrio } from './sonido';
import './juego.css';

export function abrirCoro(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  fase: number | undefined,
  conTrio: boolean,
  copla: number[] | undefined,
  guardar: (fase: number, notas: number[]) => void,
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
  panel.classList.add('vasijas');
  const j = new VozBarro(fase, conTrio, copla);
  const v = mesa(),
    audio = soplosDelTrio(salida);
  const teclas = panel.querySelector('footer small')!;
  const menos = document.createElement('button'),
    mas = document.createElement('button');
  for (const [b, r, k, texto] of [
    [menos, '−', 'ArrowDown S ArrowLeft A', t.abajo],
    [mas, '+', 'ArrowUp W ArrowRight D', t.arriba],
  ] as const) {
    b.textContent = r;
    b.className = 'arena';
    b.setAttribute('aria-keyshortcuts', k);
    b.setAttribute('aria-label', (b.title = texto));
    principal.before(b);
  }
  const teclado = document.createElement('div');
  teclado.className = 'notas';
  const notas = t.notas.map((nombre, i) => {
    const b = document.createElement('button');
    b.textContent = i + 1 + ' · ' + nombre;
    b.setAttribute('aria-keyshortcuts', String(i + 1));
    b.setAttribute('aria-label', t.nota(i) + ' · ' + nombre);
    b.onclick = () => {
      if (!abierto() || j.pausa || j.afinando || j.cantando) return;
      j.tocar(i);
      pintar();
    };
    teclado.append(b);
    return b;
  });
  campo.append(teclado);
  campo.setAttribute('role', 'group');
  cuenta.setAttribute('aria-live', 'polite');
  cuenta.setAttribute('aria-atomic', 'true');
  let guardada = j.fase,
    melodia = j.copla.join(''),
    estreno = false;
  let ancho = 0,
    alto = 0,
    sucio = true,
    firma = '';
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  function anotar() {
    const notas = j.copla.join('');
    if ((!conTrio && guardada !== j.fase) || (j.fin && melodia !== notas)) {
      guardada = j.fase;
      melodia = notas;
      if (j.fin && !conTrio) conTrio = estreno = true;
      guardar(j.fase, j.copla);
    }
  }
  function pista() {
    if (j.pausa) return t.pausa;
    if (j.afinando) return j.coincide ? t.bien : j.aviso ? (j.arena > j.meta ? t.alto : t.bajo) : t.pistas[j.fase];
    if (j.fin) return j.copla.length ? t.libre(j.copla, j.tocadas - 1) : estreno ? t.triunfo : t.vacia;
    if (j.cantando) return j.tocadas ? t.llamada(j.indice) + '. ' + t.oir : t.oir;
    if (j.guiada) return t.guiaNota(j.sugerencia);
    if (j.aviso) return t.no;
    return t.eco;
  }
  function pintar() {
    anotar();
    const nueva = [
      j.fase,
      j.arena,
      j.pausa,
      j.guiada,
      j.acertadas,
      j.cantando,
      j.tocadas,
      j.indice,
      j.pulso > 0,
      !!j.aviso,
      melodia,
      estreno,
    ].join('-');
    if (nueva === firma) return;
    firma = nueva;
    nombre.textContent = t.fases[j.fase];
    const dato = j.afinando
      ? t.afinacion(j.fase, Math.round(j.nota), Math.round(TONOS[j.fase]))
      : j.fin
        ? t.memoria(j.copla.length)
        : t.frase(j.fase, j.cantando ? j.tocadas : j.acertadas, j.serie.length);
    if (cuenta.textContent !== dato) cuenta.textContent = dato;
    const texto = pista();
    if (aviso.textContent !== texto) aviso.textContent = texto;
    campo.setAttribute('aria-label', j.afinando ? t.campo : t.trio);
    teclas.textContent = j.afinando ? t.teclas : j.fin ? t.grabar : t.teclado;
    pausa.textContent = j.pausa ? botones.continuar : botones.pausa;
    guia.textContent = j.fin ? t.borrar : j.afinando ? t.ajustar : j.guiada ? t.quitar : t.guia;
    if (j.fin || j.afinando) guia.removeAttribute('aria-pressed');
    else guia.setAttribute('aria-pressed', String(j.guiada));
    guia.setAttribute('aria-disabled', String(j.fin && !j.copla.length));
    reinicio.setAttribute('aria-label', (reinicio.title = j.fin ? t.otra : t.repetir));
    principal.textContent = j.afinando
      ? t.soplar
      : j.cantando
        ? j.fin
          ? t.detener
          : t.saltar
        : j.guiada && !j.fin
          ? t.nota(j.sugerencia)
          : t.escuchar;
    principal.setAttribute('aria-disabled', String(j.fin && !j.copla.length));
    guia.hidden = reinicio.hidden = principal.hidden = j.pausa;
    menos.hidden = mas.hidden = j.pausa || !j.afinando;
    teclado.hidden = j.pausa || j.afinando;
    for (const [i, b] of notas.entries()) {
      b.classList.toggle('suena', i === j.indice && j.pulso > 0);
      b.classList.toggle('pista', !j.cantando && j.guiada && !j.fin && i === j.sugerencia);
      b.setAttribute('aria-disabled', String(j.cantando));
    }
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('cruzar', j.coincide || j.fin);
    panel.classList.toggle('corregir', !!j.aviso);
    panel.classList.toggle('afinando', j.afinando);
    panel.classList.toggle('eco', j.cantando);
    panel.classList.toggle('ganada', j.fin);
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
  function pausar() {
    if (!abierto()) return;
    manos.soltar();
    j.pausar();
    audio.callar();
    pintar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function actuar() {
    if (!abierto() || j.pausa) return;
    manos.soltar();
    if (j.cantando) audio.callar();
    j.probar();
    pintar();
  }
  function ayuda() {
    if (!abierto() || j.pausa) return;
    manos.soltar();
    audio.callar();
    j.ayudar();
    pintar();
    principal.focus({ preventScroll: true });
  }
  function repetir() {
    if (!abierto() || j.pausa) return;
    manos.soltar();
    j.repetir();
    audio.callar();
    estreno = false;
    pintar();
    principal.focus({ preventScroll: true });
  }
  const manos = moverArena(
    panel,
    campo,
    control.signal,
    menos,
    mas,
    j,
    v,
    pintar,
    actuar,
    pausar,
    ayuda,
    repetir,
    cerrar,
  );
  vincular(cerrar, pausar, actuar, ayuda, repetir);
  const ajustar = () => {
    sucio = true;
  };
  observar(puerto, () => j.pausa, pausar, manos.soltar, ajustar, ajustar);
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
      for (const s of j.sonidos)
        if (!audio.sonar(s) && (s.tipo === 'acierto' || s.tipo === 'cierre')) sonido(s.tipo === 'cierre');
      j.sonidos.length = 0;
      pintar();
      if (!sucio && w === ancho && h === alto && (reducido.matches || j.pausa)) return;
      if (sucio || w !== ancho || h !== alto) {
        ancho = w;
        alto = h;
        sucio = false;
        marco = ventanaDiorama(campo, w, h);
        if (!j.afinando) {
          const pie = Math.max(46, teclado.getBoundingClientRect().height);
          marco.h = Math.max(1, marco.h - pie);
          marco.y -= pie / 2;
        }
      }
      v.dibujo(j, w, h, marco, reducido.matches);
      if (!j.afinando) {
        const { k, escalon } = v.marco();
        const anchoTeclas = Math.max(142, k * (escalon ? 2.742 : 4.68)) + 'px';
        if (teclado.style.width !== anchoTeclas) teclado.style.width = anchoTeclas;
      }
      renderer.render(v.escena, v.camara);
    },
  };
}

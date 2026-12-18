import { OFICIOS as t, PUERTO } from '../data/dialogos';
import { cosido, inicioOficio, PERFIL, pistaRed, reanudar, terminado, trabajar, vecinos, type Oficio } from '../sistemas/OficiosMogan';
import { centros, pintarOficio } from './arteOficios';

export function abrirOficio(
  oficio: Oficio, guardado: number[] | undefined,
  guardar: (pasos: number[], fin: boolean) => void, sonido: (fin: boolean) => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'tramo oficio';
  panel.setAttribute('aria-label', t[oficio].titulo);
  panel.setAttribute('aria-describedby', 'guia-oficio');
  panel.innerHTML = `<header><h2>${t[oficio].titulo}</h2><form method="dialog"><button>${PUERTO.cerrar}</button></form></header>
    <p id="guia-oficio">${t[oficio].inicio}${oficio === 'red' ? ' ' + t.teclas : ''}</p><div class="mesa"><canvas width="640" height="304" aria-hidden="true"></canvas></div>
    <p role="status"></p><div class="tramo-controles"></div>`;
  const mesa = panel.querySelector<HTMLElement>('.mesa')!;
  const c = panel.querySelector('canvas')!.getContext('2d');
  const aviso = panel.querySelector('[role=status]')!;
  const controles = panel.querySelector<HTMLElement>('.tramo-controles')!;
  const cerrar = panel.querySelector('button')!;
  let pasos = reanudar(oficio, guardado);
  const practica = terminado(oficio, pasos);
  if (practica) pasos = inicioOficio(oficio);
  let ancho = pasos.at(-1) ?? 2;

  function boton(nombre: string, accion: () => void, padre = controles) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = nombre;
    b.addEventListener('click', accion);
    padre.append(b);
    return b;
  }

  function dibujar() {
    if (c) pintarOficio(c, oficio, pasos, ancho);
    const fin = terminado(oficio, pasos);
    controles.hidden = fin;
    deshacer.disabled = pasos.length === inicioOficio(oficio).length;
    const opciones = oficio === 'red' ? vecinos(pasos) : [];
    nudos.forEach((b, n) => {
      b.disabled = fin;
      b.tabIndex = opciones.includes(n) ? 0 : -1;
      b.setAttribute('aria-current', String(n === pasos.at(-1)));
    });
    if (fin) {
      aviso.textContent = practica ? t.ensayo : t[oficio].fin;
      cerrar.focus();
    } else if (oficio === 'red') {
      aviso.textContent = !opciones.length ? t.atascado : t.seguir(pasos.at(-1)!, opciones);
    } else if (oficio === 'barro') {
      aviso.textContent = t.medida(pasos.length + 1, ancho, PERFIL[pasos.length]);
    } else aviso.textContent = [t.faltaHielo, t.faltaPescado, t.cubrir][pasos.length];
  }

  function cambiar(nuevos: number[]) {
    pasos = nuevos;
    ancho = pasos.at(-1) ?? 2;
    const fin = terminado(oficio, pasos);
    if (!practica) guardar(pasos, fin);
    dibujar();
  }

  function elegir(n: number) {
    if (!panel.open || terminado(oficio, pasos)) return;
    const nuevos = trabajar(oficio, pasos, n);
    if (nuevos === pasos) {
      dibujar();
      const error = oficio === 'barro' ? t.faltaAjuste : oficio === 'lonja' ? t.faltaCapa
        : cosido(pasos, pasos.at(-1)!, n) ? t.repetido : t.roto;
      aviso.textContent = error + ' ' + aviso.textContent;
      return;
    }
    cambiar(nuevos);
    sonido(terminado(oficio, pasos));
  }

  const nudos = oficio === 'red' ? centros.map(([x, y], i) => {
    const b = boton(String(i + 1), () => elegir(i), mesa);
    b.setAttribute('aria-label', t.nudo(i));
    b.setAttribute('aria-keyshortcuts', String((i + 1) % 10));
    b.style.left = x / 6.4 + '%';
    b.style.top = y / 3.04 + '%';
    return b;
  }) : [];
  if (oficio === 'lonja') {
    boton(t.hielo, () => elegir(0));
    boton(t.pescado, () => elegir(1));
  } else if (oficio === 'barro') {
    boton(t.estrechar, () => { ancho = Math.max(2, ancho - 1); dibujar(); });
    boton(t.ensanchar, () => { ancho = Math.min(8, ancho + 1); dibujar(); });
    boton(t.unir, () => elegir(ancho));
  } else {
    boton(t.pista, () => {
      const n = pistaRed(pasos);
      aviso.textContent = n === undefined ? t.atascado : t.pista + ' · ' + t.nudo(n);
      if (n !== undefined) nudos[n].focus();
    });
  }
  const deshacer = boton(t.deshacer, () => {
    if (!terminado(oficio, pasos) && pasos.length > inicioOficio(oficio).length)
      cambiar(pasos.slice(0, -1));
  });
  boton(t.reiniciar, () => cambiar(inicioOficio(oficio)));
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (oficio === 'red' && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && /^\d$/.test(e.key))
      elegir((Number(e.key) || 10) - 1);
  });
  if (!c) mesa.classList.add('sin-lienzo');
  panel.addEventListener('close', () => panel.remove(), { once: true });
  document.body.append(panel);
  dibujar();
  panel.showModal();
  panel.querySelector<HTMLButtonElement>('.mesa button[tabindex="0"], .tramo-controles button')?.focus();
  return panel;
}

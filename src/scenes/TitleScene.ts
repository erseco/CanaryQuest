import Phaser from 'phaser';
import { SaveManager, type Partida } from '../sistemas/SaveManager';
import { nombrePaso } from '../sistemas/PasoLitoral';
import { PUEBLOS } from '../data/pueblos';
import { ISLAS } from '../data/islas';
import { leerInvitacion } from '../sistemas/Invitacion';
import { AULA, GUARDADO, LUGARES, PORTADA as t } from '../data/dialogos';
import { Musica } from '../sistemas/Musica';
import { iniciarOrquestador } from '../sistemas/Orquestador';
import { abrirLugares } from '../lugares';
import { irA } from '../sistemas/saltar';
import { escaparate } from './escaparate';
import { rosa, altavoz } from './rosa';
import './portada.css';

/** El nombre de la escala coincide con el lugar de reanudación. */
function ultimaVisita(p: Partida) {
  const isla = ISLAS[p.islaActual]?.nombre;
  const lugar = p.pueblo && PUEBLOS[p.pueblo];
  if (!lugar || lugar.isla !== p.islaActual) return isla ?? '';
  if (p.pasoLitoral) return nombrePaso(p.pasoLitoral) + ' · ' + isla;
  const entrada = p.escala && lugar.rincones.find(r => r.acceso === p.escala);
  return (entrada ? entrada.nombre : lugar.nombre) + ' · ' + isla;
}

export class TitleScene extends Phaser.Scene {
  private botones: HTMLButtonElement[] = [];
  private seleccion = 0;
  private eligiendo = false;
  private confirmacion?: HTMLDialogElement;

  constructor() {
    super('Title');
  }

  create(): void {
    this.eligiendo = false;
    const { width, height } = this.scale;
    // La ilustración queda debajo mientras llega el lugar 3D, o si el navegador no tiene WebGL.
    const fondo = this.add.image(width / 2, height / 2, 'titulo-fondo');
    fondo.setScale(Math.max(width / fondo.width, height / fondo.height));

    const guardada = SaveManager.cargar();
    const opciones = guardada ? [t.continuar, t.nueva] : [t.nueva];

    const portada = document.createElement('section');
    portada.className = 'portada';
    portada.innerHTML = `<div class="portada-centro">
        <div class="portada-marca">
          <p class="portada-islas">${rosa}<span>${t.islas(Object.keys(PUEBLOS).length)}</span></p>
          <h1>${t.marca}</h1>
          <p class="portada-lema">${t.lema}</p>
        </div>
        <div class="portada-juego">
          <nav>${opciones.map((o, i) => `<button data-i="${i}" data-nueva="${o === t.nueva}">${o}</button>`).join('')}</nav>
          <button class="portada-lugares">${LUGARES.ver} →</button>
        </div>
      </div>
      <footer>
        <p class="portada-controles">${t.controles}</p>
        <div class="portada-lugar" role="group" hidden></div>
      </footer>
      <button class="portada-sonido" aria-pressed="false">${altavoz}</button>`;
    document.body.append(portada);
    document.getElementById('carga')?.classList.add('fuera');
    window.setTimeout(() => document.getElementById('carga')?.remove(), 600);

    this.botones = [...portada.querySelectorAll<HTMLButtonElement>('nav button')];
    if (guardada) {
      const visita = document.createElement('small');
      visita.textContent = ' ' + ultimaVisita(guardada) + (SaveManager.temporal() ? ' · ' + GUARDADO.etiqueta : '');
      this.botones[0].append(visita);
    }
    const invitacion = leerInvitacion(location.hash);
    if (invitacion) history.replaceState(history.state, '', location.pathname + location.search);
    const grupo = document.createElement('button');
    grupo.className = 'portada-grupo';
    grupo.textContent = invitacion ? AULA.unirme : AULA.titulo;
    grupo.onclick = () => {
      if (this.eligiendo) return;
      this.eligiendo = true;
      irA('Puerto', { pueblo: invitacion?.pueblo ?? guardada?.pueblo ?? 'mogan', grupo: invitacion?.codigo ?? '' });
    };
    const nav = portada.querySelector('nav')!;
    if (invitacion) {
      const destino = document.createElement('small');
      destino.textContent = PUEBLOS[invitacion.pueblo].nombre + ' · ' + invitacion.codigo;
      grupo.append(destino);
      nav.prepend(grupo);
      this.botones.unshift(grupo);
      grupo.focus();
    } else nav.after(grupo);
    this.botones.forEach((b, i) => {
      b.addEventListener('pointerenter', () => this.seleccionar(i));
      b.addEventListener('focus', () => this.seleccionar(i));
      if (b !== grupo) b.addEventListener('click', () => this.elegir(i));
    });
    this.seleccionar(0);
    let carta: HTMLDialogElement | undefined;
    portada.querySelector('.portada-lugares')!.addEventListener('click', () => { carta = abrirLugares(); });

    const sonido = portada.querySelector<HTMLButtonElement>('.portada-sonido')!;
    const pintarSonido = () => {
      const mudo = Musica.silenciada();
      sonido.setAttribute('aria-label', mudo ? t.sonido : t.silencio);
      sonido.setAttribute('aria-pressed', String(mudo));
    };
    Musica.reproducir(this, 'musica-titulo');
    pintarSonido();
    sonido.addEventListener('click', () => {
      Musica.alternarMute(this.game);
      pintarSonido();
    });

    // Intro y Espacio ya activan el botón que tiene el foco. Evitar que
    // Phaser active además la opción de juego al usar Sonido o Lugares.
    const ocupado = () => this.eligiendo || this.confirmacion?.open || carta?.open;
    const mover = (delta: number) => {
      if (ocupado()) return;
      this.seleccionar((this.seleccion + this.botones.length + delta) % this.botones.length);
      this.botones[this.seleccion].focus({ preventScroll: true });
    };
    const activar = (e?: KeyboardEvent) => {
      if (ocupado() || e?.repeat || portada.contains(document.activeElement)) return;
      this.elegir(this.seleccion);
    };
    this.input.keyboard?.on('keydown-UP', () => mover(-1));
    this.input.keyboard?.on('keydown-DOWN', () => mover(1));
    this.input.keyboard?.on('keydown-ENTER', activar);
    this.input.keyboard?.on('keydown-SPACE', activar);
    portada.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.code !== 'Space') return;
      e.stopPropagation();
      if (e.repeat || ocupado()) e.preventDefault();
    });

    const paisajes = escaparate(portada.querySelector<HTMLElement>('.portada-lugar')!, ({ pueblo, escala }) => {
      if (ocupado()) return;
      this.eligiendo = true;
      irA('Puerto', { pueblo, escala });
    });
    this.input.keyboard?.on('keydown-LEFT', (e: KeyboardEvent) => {
      if (!ocupado() && !e?.altKey && !e?.metaKey) paisajes.pasar(-1);
    });
    this.input.keyboard?.on('keydown-RIGHT', (e: KeyboardEvent) => {
      if (!ocupado() && !e?.altKey && !e?.metaKey) paisajes.pasar(1);
    });
    this.events.once('shutdown', () => {
      paisajes.cerrar();
      this.confirmacion?.close();
      this.confirmacion?.remove();
      this.confirmacion = undefined;
      carta?.close();
      portada.remove();
    });
  }

  private seleccionar(i: number): void {
    this.seleccion = i;
    this.botones.forEach((b, j) => b.classList.toggle('activa', j === i));
  }

  private elegir(i: number): void {
    if (this.eligiendo || this.confirmacion?.open) return;
    if (this.botones[i].classList.contains('portada-grupo')) return this.botones[i].click();
    const nueva = this.botones[i].dataset.nueva === 'true';
    const guardada = SaveManager.cargar();
    if (!nueva || !guardada) {
      this.iniciar(guardada && !nueva ? guardada : undefined);
      return;
    }
    const panel = document.createElement('dialog');
    this.confirmacion = panel;
    panel.className = 'nueva-partida';
    panel.setAttribute('aria-labelledby', 'titulo-reinicio');
    panel.setAttribute('aria-describedby', 'aviso-reinicio');
    panel.innerHTML = `<h2 id="titulo-reinicio">${t.pregunta}</h2>
      <p id="aviso-reinicio"><b></b>${t.reemplazar}</p>
      <button autofocus>${t.conservar}</button><button>${t.confirmar}</button>`;
    panel.querySelector('b')!.textContent = ultimaVisita(guardada);
    const [volver, empezar] = panel.querySelectorAll('button');
    function elegirTecla(e: KeyboardEvent) {
      e.stopPropagation();
      if (e.repeat && (e.key === 'Enter' || e.code === 'Space')) e.preventDefault();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        (document.activeElement === volver ? empezar : volver).focus();
      }
    }
    const cerrar = (reiniciar: boolean) => {
      if (this.confirmacion !== panel || !panel.open) return;
      this.confirmacion = undefined;
      panel.close();
      panel.remove();
      if (reiniciar) this.iniciar();
      else this.botones[0].focus({ preventScroll: true });
    };
    volver.onclick = () => cerrar(false);
    empezar.onclick = () => cerrar(true);
    panel.oncancel = e => { e.preventDefault(); cerrar(false); };
    panel.addEventListener('keydown', elegirTecla);
    document.body.append(panel);
    panel.showModal();
    volver.focus({ preventScroll: true });
  }

  private iniciar(anterior?: Partida): void {
    if (this.eligiendo) return;
    this.eligiendo = true;
    const partida = anterior ?? SaveManager.nueva();
    if (!anterior) SaveManager.guardar(partida);
    this.registry.set('partida', partida);
    iniciarOrquestador(this.game);
    document.querySelector('.portada')?.classList.add('fuera');
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (partida.pueblo && PUEBLOS[partida.pueblo]?.isla === partida.islaActual) {
        this.scene.start('Puerto', { pueblo: partida.pueblo, escala: partida.escala, continuar: true });
        return;
      }
      this.scene.launch('UI');
      this.scene.start('Island', { islaId: partida.islaActual });
    });
  }
}

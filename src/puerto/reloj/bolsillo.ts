import { HORARIO } from '../../data/dialogos';
import { horaCanaria } from '../../sistemas/HoraCanaria';
import { ANGULO_MARCA } from '../../sistemas/Reloj';
import { pintarEsfera } from './esmalte';
import './bolsillo.css';

export function deBolsillo(panel: HTMLDialogElement, figura: HTMLElement) {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 768;
  lienzo.setAttribute('aria-hidden', 'true');
  const c = lienzo.getContext('2d')!;
  const pie = document.createElement('figcaption');
  const hora = document.createElement('time');
  pie.append(HORARIO.canaria, hora);
  figura.append(lienzo, pie);
  figura.className = 'reloj-de-bolsillo';

  function aguja(marca: number, largo: number, ancho: number, tono: string) {
    c.save();
    c.rotate(marca * ANGULO_MARCA);
    c.fillStyle = tono;
    c.lineWidth = 6;
    c.strokeStyle = '#271834';
    c.beginPath();
    c.moveTo(-ancho, 38);
    c.lineTo(-ancho, -largo + 44);
    c.lineTo(-ancho * 2, -largo + 44);
    c.lineTo(0, -largo);
    c.lineTo(ancho * 2, -largo + 44);
    c.lineTo(ancho, -largo + 44);
    c.lineTo(ancho, 38);
    c.closePath();
    c.stroke();
    c.fill();
    c.restore();
  }

  let timer: number;
  function pintar() {
    if (!panel.open || !figura.isConnected) return;
    const ahora = new Date();
    const { corta, larga, texto, etapa } = horaCanaria(ahora);
    hora.textContent = hora.dateTime = texto;
    pintarEsfera(c, etapa);
    c.save();
    c.translate(384,384);
    aguja(corta, 186, 16, '#114359');
    aguja(larga, 259, 11, '#d64029');
    c.beginPath();
    c.arc(0,0,26,0,Math.PI*2);
    c.fillStyle = '#ffc75a';
    c.strokeStyle = '#64332c';
    c.lineWidth = 10;
    c.stroke();
    c.fill();
    c.restore();
    timer = window.setTimeout(pintar, 60000 - ahora.getTime() % 60000);
  }
  pintar();
  panel.addEventListener('close', () => window.clearTimeout(timer), { once: true });
}

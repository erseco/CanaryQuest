import * as T from 'three';
import type { Taller, Sitio } from '../maqueta';
import { obras } from './pinar-taller';
import { malpais, senda } from '../jameos/roca';
import { grande, cofre } from '../jameos/grande';
import { chico } from '../jameos/chico';
import { aguaJameos } from '../jameos/agua';
import { comunidad } from '../jameos/jameito';

export function trazarJameos(t: Taller): Sitio {
  const o = obras(t);
  const boveda = malpais(o);
  senda(o);
  const agua = aguaJameos(o);
  const pasos = comunidad(o);
  chico(o);
  grande(o, agua.piscina);
  const frasco = cofre(o);
  o.cerrar();
  return {
    amarres: [],
    enSeco: [],
    hitos: o.hitos,
    recortables: o.recortables,
    abrirCofre: frasco.abrir,
    actualizar(dt, tiempo, _pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, noche = 0) {
      boveda.visible = detalle?.motivo === 'lago' || detalle?.motivo === 'jameito';
      const s = reducir ? 0 : tiempo;
      agua.actualizar(s, noche);
      pasos(s);
      frasco.actualizar(dt, s, reducir);
    },
  };
}

export function cieloMalpais() {
  const lienzo = document.createElement('canvas'),
    w = (lienzo.width = 1536),
    h = (lienzo.height = 384);
  const c = lienzo.getContext('2d')!,
    { sin, cos, PI } = Math;
  const sol = c.createLinearGradient(0, 0, 0, h);
  sol.addColorStop(0, '#4993bc');
  sol.addColorStop(0.48, '#a4d5dc');
  sol.addColorStop(0.691, '#ffe2ba');
  sol.addColorStop(1, '#ba7663');
  c.fillStyle = sol;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(0, h);
    c.fillStyle = ['#a68583', '#b77a66', '#805454', '#6d4443', '#483439'][i];
    for (let x = 0; x <= w; x += 3) {
      const a = (2 * PI * x) / w;
      const y =
        241 + i * 19 - 17 * sin(a * 7 + i) - 9 * sin(6 * a + i * 2.35) - 2 * cos(a * 44) - 1.4 * cos(a * 85 + i);
      c.lineTo(x, y);
    }
    c.lineTo(w, h);
    c.fill();
  }
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  textura.wrapS = T.RepeatWrapping;
  return textura;
}

import * as T from 'three';
import { NORTE as t } from '../../../data/dialogos';
import {
  ALKAID,
  ASTROS,
  DUBHE,
  FIGURAS,
  GIRO,
  HORIZONTE,
  MERAK,
  POLAR,
  prolongar,
  proyectar,
  type PuntoCielo,
} from '../../../sistemas/CartaPolar';
import { baliza, CANDIDATAS, HORA_CARRO, MARCAS, puntaAguja, type RumboNorte } from '../../../sistemas/RumboNorte';
import { desmontarPiezas } from '../../piezas';
import { estampa } from './estampa';
import { instrumento } from './bronce';
import { COBRE, cristal, HIELO, LATON, MENTA } from './cristal';
const { PI, sin, min, max, abs, hypot, atan2 } = Math;
type Marco = { x: number; y: number; w: number; h: number };
const vistas = [
  [0.117, -0.061, 1.793, 1.993],
  [0.197, -0.635, 0.502, 0.52],
  [0.067, -0.254, 0.619, 1.081],
  [0.136, -0.087, 0.545, 0.591],
  [0, 0.302, 1.31, 1.011],
  [0, 0, 2.246, 2.184],
];
export function encajar(fase: number, marco: Marco, u = 1) {
  const a = vistas[max(0, fase - 1)],
    b = vistas[fase];
  const f = u * u * (3 - 2 * u);
  const dato = (i: number) => a[i] + (b[i] - a[i]) * f;
  const k = max(1, min(marco.w / dato(2), marco.h / dato(3)));
  return { k, x: marco.x - dato(0) * k, y: marco.y - dato(1) * k };
}

export function planetario() {
  const escena = new T.Scene();
  escena.background = new T.Color('#061029');
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camara.position.z = 4;
  const fondo = estampa(escena),
    vista = instrumento(escena),
    trazos = cristal(escena);
  const { linea, arco, aro, estrella, rotulo } = trazos;
  let mapa = encajar(0, { x: 0, y: 0, w: 1, h: 1 });
  const alCielo = (x: number, y: number) => ({ x: (x - mapa.x) / mapa.k, y: (y - mapa.y) / mapa.k });
  function dibujo(j: RumboNorte, w: number, h: number, m: Marco) {
    mapa = encajar(j.fase, m, j.transicion);
    const { x, y, k } = mapa;
    camara.left = -x / k;
    camara.right = (w - x) / k;
    camara.top = y / k;
    camara.bottom = (y - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    const tiempo = j.reducida ? 0 : j.tiempo,
      horas = j.horas;
    fondo.actualizar(tiempo, horas);
    vista(j, k);
    trazos.borrar(k);
    const puntos = ASTROS.map((_, i) => proyectar(i, horas));
    const activo = j.coincide ? MENTA : j.aviso ? COBRE : LATON;
    const pulso = 1 + 0.054 * sin(tiempo * 4.63);
    const escala = T.MathUtils.clamp(min(m.w, m.h) / 449, 0.77, 1.2);
    const radio = min(k * 0.0441, 11 * escala);
    function unir(seq: number[], lista: PuntoCielo[], color: string, grosor = 1.35) {
      for (let i = 1; i < seq.length; i++) linea(lista[seq[i - 1]], lista[seq[i]], color, grosor);
    }
    if (j.fase === 0) {
      const guia = ASTROS.map((_, i) => proyectar(i, HORA_CARRO));
      for (const i of [1, 2]) unir(FIGURAS[i], guia, j.coincide ? MENTA : LATON, 1.754);
      for (let n = MERAK; n <= ALKAID; n++) aro(guia[n], radio * pulso, j.coincide ? MENTA : LATON);
      if (j.guiar || j.aviso) {
        const ini = atan2(puntos[ALKAID].y, puntos[ALKAID].x);
        arco({ x: 0, y: 0 }, ASTROS[ALKAID].radio, ini, ini - (HORA_CARRO - horas) * GIRO, 56, activo, 1.6);
      }
    }
    if ((j.fase === 0 && !j.coincide) || j.fase === 1 || j.fase === 2 || (j.fin && j.figuras)) {
      unir(FIGURAS[1], puntos, HIELO);
      unir(FIGURAS[2], puntos, HIELO);
    }
    if (j.fase === 1) {
      const u = puntos[MERAK],
        d = puntos[DUBHE];
      const r = hypot(u.x - d.x, u.y - d.y);
      for (let i = 0; i < 24; i++) {
        const p = puntaAguja(i),
          v = i % 3 ? 0.05 : 0.102;
        linea(p, { x: p.x + (p.x - u.x) * v, y: p.y + (p.y - u.y) * v }, i % 3 ? '#6899c1' : LATON, 1.6);
      }
      arco(u, r * 1.118, 0, 2 * PI, 96, '#78a5ba', 1.25);
      aro(d, r * k * 0.179 * pulso, activo);
      rotulo(t.estrellas[MERAK], u, 0, -r * k * 1.22 - 12 * escala, escala);
      rotulo(t.estrellas[DUBHE], d, -r * k * 0.58, r * k * 0.432 + 11 * escala, escala);
    }
    if (j.fase === 2) {
      let p = puntos[DUBHE];
      for (let i = 1; i <= j.maximo; i++) {
        const q = prolongar(i, HORA_CARRO);
        const marca = i <= j.valor;
        const c = marca ? activo : '#6898b9';
        if (marca) linea(p, q, c, 4);
        else
          for (let s = 0; s < 4; s++)
            linea(
              { x: p.x + ((q.x - p.x) * s) / 4, y: p.y + ((q.y - p.y) * s) / 4 },
              { x: p.x + ((q.x - p.x) * (s + 0.41)) / 4, y: p.y + ((q.y - p.y) * (s + 0.41)) / 4 },
              c,
              1.5,
            );
        linea({ x: q.x - 0.023, y: q.y - 0.005 }, { x: q.x + 0.023, y: q.y + 0.005 }, c, 3);
        if (marca && i <= MARCAS) {
          const alternar = k < 216;
          rotulo(
            String(i),
            q,
            alternar && i % 2 ? 17 : -max(19, radio * 2.013),
            alternar ? 0 : -3,
            alternar ? 0.691 : escala,
          );
        }
        p = q;
      }
      const q = prolongar(j.movimiento, HORA_CARRO);
      aro(q, radio * 1.424 * pulso, activo);
      rotulo(t.estrellas[DUBHE], puntos[DUBHE], -48 * escala, -3, escala);
      rotulo(t.estrellas[MERAK], puntos[MERAK], -48 * escala, -9, escala);
    }
    if (j.fase === 3) {
      for (const [i, p] of puntos.entries()) {
        const inicio = proyectar(i, HORA_CARRO),
          a = atan2(inicio.y, inicio.x);
        const visible = CANDIDATAS.includes(i);
        arco(
          { x: 0, y: 0 },
          ASTROS[i].radio,
          a,
          a - (horas - HORA_CARRO) * GIRO,
          22,
          visible ? '#92dadf' : '#466794',
          visible ? 2.36 : 1.04,
        );
        if (visible) aro(p, i === j.indice ? 17 * pulso : 10, i === j.indice ? activo : '#88c1da');
      }
      if (j.coincide) rotulo(t.estrellas[POLAR], puntos[POLAR], k < 260 ? -42 : 0, k < 260 ? 0 : 35, escala);
    }
    if (j.fase === 4) {
      const p = puntos[POLAR],
        destino = { x: baliza(j.movimiento), y: HORIZONTE };
      linea(p, destino, activo, 2.826);
      rotulo(t.estrellas[POLAR], p, k < 211 ? -42 : 0, k < 211 ? 0 : -28, escala);
      aro(p, 15 * pulso, activo);
      for (let i = 0; i <= j.maximo; i++) {
        const x = baliza(i);
        linea(
          { x, y: HORIZONTE - 0.005 },
          { x, y: HORIZONTE - (i % 5 ? 0.016 : 0.031) },
          i % 5 ? '#b8e4ed' : '#ffe6b9',
          1.64,
        );
      }
      if (j.coincide) rotulo(t.norte, destino, 0, min(26, k * 0.174), escala);
    }
    if (j.fin && j.figuras) {
      unir(FIGURAS[0], puntos, MENTA);
      unir(FIGURAS[3], puntos, LATON);
      linea(puntos[POLAR], { x: 0, y: HORIZONTE }, '#eec06a', 1.31);
      rotulo(t.norte, { x: 0, y: HORIZONTE }, 0, 19, escala);
      const usados: { x: number; y: number; ancho: number }[] = [];
      for (const [i, grupo] of [puntos.slice(0, 7), puntos.slice(7, 14), puntos.slice(14)].entries()) {
        const visibles = grupo.filter(a => a.y <= HORIZONTE);
        if (visibles.length < 2) continue;
        const p = visibles[Math.floor(visibles.length / 2)];
        const ancho = [44, 28, 40][i] * escala;
        const izquierdo = min(...visibles.map(a => a.x)),
          derecho = max(...visibles.map(a => a.x));
        const arriba = min(...visibles.map(a => a.y)),
          abajo = max(...visibles.map(a => a.y));
        const cx = ((izquierdo + derecho) / 2 - p.x) * k,
          cy = ((arriba + abajo) / 2 - p.y) * k;
        for (const [dx, dy] of [
          [0, 25],
          [0, -25],
          [cx, (arriba - p.y) * k - 23],
          [cx, (abajo - p.y) * k + 23],
          [ancho + 16, 0],
          [-ancho - 16, 0],
          [0, -45],
          [0, 45],
          [(izquierdo - p.x) * k - ancho - 13, cy],
          [(derecho - p.x) * k + ancho + 13, cy],
        ]) {
          const x = p.x + dx / k,
            y = p.y + dy / k;
          if (abs(x) * k + ancho > m.w * 0.49 || abs(y) * k + 13 > m.h * 0.5 || y > HORIZONTE - 0.051) continue;
          if (y >= -0.065 && abs(x) * k < ancho + 6) continue;
          if (puntos.some(q => abs(q.x - x) * k < ancho + 6 && abs(q.y - y) * k < 18)) continue;
          if (usados.some(q => abs(q.x - x) * k < ancho + q.ancho + 5 && abs(q.y - y) * k < 27)) continue;
          usados.push({ x, y, ancho });
          rotulo(t.osas[i], p, dx, dy, escala);
          break;
        }
      }
      aro(puntos[POLAR], radio * 1.15, MENTA);
    }
    for (const [i, p] of puntos.entries()) {
      const foco =
        j.fase === 0
          ? i >= MERAK && i <= ALKAID
          : j.fase < 3
            ? i === MERAK || i === DUBHE
            : j.fase === 3
              ? CANDIDATAS.includes(i)
              : i === POLAR;
      const abierta = j.fase === 0 || j.fin;
      const r =
        min((foco ? 51 : 31) * escala, max(16, k * (abierta ? 0.167 : 0.127))) * (1.213 - ASTROS[i].magnitud * 0.137);
      estrella(p, r * (foco ? pulso : 1), i === POLAR && j.fin ? LATON : foco ? HIELO : '#9dbedc');
    }
    trazos.fijar();
  }
  return {
    escena,
    camara,
    dibujo,
    alCielo,
    escala: () => mapa.k,
    cerrar() {
      trazos.soltar();
      fondo.soltar();
      desmontarPiezas(escena);
    },
  };
}

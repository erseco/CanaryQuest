import './retratosDialogo.css';
import { CAMISAS, type Atuendo } from '../sistemas/Viajero';

const TAMANO = 36;
const CONTORNO = '#352b35';

interface Perfil {
  fondo: [claro: string, sombra: string];
  piel: [luz: string, base: string, sombra: string];
  pelo: [luz: string, base: string];
  ropa: [luz: string, base: string];
  acento: string;
  melena?: boolean;
  tocado?: 'gorra' | 'sombrero' | 'pañuelo';
  gorra?: [luz: string, sombra: string];
  detalle?: 'barba' | 'gafas' | 'bigote' | 'bufanda' | 'tirantes';
}

const PERFILES: Record<string, Perfil> = {
  viajero: {
    fondo: ['#dca46c', '#935b63'], piel: ['#f6be82', '#d99663', '#b1644a'],
    pelo: ['#91633c', '#583b33'], ropa: ['#26858e', '#1b525e'], acento: '#e69b51',
    tocado: 'gorra', gorra: ['#a2724b', '#714c35'], detalle: 'tirantes',
  },
  lidia: {
    fondo: ['#8baf9d', '#3a7580'], piel: ['#f6b77e', '#cc875b', '#ad5d49'],
    pelo: ['#b1927f', '#634d50'], ropa: ['#cf6b46', '#914637'], acento: '#ecc563',
    melena: true, tocado: 'pañuelo',
  },
  vera: {
    fondo: ['#dfb076', '#9b6970'], piel: ['#df9a69', '#ba734f', '#89473e'],
    pelo: ['#4c445b', '#322d43'], ropa: ['#819564', '#4d6657'], acento: '#8bced7',
    melena: true, detalle: 'gafas',
  },
  marisa: {
    fondo: ['#e5aa79', '#ab6871'], piel: ['#f2b382', '#ce875e', '#ac644c'],
    pelo: ['#f1d9bb', '#ac9391'], ropa: ['#338b86', '#285f63'], acento: '#db785f',
    melena: true, tocado: 'gorra', gorra: ['#4b7086', '#33465f'], detalle: 'bufanda',
  },
  'guardiana-jameos': {
    fondo: ['#87e4d7', '#195065'], piel: ['#f9b17a', '#d98959', '#813c31'],
    pelo: ['#673949', '#3d2533'], ropa: ['#247d76', '#143649'], acento: '#ffb556', melena: true,
  },
  pescador: {
    fondo: ['#9fd8cb', '#3c818c'], piel: ['#edb681', '#d18356', '#984938'],
    pelo: ['#f2e7ca', '#978f8a'], ropa: ['#efebdc', '#2a5b88'], acento: '#e8a34a',
    tocado: 'gorra', gorra: ['#31537a', '#203953'], detalle: 'bigote',
  },
  'pescador-mogan': {
    fondo: ['#e0af76', '#a0776b'], piel: ['#e9ae75', '#c9875e', '#9d5947'],
    pelo: ['#79655c', '#55464a'], ropa: ['#568da4', '#335a74'], acento: '#ead29c',
    tocado: 'sombrero', detalle: 'barba',
  },
  pastor: {
    fondo: ['#b4b18a', '#787962'], piel: ['#f2bc86', '#cb8a63', '#a6604a'],
    pelo: ['#d3b294', '#91776a'], ropa: ['#aa7254', '#734c42'], acento: '#deb977',
    tocado: 'sombrero', detalle: 'barba',
  },
  comico: {
    fondo: ['#deb484', '#a6776f'], piel: ['#f4ba85', '#d09064', '#a76b54'],
    pelo: ['#6a535e', '#473848'], ropa: ['#925671', '#644255'], acento: '#f0bf7a',
    detalle: 'bigote',
  },
  'maestra-silbo': {
    fondo: ['#a9bd9a', '#64836d'], piel: ['#f2c292', '#cb8c67', '#a66147'],
    pelo: ['#9a664c', '#724b43'], ropa: ['#637a60', '#3d5b56'], acento: '#e4a555',
    melena: true, detalle: 'bufanda',
  },
  vecino: {
    fondo: ['#bcad85', '#867b70'], piel: ['#efb582', '#d09164', '#a36049'],
    pelo: ['#8c684d', '#59463d'], ropa: ['#71856b', '#52665c'], acento: '#dfa65b',
  },
  'vecina-risco': {
    fondo: ['#e2b488', '#a86f68'], piel: ['#f3bc88', '#d28f64', '#a85f48'],
    pelo: ['#4d4a59', '#201f2a'], ropa: ['#393d50', '#1d2131'], acento: '#ffe6c3',
    melena: true, detalle: 'gafas',
  },
};

function pintarRetrato(ctx: CanvasRenderingContext2D, perfil: Perfil, id: string): void {
  const rect = (x: number, y: number, ancho: number, alto: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, ancho, alto);
  };
  const [fondo, fondoSombra] = perfil.fondo;
  const [pielLuz, piel, pielSombra] = perfil.piel;
  const [peloLuz, pelo] = perfil.pelo;
  const [ropaLuz, ropa] = perfil.ropa;

  // Fondo escalonado con luz cálida sobre el perfil.
  rect(0, 0, TAMANO, TAMANO, fondoSombra);
  rect(1, 0, 29, 24, fondo);
  rect(0, 2, 34, 19, fondo);
  rect(3, 5, 3, 1, '#fff0c366');
  rect(4, 4, 1, 3, '#fff0c366');
  rect(29, 11, 4, 1, '#fff0c366');
  rect(31, 10, 1, 3, '#fff0c366');
  rect(3, 24, 4, 1, '#fff0c344');

  // Hombros, cuello, cabello y facciones sobre una cuadrícula de píxeles.
  rect(4, 34, 28, 2, CONTORNO);
  rect(6, 32, 24, 3, CONTORNO);
  rect(9, 30, 18, 3, CONTORNO);
  rect(12, 28, 12, 5, CONTORNO);
  rect(5, 35, 26, 1, ropa);
  rect(7, 33, 22, 3, ropa);
  rect(10, 31, 16, 3, ropaLuz);
  rect(14, 25, 8, 7, pielSombra);
  rect(15, 26, 6, 5, piel);
  rect(16, 31, 4, 2, ropa);
  rect(17, 33, 2, 1, ropa);

  if (perfil.melena) {
    rect(8, 12, 20, 14, CONTORNO);
    rect(9, 12, 18, 13, pelo);
    rect(9, 20, 3, 7, pelo);
    rect(24, 21, 3, 6, pelo);
    rect(25, 17, 1, 7, peloLuz);
  }
  rect(11, 6, 14, 22, CONTORNO);
  rect(9, 9, 18, 15, CONTORNO);
  rect(12, 26, 12, 1, CONTORNO);
  rect(11, 11, 14, 13, piel);
  rect(12, 24, 12, 2, piel);
  rect(13, 26, 10, 1, pielSombra);
  rect(10, 17, 2, 4, pielSombra);
  rect(24, 17, 2, 4, pielSombra);
  rect(12, 12, 9, 5, pielLuz);
  rect(12, 18, 3, 4, pielLuz);
  rect(22, 15, 2, 9, pielSombra);
  rect(12, 7, 12, 3, peloLuz);
  rect(10, 9, 16, 3, pelo);
  rect(10, 12, 3, 4, pelo);
  rect(22, 11, 4, 5, pelo);
  rect(13, 10, 6, 2, peloLuz);

  rect(13, 15, 3, 1, pelo);
  rect(20, 15, 3, 1, pelo);
  rect(14, 17, 2, 2, CONTORNO);
  rect(20, 17, 2, 2, CONTORNO);
  rect(17, 19, 2, 1, pielSombra);
  rect(16, 23, 4, 1, '#8b4746');

  if (perfil.tocado === 'gorra') {
    const [luz, sombra] = perfil.gorra ?? perfil.ropa;
    rect(12, 5, 12, 1, CONTORNO);
    rect(10, 6, 16, 6, CONTORNO);
    rect(11, 7, 14, 3, sombra);
    rect(12, 7, 10, 1, luz);
    rect(9, 10, 17, 2, sombra);
    rect(10, 10, 13, 1, perfil.acento);
  } else if (perfil.tocado === 'sombrero') {
    rect(11, 5, 14, 5, CONTORNO);
    rect(12, 6, 12, 3, perfil.acento);
    rect(7, 9, 22, 3, CONTORNO);
    rect(8, 9, 20, 1, perfil.acento);
  } else if (perfil.tocado === 'pañuelo') {
    rect(10, 8, 16, 4, perfil.acento);
    rect(25, 11, 3, 6, perfil.acento);
    rect(13, 9, 2, 1, ropa);
    rect(20, 9, 2, 1, ropa);
  }

  if (perfil.detalle === 'tirantes') {
    rect(11, 31, 2, 5, perfil.acento);
    rect(23, 31, 2, 5, perfil.acento);
  } else if (perfil.detalle === 'gafas') {
    rect(11, 16, 3, 1, CONTORNO);
    rect(13, 16, 4, 4, CONTORNO);
    rect(19, 16, 4, 4, CONTORNO);
    rect(17, 17, 2, 1, CONTORNO);
    rect(14, 17, 2, 2, perfil.acento);
    rect(20, 17, 2, 2, perfil.acento);
    rect(15, 18, 1, 1, CONTORNO);
    rect(21, 18, 1, 1, CONTORNO);
  } else if (perfil.detalle === 'barba') {
    rect(11, 22, 3, 3, peloLuz);
    rect(22, 22, 3, 3, peloLuz);
    rect(13, 25, 10, 3, peloLuz);
    rect(15, 27, 6, 1, pelo);
    rect(15, 22, 6, 1, pelo);
  } else if (perfil.detalle === 'bigote') {
    rect(14, 21, 8, 1, pelo);
    rect(14, 22, 3, 1, pelo);
    rect(19, 22, 3, 1, pelo);
  } else if (perfil.detalle === 'bufanda') {
    rect(12, 28, 12, 3, perfil.acento);
    rect(19, 30, 4, 4, perfil.acento);
    rect(19, 33, 4, 1, '#824752');
  }

  if (id === 'vecina-risco') {
    rect(8, 11, 3, 10, pelo);
    rect(25, 12, 3, 11, pelo);
    rect(7, 21, 4, 4, pelo);
    rect(25, 20, 4, 5, pelo);
    for (let i = 0; i < 4; i++) {
      rect(16 - 2 * i, 7 + i, 3, 2, '#aba9b6');
      rect(17 - 2 * i, 8 + i, 2, 1, '#f4efea');
      rect(21 + i, 8 + i, 2, 2, '#aba9b6');
    }
    rect(10, 12, 1, 4, '#d6d3d9');
    rect(25, 12, 1, 3, '#aba9b6');
    rect(23, 16, 3, 1, CONTORNO);
    rect(15, 22, 1, 1, '#8b4746');
    rect(20, 22, 1, 1, '#8b4746');
    rect(9, 27, 18, 3, '#94132f');
    for (let fila = 0; fila < 4; fila++) {
      rect(10 + 2 * fila, 27 + 2 * fila, 16 - 4 * fila, 2, '#d71940');
      for (let x = 11 + 2 * fila; x < 26 - 2 * fila; x += 4) {
        rect(x, 27 + 2 * fila, 1, 1, '#fff4df');
        rect(x + 2, 28 + 2 * fila, 1, 1, '#fff4df');
      }
    }
  }
}

function pintarGato(ctx: CanvasRenderingContext2D): void {
  const rect = (x: number, y: number, ancho: number, alto: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, ancho, alto);
  };
  rect(0, 0, TAMANO, TAMANO, '#8fa69d');
  rect(1, 0, 31, 24, '#c7d6be');
  // Cuerpo y cuello
  rect(9, 27, 18, 9, CONTORNO);
  rect(10, 28, 16, 8, '#e8873a');
  rect(14, 29, 8, 7, '#f4c890');
  // Orejas puntiagudas
  rect(8, 6, 6, 8, CONTORNO);
  rect(22, 6, 6, 8, CONTORNO);
  rect(9, 7, 4, 6, '#e8873a');
  rect(23, 7, 4, 6, '#e8873a');
  rect(10, 9, 2, 3, '#e39a93');
  rect(24, 9, 2, 3, '#e39a93');
  // Cabeza
  rect(8, 11, 20, 16, CONTORNO);
  rect(9, 12, 18, 14, '#e8873a');
  rect(12, 12, 12, 3, '#f2a154');
  // Manchas atigradas
  rect(17, 12, 2, 3, '#b85b24');
  rect(10, 17, 3, 2, '#b85b24');
  rect(23, 17, 3, 2, '#b85b24');
  // Hocico crema, ojos verdes y nariz rosada
  rect(13, 19, 10, 6, '#f4c890');
  rect(12, 16, 3, 3, '#5c9c64');
  rect(21, 16, 3, 3, '#5c9c64');
  rect(13, 17, 1, 2, CONTORNO);
  rect(22, 17, 1, 2, CONTORNO);
  rect(17, 20, 2, 2, '#d86d6d');
  rect(16, 22, 4, 1, CONTORNO);
}

/** Perfil de la montaña al despertarse, con el sol tras el Pilón. */
function pintarTeide(c: CanvasRenderingContext2D) {
  const r = (x: number, y: number, w: number, h: number, tono: string) => {
    c.fillStyle = tono;
    c.fillRect(x, y, w, h);
  };
  r(0, 0, 36, 36, '#344465');
  for (const [i, color] of ['#874864', '#c95b54', '#ef965a', '#f8c56d'].entries()) r(0, 9 + i * 5, 36, 6, color);
  for (const x of [3, 10, 28, 32]) r(x, x % 9 + 1, 1, 1, '#fff3ce');
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    r(17 + Math.round(11 * Math.sin(a)), 12 + Math.round(11 * Math.cos(a)), 2, 2, '#ffc651');
  }
  for (let i = -8; i <= 8; i++) {
    const w = Math.round(Math.sqrt(68 - i * i));
    r(18 - w, 13 + i, 2 * w, 1, '#fff9bd');
  }
  for (let i = 0; i < 20; i++) {
    const x = Math.max(0, 15 - Math.floor(i * .83) - (i > 8 ? 2 : 0));
    r(x, 12 + i, 36 - 2 * x, 1, i < 4 ? '#f9c26e' : '#954337');
    r(17 - Math.floor(i * .39), 12 + i, 19 - x + Math.floor(i * .39), 1, i < 4 ? '#d98244' : '#523249');
  }
  for (const x of [12, 21]) {
    r(x, 21, 3, 4, '#211e35');
    r(x, 21, 2, 2, '#ffe49a');
    r(x - 1, 19, 5, 1, '#e2874c');
  }
  r(15, 26, 6, 1, '#fbbe65');
  r(16, 27, 4, 1, '#fbbe65');
  for (let x = 0; x < 36; x += 2) {
    const y = 31 + Math.floor(1.7 * Math.sin(x * .62));
    r(x, y, 2, 6, '#fff1c8');
    r(x, y + 2, 2, 6, '#d3a8a4');
  }
}

function pintarTizon(c: CanvasRenderingContext2D) {
  const r = (x: number, y: number, w: number, h: number, tono: string) => {
    c.fillStyle = tono;
    c.fillRect(x, y, w, h);
  };
  r(0, 0, 36, 36, '#eab562');
  r(0, 17, 36, 19, '#b67743');
  r(0, 23, 24, 13, CONTORNO);
  r(0, 25, 19, 11, '#694a38');
  r(5, 28, 4, 4, '#ffd44b');
  r(11, 25, 3, 3, '#ffe488');
  // Cabeza ancha y pañuelo del juguete del centro.
  r(10, 12, 17, 16, CONTORNO);
  r(15, 15, 17, 11, CONTORNO);
  r(12, 13, 14, 11, '#735041');
  r(18, 17, 13, 6, '#956a44');
  r(16, 22, 15, 3, '#f4c789');
  r(27, 18, 2, 1, CONTORNO);
  r(16, 13, 6, 6, '#ffcb54');
  r(18, 14, 3, 4, CONTORNO);
  r(18, 14, 1, 1, '#fff3d4');
  r(10, 22, 5, 5, '#14a5a2');
  r(13, 25, 6, 4, '#2ebfc1');
  r(16, 28, 6, 6, '#147b82');
  r(4, 23, 7, 2, '#4ad8c4');
  r(4, 18, 2, 5, CONTORNO);
  r(1, 14, 8, 5, '#ffe477');
  for (const x of [2, 6]) r(x, 15, 2, 3, '#a35c2b');
}

function crearRetrato(perfil: Perfil, nombre: string, etiqueta: string, id = ''): HTMLElement {
  const figura = document.createElement('figure');
  const lienzo = document.createElement('canvas');
  lienzo.className = 'retrato-dialogo';
  lienzo.width = TAMANO;
  lienzo.height = TAMANO;
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', etiqueta);
  const contexto = lienzo.getContext('2d');
  if (contexto) {
    if (id === 'bizcocho') pintarGato(contexto);
    else if (id === 'lagarto-gigante') pintarTizon(contexto);
    else if (id === 'espiritu-teide') pintarTeide(contexto);
    else pintarRetrato(contexto, perfil, id);
  }
  const nombreVisible = document.createElement('figcaption');
  nombreVisible.textContent = nombre;
  figura.append(lienzo, nombreVisible);
  return figura;
}

export function crearRetratosDialogo(id: string, nombre: string, estilo?: Atuendo): HTMLElement {
  const retratos = document.createElement('div');
  retratos.className = 'retratos-dialogo';
  const perfil = Object.hasOwn(PERFILES, id) ? PERFILES[id] : PERFILES.vecino;
  const viajero = { ...PERFILES.viajero };
  if (estilo) {
    viajero.ropa = [CAMISAS[estilo.camisa], CAMISAS[estilo.camisa]];
    if (estilo.gafas) viajero.detalle = 'gafas';
    if (estilo.sombrero) viajero.tocado = 'sombrero';
    if (estilo.gorro) viajero.gorra = ['#ffdb8d', '#a22c43'];
    if (estilo.abrigo) {
      viajero.ropa = ['#2c5077', '#273e65'];
      viajero.acento = '#db483b';
      if (!estilo.gafas) viajero.detalle = 'bufanda';
    }
  }
  retratos.append(
    crearRetrato(viajero, 'Viajero', 'Retrato del viajero'),
    crearRetrato(perfil, nombre, `Retrato de ${nombre}`, id),
  );
  return retratos;
}

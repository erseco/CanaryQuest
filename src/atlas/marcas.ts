import type Phaser from 'phaser';
import type { Punto } from '../data/islas';
import { CURSOR } from '../cursores';

type Marca = Punto & { nombre: string; tipo: string };
type Caja = { x: number; y: number; ancho: number; alto: number };
const tinta = 0x10333d, miel = 0xffcd6c, papel = 0xfff0cc, agua = 0x64ded6;
const lados: Record<string, number> = {
  'tf-norte': -1, 'loro-parque': -1, isleta: -1, 'las-canteras': -1,
  'la-maceta': -1, 'risco-san-nicolas': -1, valverde: -1, 'el-tamaduste': -1, 'las-teresitas': -1,
};
const choca = (a: Caja, b: Caja) =>
  Math.abs(a.x - b.x) * 2 < a.ancho + b.ancho && Math.abs(a.y - b.y) * 2 < a.alto + b.alto;

/** El punto de llegada sigue siendo el de Tiled. Se desplaza el rótulo
 * hacia un lado, reservando también el espacio que ocupará el viajero. */
export function emplazar(puntos: Marca[], anchos: number[], anchoMapa: number) {
  const ocupados = puntos.map(p => ({ x: p.x, y: p.y - 27, ancho: 41, alto: 66 }));
  return puntos.map(({ x, y, nombre }, i) => {
    const lado = lados[nombre] ?? (x < anchoMapa / 2 ? -1 : 1);
    const ancho = anchos[i] + 52;
    const altura = nombre === 'triana' ? -56 : nombre === 'el-tamaduste' ? -44 : nombre === 'isleta' ? -29 : -13;
    const propuestas = [altura, -13, 30, -56, 73, -99, -114, 116];
    for (const dy of propuestas) {
      for (const s of [lado, -lado]) {
        const centro = x + s * (22 + ancho / 2);
        const zona = { x: centro, y: y + dy, ancho, alto: 39 };
        if (centro - ancho / 2 < 5 || centro + ancho / 2 > anchoMapa - 5
          || ocupados.some(r => choca(zona, r))) continue;
        ocupados.push(zona);
        return { x: x + s * 42, y: zona.y, lado: s };
      }
    }
    return { x: x + lado * 42, y: y - 13, lado };
  });
}

/** Miniaturas trazadas sin depender de las fuentes de iconos del dispositivo. */
function insignia(g: Phaser.GameObjects.Graphics, id: string, tipo: string) {
  const trazo = (a: number, b: number, c: number, d: number, color = papel, grosor = 2) =>
    g.lineStyle(grosor, color).lineBetween(a, b, c, d);
  const caja = (x: number, y: number, w: number, h: number, color = papel) =>
    g.fillStyle(color).fillRect(x, y, w, h);
  const ola = () => {
    trazo(-9, 6, -5, 5, agua);
    trazo(-5, 5, 0, 7, agua);
    trazo(0, 7, 5, 5, agua);
    trazo(5, 5, 9, 6, agua);
  };
  if (tipo === 'aeropuerto') {
    trazo(0, -9, 0, 8, papel, 3);
    trazo(-9, 2, 0, -3);
    trazo(0, -3, 9, 2);
    trazo(-4, 8, 0, 6, miel);
    trazo(4, 8, 0, 6, miel);
  } else if (tipo === 'puerto') {
    caja(-5, -6, 10, 5);
    caja(-1, -9, 2, 3, miel);
    caja(-3, -5, 6, 2, tinta);
    g.fillStyle(miel).fillTriangle(-9, -1, 0, 5, 9, -1);
    ola();
  } else if (id === 'timanfaya') {
    // Cono abierto y vapor a sotavento.
    g.fillStyle(miel).fillTriangle(-11, 7, -3, -3, 5, 7);
    g.fillStyle(0xd56333).fillTriangle(-3, 7, 3, -3, 11, 7);
    trazo(-4, -2, 4, -2, papel);
    trazo(-1, -6, 2, -8, agua);
    trazo(2, -8, 6, -8, agua);
  } else if (id === 'jameos') {
    // Boca del tubo y reflejo del lucernario.
    trazo(-10, 2, -7, -5, papel, 3);
    trazo(-7, -5, -2, -7, papel, 3);
    trazo(2, -7, 7, -5, papel, 3);
    trazo(7, -5, 10, 2, papel, 3);
    trazo(0, -5, 0, 1, miel);
    caja(-3, 2, 6, 2, miel);
    ola();
  } else if (id === 'el-julan') {
    // Ladera sobre el mar, mirador de piedra y cubierta rojiza.
    g.fillStyle(miel).fillTriangle(-10, -5, 6, -8, 10, -5);
    for (const x of [-7, -2, 3, 8]) caja(x, -5, 2, 6);
    caja(-9, 0, 19, 3, miel);
    ola();
  } else if (id === 'pedro-barba') {
    // Casas de cubierta plana y el dique con dos escaleras.
    caja(-10, -5, 11, 7, papel);
    caja(0, -8, 8, 10, papel);
    caja(-7, -3, 3, 5, agua);
    caja(2, -6, 4, 3, agua);
    caja(-10, 2, 20, 2, miel);
    for (const x of [-6, 2]) caja(x, 4, 3, 3, miel);
    ola();
  } else if (id === 'la-pena') {
    // Cumbrera de teja y cristalera bajo el jardín del mirador.
    g.fillStyle(0xd85b35).fillTriangle(-8, -4, 3, -10, 9, -4);
    caja(-5, -4, 12, 4, papel);
    caja(-10, -1, 20, 2, miel);
    for (const x of [-9, -4, 1, 6]) caja(x, 2, 4, 5, agua);
    trazo(-7, 8, 10, 8);
  } else if (id === 'los-reyes') {
    // Una nave encalada y la espadaña a la derecha.
    caja(-9, 0, 12, 8, papel);
    g.fillStyle(papel).fillTriangle(-10, 0, -3, -5, 4, 0);
    trazo(-10, 0, -3, -5, miel);
    trazo(-3, -5, 3, 0, miel);
    caja(3, -5, 6, 13, papel);
    g.fillStyle(papel).fillTriangle(3, -5, 6, -10, 9, -5);
    caja(5, -4, 2, 4, miel);
    caja(-5, 3, 4, 5, agua);
    trazo(-11, 8, 11, 8, miel);
  } else if (id === 'las-playas') {
    // Columpio y pasarela de piedra.
    trazo(-7, -9, 7, -9, papel, 3);
    trazo(-7, -9, -11, 3, papel, 2);
    trazo(7, -9, 11, 3, papel, 2);
    trazo(-4, -9, -3, 0, miel);
    trazo(4, -9, 3, 0, miel);
    caja(-4, -1, 8, 3, miel);
    ola();
  } else if (id === 'roque-de-la-bonanza') {
    // Columna del arco y contrafuerte sobre la espuma.
    trazo(-9, 3, -8, -5, papel, 3);
    trazo(-8, -5, -4, -10, papel, 4);
    trazo(-4, -10, 0, -6, papel, 4);
    trazo(0, -5, 0, 3, miel, 3);
    g.fillStyle(miel).fillTriangle(0, -6, 11, 3, 0, 3);
    trazo(-9, -4, -1, -6, papel, 2);
    ola();
  } else if (id === 'timijiraque') {
    // Boca del túnel y los tres huecos hacia la playa.
    trazo(-10, 2, -10, -5, papel, 3);
    trazo(-10, -5, -6, -9, papel, 3);
    trazo(-6, -9, -1, -8, papel, 3);
    trazo(-1, -8, 2, -5, papel, 3);
    trazo(-2, -8, 10, -4, miel);
    for (const x of [2, 6, 10]) caja(x - 1, -5, 2, 8, miel);
    ola();
  } else if (id === 'garoe') {
    // Til en la hondonada y una gota a punto de caer.
    trazo(-7, 8, 0, -2, miel, 3);
    trazo(-2, 1, -6, -5, miel);
    trazo(-2, 1, 5, -4, miel);
    for (const [x, y] of [[-7, -5], [-2, -8], [5, -6]]) g.fillStyle(0x9bcd76).fillCircle(x, y, 4);
    g.fillStyle(agua).fillTriangle(6, -1, 9, 5, 3, 5).fillCircle(6, 5, 3);
    trazo(-10, 9, -1, 9, papel);
  } else if (id === 'el-sabinar') {
    // Madera clara. El arco deformado por el viento llega al suelo.
    trazo(8, 6, 6, -3, papel, 3);
    trazo(6, -3, 3, -6, papel, 3);
    trazo(3, -6, -2, -4, papel, 3);
    trazo(6, 0, -3, -3, papel);
    g.fillStyle(agua).fillTriangle(-1, -8, -9, 0, -4, 5);
    g.fillStyle(agua).fillTriangle(-9, -1, -10, 5, -4, 5);
    trazo(-11, 6, 10, 6, miel);
  } else if (id === 'tacoron') {
    // Escalerilla del mar de las Calmas.
    trazo(-7, -5, -4, -8, papel);
    trazo(-4, -8, -4, 3, papel);
    trazo(1, -5, 4, -8, papel);
    trazo(4, -8, 4, 3, papel);
    for (const y of [-4, 0]) trazo(-4, y, 4, y, miel);
    for (const x of [-10, -3, 4]) {
      trazo(x, 6, x + 3, 4, agua);
      trazo(x + 3, 4, x + 6, 6, agua);
    }
  } else if (id === 'pozo-de-la-salud') {
    // Madero de la polea y boca cuadrada de piedra roja.
    trazo(-7, 5, -7, -8, miel, 3);
    trazo(7, 5, 7, -8, miel, 3);
    trazo(-9, -6, 8, -6, papel, 3);
    trazo(8, -6, 10, -10, papel);
    caja(-2, -5, 4, 4, miel);
    caja(-8, 2, 16, 5, 0xd56138);
    caja(-9, 1, 18, 2, papel);
    ola();
  } else if (id === 'charco-azul') {
    // Colada sobre el agua y una estrella que señala el norte.
    trazo(-9, 3, -7, -4, miel, 3);
    trazo(-7, -4, -2, -6, miel, 3);
    trazo(-2, -6, 4, -3, miel, 3);
    trazo(4, -3, 8, 3, miel, 3);
    trazo(5, -8, 11, -8);
    trazo(8, -11, 8, -5);
    ola();
  } else if (id === 'joapira') {
    // Tres cuerpos blancos sobre la montaña de picón.
    g.fillStyle(0xc36842).fillTriangle(-11, 8, 0, 0, 11, 8);
    caja(-6, 0, 12, 4, papel);
    caja(-4, -4, 8, 4, papel);
    caja(-2, -8, 4, 4, papel);
    caja(-1, -7, 2, 3, tinta);
    g.fillStyle(miel).fillTriangle(-4, -8, 0, -11, 4, -8);
  } else if (id === 'guinea') {
    // Lagarto sobre el muro, con los ocelos en el costado.
    trazo(-7, 0, -10, -5, agua);
    trazo(-7, 0, -3, 1, agua);
    for (const x of [-3, 4]) {
      trazo(x, 0, x - 2, -6, agua);
      trazo(x, 0, x - 3, 6, agua);
    }
    g.fillStyle(agua).fillEllipse(0, 0, 13, 7).fillCircle(7, -1, 3.87);
    g.fillStyle(tinta).fillCircle(8, -2, 1.17);
    for (const x of [-3, 0, 3]) g.fillStyle(miel).fillCircle(x, 0.6, 1);
  } else if (id === 'el-tamaduste') {
    caja(-9, -5, 18, 8);
    for (const x of [-4, 4]) g.fillStyle(0x125256).fillCircle(x, 2, 3);
    trazo(-9, -6, 9, -6, miel);
    ola();
  } else if (id === 'las-teresitas' || id === 'dunas' || id === 'las-canteras' || id === 'cofete') {
    g.fillStyle(miel).fillCircle(0, -4, 5);
    trazo(-7, 0, 7, 0, tinta, 3);
    trazo(-6, 2, 6, 2);
    ola();
  } else if (id === 'la-maceta') {
    // Tres vasos de distinta anchura abiertos entre los riscos.
    for (const [x, y, d] of [[-5, -5, 6], [3, -4, 8], [-1, 2, 11]]) {
      g.fillStyle(miel).fillEllipse(x, y, d + 2.4, 6.2);
      g.fillStyle(agua).fillEllipse(x, y, d, 4.2);
    }
    ola();
  } else if (id === 'la-caleta') {
    for (const x of [-5, 3]) {
      trazo(x, -6, x, 4);
      trazo(x, -6, x + 3, -8);
    }
    for (const y of [-3, 1]) trazo(-5, y, 3, y, miel);
    ola();
  } else if (id === 'la-restinga' || id === 'mogan' || id === 'pueblo') {
    g.fillStyle(agua).fillEllipse(2, 0, 14, 10).fillTriangle(-10, -5, -10, 5, -3, 0);
    g.fillStyle(tinta).fillCircle(5, -1, 1.5);
    g.fillStyle(papel).fillCircle(7, -7, 1.4);
  } else if (id === 'orchilla') {
    caja(-3, -5, 6, 12);
    caja(-4, 4, 8, 3);
    caja(-3, -2, 6, 4, 0xeb6b4c);
    caja(-2, -9, 4, 4, miel);
    for (const s of [-1, 1]) trazo(5 * s, -6, 9 * s, -4, miel);
  } else if (id === 'el-pinar' || id === 'garajonay') {
    caja(-1, 3, 2, 6, miel);
    for (let j = 0; j < 3; j++) g.fillStyle([0xc2ec99, 0x87ce87, 0x5fae7a][j])
      .fillTriangle(-5 - j, -3 + j * 4, 0, -10 + j * 4, 5 + j, -3 + j * 4);
  } else if (tipo === 'paisaje' || id === 'canadas' || id === 'roque-de-los-muchachos') {
    g.fillStyle(miel).fillCircle(6, -6, 3);
    g.fillStyle(agua).fillTriangle(0, 6, 5, -2, 10, 6);
    g.fillStyle(papel).fillTriangle(-10, 6, -3, -7, 5, 6);
  } else if (id === 'frontera') {
    caja(-8, -5, 16, 10, 0x98837a);
    caja(-9, -6, 18, 2, papel);
    caja(3, -9, 3, 3, papel);
    for (const x of [-6, -1, 4]) caja(x, -2, 2, 3, miel);
    ola();
  } else {
    caja(-6, -2, 12, 9);
    caja(-2, 1, 4, 6, tinta);
    caja(3, -7, 2, 5, papel);
    g.fillStyle(miel).fillTriangle(-9, -1, 0, -9, 9, -1);
  }
}

export function rotular(
  escena: Phaser.Scene, mapa: number, puntos: Marca[],
  nombre: (p: Marca) => string, tipo: (p: Marca) => string, ir: (p: Marca) => void,
) {
  const textos = puntos.map(p => escena.add.text(0, 0, nombre(p), {
    fontFamily: 'Georgia, serif', fontSize: '16px', color: '#fff3d4',
    stroke: '#10343b', strokeThickness: 4, fontStyle: 'bold',
  }).setDepth(6));
  const posiciones = emplazar(puntos, textos.map(t => t.width), mapa);
  const guias = escena.add.graphics().setDepth(3);
  puntos.forEach((p, i) => {
    const { x, y, lado } = posiciones[i];
    guias.lineStyle(4, tinta, 0.79).lineBetween(p.x, p.y, x, y);
    guias.lineStyle(1.7, miel).lineBetween(p.x, p.y, x, y);
    guias.fillStyle(tinta).fillCircle(p.x, p.y, 5).fillStyle(miel).fillCircle(p.x, p.y, 3);
    const g = escena.add.graphics({ x, y }).setDepth(5);
    g.fillStyle(tinta, 0.42).fillCircle(1, 3, 16);
    g.fillStyle(tinta).fillCircle(0, 0, 16);
    g.fillStyle(0x125256).fillCircle(0, 0, 14);
    g.lineStyle(1.9, miel).strokeCircle(0, 0, 14);
    insignia(g, p.nombre, tipo(p));
    const texto = textos[i].setPosition(x + lado * 18, y).setOrigin(lado < 0 ? 1 : 0, 0.5);
    escena.add.zone(x + lado * texto.width / 2, y, texto.width + 38, 38).setName(p.nombre).setDepth(7)
      .setInteractive({ cursor: CURSOR.usar }).on('pointerdown', () => ir(p));
  });
}

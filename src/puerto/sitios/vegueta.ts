import * as T from 'three';
import { labrarFuentes, aguaFuente } from '../vegueta/fuentes';
import { plantarCanes } from '../vegueta/canes';
import { VEGUETA } from '../../data/dialogos';
import { BANCOS, FAROLES, JARDIN, PILARES } from './vegueta-plano';
import { PUEBLOS } from '../../data/pueblos';
import type { Sitio, Taller } from '../maqueta';

type Rect = [number, number, number, number];

/**
 * Vegueta (Las Palmas de Gran Canaria): la plaza de Santa Ana y las calles que la rodean,
 * trazadas sobre la ortofoto PNOA y el callejero de OpenStreetMap, giradas 30° para que el eje
 * de la plaza corra de oeste a este y comprimidas a escala de maqueta (una unidad, unos 3 m).
 * Norte hacia −z. La catedral cierra la plaza por el este y las Casas Consistoriales por el
 * oeste; la Casa Regental y el Palacio Episcopal la flanquean por el norte, y la calle del
 * Castillo por el sur. A espaldas de la catedral quedan el Pilar Nuevo y la Casa de Colón; al
 * oeste, la plazoleta del Espíritu Santo. Las zonas pisables están en
 * `PUEBLOS['las-palmas'].plano.suelos`: si se mueve una calle, hay que moverla también allí.
 */
export function trazarVegueta(t: Taller): Sitio {
  const { pieza, superficie, farol, azar, ventanas, blanco } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, teja } = t.materiales;
  const suelos = PUEBLOS['las-palmas'].plano.suelos!;
  const tintes = new Map<string, T.MeshStandardMaterial>();
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const clave = base.uuid + color;
    if (!tintes.has(clave)) {
      const m = base.clone();
      m.color.set(color);
      tintes.set(clave, m);
    }
    return tintes.get(clave)!;
  };
  // Formas propias: tambor octogonal, media naranja, arco de medio punto, frontón y la enjuta
  // de cantería que rodea un arco (rectángulo con el medio punto vaciado).
  const octogono = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const cupula = new T.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
  const fronton = new T.CylinderGeometry(1, 1, 1, 3)
    .rotateX(-Math.PI / 2)
    .translate(0, 0.5, 0)
    .scale(1 / Math.sqrt(3), 1 / 1.5, 1);
  const hexagono = new T.CylinderGeometry(0.5, 0.5, 1, 6);
  const contorno = new T.Shape().moveTo(-0.5, 0).lineTo(-0.38, 0);
  contorno.absarc(0, 0, 0.38, Math.PI, 0, true);
  contorno.lineTo(0.5, 0).lineTo(0.5, 0.55).lineTo(-0.5, 0.55).closePath();
  const enjuta = new T.ExtrudeGeometry(contorno, { depth: 1, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -0.5);
  const aro = new T.TorusGeometry(0.5, 0.06, 4, 14, Math.PI);

  /**
   * Plano de una fachada: `u` corre a lo largo de ella, `v` sale hacia la calle e `y` sube.
   * `giro` 0 mira al sur (+z), π al norte, π/2 al este y −π/2 al oeste.
   */
  const euler = new T.Euler(),
    local = new T.Euler(),
    cuaternion = new T.Quaternion();
  function frente(cx: number, cz: number, giro: number) {
    const c = Math.cos(giro),
      s = Math.sin(giro),
      deLado = Math.abs(s) > 0.5;
    const en = (u: number, v: number) => [cx + u * c + v * s, cz - u * s + v * c];
    return {
      d(forma: T.BufferGeometry, color: string, u: number, y: number, v: number, w: number, h: number, f: number, rx = 0, rz = 0) {
        const [x, z] = en(u, v);
        euler.setFromQuaternion(cuaternion.setFromEuler(local.set(rx, giro, rz, 'YXZ')), 'XYZ');
        pieza(forma, color, x, y, z, w, h, f, euler.x, euler.y, euler.z);
      },
      /** Cristal que se enciende de noche. */
      luz(u: number, y: number, v: number, w: number, h: number, f = 0.05) {
        const [x, z] = en(u, v);
        ventanas.push(deLado ? [x, y, z, f, h, w] : [x, y, z, w, h, f]);
      },
    };
  }
  type Frente = ReturnType<typeof frente>;
  const ocupado: Rect[] = suelos.map(({ r }) => r);

  const tea = '#5b3a24',
    canteria = '#80786e',
    hierro = '#2c2f2e',
    oscuro = '#2c2927';
  const paleta = ['#e2b45c', '#d98b5f', '#efe0bf', '#9dbaa8', '#c96f55', '#e8cd88', '#a9bad0', '#e3a69c', '#f3eee3'];
  const postigos = ['#3e6b4d', '#6b4632', '#3f5f7a', '#7a2f2a'];
  const puertas = ['#4a3122', '#2f4d3a', '#6b2f24', '#3b4f66'];
  const elige = <C>(lista: C[]) => lista[Math.floor(azar() * lista.length)];

  // --- Piezas de las casas de Vegueta ---
  /** Zócalo, esquinas de sillares alternos y cornisa. */
  function lienzo(p: Frente, ancho: number, alto: number, piedra = canteria, cornisa = blanco) {
    p.d(caja, piedra, 0, 0.21, 0.03, ancho + 0.04, 0.42, 0.07);
    for (const s of [-1, 1])
      for (let k = 0, y = 0.42; y < alto - 0.3; k++, y += 0.38) {
        const w = k % 2 ? 0.22 : 0.34;
        p.d(caja, piedra, s * (ancho / 2 - w / 2 + 0.01), y + 0.18, 0.04, w, 0.36, 0.08);
      }
    p.d(caja, cornisa, 0, alto - 0.08, 0.07, ancho + 0.14, 0.18, 0.16);
  }
  /** Ventana de guillotina con los postigos abiertos, poyo de piedra y, abajo, reja. */
  function ventana(p: Frente, u: number, y: number, w: number, h: number, postigo: string, reja = false, marco = blanco) {
    p.d(caja, marco, u, y, 0.03, w + 0.16, h + 0.16, 0.07);
    p.luz(u, y, 0.07, w, h);
    p.d(caja, marco, u, y, 0.1, 0.035, h, 0.02);
    p.d(caja, marco, u, y + h * 0.08, 0.1, w, 0.035, 0.02);
    for (const s of [-1, 1]) p.d(caja, postigo, u + s * (w * 0.75 + 0.1), y, 0.06, w / 2, h, 0.035);
    p.d(caja, '#8c8378', u, y - h / 2 - 0.1, 0.1, w + 0.32, 0.07, 0.2);
    if (reja) for (let k = -2; k <= 2; k++) p.d(caja, hierro, u + (k * w) / 5, y, 0.14, 0.025, h + 0.1, 0.025);
  }
  /** Balcón canario de tea: suelo sobre canes, balaustres torneados, pies derechos y tejadillo. */
  function balcon(p: Frente, u: number, y0: number, ancho: number, k = 1) {
    const fondo = 0.6,
      v = 0.66;
    p.d(caja, '#3a2a1f', u, y0 + 0.85 * k, 0.03, ancho * 0.5, 1.6 * k, 0.05);
    p.luz(u, y0 + 0.9 * k, 0.06, ancho * 0.38, 1.3 * k);
    p.d(caja, tea, u, y0, fondo / 2 + 0.05, ancho + 0.1, 0.1, fondo + 0.1);
    for (let i = 0; i <= 4; i++) p.d(caja, tea, u - ancho / 2 + (i * ancho) / 4, y0 - 0.13, 0.3, 0.08, 0.16, 0.55);
    const n = Math.max(6, Math.round(ancho / 0.15));
    for (let i = 0; i <= n; i++) p.d(poste, tea, u - ancho / 2 + (i * ancho) / n, y0 + 0.36 * k, v, 0.05, 0.56 * k, 0.05);
    for (const s of [-1, 1]) {
      for (let i = 1; i < 4; i++) p.d(poste, tea, u + (s * ancho) / 2, y0 + 0.36 * k, 0.05 + (i * fondo) / 4, 0.05, 0.56 * k, 0.05);
      p.d(caja, tea, u + (s * ancho) / 2, y0 + 0.68 * k, fondo / 2 + 0.05, 0.08, 0.07, fondo);
    }
    p.d(caja, tea, u, y0 + 0.68 * k, v, ancho + 0.1, 0.08, 0.1);
    for (const i of [-0.5, 0, 0.5]) p.d(caja, tea, u + i * ancho, y0 + 1.2 * k, v, 0.07, 1.0 * k, 0.07);
    p.d(caja, tea, u, y0 + 1.72 * k, v, ancho + 0.12, 0.09, 0.09);
    p.d(caja, '#9a4c34', u, y0 + 1.84 * k, fondo / 2 + 0.08, ancho + 0.36, 0.07, fondo + 0.32, 0.3);
  }
  /** Puerta de madera con marco y dintel de cantería. */
  function puerta(p: Frente, u: number, h: number, color = elige(puertas), piedra = canteria) {
    p.d(caja, piedra, u, h / 2, 0.04, 1.1, h + 0.1, 0.08);
    p.d(caja, color, u, h / 2 - 0.02, 0.08, 0.78, h - 0.1, 0.04);
    p.d(caja, piedra, u, h + 0.1, 0.06, 1.25, 0.14, 0.12);
  }
  /** Portada de arco de medio punto: hoja de madera, jambas y enjuta de piedra. */
  function portada(p: Frente, u: number, ancho: number, alto: number, piedra: string, madera = '#4a3122') {
    const w = ancho / 0.76;
    p.d(caja, madera, u, alto / 2, 0.03, ancho, alto, 0.06);
    p.d(arco, madera, u, alto, 0.03, ancho, ancho, 0.06);
    p.d(enjuta, piedra, u, alto, 0.08, w, w, 0.12);
    for (const s of [-1, 1]) p.d(caja, piedra, u + s * (ancho + w) / 4, alto / 2, 0.08, (w - ancho) / 2, alto, 0.12);
  }
  function farolPared(p: Frente, u: number, y: number) {
    p.d(caja, hierro, u, y + 0.22, 0.13, 0.04, 0.04, 0.26);
    p.d(caja, hierro, u, y + 0.08, 0.27, 0.2, 0.04, 0.2);
    p.luz(u, y - 0.08, 0.27, 0.15, 0.24, 0.15);
    p.d(piramide, hierro, u, y + 0.17, 0.27, 0.17, 0.14, 0.17, 0, Math.PI / 4);
  }
  /** Tejado de teja a dos aguas, con la cumbrera de este a oeste. */
  function tejado(x: number, z: number, w: number, d: number, h: number) {
    for (const lado of [-1, 1])
      superficie(caja, teja, x, h + 0.3 + d * 0.06, z + lado * d * 0.25, w + 0.3, 0.13, d * 0.57, 1.85, lado * 0.24);
  }
  /** Azotea con pretil, aljibe o placa solar. */
  function azotea(x: number, z: number, w: number, d: number, h: number) {
    for (const s of [-1, 1]) {
      pieza(caja, blanco, x, h + 0.16, z + (s * d) / 2, w, 0.32, 0.12);
      pieza(caja, blanco, x + (s * w) / 2, h + 0.16, z, 0.12, 0.32, d);
    }
    pieza(caja, '#d8d2c6', x, h + 0.04, z, w - 0.1, 0.06, d - 0.1);
    if (azar() > 0.5) pieza(poste, '#ece8df', x - w * 0.22, h + 0.45, z - d * 0.2, 0.7, 0.8, 0.7);
    else pieza(caja, '#2c4a6e', x + w * 0.1, h + 0.32, z, 1.1, 0.05, 0.7, 0.35);
  }
  /**
   * Casa canaria de Vegueta, de una o dos plantas: muros de color, cantería en zócalo, esquinas
   * y portada, ventanas con postigos y, a menudo, un balcón de tea en la planta alta.
   */
  function casona(r: Rect, alto: number, giro: number, color = elige(paleta), conBalcon = azar() > 0.3) {
    const [x0, z0, x1, z1] = r,
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    ocupado.push(r);
    superficie(caja, tenido(cal, color), cx, alto / 2, cz, x1 - x0, alto, z1 - z0, 2.6);
    const deLado = Math.abs(Math.sin(giro)) > 0.5;
    const ancho = deLado ? z1 - z0 : x1 - x0,
      fondo = deLado ? x1 - x0 : z1 - z0;
    const p = frente(cx + (Math.sin(giro) * fondo) / 2, cz + (Math.cos(giro) * fondo) / 2, giro);
    const postigo = elige(postigos);
    lienzo(p, ancho, alto, canteria, azar() > 0.5 ? blanco : canteria);
    const lado = azar() > 0.5 ? 1 : -1,
      pu = ancho < 3.3 ? 0 : lado * ancho * 0.24,
      hp = Math.min(2.05, alto * 0.5);
    puerta(p, pu, hp);
    if (ancho >= 3.3) ventana(p, -lado * ancho * 0.24, hp * 0.62, 0.56, 0.86, postigo, true);
    farolPared(p, lado * (ancho / 2 - 0.5), Math.min(2.5, alto - 0.9));
    const planta = Math.min(2.2, alto * 0.53);
    if (alto > 3.2) {
      const libre = alto - planta - 0.25,
        yv = planta + libre * 0.5;
      if (conBalcon && ancho >= 3) {
        balcon(p, 0, planta + 0.05, Math.min(2.4, ancho * 0.5), Math.min(1, libre / 1.9));
        if (ancho >= 5) for (const s of [-1, 1]) ventana(p, s * ancho * 0.36, yv, 0.5, libre * 0.6, postigo);
      } else for (const s of ancho >= 3.3 ? [-1, 1] : [0]) ventana(p, s * ancho * 0.24, yv, 0.56, libre * 0.62, postigo);
    }
    if (alto >= 3 && azar() > 0.45) tejado(cx, cz, x1 - x0, z1 - z0, alto);
    else azotea(cx, cz, x1 - x0, z1 - z0, alto);
    // Trasera: ventanas sencillas, que también se ven desde lo alto.
    const q = frente(cx - (Math.sin(giro) * fondo) / 2, cz - (Math.cos(giro) * fondo) / 2, giro + Math.PI);
    for (const y of alto > 3.2 ? [1.3, planta + 0.9] : [1.3])
      for (const s of ancho >= 3.3 ? [-1, 1] : [0]) {
        q.d(caja, blanco, s * ancho * 0.24, y, 0.03, 0.62, 0.86, 0.06);
        q.luz(s * ancho * 0.24, y, 0.06, 0.46, 0.7);
      }
  }
  /** Fila de casas a lo largo de una calle, de x0 a x1, con la fachada hacia `giro`. */
  function fila(cortes: number[], z0: number, z1: number, giro: number, altos: number[]) {
    for (let i = 0; i + 1 < cortes.length; i++) casona([cortes[i], z0, cortes[i + 1], z1], altos[i % altos.length], giro);
  }
  function arbol(x: number, z: number, h: number, r: number) {
    pieza(poste, '#6b5440', x, h / 2, z, 0.3, h, 0.3);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        d = i ? r * 0.55 : 0;
      pieza(esfera, ['#3f6b3d', '#4f7d45', '#5e8a4c'][i % 3], x + Math.cos(a) * d, h + 0.2 + (i % 3) * 0.25, z + Math.sin(a) * d, r * 0.62, r * 0.48, r * 0.62);
    }
  }
  function naranjo(x: number, z: number) {
    pieza(poste, '#6b5440', x, 1.091, z, .181, 2.184, .181);
    for (let i=0; i<5; i++) {
      const a=i*2.39, c=Math.cos(a), s=Math.sin(a);
      pieza(poste,'#77513d',x+c*.167,2,z+s*.167,.101,.812,.103,.431*s,0,-.441*c);
      pieza(esfera,['#3d6638','#579447','#4a7434'][i%3],
        x+c*.362,2.536+(i%3)*.249,z+s*.362,.668,.652,.609);
    }
    pieza(esfera,'#729941',x,3.257,z,.671,.484,.653);
    for (let i = 0; i < 21; i++) {
      const a = i * 2.438 + x, y = 2.338 + i*.061;
      const r = .973 - Math.abs(y-2.682)**1.644*.537;
      const xx=x+Math.cos(a)*r, zz=z+Math.sin(a)*r*.855;
      pieza(esfera, i%3 ? '#ff8b19' : '#f7a422', xx,y,zz,.128,.139,.129);
      pieza(esfera,'#609044',xx+.062,y+.113,zz,.121,.038,.057,.255,a,.466);
      pieza(esfera,'#ffd168',xx-.051,y+.089,zz+.031,.044,.032,.039);
    }
  }

  // --- Suelo: la ciudad entera sobre un firme gris; las calles, empedradas; la plaza, enlosada ---
  pieza(caja, '#8c8479', 4, -0.1, 8, 230, 0.12, 200);
  const empedrado = tenido(adoquin, '#a39a90'),
    losas = tenido(cal, '#a4a9ad');
  suelos.forEach(({ r: [x0, z0, x1, z1], y = 0, y2 }) => {
    if (y2 !== undefined) {
      // Gradas entre los perros, de la plaza a la calle.
      for (let k = 0; k < 2; k++) pieza(caja, '#aaa49b', x0 + 0.28 + k * 0.55, 0.05 - k * 0.025, (z0 + z1) / 2, 0.55, 0.1 - k * 0.05, z1 - z0);
    } else if (y > 0) superficie(caja, losas, (x0 + x1) / 2, y / 2, (z0 + z1) / 2, x1 - x0 + 0.006, y, z1 - z0 + 0.006, 2.4);
    else superficie(caja, empedrado, (x0 + x1) / 2, -0.03, (z0 + z1) / 2, x1 - x0, 0.06, z1 - z0, 1.5);
  });

  // --- Plaza de Santa Ana: losas con juntas de basalto, bordillo, alcorques, bancos y farolas ---
  for (let k = 1; k < 6; k++) pieza(caja, '#8d877f', 0.1, 0.152, 1 + k * 1.7, 26.2, 0.012, 0.05);
  for (let x = -10.8; x < 13; x += 2.2) pieza(caja, '#8d877f', x, 0.152, 6.1, 0.05, 0.012, 10.2);
  pieza(caja, '#6f6a64', 0.1, 0.08, 1.12, 26.2, 0.17, 0.24);
  pieza(caja, '#6f6a64', 0.1, 0.08, 11.08, 26.2, 0.17, 0.24);
  pieza(caja, '#6f6a64', -12.88, 0.08, 6.1, 0.24, 0.17, 10.2);
  for (const [x, z] of PUEBLOS['las-palmas'].plano.palmeras) if (z > 0 && z < 12) pieza(octogono, '#5f5a55', x, 0.16, z, 1.3, 0.04, 1.3);
  const banco = (x: number, z: number, s: number) => {
    pieza(caja, '#7a5a3f', x, 0.55, z, 1.5, 0.07, 0.42);
    pieza(caja, '#7a5a3f', x, 0.82, z - s * 0.2, 1.5, 0.32, 0.06);
    for (const dx of [-0.62, 0.62]) pieza(caja, hierro, x + dx, 0.45, z, 0.07, 0.6, 0.46);
  };
  for (const [x, z, lado] of BANCOS) banco(x, z, lado);
  for (const [x, z] of FAROLES) farol(x, z);

  const { perros, pinturas } = plantarCanes(t);
  const hitos: NonNullable<Sitio['hitos']> = [{ nombre: VEGUETA.canes.nombre, superficies: perros }];
  function marcar(motivo: keyof typeof VEGUETA, malla: T.Mesh) {
    const { nombre } = VEGUETA[motivo];
    const hito = hitos.find(h => h.nombre === nombre);
    if (hito) hito.superficies.push(malla);
    else hitos.push({ nombre, superficies: [malla] });
  }

  // --- Catedral de Santa Ana: fachada neoclásica de cantería gris entre dos torres, tres naves
  // con bóvedas blancas por fuera y el cimborrio sobre el crucero ---
  const fx = 18.4,
    fz = 6.1,
    piedra = tenido(cal, '#727e8b'),
    gris = '#707782',
    claro = '#a8a6a4',
    sombra = '#515363';
  ocupado.push([17.4, -0.6, 34.6, 15]);
  for (let k = 0; k < 3; k++) pieza(caja, claro, fx - 0.15 - k * 0.3, 0.075 * (3 - k), fz, 0.3, 0.15 * (3 - k), 13.4);
  for (const s of [-1, 1]) {
    const tx = fx + 1.4,
      tz = fz + s * 5.25;
    marcar('catedral', superficie(caja, piedra, tx, 2.95, tz, 2.8, 5.9, 2.8, 2.2));
    pieza(caja, claro, tx, 0.62, tz, 2.95, 0.34, 2.95);
    pieza(caja, claro, tx, 5.95, tz, 3.05, 0.22, 3.05);
    marcar('catedral', superficie(caja, piedra, tx, 7.3, tz, 2.5, 2.5, 2.5, 2.2));
    pieza(caja, claro, tx, 8.6, tz, 2.75, 0.2, 2.75);
    pieza(caja, gris, tx, 9.65, tz, 2.2, 1.9, 2.2);
    pieza(caja, claro, tx, 10.65, tz, 2.45, 0.18, 2.45);
    // Ventanas al oeste y hacia fuera, y huecos de campanas en las cuatro caras del campanario.
    for (const [hx, hz, giro] of [
      [fx - 0.02, tz, Math.PI / 2],
      [tx, tz + s * 1.42, 0],
    ]) {
      for (const [y, h] of [
        [3.3, 1.5],
        [7.1, 1.0],
      ]) {
        pieza(caja, oscuro, hx, y, hz, 0.55, h, 0.05, 0, giro);
        pieza(arco, oscuro, hx, y + h / 2, hz, 0.55, 0.55, 0.05, 0, giro);
        ventanas.push(giro ? [hx - 0.03, y, hz, 0.04, h - 0.2, 0.4] : [hx, y, hz + s * 0.03, 0.4, h - 0.2, 0.04]);
      }
    }
    for (const [dx, dz] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const giro = dx ? Math.PI / 2 : 0;
      pieza(caja, oscuro, tx + dx * 1.11, 9.4, tz + dz * 1.11, 0.8, 1.05, 0.05, 0, giro);
      pieza(arco, oscuro, tx + dx * 1.11, 9.92, tz + dz * 1.11, 0.8, 0.8, 0.05, 0, giro);
      pieza(cupula, '#8a6a3a', tx + dx * 1.15, 9.3, tz + dz * 1.15, 0.24, 0.38, 0.24);
    }
    for (const dx of [-1, 1])
      for (const dz of [-1, 1]) {
        pieza(caja, claro, tx + dx * 1.05, 10.95, tz + dz * 1.05, 0.26, 0.42, 0.26);
        pieza(esfera, claro, tx + dx * 1.05, 11.3, tz + dz * 1.05, 0.16, 0.18, 0.16);
      }
    // Cupulín sobre tambor octogonal, con linterna y cruz.
    pieza(octogono, gris, tx, 11.15, tz, 1.75, 0.8, 1.75);
    pieza(cupula, '#7c7873', tx, 11.55, tz, 0.86, 0.95, 0.86);
    for (const [dx, dz] of [
      [-0.15, -0.15],
      [0.15, -0.15],
      [-0.15, 0.15],
      [0.15, 0.15],
    ])
      pieza(caja, claro, tx + dx, 12.72, tz + dz, 0.06, 0.45, 0.06);
    ventanas.push([tx, 12.72, tz, 0.24, 0.36, 0.24]);
    pieza(cupula, gris, tx, 12.95, tz, 0.24, 0.24, 0.24);
    pieza(caja, sombra, tx, 13.48, tz, 0.05, 0.62, 0.05);
    pieza(caja, sombra, tx, 13.6, tz, 0.3, 0.05, 0.05);
  }
  // Cuerpo central: abajo, tres puertas entre columnas pareadas; arriba, el gran vano con el
  // rosetón. El templete central se abre entre las torres.
  marcar('catedral', superficie(caja, piedra, fx + 1.3, 4.6, fz, 2.6, 9.2, 7.7, 2.2));
  const cat = frente(fx, fz, -Math.PI / 2);
  for (const [u, ancho, alto] of [
    [0, 1.5, 3.1],
    [-2.55, 0.95, 2.3],
    [2.55, 0.95, 2.3],
  ]) {
    cat.d(caja, oscuro, u, 0.45 + alto / 2, 0.01, ancho + 0.25, alto, 0.03);
    portada(cat, u, ancho, 0.45 + alto, claro, '#4b3524');
  }
  for (const u of [-3.45, -1.75, -1.2, 1.2, 1.75, 3.45]) {
    cat.d(caja, claro, u, 0.75, 0.25, 0.5, 0.6, 0.5);
    cat.d(poste, claro, u, 2.95, 0.25, 0.4, 3.8, 0.4);
    cat.d(caja, claro, u, 4.95, 0.25, 0.56, 0.2, 0.56);
  }
  cat.d(caja, claro, 0, 5.2, 0.28, 7.9, 0.35, 0.56);
  cat.d(caja, gris, 0, 5.47, 0.32, 8.1, 0.18, 0.64);
  // Balaustrada del segundo cuerpo, bajo el vano.
  cat.d(caja, claro, 0, 5.62, 0.22, 2.9, 0.1, 0.4);
  for (let k = -6; k <= 6; k++) cat.d(poste, claro, k * 0.22, 5.9, 0.3, 0.09, 0.45, 0.09);
  cat.d(caja, claro, 0, 6.16, 0.3, 2.9, 0.08, 0.16);
  cat.d(caja, oscuro, 0, 6.65, 0.02, 2.7, 2.1, 0.04);
  cat.d(arco, oscuro, 0, 7.7, 0.02, 2.7, 2.7, 0.04);
  cat.d(aro, claro, 0, 7.7, 0.06, 3.0, 3.0, 1.6);
  for (const s of [-1, 1]) cat.d(caja, claro, s * 1.5, 6.65, 0.06, 0.18, 2.1, 0.2);
  // Rosetón: anillo de piedra, tracería y cristal.
  cat.d(disco, claro, 0, 7.55, 0.05, 1.9, 0.06, 1.9, Math.PI / 2);
  cat.d(disco, oscuro, 0, 7.55, 0.08, 1.55, 0.04, 1.55, Math.PI / 2);
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6, u = Math.cos(a), v = Math.sin(a);
    cat.d(disco, '#739497', u * 0.531, 7.55 + v * 0.531, 0.12, 0.243, 0.048, 0.243, Math.PI / 2);
    cat.luz(0.536 * u, 7.55 + v * 0.536, 0.154, 0.122, 0.122);
    cat.d(caja, claro, 0.467 * u, 7.55 + v * 0.467, 0.16, 0.566, 0.047, 0.052, 0, a);
    cat.d(esfera, '#ddd1b4', u * 0.803, 7.55 + v * 0.803, 0.097, 0.049, 0.049, 0.075);
  }
  cat.d(disco, claro, 0, 7.55, 0.18, 0.498, 0.07, 0.498, Math.PI / 2);
  cat.d(disco, sombra, 0, 7.55, 0.21, 0.366, 0.043, 0.366, Math.PI / 2);
  cat.luz(0, 7.55, 0.244, 0.206, 0.206);
  for (const u of [-3.45, -1.85, 1.85, 3.45]) {
    cat.d(poste, claro, u, 7.3, 0.22, 0.32, 3.4, 0.32);
    cat.d(caja, claro, u, 9.05, 0.22, 0.46, 0.16, 0.46);
  }
  cat.d(caja, claro, 0, 9.28, 0.28, 8.0, 0.26, 0.58);
  cat.d(caja, gris, 0, 9.498, -0.224, 7.636, 0.21, 1.343);
  cat.d(caja, claro, 0, 9.674, -0.232, 3.869, 0.151, 1.437);
  for (const s of [-1, 1]) {
    for (const u of [0.977, 1.498]) {
      cat.d(poste, claro, s * u, 10.655, 0.097, 0.291, 1.872, 0.291);
      cat.d(caja, gris, s * u, 10.655, -0.364, 0.275, 1.872, 0.29);
      for (const h of [9.814, 11.501]) cat.d(caja, claro, s * u, h, 0.094, 0.38, 0.138, 0.377);
    }
    cat.d(caja, gris, s * 2.657, 9.717, 0.092, 2.016, 0.168, 0.202);
    for (let j = 0; j < 5; j++) cat.d(poste, claro, s * (1.84 + 0.387 * j), 9.68, 0.092, 0.114, 0.353, 0.11);
    cat.d(esfera, claro, s * 3.72, 9.83, 0.1, 0.195, 0.235, 0.197);
  }
  cat.d(enjuta, gris, 0, 10.419, -0.234, 2.414, 2.414, 0.788);
  cat.d(aro, claro, 0, 10.419, 0.164, 1.716, 1.716, 1.215);
  cat.d(caja, claro, 0, 11.739, -0.153, 3.85, 0.22, 1.281);
  cat.d(fronton, gris, 0, 11.843, -0.16, 3.712, 0.682, 1.149);
  for (const s of [-1, 1]) cat.d(caja, claro, s * 0.937, 12.176, 0.49, 2.095, 0.146, 0.251, 0, -s * 0.352);
  cat.d(caja, sombra, 0, 12.902, 0.2, 0.08, 0.88, 0.08);
  cat.d(caja, sombra, 0, 13.111, 0.2, 0.46, 0.08, 0.08);
  // Naves: muros de cantería con contrafuertes y pináculos, ventanales apuntados.
  superficie(caja, piedra, 26.5, 3.4, fz, 11, 6.8, 13, 2.6);
  for (const x of [22.2, 24.8, 27.4, 30, 31.7])
    for (const s of [-1, 1]) {
      pieza(caja, gris, x, 3.0, fz + s * 6.85, 0.6, 6.0, 0.7);
      pieza(piramide, claro, x, 7.25, fz + s * 6.85, 0.42, 0.9, 0.42, 0, Math.PI / 4);
    }
  for (const x of [23.5, 26.1, 28.7, 30.85])
    for (const s of [-1, 1]) {
      const z = fz + s * 6.53;
      pieza(caja, oscuro, x, 4.2, z, 0.75, 2.2, 0.06);
      pieza(piramide, oscuro, x, 5.55, z, 0.53, 0.5, 0.06, 0, Math.PI / 4);
      ventanas.push([x, 4.2, z + s * 0.02, 0.55, 2.0, 0.04]);
    }
  // Cubierta blanca: azotea con las bóvedas asomando en cuadrícula, como se ven desde el aire.
  pieza(caja, '#e8e6df', 26.5, 6.86, fz, 11.1, 0.12, 13.1);
  for (const s of [-1, 1]) {
    pieza(caja, claro, 26.5, 7.02, fz + s * 6.5, 11.1, 0.3, 0.16);
    pieza(caja, claro, 21.05 + (s + 1) * 5.45, 7.02, fz, 0.16, 0.3, 13.1);
  }
  for (const x of [22.4, 24.6, 29.3, 31.3]) for (const dz of [-4.3, 0, 4.3]) pieza(esfera, '#f4f2ec', x, 6.92, fz + dz, 1.0, 0.42, 1.85);
  for (const dz of [-4.3, 4.3]) pieza(esfera, '#f4f2ec', 26.95, 6.92, fz + dz, 1.0, 0.42, 1.85);
  // Cimborrio: tambor octogonal con ventanales, cúpula y linterna.
  const cx = 26.95;
  pieza(octogono, gris, cx, 7.95, fz, 4.4, 2.2, 4.4);
  for (let k = 0; k < 8; k++) {
    const a = ((k + 0.5) * Math.PI) / 4,
      x = cx + Math.sin(a) * 2.05,
      z = fz + Math.cos(a) * 2.05;
    pieza(caja, oscuro, x, 7.95, z, 0.55, 1.2, 0.06, 0, a);
    ventanas.push([x, 7.95, z, 0.3, 0.9, 0.3]);
    pieza(caja, claro, cx + Math.sin(k * Math.PI / 4) * 2.2, 7.95, fz + Math.cos(k * Math.PI / 4) * 2.2, 0.22, 2.2, 0.22);
  }
  pieza(octogono, claro, cx, 9.12, fz, 4.75, 0.18, 4.75);
  pieza(cupula, '#8a8680', cx, 9.2, fz, 2.15, 2.0, 2.15);
  for (const [dx, dz] of [
    [-0.28, -0.28],
    [0.28, -0.28],
    [-0.28, 0.28],
    [0.28, 0.28],
  ])
    pieza(caja, claro, cx + dx, 11.55, fz + dz, 0.08, 0.75, 0.08);
  ventanas.push([cx, 11.55, fz, 0.48, 0.6, 0.48]);
  pieza(cupula, gris, cx, 11.92, fz, 0.42, 0.38, 0.42);
  pieza(caja, sombra, cx, 12.55, fz, 0.06, 0.6, 0.06);
  pieza(caja, sombra, cx, 12.65, fz, 0.3, 0.06, 0.06);
  // Cabecera poligonal.
  pieza(hexagono, gris, 32, 3.0, fz, 3.2, 6.0, 7.2);
  pieza(hexagono, claro, 32, 6.05, fz, 3.4, 0.2, 7.5);
  // Al sur, el patio de los Naranjos tras su muro, con la puerta gótica, y el Museo Diocesano.
  const crema = tenido(cal, '#ece0c8');
  marcar('naranjos', superficie(caja, crema, 24.4, 1.6, 14.8, 11.6, 3.2, 0.4, 2.6));
  superficie(caja, crema, 18.8, 1.6, 13.8, 0.4, 3.2, 2.4, 2.6);
  pieza(caja, claro, 24.4, 3.25, 14.8, 11.8, 0.12, 0.55);
  const patio = frente(25.5, 15, 0);
  patio.d(enjuta, claro, 0, 2.2, 0.06, 1.45, 1.45, 0.14);
  patio.d(caja, claro, 0, 1.1, 0.06, 1.5, 2.2, 0.1);
  patio.d(caja, '#4b3524', 0, 1.05, 0.12, 1.0, 2.1, 0.04);
  patio.d(arco, '#4b3524', 0, 2.1, 0.12, 1.0, 1.0, 0.04);
  pieza(caja, '#ad9881', 24.4, 0.02, 13.656, 11.4, 0.04, 2.16);
  for (let i = 0; i < 19; i++)
    for (let k = 0; k < 4; k++)
      pieza(caja, (i + k) % 2 ? '#cca787' : '#dfa97c', 19.087 + i * .58, .048, 12.948 + k*.515, .565, .018, .497);
  for (const x of [20.8, 23, 28.2]) pieza(octogono,'#694835',x,.138,13.7,1.127,.188,1.137);
  for (const x of [20.8, 23, 28.2]) naranjo(x, 13.7);
  superficie(caja, crema, 32.3, 2.1, 13.8, 4.6, 4.2, 2.4, 2.6);
  superficie(caja, crema, 33.3, 2.1, 11.2, 2.6, 4.2, 2.8, 2.6);
  tejado(32.3, 13.8, 4.6, 2.4, 4.2);
  tejado(33.3, 11.2, 2.6, 2.8, 4.2);
  const museo = frente(34.6, 12, Math.PI / 2);
  for (const u of [-2.4, 1.3]) {
    ventana(museo, u, 2.9, 0.5, 0.9, '#3e6b4d');
    ventana(museo, u, 1.2, 0.5, 0.8, '#3e6b4d', true);
  }
  portada(museo, -0.7, 0.9, 1.9, canteria);
  // Al norte, el solar de la ampliación sin terminar, donde asoman los restos de la primera ciudad.
  pieza(caja, '#86786a', 26, -0.02, -2.9, 15.5, 0.06, 4.6);
  ocupado.push([17.4, -5.4, 33.6, -0.6]);
  for (let i = 0; i < 16; i++) {
    const largo = 0.6 + azar() * 1.8;
    pieza(caja, '#8f8579', 19 + azar() * 13, 0.15 + azar() * 0.2, -4.8 + azar() * 3.6, i % 2 ? largo : 0.3, 0.3 + azar() * 0.5, i % 2 ? 0.3 : largo);
  }
  for (let x = 18; x <= 33; x += 1.5) pieza(caja, hierro, x, 0.5, -5.2, 0.05, 1.0, 0.05);
  pieza(caja, hierro, 25.5, 0.95, -5.2, 15, 0.05, 0.05);

  // --- Casas Consistoriales: soportal de nueve arcos, balcones de hierro, reloj y estatuas ---
  const muroCC = tenido(cal, '#efe2c2'),
    piedraCC = '#9a948b';
  ocupado.push([-28, 1, -17, 11.2]);
  marcar('arcos', superficie(caja, muroCC, -23.3, 3.1, 6.1, 9.4, 6.2, 10.2, 2.6));
  marcar('arcos', superficie(caja, muroCC, -17.8, 4.55, 6.1, 1.6, 3.3, 10.2, 2.6));
  const cc = frente(-17, 6.1, Math.PI / 2);
  for (const z of PILARES) cc.d(caja, piedraCC, 6.1 - z, 1.15, -0.2, 0.34, 2.3, 0.36);
  for (let i = 0; i < 9; i++) cc.d(enjuta, piedraCC, -4.4 + i * 1.1, 2.3, -0.2, 1.1, 1.1, 0.36);
  cc.d(caja, piedraCC, 0, 2.95, -0.1, 10.2, 0.12, 0.28);
  // Dentro del soportal, puertas y ventanas en el muro del fondo.
  const fondoCC = frente(-18.6, 6.1, Math.PI / 2);
  for (const u of [-3.3, 0, 3.3]) portada(fondoCC, u, 0.9, 1.6, piedraCC, '#4b3524');
  for (const u of [-4.4, -1.65, 1.65, 4.4]) ventana(fondoCC, u, 1.35, 0.5, 0.8, '#4b3524', true);
  for (let i = 0; i < 9; i++) {
    const u = -4.4 + i * 1.1,
      grande = i === 4;
    cc.d(caja, blanco, u, 4.3, 0.03, grande ? 0.74 : 0.62, 1.55, 0.06);
    cc.luz(u, 4.3, 0.07, grande ? 0.56 : 0.44, 1.35);
    cc.d(caja, piedraCC, u, 3.52, 0.25, grande ? 1.6 : 0.82, 0.08, 0.5);
    cc.d(caja, hierro, u, 3.86, 0.48, grande ? 1.6 : 0.82, 0.04, 0.03);
    for (let k = -2; k <= 2; k++) cc.d(caja, hierro, u + k * (grande ? 0.38 : 0.19), 3.7, 0.48, 0.025, 0.3, 0.025);
    cc.d(caja, piedraCC, u, 5.2, 0.08, grande ? 0.95 : 0.8, 0.1, 0.16);
  }
  for (const s of [-1, 1]) cc.d(caja, piedraCC, s * 5.0, 4.55, 0.04, 0.3, 3.3, 0.08);
  cc.d(caja, piedraCC, 0, 6.12, 0.15, 10.5, 0.22, 0.4);
  cc.d(caja, '#e7d8b5', 0, 6.5, -0.05, 10.2, 0.55, 0.2);
  // Frontón central con el reloj, y sobre el pretil las cuatro estatuas: Comercio, Arte,
  // Navegación y Agricultura.
  cc.d(fronton, piedraCC, 0, 6.23, 0.05, 3.6, 1.05, 0.3);
  cc.d(disco, blanco, 0, 6.62, 0.22, 0.56, 0.04, 0.56, Math.PI / 2);
  cc.d(caja, oscuro, 0.06, 6.67, 0.25, 0.03, 0.2, 0.02, 0, -0.6);
  cc.d(caja, oscuro, -0.04, 6.6, 0.25, 0.03, 0.14, 0.02, 0, 1.1);
  const marmol = '#e4dfd4';
  for (const u of [-4.2, -2.6, 2.6, 4.2]) {
    cc.d(caja, piedraCC, u, 6.98, -0.05, 0.46, 0.42, 0.46);
    cc.d(poste, marmol, u, 7.55, -0.05, 0.34, 0.72, 0.3);
    cc.d(poste, marmol, u, 8.06, -0.05, 0.26, 0.32, 0.22);
    cc.d(caja, marmol, u, 8.2, -0.05, 0.38, 0.1, 0.18);
    cc.d(esfera, marmol, u, 8.38, -0.05, 0.11, 0.13, 0.11);
    for (const s of [-1, 1]) cc.d(caja, marmol, u + s * 0.17, 7.95, -0.04, 0.06, 0.4, 0.06);
  }
  // Azotea gris con su pretil y la claraboya en pirámide.
  pieza(caja, '#cfcac0', -22.55, 6.24, 6.1, 10.9, 0.08, 10.1);
  for (const s of [-1, 1]) {
    pieza(caja, '#e7d8b5', -22.55, 6.45, 6.1 + s * 5.05, 10.9, 0.5, 0.16);
    pieza(caja, '#e7d8b5', -27.95, 6.45, 6.1, 0.16, 0.5, 10.2);
  }
  pieza(piramide, '#9fb5bb', -23.3, 6.65, 6.1, 2.6, 0.8, 2.6, 0, Math.PI / 4);
  // Fachadas laterales: a la calle del Castillo, a Doramas y a la plazoleta del Espíritu Santo.
  for (const [x, z, giro, ancho] of [
    [-23.3, 11.2, 0, 9.4],
    [-23.3, 1, Math.PI, 9.4],
    [-28, 6.1, -Math.PI / 2, 10.2],
  ]) {
    const p = frente(x, z, giro);
    lienzo(p, ancho, 6.2, piedraCC, piedraCC);
    const n = Math.round(ancho / 1.6);
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 1.6;
      ventana(p, u, 1.5, 0.55, 1.0, '#4b3524', true, piedraCC);
      p.d(caja, blanco, u, 4.3, 0.03, 0.62, 1.5, 0.06);
      p.luz(u, 4.3, 0.07, 0.44, 1.3);
      p.d(caja, piedraCC, u, 3.52, 0.22, 0.8, 0.08, 0.42);
      p.d(caja, hierro, u, 3.84, 0.42, 0.8, 0.04, 0.03);
      for (let k = -2; k <= 2; k++) p.d(caja, hierro, u + k * 0.19, 3.7, 0.42, 0.025, 0.3, 0.025);
    }
  }

  // --- Lado norte: Casa Regental y Palacio Episcopal ---
  // Casa Regental. Bajo renacentista, tres huecos y balcón de forja en el piso alto.
  ocupado.push([-13, -6.6, -1.5, -1.6]);
  marcar('regente', superficie(caja, tenido(cal, '#ead7ab'), -7.25, 3.053, -4.1, 11.5, 6.106, 5, 2.6));
  tejado(-7.25, -4.1, 11.5, 5, 6.106);
  const reg = frente(-7.25, -1.6, 0);
  lienzo(reg, 11.5, 6.1, canteria, blanco);
  reg.d(caja, '#989185', 0, 1.549, .021, 11.128, 3.061, .031);
  portada(reg, 0, 1.414, 2.012, canteria, '#3f2c20');
  for (const s of [-1, 1]) {
    reg.d(poste, canteria, s * 1.12, 1.39, .219, .297, 2.68, .297);
    reg.d(caja, canteria, s * 1.12, .17, .2, .415, .34, .4);
    reg.d(caja, canteria, s * 1.12, 2.794, .214, .416, .209, .382);
    for (const u of [2.4, 4.3]) ventana(reg, s*u, 1.48, .678, 1.28, '#543d2e', true, '#bdb5a8');
    for (const u of [1.737,4.981]) {
      reg.d(caja, canteria, s * u, 4.586, .084, .338, 2.637, .169);
      for (let k=-1; k<=1; k++) reg.d(caja, '#635c57', s*u+k*.073, 4.581, .166, .023, 2.193, .024);
      for (const h of [3.383,5.746]) reg.d(caja, canteria, s*u, h, .153, .457, .17, .274);
    }
    ventana(reg,s*3.353,4.389,.897,1.574,'#454e3c',false,canteria);
    reg.d(arco,canteria,s*3.353,5.283,.096,1.537,.776,.16);
    reg.d(arco,'#b3a897',s*3.353,5.282,.187,1.285,.571,.054);
    reg.d(caja,canteria,s*3.353,5.241,.132,1.701,.136,.287);
  }
  reg.d(caja,canteria,0,3.126,.132,11.538,.21,.316);
  reg.d(caja,canteria,0,4.315,.096,1.64,2.1,.138);
  reg.luz(0,4.289,.18,1.296,1.923);
  reg.d(caja,tea,0,4.285,.221,.067,1.96,.081);
  reg.d(fronton,canteria,0,5.317,.123,2.213,.445,.248);
  reg.d(caja,canteria,0,3.342,.49,2.978,.179,.942);
  for (const h of [3.47, 4.011]) reg.d(caja,hierro,0,h,.915,2.811,.051,.056);
  for (let k=-10;k<=10;k++) {
    reg.d(poste,hierro,k*.139,3.727,.915,.033,.554,.034);
    if(k%2===0) reg.d(esfera,hierro,k*.139,3.779,.915,.049,.062,.047);
  }
  for(const s of [-1,1]){
    reg.d(caja,hierro,s*1.389,4.01,.549,.046,.054,.763);
    for(let k=0;k<4;k++)reg.d(poste,hierro,s*1.389,3.72,.31+k*.151,.034,.559,.034);
  }
  farolPared(reg, 5.2, 2.6);
  // El alfiz enmarca la portada del palacio. El balcón protegido por
  // listones de madera vuelve la esquina hacia Obispo Codina.
  const piedraPE = '#8b7f71',
    muroPE = tenido(cal, '#f2eadb');
  ocupado.push([-1.5, -11.4, 13.2, -1.6]);
  marcar('palacio', superficie(caja, muroPE, 5.85, 2.0, -3.0, 14.7, 4.0, 2.8, 2.6));
  tejado(5.85, -3.0, 14.7, 2.8, 4.0);
  superficie(caja, muroPE, 5.85, 2.6, -9.9, 14.7, 5.2, 3.0, 2.6);
  tejado(5.85, -9.9, 14.7, 3.0, 5.2);
  for (const x of [-0.45, 12.15]) {
    superficie(caja, muroPE, x, 2.0, -6.4, 2.1, 4.0, 4.0, 2.6);
    pieza(caja, '#b46a4c', x, 4.08, -6.4, 2.2, 0.16, 4.1);
  }
  pieza(caja, '#c9c1b2', 5.85, 0.01, -6.4, 10.4, 0.04, 4.0);
  const obispo = frente(5.85, -1.6, 0);
  lienzo(obispo, 14.7, 4.0, piedraPE, blanco);
  portada(obispo, 0.15, 1.3, 2.3, piedraPE, '#3c3227');
  obispo.d(caja, piedraPE, 0.15, 3.32, 0.15, 2.3, 0.12, 0.06);
  for (const s of [-1, 1]) obispo.d(caja, piedraPE, 0.15 + s * 1.1, 2.76, 0.15, 0.12, 1.2, 0.06);
  obispo.d(caja, '#9d968c', 0.15, 3.65, 0.1, 0.5, 0.42, 0.08);
  for (const u of [-5.6, -3.0, 3.3, 5.9]) ventana(obispo, u, 1.7, 0.66, 1.15, '#2f4d3a', true);
  const celosia = frente(12.451, -1.598, 0);
  for (const altura of [2.463, 4.221]) {
    celosia.d(caja, tea, 0, altura, .387, 2.477, .136, 1.163);
    celosia.d(caja, '#985438', 0, altura + .084, .388, 2.533, .046, 1.232);
  }
  celosia.d(caja,'#51321f',0,3.323,.375,2.337,1.688,.965);
  for(const [x,z,giro,w] of [[12.451,-.695,0,2.413],[13.659,-1.286,Math.PI/2,1.176],[11.243,-1.286,-Math.PI/2,1.176]]) {
    const p=frente(x,z,giro);
    for(let i=0;i<5;i++)p.d(caja,tea,(i/4-.5)*w,3.334,.041,.067,1.637,.073);
    for(const h of [2.579,3.085,4.102])p.d(caja,'#ae683e',0,h,.058,w,.068,.071);
    for(let k=-1;k<=1;k++){
      const u=w*k*.328;
      for(let j=0;j<3;j++)p.d(caja,'#895432',u+(j-1)*w*.103,2.821,.071,w*.081,.339,.062);
    }
    for(let k=-4;k<=4;k++){
      const h=3.588+k*.099;
      p.d(caja,'#a8663d',0,h,.086,w,.038,.033);
    }
    for(let j=0;j<Math.ceil(w/.117);j++)p.d(caja,'#a8663d',j*.117-w/2+.03,3.588,.093,.027,.964,.033);
  }
  for(const s of [-1,1]){
    obispo.d(caja,'#97816c',.15+s*1.1,2.056,.219,.254,.271,.348);
    obispo.d(esfera,'#ccad8b',.15+s*1.1,2.091,.414,.106,.133,.079);
  }
  for(let k=-3;k<=3;k++)obispo.d(esfera,'#c7ae93',.15+.269*k,3.321,.204,.069,.056,.071);
  for(let k=0;k<50;k++)obispo.d(poste,piedraPE,k*.292-7.112,4.197,.124,.086,.402,.086);
  obispo.d(caja,piedraPE,0,4.41,.138,14.618,.096,.167);
  farolPared(obispo, -1.6, 2.7);
  farolPared(obispo, 1.9, 2.7);
  const fondoPE = frente(5.85, -8.4, 0);
  for (const u of [-5.5, -3, -0.5, 2, 4.5]) {
    fondoPE.d(caja, blanco, u, 1.4, 0.03, 0.7, 1.4, 0.06);
    fondoPE.luz(u, 1.4, 0.06, 0.5, 1.2);
    ventana(fondoPE, u, 3.9, 0.55, 0.95, '#2f4d3a');
  }

  // --- Calles de Vegueta: casas de colores con balcones de tea ---
  // Calle Doramas, al oeste de la Casa Regental, y su remate.
  fila([-27, -22.6, -18.2, -13], -6, -1.6, 0, [4.4, 4.0, 4.6]);
  casona([-31.5, -3.5, -27, 2.5], 4.2, Math.PI / 2, '#e3a69c');
  // Calle del Castillo, frente a la plaza: casas terreras de azotea, que dejan ver la plaza desde
  // el sur, y en el centro el archivo en la casa de Viera y Clavijo.
  fila([-23.6, -20.2, -17, -11, -5.6], 14.2, 18.2, Math.PI, [2.6, 2.5, 2.7, 2.6]);
  fila([5, 9.2, 13.2], 14.2, 18.2, Math.PI, [2.6, 2.7]);
  ocupado.push([-5.6, 14.2, 5, 18.4]);
  marcar('castillo', superficie(caja, tenido(cal, '#efe3c6'), -0.3, 1.7, 16.3, 10.6, 3.4, 4.2, 2.6));
  azotea(-0.3, 16.3, 10.6, 4.2, 3.4);
  const viera = frente(-0.3, 14.2, Math.PI);
  lienzo(viera, 10.6, 3.4, canteria, canteria);
  portada(viera, 0, 1.0, 1.75, canteria, '#3f2c20');
  viera.d(caja, canteria, 0, 2.95, 0.12, 0.4, 0.4, 0.1);
  for (const s of [-1, 1]) {
    balcon(viera, s * 2.8, 2.116, 2.2, 0.71);
    ventana(viera, s * 2.8, 1.1, 0.6, 0.8, '#3e6b4d', true);
    ventana(viera, s * 4.5, 2.6, 0.5, 0.7, '#3e6b4d');
    ventana(viera, s * 4.5, 1.1, 0.5, 0.7, '#3e6b4d', true);
  }
  const traseraViera = frente(-0.3, 18.4, 0);
  for (const u of [-3.5, -1.2, 1.2, 3.5]) {
    traseraViera.d(caja, blanco, u, 2.3, 0.03, 0.6, 0.8, 0.06);
    traseraViera.luz(u, 2.3, 0.06, 0.44, 0.64);
  }
  // Calle del Espíritu Santo, al sur de la catedral, y el callejón que sube al Pilar Nuevo.
  fila([13.2, 17.6, 21.8, 26.2, 30.4], 17.6, 21.6, Math.PI, [2.6, 2.8, 2.5, 2.7]);
  casona([38, 9, 42.2, 13.2], 4.2, -Math.PI / 2);
  casona([38, 13.2, 42.2, 17.6], 3.8, -Math.PI / 2);
  casona([42.2, 9, 46.4, 13.2], 4.0, Math.PI);
  // Plazoleta de Francisco María de León, con sus laureles.
  ocupado.push([30.4, 17.6, 38, 23]);
  pieza(caja, '#9b9285', 34.2, 0.04, 20.3, 7.6, 0.08, 5.4);
  arbol(32.4, 19.8, 2.6, 2.4);
  arbol(36, 20.8, 2.4, 2.2);
  // Lado este del Pilar Nuevo.
  casona([45, 1.5, 49.4, 5.5], 4.4, -Math.PI / 2, '#a9bad0', true);
  casona([45, 5.5, 49.4, 9], 4.0, -Math.PI / 2, '#e2b45c');
  // Torre de la catedral vista desde la calle Obispo Codina: casa que cierra la calle al norte.
  casona([13.2, -7.6, 18.4, -3], 4.6, 0, '#e8cd88', true);
  // Casas al norte del solar de la catedral.
  fila([18.4, 22.6, 26.8, 31, 35], -9.6, -5.4, 0, [4.4, 4.8, 4.2, 4.6]);

  // --- Pilar Nuevo y Casa de Colón ---
  const agua = aguaFuente(t.escena);
  const pilas = labrarFuentes(t);
  for (const malla of pilas.pilar) marcar('pilar', malla);
  for (const malla of pilas.fuente) marcar('fuente', malla);
  // Casa de Colón: muros blancos, gran portada de piedra labrada y balcones de tea.
  ocupado.push([35, -5, 45, 1.5]);
  marcar('colon', superficie(caja, tenido(cal, '#f4ecdb'), 40, 2.7, -1.75, 10, 5.4, 6.5, 2.6));
  azotea(40, -1.75, 10, 6.5, 5.4);
  const colon = frente(40, 1.5, 0),
    piedraVerde = '#759686';
  lienzo(colon, 10, 5.4, piedraVerde, piedraVerde);
  portada(colon, 0, 1.4, 2.4, piedraVerde, '#3f2c20');
  for (const u of [-1.55, -1.15, 1.15, 1.55]) {
    colon.d(caja, piedraVerde, u, 0.25, 0.22, 0.32, 0.5, 0.32);
    colon.d(poste, piedraVerde, u, 1.9, 0.22, 0.22, 2.8, 0.22);
    colon.d(caja, piedraVerde, u, 3.36, 0.22, 0.3, 0.14, 0.3);
  }
  colon.d(caja, piedraVerde, 0, 3.6, 0.24, 3.7, 0.32, 0.48);
  colon.d(caja, piedraVerde, 0, 4.35, 0.12, 2.1, 1.2, 0.2);
  colon.d(caja, '#3a2a1f', 0, 4.3, 0.23, 0.7, 0.9, 0.04);
  colon.luz(0, 4.3, 0.26, 0.5, 0.75);
  for (const s of [-1, 1]) {
    colon.d(poste, piedraVerde, s * 0.55, 4.3, 0.28, 0.12, 0.95, 0.12);
    colon.d(esfera, piedraVerde, s * 1.45, 3.95, 0.3, 0.16, 0.2, 0.16);
    balcon(colon, s * 3.1, 2.75, 2.3, 1);
    ventana(colon, s * 3.1, 1.3, 0.62, 0.95, '#3e6b4d', true, piedraVerde);
  }
  colon.d(caja, '#607f72', 0, 5.0, 0.18, 0.6, 0.5, 0.1);
  // Talla de la portada verde. Repetir las rosetas sobre el arco y dar
  // relieve a la piedra con hojas en las enjutas y columnas anilladas.
  const relieve = '#a0b8a2', fondo = '#446658';
  for (let k=0; k<=14; k++){
    const a=k*Math.PI/14, u=Math.cos(a), v=Math.sin(a);
    colon.d(caja, k%2 ? '#749784' : '#829e8e', .853*u,2.4+.853*v,.158,.296,.14,.196,0,a);
    colon.d(esfera,relieve,.839*u,2.4+.839*v,.262,.064,.064,.046);
  }
  for(const s of [-1,1]){
    for (const q of [1.15,1.55]) for (const h of [.637,1.41,2.495,3.187]) {
      colon.d(poste,fondo,s*q,h,.22,.295,.12,.306);
      colon.d(poste,relieve,s*q,h+.061,.22,.283,.061,.282);
    }
    for (let k=0; k<7; k++) {
      colon.d(caja,relieve,s*.848,.664+.239*k,.207,.127,.127,.09,0,Math.PI/4);
      colon.d(esfera,'#8fa799',s*(.812+k*.125),4.038+.517*Math.cos(k*.26),.246,.092,.137,.077,0, -.54*s);
    }
    for (const h of [.692,1.416,2.14]){
      colon.d(caja,'#533a24',s*.343,h,.091,.572,.643,.065);
      colon.d(caja,'#3e2e22',s*.343,h,.137,.434,.489,.048);
    }
    colon.d(esfera, '#c5a75f',s*.101,1.231,.194,.06,.053,.054);
    colon.d(aro,relieve,s*.85,4.099,.365,.442,.414,.742);
  }
  for(let i=-6; i<=6; i++){
    colon.d(caja, fondo, i*.265,3.64,.503,.171,.171,.061,0,Math.PI/4);
    colon.d(esfera,relieve,i*.265,3.64,.535,.074,.074,.061);
  }
  farolPared(colon, -4.72, 2.4);
  farolPared(colon, 4.72, 2.4);
  const colonOeste = frente(35, -1.75, -Math.PI / 2);
  balcon(colonOeste, 0, 2.75, 2.4, 1);
  ventana(colonOeste, 0, 1.3, 0.62, 0.95, '#3e6b4d', true, piedraVerde);
  for (const s of [-1, 1]) ventana(colonOeste, s * 2.3, 3.9, 0.55, 1.0, '#3e6b4d', false, piedraVerde);

  // --- Plazoleta del Espíritu Santo: templete sobre la fuente, jardín y ermita ---
  const tx = -32.5,
    tz = 13;
  for (const dx of [-0.95, 0.95])
    for (const dz of [-0.95, 0.95]) {
      pieza(poste, '#ebe4d6', tx + dx, 1.55, tz + dz, 0.2, 2.5, 0.2);
      pieza(caja, '#ebe4d6', tx + dx, 2.85, tz + dz, 0.3, 0.12, 0.3);
    }
  marcar('fuente', superficie(caja, pilas.piedra, tx, 3.0, tz, 2.3, 0.26, 2.3, 2.48));
  pieza(cupula, '#d6cdbd', tx, 3.12, tz, 1.05, 0.85, 1.05);
  pieza(piramide, '#bdb5a8', tx, 4.2, tz, 0.16, 0.45, 0.16);
  // En el jardín conviven el drago y la araucaria. Abrir la copa del
  // primero por encima del paso y escalonar la de la conífera.
  const [[ax, az], [dx, dz], [lx, lz, alto, radio]] = JARDIN;
  arbol(lx, lz, alto, radio);
  pieza(poste, '#826241', ax, 3.116, az, .255, 6.24, .266);
  for (let piso = 0; piso < 8; piso++) {
    const radio = 1.858 - piso * .209, y = 2.657 + piso * .526;
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4 + piso * .456, c = Math.cos(a), s = Math.sin(a);
      pieza(esfera, j % 3 === 1 ? '#376452' : '#407058',
        ax + c * radio * .58, y, az + s * radio * .58, radio * .697, .233, .402, .096 * s, -a, .076 * c);
      pieza(esfera, '#68904e', ax + c * radio, y + .091, az + s * radio,
        radio * .294, .115, .217, .138 * s, -a, .137 * c);
    }
  }
  pieza(poste, '#8e674e', dx, 1.237, dz, .487, 2.461, .452);
  for (let k = 0; k < 9; k++) {
    const a = k * 2.393, c = Math.cos(a), s = Math.sin(a), r = .483 + k * .097;
    const h = 3.942 - r * .692;
    const punta = new T.Vector3(c * r, h - 2.105, s * r);
    const giro = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0), punta.clone().normalize()));
    pieza(poste, '#9a7155', dx + c * r * .5, (h + 2.105) * .5, dz + s * r * .5,
      .227, punta.length() + .148, .235, giro.x, giro.y, giro.z);
    const x = dx + c * r, z = dz + s * r;
    pieza(esfera, '#38544a', x, h, z, .447, .262, .423);
    for (let j = 0; j < 11; j++) {
      const b = j * 2.39, d = .19 + .131 * (j % 3);
      pieza(piramide, ['#385d4e', '#608462', '#92a56a'][j % 3],
        x + Math.cos(b) * d, h + .213, z + Math.sin(b) * d,
        .104, .879, .105, Math.sin(b) * d * 2.67, 0, -Math.cos(b) * d * 2.67);
    }
  }
  fila([-37, -32.6, -28], 2.5, 7, 0, [4.4, 4.8]);
  casona([-41.4, 7, -37, 11.5], 4.4, Math.PI / 2, '#a9bad0', true);
  casona([-41.4, 11.5, -37, 16], 4.0, Math.PI / 2, '#d98b5f');
  casona([-41.4, 16, -37, 19.6], 3.8, Math.PI / 2, '#e8cd88');
  fila([-37, -32.4, -28], 19, 22.6, Math.PI, [2.6, 2.5]);
  // Ermita del Espíritu Santo: blanca, portada de piedra y espadaña con su campana.
  ocupado.push([-28, 14.2, -23.6, 19]);
  marcar('fuente', superficie(caja, tenido(cal, '#f6f1e6'), -25.8, 1.9, 16.6, 4.4, 3.8, 4.8, 2.6));
  tejado(-25.8, 16.6, 4.4, 4.8, 3.8);
  const ermita = frente(-28, 16.6, -Math.PI / 2);
  lienzo(ermita, 4.8, 3.8, canteria, blanco);
  portada(ermita, 0, 1.1, 2.0, canteria, '#5a3a25');
  ermita.d(caja, blanco, 0, 4.4, -0.15, 1.3, 1.3, 0.3);
  ermita.d(fronton, blanco, 0, 5.05, -0.15, 1.3, 0.45, 0.3);
  ermita.d(caja, oscuro, 0, 4.35, 0.02, 0.5, 0.6, 0.02);
  ermita.d(arco, oscuro, 0, 4.65, 0.02, 0.5, 0.5, 0.02);
  ermita.d(cupula, '#8a6a3a', 0, 4.2, 0.03, 0.18, 0.3, 0.06);
  ermita.d(caja, sombra, 0, 5.75, -0.15, 0.05, 0.4, 0.05);
  ermita.d(caja, sombra, 0, 5.8, -0.15, 0.22, 0.05, 0.05);

  // --- Más allá, la ciudad: manzanas de casas sencillas hasta el horizonte ---
  const choca = ([a, b, c, d]: Rect) => ocupado.some(([x0, z0, x1, z1]) => a < x1 + 0.5 && c > x0 - 0.5 && b < z1 + 0.5 && d > z0 - 0.5);
  for (let bx = -66; bx < 78; bx += 15.6)
    for (let bz = -42; bz < 58; bz += 11.6)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++) {
          const x = bx + i * 4.4 + 2.2,
            z = bz + j * 4.6 + 2.3;
          if (((x - 5) / 72) ** 2 + ((z - 8) / 52) ** 2 > 1 || choca([x - 2.2, z - 2.3, x + 2.2, z + 2.3])) continue;
          // Delante de la cámara, las casas bajan para no tapar las calles.
          const h = z > 17 && z < 32 ? 2.4 + azar() * 0.8 : 2.8 + azar() * 2.6;
          pieza(caja, elige(paleta), x, h / 2, z, 4.3, h, 4.5);
          if (azar() > 0.5) {
            for (const lado of [-1, 1]) pieza(caja, lado > 0 ? '#a95a3e' : '#9a4f37', x, h + 0.3, z + lado * 1.1, 4.5, 0.12, 2.5, lado * 0.26);
          } else {
            for (const s of [-1, 1]) {
              pieza(caja, blanco, x, h + 0.14, z + s * 2.2, 4.3, 0.28, 0.12);
              pieza(caja, blanco, x + s * 2.1, h + 0.14, z, 0.12, 0.28, 4.5);
            }
            if (azar() > 0.6) pieza(poste, '#ece8df', x - 1, h + 0.4, z - 0.8, 0.6, 0.7, 0.6);
          }
          for (const s of [-1, 1])
            for (const y of h > 3.4 ? [1.2, h - 1.1] : [1.2]) {
              pieza(caja, '#efe7d6', x + s * 1.1, y, z + 2.26, 0.62, 0.84, 0.06);
              if (azar() > 0.55) ventanas.push([x + s * 1.1, y, z + 2.3, 0.44, 0.66, 0.04]);
              else pieza(caja, '#3a4448', x + s * 1.1, y, z + 2.29, 0.44, 0.66, 0.03);
            }
        }

  for (const g of [octogono, disco, cupula, arco, fronton, hexagono, enjuta, aro]) g.dispose();
  return {
    amarres: [], enSeco: [], hitos, recortables: [...tintes.values(), ...pinturas, pilas.piedra],
    actualizar(_dt, tiempo, pos, _dialogo, _hablar, reducir) {
      agua(tiempo, pos, reducir);
    },
  };
}

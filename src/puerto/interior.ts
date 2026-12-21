import * as T from 'three';
import type { montarObrador } from './teror/obrador';
import type { montarCarmen } from './sebo/carmen';
import type { montarExposicion } from './julan/exposicion';
import { tallerDePiezas } from './piezas';
import type { CasaPuerto } from '../data/pueblos';
import { plantaInterior } from './paseo';
import { persona } from './persona';
import type { estadoBalanza } from '../sistemas/Balanza';
import { cocinaChachi } from './arepas/cocina';
import { barMentidero } from './domino/bar';
import { salaEscolar } from './geologia/sala';
import { casaDeColmo } from './guinea/casa';
import { casaDeVerano, jugarEnLaMesa } from './mudada/casa';
import { fabricarRizo } from './bajon/rizo';
import { camaraSubmarina, revelar, vestuario } from './buceo';
import { salaNaval } from './coleccion/sala';
import type { PiezaNaval } from '../sistemas/Postal';
import type { Foto } from '../sistemas/Fotosub';

export { sueloInterior } from './paseo';

// Solo se monta la habitación que se visita. La mesa y el recuerdo se tocan por separado.
export function crearInterior(museo?: typeof montarExposicion, montarNave?: typeof montarCarmen, tahona?: typeof montarObrador) {
  const grupo = new T.Group(), sala = new T.Group(), mesa = new T.Group(), objeto = new T.Group();
  const pendulo = new T.Group(), vecino = new T.Group();
  const fotos = new T.Group(), vitrinas = new T.Group(), campana = new T.Group();
  const submarino = new T.Group();
  grupo.add(sala, mesa, objeto, pendulo, vecino, fotos, vitrinas, campana, submarino);
  let rizo: ReturnType<typeof fabricarRizo> | undefined;
  grupo.visible = false;
  let actual: CasaPuerto | undefined;
  let obrador: ReturnType<typeof montarObrador> | undefined;
  let nave: (ReturnType<typeof montarCarmen> & { marco?(arriba: number, pie: number): void; mascotas?(perro?: T.Group, gato?: T.Group): void; callar?(): void }) | undefined;
  let exposicion: ReturnType<typeof montarExposicion> | undefined;
  let marcar: ReturnType<typeof salaNaval> | undefined;
  let inclinar: ReturnType<typeof salaEscolar> | undefined;
  let servir: ((t: number) => void) | undefined;
  let cargar: ((n: number) => void) | undefined;
  let artesana: ReturnType<typeof persona> | undefined;
  return {
    grupo, mesa, objeto, vecino, fotos, vitrinas, campana, submarino,
    salas: () => exposicion,
    nave: () => nave,
    horno: () => obrador,
    matasellos(sellos: readonly PiezaNaval[], recibida: boolean) {
      marcar?.(sellos);
      campana.visible = recibida;
    },
    mostrarPesada(estado: ReturnType<typeof estadoBalanza>) { inclinar?.bajar(estado); },
    montarCasa(hecha: boolean) { inclinar?.exponer(hecha); },
    mudarse(n: number) { cargar?.(n); },
    exponer(tomas: Foto[]) { if (actual?.interior === 'buceo') revelar(fotos, tomas); },
    decorar(casa: CasaPuerto, disponible: boolean) {
      if (casa !== actual) {
        const materiales = new Set<T.Material>();
        const geometrias = new Set<T.BufferGeometry>();
        grupo.traverse(m => {
          if (m instanceof T.Mesh) {
            if (m instanceof T.InstancedMesh) m.dispose();
            geometrias.add(m.geometry);
            for (const mat of [m.material].flat()) materiales.add(mat);
          }
        });
        geometrias.forEach(geo => geo.dispose());
        materiales.forEach(mat => mat.dispose());
        grupo.children.forEach(g => g.clear());
        actual = casa;
        rizo = casa.interior === 'buceo' ? fabricarRizo(submarino) : undefined;
        if (rizo) {
          rizo.soporte.position.set(0, 1.029, -2.396);
          rizo.soporte.scale.setScalar(1.081);
          rizo.mover(0, 0.123);
        }
        marcar = casa.interior === 'coleccion' ? salaNaval(sala, mesa, vitrinas, campana, objeto) : undefined;
        inclinar = casa.interior === 'geologia' ? salaEscolar(casa, sala, mesa, objeto) : undefined;
        servir = casa.interior === 'chachi' ? cocinaChachi(sala, mesa, objeto)
          : casa.interior === 'mentidero' ? barMentidero(sala, mesa, objeto) : undefined;
        exposicion = casa.interior === 'exposicion' ? museo?.(casa, sala, mesa, vitrinas) : undefined;
        nave = casa.interior === 'carmen' || casa.interior === 'santuario' || casa.interior === 'gtc' || casa.interior === 'comedor' || casa.interior === 'fonda' || casa.interior === 'estacion' ? montarNave?.(sala) : undefined;
        obrador = casa.interior === 'obrador' ? tahona?.(sala) : undefined;
        cargar = marcar || inclinar || servir || exposicion || nave || obrador ? undefined : amueblar(casa, sala, mesa, objeto, pendulo);
        const ocupacion = casa.interior === 'chachi' ? 'cocinera' : servir ? 'cafetero' : inclinar ? 'geologa' : casa.interior === 'mudada' ? 'veraneante' : casa.interior === 'buceo' ? 'fotografa'
          : casa.interior === 'queseria' ? 'quesera' : casa.oficio;
        artesana = ocupacion ? persona(-2.39, -0.15, false, ocupacion) : undefined;
        if (artesana) {
          artesana.rotation.y = casa.interior === 'chachi' ? 0.148 : 0.67;
          vecino.add(artesana);
        }
      }
      objeto.visible = disponible || casa.interior === 'geologia';
    },
    actualizar(t: number) {
      if (actual?.interior === 'reloj') pendulo.rotation.z = Math.sin(t * Math.PI) * 0.25;
      servir?.(t);
      rizo?.mover(t, 0.143 + Math.sin(t * 0.943) * 0.169);
      artesana?.caminar(t * 3, 0);
      if (artesana && actual?.interior === 'chachi') {
        const pulso = Math.cos(t * 4.86);
        artesana.sujetar(0.934 + 0.083 * pulso, 0.196 * Math.sin(t * 4.86), 0.314, 0);
        artesana.cabeza.rotation.x = 0.288 + 0.082 * pulso;
        artesana.cabeza.rotation.y = Math.max(0, Math.sin(t * 0.92)) ** 4;
      } else if (servir && artesana) {
        const saludo = Math.max(0, Math.sin(t * 0.816)) ** 6;
        artesana.senalar(1, saludo * (0.694 + 0.179 * Math.sin(t * 11.1)));
      }
    },
  };
}

function amueblar(casa: CasaPuerto, sala: T.Group, mesa: T.Group, objeto: T.Group, pendulo: T.Group) {
  const tipo = casa.interior;
  if (tipo === 'colmo') {
    casaDeColmo(casa, sala, mesa, objeto);
    return;
  }
  const { x, z, ancho: w, fondo: d } = plantaInterior(casa);
  const cal = '#ffeccb', madera = '#945a39', sombra = '#583932', marco = casa.color;
  const barro = '#ba603e', mar = '#206779', oro = '#f6bc5d', hoja = '#337256', lino = '#ffe6ad';
  const mitad = Math.PI / 2;
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const aro = new T.TorusGeometry(0.45, 0.05, 6, 20);
  const jarra = new T.LatheGeometry([
    [0, 0], [0.14, 0], [0.25, 0.13], [0.26, 0.3], [0.13, 0.45], [0.15, 0.51],
    [0.1, 0.51], [0.09, 0.43], [0, 0.38],
  ].map(([r, h]) => new T.Vector2(r, h)), 12);
  function maceta(a: number, b: number, c: number) {
    pieza(barro, a, b, c, 1.15, 1.17, 1.15, jarra);
    for (let i = -2; i <= 2; i++) {
      pieza(i % 2 ? hoja : '#709644', a + i * 0.12, b + 0.72, c, 0.18, 0.67, 0.22, bola, 0, 0, -i * 0.5);
      pieza(i % 2 ? '#f67187' : '#b9255b', a + i * 0.15, b + 0.97 - i * i * 0.05, c, 0.23, 0.2, 0.22, bola);
    }
  }
  function reloj(a: number, b: number, c: number) {
    pieza(oro, a, b, c, 0.94, 0.11, 0.94, disco, mitad);
    pieza(cal, a, b, c + 0.069, 0.77, 0.055, 0.77, disco, mitad);
    for (let i = 0; i < 12; i++) {
      const t = Math.PI * i / 6;
      pieza(sombra, a + Math.cos(t) * 0.32, b + Math.sin(t) * 0.32, c + 0.102, 0.04, 0.04, 0.02);
    }
    pieza(sombra, a - 0.08, b + 0.04, c + 0.12, 0.2, 0.04, 0.03, cubo, 0, 0, -0.42);
    pieza(sombra, a + 0.08, b + 0.1, c + 0.12, 0.04, 0.28, 0.03, cubo, 0, 0, -0.66);
  }
  function libros(a: number, b: number, c: number) {
    for (let i = 0; i < 8; i++) {
      const alto = 0.26 + ((i * 3) % 4) * 0.065;
      pieza([mar, barro, sombra, hoja, oro][i % 5], a + i * 0.135, b + alto / 2, c, 0.12, alto, 0.26);
      pieza(lino, a + i * 0.135, b + 0.09, c + 0.135, 0.12, 0.03, 0.01);
    }
  }
  function cajaDePescado(a: number, b: number, c: number) {
    pieza(mar, a, b, c, 1.46, 0.24, 0.87);
    pieza('#c2e9df', a, b + 0.13, c, 1.33, 0.06, 0.74);
    for (let i = -1; i <= 1; i++) {
      const p = c + i * 0.22;
      pieza(i === 0 ? '#3d839e' : '#67a3ba', a, b + 0.2, p, 0.94, 0.18, 0.22, bola);
      pieza('#d9f6eb', a, b + 0.22, p + 0.05, 0.74, 0.13, 0.12, bola);
      pieza(mar, a + 0.46, b + 0.2, p, 0.19, 0.08, 0.19, cubo, 0, 0.78);
      pieza(sombra, a - 0.29, b + 0.27, p, 0.06, 0.06, 0.06, bola);
    }
  }
  // Pavimento y zócalo. Las casas se abren al sur para que se vea el umbral.
  const baldosa = tipo && !['marinero', 'redes', 'reloj', 'archivo'].includes(tipo);
  pieza(madera, 0, -0.23, 0, 8, 0.42, 6.5);
  if (baldosa) {
    const gama = tipo === 'mudada' ? ['#efdaaa', '#d2bd8c'] : tipo === 'buceo' ? ['#4c8fbb', '#87c9dd'] : tipo === 'lonja' || tipo === 'terminal' ? ['#92c6bd', '#c2d8ca'] : ['#d58a60', '#e3a778'];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++)
      pieza(gama[(i + j) % 2], i - 3.5, -0.03, j - 2.5, 0.98, 0.06, 0.98);
  } else for (let j = 0; j < 12; j++)
    pieza(j % 2 ? '#d5a87b' : '#dcb383', 0, -0.035, -2.75 + j * 0.5, 7.94, 0.07, 0.49);
  pieza(cal, 0, 1.5, -3.1, 8, 3, 0.18);
  pieza(cal, -4, 0.54, 0, 0.18, 1.08, 6.3);
  pieza(marco, -4, 1.1, 0, 0.22, 0.09, 6.3);
  pieza(marco, 0, 0.45, -2.97, 8, 0.9, 0.11);
  pieza(madera, 0, 0.93, -2.9, 8, 0.09, 0.17);
  for (const a of [-3.8, -1.45, 1.4, 3.8]) pieza(madera, a, 1.5, -2.98, 0.13, 3, 0.14);
  pieza(madera, 0, 2.95, -2.92, 8.1, 0.17, 0.2);
  pieza(marco, 0, 0.035, 2.69, 1.5, 0.06, 0.6);
  for (const s of [-1, 1]) pieza(lino, 0.11 * s, 0.07, 2.72, 0.3, 0.02, 0.07, cubo, 0, s * 0.66);
  function ventana(a: number) {
    pieza(marco, a, 1.95, -2.94, 1.67, 1.32, 0.13);
    pieza('#bce4d8', a, 1.95, -2.84, 1.45, 1.12, 0.08);
    pieza('#66aab1', a, 1.65, -2.79, 1.45, 0.5, 0.04);
    pieza(marco, a, 1.95, -2.73, 0.07, 1.21, 0.08);
    pieza(marco, a, 2.12, -2.73, 1.54, 0.065, 0.08);
    pieza(madera, a, 1.28, -2.76, 1.92, 0.1, 0.44);
  }
  if (tipo !== 'reloj' && tipo !== 'patio' && !casa.anfitrion) ventana(-2.55);
  function rueda(a: number, b: number, c: number, tono: string) {
    pieza(tono, a, b + 0.124, c, 0.69, 0.248, 0.69, disco);
    pieza('#c58332', a, b + 0.25, c, 0.513, 0.514, 0.17, aro, mitad);
    pieza('#c58332', a, b + 0.252, c, 0.146, 0.016, 0.146, disco);
    for (let k = 0; k < 8; k++) {
      const u = k * Math.PI / 4;
      pieza('#b9742f', a + Math.sin(u) * 0.158, b + 0.255, c + Math.cos(u) * 0.158, 0.044, 0.02, 0.11, bola, 0, u);
    }
  }
  if (tipo === 'mudada') casaDeVerano(sala);
  else if (tipo === 'buceo') vestuario(sala);
  else if (tipo === 'queseria') {
    // Deja el centro despejado entre la zona de curado y la mesa de prácticas.
    ventana(-2.55);
    pieza(sombra, 1.3, 1.41, -2.91, 4.7, 2.72, 0.12);
    for (const a of [-1.04, 1.3, 3.64]) pieza(madera, a, 1.42, -2.586, 0.12, 2.84, 0.716);
    for (let j = 0; j < 4; j++) {
      const b = 0.307 + 0.643 * j;
      pieza(madera, 1.29, b, -2.59, 4.83, 0.151, 0.822);
      pieza('#de9b61', 1.29, b + 0.02, -2.161, 4.83, 0.091, 0.064);
      for (let k = 0; k < 6; k++) {
        const a = -0.604 + 0.753 * k + (k >= 3 ? 0.14 : 0);
        if (j === 2 && k === 4) continue;
        rueda(a, b + 0.08, -2.56, ['#efbc65', '#ed9654', '#ffecb3'][(j + Math.floor(k / 3)) % 3]);
      }
    }
    // Cántaras de leche con tapa y asas, un cesto y una pleita enrollada.
    for (const a of [-3.35, -2.42]) {
      pieza('#789898', a, 0.443, -1.73, 0.754, 0.892, 0.754, disco);
      pieza('#a7baba', a, 0.857, -1.73, 0.797, 0.11, 0.797, disco);
      pieza('#93abaa', a, 0.961, -1.73, 0.539, 0.202, 0.539, disco);
      pieza('#d3ded5', a, 1.084, -1.73, 0.64, 0.068, 0.64, disco);
      for (const s of [-1, 1]) pieza('#526973', a + s * 0.375, 0.768, -1.73, 0.193, 0.261, 0.45, aro);
    }
    for (let i = 0; i < 6; i++) pieza(i % 2 ? '#f2bd61' : '#c3843b', -3.49, 0.051 + i * 0.087, -0.35, 0.82, 0.82, 1, aro, mitad);
  } else if (tipo === 'patio') {
    // Galería con celosía, un arco y flores que caen desde las vigas.
    for (const a of [-3.6, -1.65]) {
      pieza(cal, a, 1.15, -1.38, 0.3, 2.3, 0.32);
      pieza(marco, a, 0.28, -1.38, 0.5, 0.56, 0.5);
    }
    const arco = new T.TorusGeometry(0.94, 0.17, 7, 16, Math.PI);
    pieza(cal, -2.63, 2.16, -1.38, 1, 0.83, 1, arco);
    for (let i = 0; i < 10; i++) pieza(madera, -3.76 + 0.24 * i, 1.83, -2.7, 0.085, 2.1, 0.08);
    for (let i = 0; i < 6; i++) pieza(madera, -2.68, 0.96 + 0.33 * i, -2.68, 2.36, 0.06, 0.12);
    for (let i = 0; i < 22; i++) {
      const a = -3.86 + 0.19 * i, b = 2.81 + Math.sin(i) * 0.16 - Math.max(0, i - 16) * 0.23;
      pieza(hoja, a, b, -1.34, 0.65, 0.5, 0.7, bola);
      pieza(i % 3 ? '#df2674' : '#fe7c86', a, b + 0.04, -1.02, 0.43, 0.4, 0.45, bola);
    }
    ventana(2.6);
    maceta(-3.2, 0, 0.16);
    maceta(-2.06, 0, -0.07);
    pieza('#376e67', -2.57, 0.25, 0.13, 1.18, 0.39, 1.18, disco);
    pieza('#88ceda', -2.57, 0.45, 0.13, 1, 0.04, 1, disco);
  } else if (tipo === 'reloj' || tipo === 'archivo') {
    if (tipo === 'reloj') {
      pieza(sombra, -2.65, 1.4, -2.15, 1.32, 2.8, 0.87);
      pieza(madera, -2.65, 1.39, -1.66, 1.07, 2.4, 0.18);
      pieza(sombra, -2.65, 0.99, -1.55, 0.81, 1.35, 0.08);
      for (const b of [0.19, 1.7, 2.8]) pieza(madera, -2.65, b, -2.04, 1.56, 0.16, 1.12);
      reloj(-2.65, 2.21, -1.5);
      ventana(0);
    } else pieza(marco, -2.9, 0.42, -1.6, 1.15, 0.84, 1.8);
    for (const b of [0.46, 1.18, 1.9]) {
      pieza(sombra, 2.56, b, -2.64, 2.49, 0.1, 0.55);
      libros(1.55, b + 0.05, -2.57);
      libros(2.68, b + 0.05, -2.57);
    }
    maceta(tipo === 'reloj' ? -2.5 : -2.93, 0, -0.49);
  } else if (tipo === 'lonja') {
    // Azulejos, balanza con aguja, cajas e instrumentos de la lonja.
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++)
      pieza((i + j) % 4 ? '#d2f3e7' : '#489392', -1.05 + i * 0.54, 1.18 + j * 0.47, -2.82, 0.52, 0.45, 0.08);
    pieza(mar, -2.78, 0.42, -1.6, 1.9, 0.84, 1.2);
    cajaDePescado(-2.8, 0.96, -1.6);
    pieza(mar, 1.25, 0.58, -2.59, 2.68, 1.16, 0.5);
    pieza(lino, 1.25, 1.18, -2.6, 2.88, 0.07, 0.56);
    pieza(madera, 1.19, 1.68, -2.54, 0.64, 0.98, 0.32);
    pieza('#c6deda', 1.19, 2.14, -2.54, 1.3, 0.13, 0.51);
    pieza(cal, 1.19, 1.69, -2.32, 0.7, 0.07, 0.7, disco, mitad);
    pieza('#c63532', 1.24, 1.78, -2.26, 0.057, 0.28, 0.05, cubo, 0, 0, -0.55);
  } else if (tipo === 'redes') {
    pieza(mar, 1.08, 1.69, -2.84, 4.7, 2.12, 0.09);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) {
      const a = -0.85 + 0.77 * i, b = 1.29 + j * 0.73;
      for (const s of [-1, 1]) for (const t of [-1, 1])
        pieza(lino, a + s * 0.19, b + t * 0.18, -2.72, 0.035, 0.54, 0.035, cubo, 0, 0, s * t * 0.81);
      if (j === 1) pieza(i % 2 ? oro : '#f37b4c', a, 2.5, -2.69, 0.36, 0.18, 0.16, bola);
    }
    pieza(madera, -2.93, 0.39, -1.75, 1.54, 0.78, 1.39);
    for (let i = 0; i < 3; i++)
      pieza(lino, -2.93, 0.84 + i * 0.09, -1.75, 1.08, 1.08, 1.1, aro, mitad);
  } else if (tipo === 'alfareria') {
    for (let j = 0; j < 3; j++) {
      const b = 0.51 + j * 0.79;
      pieza(madera, 1.19, b, -2.64, 4.47, 0.09, 0.6);
      for (let i = 0; i < 7; i++)
        pieza([barro, '#934330', '#d99964', '#763f33'][(i + j) % 4], -0.63 + i * 0.6, b + 0.045, -2.61,
          0.83, 0.73 + ((i + j) % 4) * 0.15, 0.83, jarra);
    }
    pieza(sombra, -2.83, 0.31, -1.8, 1.74, 0.62, 1.15);
    pieza(barro, -3.19, 0.62, -1.8, 1.64, 2.04, 1.64, jarra);
    pieza('#db9260', -2.43, 0.62, -1.83, 1.17, 1.35, 1.17, jarra);
  } else if (tipo === 'marinero') {
    // Ventana del puerto, salvavidas de corcho y una maqueta de vela latina.
    pieza(mar, 0, 1.91, -2.82, 1.72, 1.68, 0.17);
    pieza('#e65333', 0, 1.92, -2.65, 1.26, 1.26, 2.3, aro);
    for (let i = 0; i < 4; i++)
      pieza(cal, Math.cos(i * mitad) * 0.56, 1.92 + Math.sin(i * mitad) * 0.56, -2.64, 0.19, 0.23, 0.25);
    pieza(madera, 2.48, 1.21, -2.65, 2.18, 0.1, 0.63);
    pieza(sombra, 2.43, 1.4, -2.62, 1.8, 0.4, 0.51, bola);
    pieza(sombra, 2.57, 2.02, -2.62, 0.04, 1.3, 0.04);
    pieza(lino, 2.12, 2.04, -2.62, 0.89, 0.91, 0.3, new T.ConeGeometry(0.5, 1, 3));
    pieza(madera, -2.82, 0.36, -1.45, 1.43, 0.72, 1.96);
    for (let i = 0; i < 3; i++) pieza(oro, -2.82, 0.78 + i * 0.1, -1.45, 1.13, 1.13, 1.13, aro, mitad);
  } else if (tipo === 'cocina' || tipo === 'panaderia') {
    // Fogón de piedra con campana y una repisa de loza.
    pieza(sombra, 0, 0.62, -2.72, 2.19, 1.24, 0.54);
    pieza('#303c42', 0, 0.73, -2.4, 1.71, 0.85, 0.14);
    for (let i = 0; i < 7; i++)
      pieza(i % 2 ? '#f49745' : oro, -0.5 + 0.17 * i, 0.47, -2.31, 0.24, 0.2 + (i % 3) * 0.1, 0.12, bola);
    pieza(madera, 0, 1.26, -2.65, 2.37, 0.15, 0.74);
    pieza(cal, 0, 2.08, -2.67, 1.13, 1.55, 0.59);
    pieza(madera, 2.55, 1.25, -2.65, 2.33, 0.12, 0.59);
    for (let i = 0; i < 3; i++) pieza(i % 2 ? barro : mar, 1.89 + 0.68 * i, 1.31, -2.65, 1, 1.38, 1, jarra);
    pieza(madera, -2.99, 0.46, -1.51, 1.34, 0.92, 1.6);
    maceta(-2.95, 0.92, -1.55);
  } else if (tipo === 'terminal') {
    ventana(2.54);
    reloj(0, 2.09, -2.6);
    for (const c of [-2.08, -0.74]) {
      pieza(marco, -2.93, 0.47, c, 1.42, 0.18, 0.68);
      pieza(marco, -2.93, 0.82, c - 0.29, 1.42, 0.67, 0.12);
      for (const a of [-3.45, -2.41]) pieza(sombra, a, 0.21, c, 0.12, 0.43, 0.38);
    }
    for (const a of [-0.5, 0.5]) {
      pieza('#2a505f', a, 1.07, -2.74, 0.86, 0.79, 0.08);
      for (let j = 0; j < 3; j++) pieza(lino, a, 0.86 + 0.2 * j, -2.68, 0.65 - j * 0.1, 0.06, 0.04);
    }
  } else if (tipo === 'nautica' || tipo === 'tienda' || tipo === 'taberna' || tipo === 'heladeria') {
    for (const b of [0.85, 1.67]) {
      pieza(madera, 1.16, b, -2.61, 4.66, 0.12, 0.62);
      for (let i = 0; i < 7; i++) {
        const color = [marco, '#9a523a', '#8bab78', lino][i % 4];
        if (tipo === 'tienda') pieza(color, -0.76 + 0.63 * i, b + 0.31, -2.64, 0.46, 0.5, 0.46);
        else pieza(color, -0.76 + 0.63 * i, b + 0.06, -2.64, 0.88, 0.98, 0.88, jarra);
      }
    }
    if (tipo === 'nautica') {
      for (const a of [-3.37, -2.62]) {
        pieza(a < -3 ? oro : mar, a, 1.38, -1.12, 0.74, 3.03, 0.3, bola, 0.23, 0, -0.14);
        pieza(cal, a, 1.38, -1.03, 0.13, 2.38, 0.21, bola, 0.23, 0, -0.14);
      }
    } else if (tipo === 'taberna') {
      for (const c of [-1.96, -0.92]) {
        pieza(madera, -2.92, 0.49, c, 0.96, 0.98, 0.96, disco);
        for (const b of [0.19, 0.77]) pieza(sombra, -2.92, b, c, 1, 0.09, 1, disco);
      }
    } else maceta(-2.94, 0, -1.19);
  } else if (casa.anfitrion) {
    // La Chistera conserva su tarima, su cortina, el cómico y el micrófono.
    pieza('#4a2f24', -2.95, 0.15, -1.55, 1.9, 0.3, 2.9);
    for (let i = 0; i < 12; i++) pieza(i % 2 ? '#7a1f2e' : '#932a40', -3.88 + i * 0.17, 1.6, -2.95, 0.19, 2.6, 0.1);
    pieza('#2b2b2b', -2.1, 0.75, -0.65, 0.04, 0.9, 0.04);
    pieza('#2b2b2b', -2.1, 1.22, -0.65, 0.09, 0.12, 0.09);
    const comico = persona(-2.75, -1.2, false);
    comico.position.y = 0.3;
    comico.rotation.y = 0.7;
    comico.traverse(o => {
      if (o instanceof T.Mesh && o.material.color.getHex() === 0x187d99) o.material.color.set('#7a2f8f');
    });
    sala.add(comico);
    pieza('#1d1a1f', -2.75, 1.82, -1.2, 0.32, 0.32, 0.32, disco);
    pieza('#1d1a1f', -2.75, 1.67, -1.2, 0.52, 0.03, 0.52, disco);
    ventana(2.55);
  } else {
    ventana(2.55);
    pieza(madera, -3, 0.34, -1.4, 1.3, 0.6, 2.4);
    pieza(marco, -3, 0.69, -1.16, 1.36, 0.14, 1.85);
    pieza(cal, -3, 0.77, -2.27, 1.06, 0.2, 0.51);
    pieza(marco, 0, 0.012, 0, 2.9, 0.025, 1.7);
    for (const a of [-1.26, 1.26]) pieza(lino, a, 0.032, 0, 0.07, 0.015, 1.7);
    pieza(madera, 0, 1.21, -2.67, 2.1, 0.11, 0.52);
    libros(-0.88, 1.265, -2.64);
    maceta(0.61, 1.265, -2.65);
  }
  reunir(sala);
  if (tipo === 'reloj') {
    pendulo.position.set(-2.65, 1.6, -1.45);
    pieza(oro, 0, -0.42, 0, 0.043, 0.84, 0.04);
    pieza(oro, 0, -0.94, 0, 0.34, 0.08, 0.34, disco, mitad);
    reunir(pendulo, false);
  }

  pieza(tipo === 'lonja' ? '#ebf8e6' : madera, x, 0.83, z, w, 0.12, d);
  for (const i of [-1, 1]) for (const j of [-1, 1])
    pieza(sombra, x + i * (w / 2 - 0.14), 0.4, z + j * (d / 2 - 0.14), 0.12, 0.8, 0.12);
  if (tipo === 'mudada') {
    reunir(mesa);
    return jugarEnLaMesa(mesa, x, z);
  }
  if (tipo === 'buceo') camaraSubmarina(mesa, x, z);
  else if (tipo === 'queseria') {
    pieza(marco, x - 0.18, 0.902, z, 1.2, 0.025, d);
    for (const s of [-1, 1]) pieza(lino, x - 0.18 + s * 0.5, 0.927, z, 0.042, 0.024, d);
    pieza('#cf874b', x - 0.2, 0.966, z + 0.27, 1.032, 0.099, 1.032, disco);
    rueda(x - 0.2, 1.02, z + 0.27, '#ffdc77');
    pieza(lino, x + 0.666, 1.035, z - 0.32, 0.694, 0.299, 0.694, disco);
    for (let i = 0; i < 3; i++)
      pieza('#ab702c', x + 0.666, 0.949 + i * 0.087, z - 0.32, 0.723, 0.723, 0.655, aro, mitad);
    pieza(sombra, x - 0.214, 0.972, z - 0.578, 0.628, 0.11, 0.628, disco);
    pieza(madera, x - 0.214, 1.124, z - 0.578, 0.186, 0.27, 0.186, disco);
    pieza(oro, x - 0.214, 1.231, z - 0.578, 0.262, 0.094, 0.262, disco);
  } else if (tipo === 'lonja') {
    pieza(mar, x, 0.41, z, w - 0.13, 0.82, d - 0.14);
    for (const c of [-0.48, 0.48]) cajaDePescado(x, 1.01, z + c);
  } else if (tipo === 'redes') {
    pieza(mar, x, 0.91, z, w - 0.14, 0.038, d - 0.13);
    for (const giro of [-0.7, 0.7]) for (let i = -2; i <= 2; i++)
      pieza(lino, x + 0.29 * i, 0.94, z, 0.04, 0.024, 1.54, cubo, 0, giro);
  } else if (tipo === 'alfareria') {
    pieza(barro, x, 0.92, z, 0.71, 0.06, 0.71, disco);
    for (let i = 0; i < 3; i++) pieza('#cc8257', x, 1 + i * 0.085, z, 0.77 + 0.15 * i, 0.77 + 0.15 * i, 1.03, aro, mitad);
    for (let i = 0; i < 3; i++) pieza(barro, x, 0.96, z + 0.58 + 0.12 * i, 1.18, 0.08, 0.08, bola);
  } else if (tipo === 'cocina' || tipo === 'panaderia' || tipo === 'taberna') {
    pieza(lino, x, 0.91, z, w * 0.57, 0.035, d);
    for (let i = 0; i < (tipo === 'panaderia' ? 3 : 1); i++)
      pieza('#e6a14e', x + i * 0.08, 1.04, z - 0.38 + i * 0.45, 0.82, 0.31, 0.43, bola, 0, 0.3);
    pieza(barro, x + w * 0.33, 0.89, z + 0.11, 0.73, 0.91, 0.73, jarra);
  } else if (tipo === 'heladeria') {
    for (let i = 0; i < 3; i++) {
      pieza(lino, x, 1, z - 0.59 + i * 0.56, 1.18, 0.22, 0.49);
      pieza(['#f49b9b', '#fcde91', '#88402c'][i], x, 1.1, z - 0.59 + i * 0.56, 1.08, 0.24, 0.44, bola);
    }
  } else if (tipo === 'reloj' || tipo === 'archivo' || tipo === 'terminal') {
    libros(x - 0.48, 0.89, z - 0.31);
  } else if (tipo === 'patio') maceta(x + 0.18, 0.89, z - 0.29);
  else pieza(barro, x + 0.39, 0.89, z - 0.28, 1, 1.13, 1, jarra);
  reunir(mesa);
  if (!casa.objeto || casa.oficio) return;
  pieza(cal, x - 0.22, 0.91, z + 0.22, 0.77, 0.04, 0.47, cubo, 0, -0.14);
  pieza(tipo === 'patio' ? '#c92d69' : mar, x - 0.22, 0.95, z + 0.22, 0.65, 0.044, 0.35, cubo, 0, -0.14);
  pieza(oro, x - 0.24, 1.33, z + 0.22, 0.22, 0.41, 0.22, new T.OctahedronGeometry(0.5));
  reunir(objeto);
}

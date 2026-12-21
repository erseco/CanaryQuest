import * as T from 'three';
import type { GotaDeNiebla } from '../../../sistemas/GotaDeNiebla';
import { TRAMOS } from '../../../sistemas/Gotas';
import { grupo, tallerSalon, type TallerSalon } from '../../pena/madera';
import { desmontarPiezas } from '../../piezas';
import { lupa, type Marco } from './camara';
import { gotita, estela } from './gota';
import { estrato, lomo, anillas } from './relieve';
import { fondo, polen } from './fondo';
import { guiar } from './senda';
import { til } from './hojas';
import { barranco, descenso } from './barranco';
const { sin, cos, PI } = Math;

function objetivo(o: TallerSalon, g: T.Group, n: number) {
  const { p, aro, taza, bola, cilindro } = o;
  const { meta, perlas } = TRAMOS[n];
  const puntos = perlas.map(({ x, z }) => {
    const a = grupo(g, x, 0, z);
    p('#325d53', 0.051, 0.045, -0.042, 0.637, 0.043, 0.487, cilindro);
    p('#ffdd81', 0, 0.073, 0, 0.487, 0.484, 0.359, aro, PI / 2);
    o.unir(a);
    const v = grupo(a, 0, 0.322, 0);
    p('#1275a9', 0, -0.021, 0, 0.477, 0.457, 0.482, taza);
    p('#57eaff', 0, 0.036, 0, 0.465, 0.472, 0.483, taza);
    p('#baffff', 0, 0.202, 0, 0.221, 0.319, 0.242, taza);
    p('#ffffff', -0.098, 0.141, 0.138, 0.169, 0.152, 0.117, bola);
    for (const s of [-1, 1]) {
      p('#fff4ab', 0.176 * s, 0.332, 0, 0.065, 0.258, 0.066, bola);
      p('#fff9ce', 0.176 * s, 0.332, 0, 0.142, 0.065, 0.071, bola);
    }
    o.unir(v);
    return { a, v };
  });
  const x = meta.x,
    z = meta.z;
  const fondo = grupo(g, x, 0.023, z);
  p('#125565', 0, 0.017, 0, 0.99, 0.053, 0.989, cilindro);
  p('#399190', 0, 0.051, 0, 0.812, 0.045, 0.821, cilindro);
  p('#f5e797', 0, 0.078, 0, 0.911, 0.911, 0.843, aro, PI / 2);
  o.unir(fondo);
  const cerrado = grupo(fondo);
  const llaves: T.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (2 * PI * i) / 3;
    const ficha = grupo(cerrado);
    llaves.push(ficha);
    p('#683a2d', 0.203 * cos(a), 0.118, 0.203 * sin(a), 0.369, 0.234, 0.37, taza);
    p('#ffbd56', 0.203 * cos(a), 0.163, 0.203 * sin(a), 0.303, 0.193, 0.303, bola);
    o.unir(ficha);
  }
  const abierta = descenso(fondo, 0, 0);
  return (j: GotaDeNiebla, t: number) => {
    for (const [i, { a, v }] of puntos.entries()) {
      a.visible = !j.tomas[i];
      v.position.y = 0.365 + 0.069 * sin(3.654 * t + i * 1.711);
      v.rotation.y = 0.261 * cos(t * 2.761 + i);
    }
    llaves.forEach((f, i) => (f.visible = !j.tomas[i]));
    cerrado.visible = !j.abierta;
    abierta.visible = j.abierta;
    abierta.position.y = 0.127;
    abierta.scale.setScalar(0.842 + 0.221 * sin(t * 4.68));
  };
}
function estriar(g: T.Group, n: number) {
  const o = tallerSalon(false);
  estrato(g, n);
  lomo(o, TRAMOS[n]);
  anillas(o, TRAMOS[n]);
  o.unir(g);
  const mover = n ? barranco(o, g, n) : til(o, g);
  const ver = objetivo(o, g, n);
  o.cerrar();
  return (j: GotaDeNiebla, t: number) => {
    mover(t);
    ver(j, t);
  };
}

export function paisaje() {
  const escena = new T.Scene(),
    mundo = grupo(escena);
  let telon: T.CanvasTexture | undefined;
  const aire = polen(mundo);
  const sol = new T.DirectionalLight('#fff0ce', 2.241);
  sol.position.set(-5.146, 9.271, 3.54);
  escena.add(sol, new T.HemisphereLight('#fff9f3', '#94dddd', 1.852));
  const ojo = lupa(mundo),
    o = tallerSalon(false);
  const marcas = guiar(mundo),
    viajera = gotita(o, mundo),
    rastro = estela(mundo);
  const campo = grupo(mundo);
  o.cerrar();
  let anterior = -1;
  let animar: ReturnType<typeof estriar>;
  function presentar(j: GotaDeNiebla, w: number, h: number, m: Marco) {
    if (j.etapa !== anterior) {
      desmontarPiezas(campo);
      anterior = j.etapa;
      animar = estriar(campo, anterior);
      telon?.dispose();
      telon = fondo(anterior);
      escena.background = telon;
    }
    const t = j.reducido ? 0 : j.t;
    ojo.mirar(j.etapa, w, h, m);
    aire(t);
    animar(j, t);
    marcas(j, j.guia ? 0 : t);
    viajera.mover(j, t);
    rastro(j);
  }
  return {
    escena,
    camara: ojo.camara,
    mundo,
    leer: ojo.leer,
    presentar,
    cerrar: () => {
      telon?.dispose();
      desmontarPiezas(escena);
    },
  };
}

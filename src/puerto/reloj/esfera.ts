import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { ANGULO_MARCA } from '../../sistemas/Reloj';
import { pintarEsfera } from './esmalte';

function esfera() {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 768;
  const c = lienzo.getContext('2d')!;
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  function pintar(etapa: number) {
    pintarEsfera(c, etapa);
    textura.needsUpdate = true;
  }
  return { textura, pintar };
}

function aguja(larga: boolean) {
  const { pieza, reunir } = tallerDePiezas();
  const eje = new T.Group();
  const h = larga ? 1.246 : 0.867, a = larga ? 0.081 : 0.129;
  const color = larga ? '#d64029' : '#063d53';
  const base = larga ? '#681e20' : '#101e3a';
  const punta = new T.ConeGeometry(a * 1.53, 0.291, 4);
  const anillo = new T.TorusGeometry(a, 0.029, 6, 18);
  pieza(base, 0, h * 0.409, 0, a + 0.057, h + 0.114, 0.061);
  pieza(color, 0, h * 0.409, 0.038, a, h + 0.106, 0.025);
  pieza(base, 0, h - 0.035, 0.012, 1, 1, 0.32, punta);
  pieza(color, 0, h - 0.035, 0.043, 0.76, 0.85, 0.31, punta);
  pieza(color, 0, -0.216, 0.03, 1, 1, 1, anillo);
  if (!larga) pieza('#ffd56a', 0, h * 0.419, 0.055, 0.033, h * 0.45, 0.013);
  reunir(eje);
  punta.dispose();
  anillo.dispose();
  return eje;
}

export function caraReloj(padre: T.Group) {
  const esmalte = esfera(), grupo = new T.Group();
  padre.add(grupo);
  const disco = new T.Mesh(new T.CircleGeometry(1.944, 64),
    new T.MeshStandardMaterial({ map: esmalte.textura, roughness: 0.804 }));
  disco.position.z = 0.327;
  disco.receiveShadow = true;
  grupo.add(disco);
  const larga = aguja(true), corta = aguja(false);
  larga.position.z = 0.527;
  corta.position.z = 0.409;
  grupo.add(larga, corta);
  const { pieza, bola, reunir } = tallerDePiezas();
  pieza('#64332c', 0,0,0.61, 0.277,0.277,0.189, bola);
  pieza('#ffd46f', 0,0,0.661, 0.197,0.197,0.137, bola);
  reunir(grupo);
  let previa = -1;
  return {
    grupo,
    marcar(paso: number, etapa: number) {
      if (previa !== etapa) {
        esmalte.pintar(etapa);
        previa = etapa;
      }
      larga.rotation.z = -paso * ANGULO_MARCA;
      corta.rotation.z = -paso * ANGULO_MARCA / 12;
    },
    destruir: () => esmalte.textura.dispose(),
  };
}

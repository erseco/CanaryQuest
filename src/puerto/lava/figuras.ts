import * as T from 'three';
import { ARMADURA, type Arma, type Enemigo } from '../../sistemas/Mazmorra';
import { tallerDePiezas } from '../piezas';
import { sombra } from '../teide/disco/chispas';

const { PI, sin } = Math;

export function armaEnMano(arma: Arma) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const g = new T.Group();
  const palo = new T.CylinderGeometry(.5, .5, 1, 8);
  const filo = new T.OctahedronGeometry(.5);
  const oro = '#ffb741';
  if (arma === 'hoja') {
    pieza('#71372b', 0, 0, 0, .084, .47, .084, palo);
    pieza(oro, 0, -.26, 0, .16, .17, .16, bola);
    pieza(oro, 0, .21, 0, .53, .096, .13);
    pieza('#201831', 0, .83, 0, .37, 1.41, .15, filo);
    pieza('#8affff', 0, .84, .034, .13, 1.31, .12, filo);
    pieza('#74ecff', 0, .84, -.034, .13, 1.31, .12, filo);
  } else if (arma === 'pica') {
    pieza('#9d5838', 0, .46, 0, .087, 2.45, .087, palo);
    for (const y of [-.77, .23, 1.53, 1.68]) pieza(oro, 0, y, 0, .13, .116, .13, palo);
    pieza('#fff2b0', 0, 2.02, 0, .33, .95, .18, filo);
    pieza('#d5352d', .11, 1.31, 0, .19, .56, .055, undefined, 0, 0, .42);
  } else {
    for (const l of [-1, 1]) pieza(oro, l * .14, .26, 0, .045, .63, .045, palo, 0, 0, -.47 * l);
    pieza('#784536', 0, .55, 0, .63, .1, .21);
    pieza('#5fffee', 0, .61, 0, .32, .32, .32, bola);
  }
  reunir(g, false);
  return g;
}

/** Escoria con pinzas, ascua alada, ariete acorazado y un gigante de basalto. */
export function criatura(e: Enemigo) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const raiz = new T.Group(), cuerpo = new T.Group();
  const pincho = new T.ConeGeometry(.5, 1, 5);
  const bloque = new T.DodecahedronGeometry(.5);
  const lados = [-1, 1].map(() => new T.Group());
  const jefe = e.tipo === 'guardian', volador = e.tipo === 'ascua';
  const radio = ARMADURA[e.tipo].radio;
  const alto = jefe ? 2.98 : volador ? 1.88 : 1.31;
  const tinta = '#261a34', roca = '#4b3b56', cobre = '#b34323', oro = '#ff9427';
  if (jefe) {
    pieza(tinta, 0, 1.34, 0, 1.8, 1.86, 1.32, bloque);
    pieza(cobre, 0, 1.62, .31, 1.46, 1.03, .99, bola);
    pieza('#ffdc4c', 0, 1.62, .79, .59, .87, .31, new T.OctahedronGeometry(.5));
    pieza(roca, 0, 2.36, .12, 1.18, 1.07, 1.03, bloque);
    pieza(tinta, 0, 2.27, .57, .81, .48, .24, bloque);
  } else if (e.tipo === 'ariete') {
    pieza('#453453', 0, .57, -.14, 1.31, 1.02, 1.49, bloque);
    for (let i = 0; i < 3; i++) pieza('#d57c36', 0, .78, -.55 + i * .29, 1.34, .68, .18, bola);
    pieza(tinta, 0, .61, .52, .98, .86, .73, bloque);
  } else if (volador) {
    pieza('#652669', 0, 0, 0, .91, 1.02, .87, bloque);
    pieza(oro, 0, -.24, .26, .63, .61, .57, bola);
    pieza('#ffcd50', 0, .61, -.08, .43, .81, .43, pincho, -.33);
  } else {
    pieza('#d84822', 0, .43, 0, 1.15, .81, .94, bloque);
    pieza('#75242c', 0, .62, -.09, 1.06, .64, .81, bola);
    pieza(oro, 0, .78, -.08, .18, .24, .59, bola);
  }
  for (const l of [-1, 1]) {
    const y = jefe ? 2.38 : volador ? .07 : .69;
    const z = jefe ? .69 : volador ? .371 : e.tipo === 'ariete' ? .86 : .35;
    pieza('#fffcb5', l * (jefe ? .21 : .17), y, z, jefe ? .31 : .155, .14, .155, bola, 0, 0, .24 * l);
    if (jefe) {
      pieza(oro, .43 * l, 2.8, 0, .43, 1.17, .43, pincho, 0, 0, -.66 * l);
      pieza(roca, .48 * l, .41, 0, .85, .96, .95, bloque);
      pieza(cobre, .48 * l, .29, 0, .85, .14, .95, bloque);
    } else if (volador) {
      pieza('#e6786b', .31 * l, .43, 0, .36, .61, .22, pincho, 0, 0, -.52 * l);
    } else if (e.tipo === 'ariete') {
      pieza('#ffcf7e', .48 * l, .83, .68, .38, 1.02, .38, pincho, .84, 0, -.41 * l);
      for (const z of [-.45, .28]) pieza(tinta, .39 * l, .22, z, .37, .59, .42, bloque);
    } else {
      for (let i = -1; i < 2; i++) pieza(cobre, l * .56, .23, .25 * i, .59, .13, .17, undefined, 0, 0, l * -.61);
    }
  }
  reunir(cuerpo, false);
  for (const [i, lado] of lados.entries()) {
    const l = i * 2 - 1;
    if (jefe) {
      lado.position.set(.9 * l, 1.9, 0);
      pieza(roca, 0, 0, 0, 1.1, 1.02, 1.16, bloque);
      pieza(oro, .14 * l, .48, 0, .41, .66, .52, pincho, 0, 0, l * -.39);
      pieza(oro, .16 * l, -.47, .16, .76, .5, .75, bola);
      pieza(tinta, .17 * l, -.88, .3, 1.09, 1.15, 1.1, bloque);
      for (let j = -1; j <= 1; j++) pieza(cobre, j * .21 + .15 * l, -.98, .77, .14, .32, .18, bola);
    } else if (volador) {
      lado.position.set(.29 * l, 0, 0);
      pieza('#351942', .48 * l, .05, 0, 1.23, .13, .84, bola, .21, 0, l * .21);
      pieza('#f17c64', .54 * l, .12, .21, 1.09, .09, .12, undefined, 0, 0, l * .21);
      pieza('#9c3980', .71 * l, .1, -.21, .53, .16, .72, bola);
    } else if (e.tipo === 'tenaza') {
      lado.position.set(l * .51, .42, .25);
      pieza('#ef6724', .09 * l, 0, .25, .48, .5, .54, bloque);
      for (const j of [-1, 1]) pieza('#ffc463', (.11 * j + .09 * l), 0, .55, .19, .41, .2, pincho, PI / 2);
    }
    reunir(lado, false);
    cuerpo.add(lado);
  }
  const piel = (cuerpo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
  const barra = new T.Group();
  const placa = (w: number, color: string) => new T.Mesh(new T.PlaneGeometry(w, .087), new T.MeshBasicMaterial({ color }));
  const relleno = placa(1.05, '#ff624a');
  relleno.position.z = .012;
  barra.add(placa(1.12, '#231326'), relleno);
  barra.rotation.x = -.87;
  barra.position.y = alto;
  barra.visible = !jefe;
  const aviso = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#ff3915', transparent: true, opacity: .48, depthWrite: false }));
  const borde = new T.Mesh(new T.RingGeometry(.95, 1, 48).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#ffae4f' }));
  aviso.add(borde);
  const franja = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(0, 0, .5), aviso.material);
  const marca = sombra(radio * 1.21);
  marca.position.y = .024;
  raiz.add(cuerpo, barra, marca, aviso, franja);
  return {
    raiz,
    animar(t: number, furia: boolean) {
      raiz.position.set(e.x, 0, e.z);
      cuerpo.rotation.y = e.giro;
      const pulso = sin(t * 4 + e.x), carga = e.ataque ? 1 - e.aviso / e.duracion : 0;
      cuerpo.position.y = volador ? 1.12 + .12 * pulso : .026 + .026 * pulso;
      cuerpo.rotation.x = e.dolor * 1.24 - carga * .24;
      piel.emissive.set(e.dolor > .05 ? '#ffb898' : furia ? '#6d1605' : '#000000');
      lados.forEach((g, i) => {
        g.rotation.x = jefe ? -carga * 2.76 : -.38 * carga + pulso * .14;
        g.rotation.z = (i ? 1 : -1) * (volador ? sin(t * 12) * .68 : .13);
      });
      const k = e.vida / ARMADURA[e.tipo].vida;
      relleno.scale.x = k;
      relleno.position.x = -.52 * (1 - k);
      const recta = e.ataque === 'carga' || e.ataque === 'disparo';
      franja.visible = recta;
      aviso.visible = !!e.ataque && !recta;
      const r = e.ataque === 'golpe' ? 2.9 : e.ataque === 'mordisco' ? 1.52 : 1.83;
      aviso.position.y = franja.position.y = .042;
      aviso.scale.setScalar(r);
      aviso.material.opacity = .24 + .42 * carga;
      franja.scale.set(e.ataque === 'carga' ? 2 * (radio + .42) : .39, 1, e.ataque === 'carga' ? 6 : 11);
      franja.rotation.y = e.giro;
    },
  };
}

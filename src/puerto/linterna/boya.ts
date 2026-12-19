import * as T from 'three';
import { PRIMERA_LUZ as texto } from '../../data/dialogos';
import { AMARRE, type Boya, type Linterna } from '../../sistemas/Linterna';
import { tallerDePiezas } from '../piezas';
import { alturaOla, destello } from './oleaje';

export function baliza(mar: T.Group) {
  const b = new T.Group();
  const { pieza, bola, reunir } = tallerDePiezas();
  const base = new T.CylinderGeometry(1,1,1,18);
  const rojo = '#e45d3f', oro = '#e0a154', hierro = '#654138';
  pieza(hierro, 0, 0.031, 0, 0.311, 0.151, 0.311, base);
  pieza(rojo, 0, 0.118, 0, 0.292, 0.087, 0.292, base);
  pieza('#ffeba5', 0, 0.198, 0, 0.269, 0.076, 0.269, base);
  pieza(rojo, 0, 0.267, 0, 0.226, 0.072, 0.226, base);
  pieza(oro, 0, 0.347, 0, 0.079, 0.294, 0.079, base);
  pieza(hierro, 0, 0.493, 0, 0.178, 0.071, 0.178, base);
  for (const x of [-0.12, 0.12]) pieza(oro, x, 0.64, -0.07, 0.038, 0.239, 0.058);
  pieza(oro, 0, 0.794, -0.035, 0.176, 0.042, 0.166, base);
  pieza(rojo, 0, 0.826, -0.035, 0.323, 0.142, 0.325, bola);
  reunir(b);

  const cristal = new T.Mesh(new T.SphereGeometry(0.163, 16, 10), new T.MeshBasicMaterial());
  cristal.position.set(0,0.646,0.032);
  const halo = new T.Mesh(new T.SphereGeometry(0.379, 16, 10), new T.MeshBasicMaterial({
    transparent: true, depthWrite: false, color: '#ffc36d', blending: T.AdditiveBlending,
  }));
  halo.position.copy(cristal.position);
  b.add(cristal, halo);

  const lienzo = document.createElement('canvas');
  lienzo.width = 224;
  lienzo.height = 96;
  const c = lienzo.getContext('2d')!;
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  const placa = new T.Mesh(new T.PlaneGeometry(1.886, 0.808),
    new T.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false, depthTest: false }));
  placa.renderOrder = 8;
  placa.rotation.x = -0.933;
  const aro = new T.Mesh(new T.RingGeometry(AMARRE - 0.053, AMARRE, 48),
    new T.MeshBasicMaterial({ color: '#ffe49a', opacity: 0.824, transparent: true, depthWrite: false, side: T.DoubleSide }));
  aro.rotation.x = -Math.PI / 2;
  mar.add(b, placa, aro);
  let visto = '';

  function contar(n: number, completo: boolean, junto: boolean) {
    const clave = [n, completo, junto].join('/');
    if (visto === clave) return;
    visto = clave;
    c.clearRect(0, 0, 224, 96);
    c.beginPath();
    c.roundRect(6, 6, 212, 84, 36);
    c.fillStyle = '#0c2032ef';
    c.fill();
    c.strokeStyle = junto ? '#ffdb71' : '#74b8bf';
    c.lineWidth = junto ? 7 : 3;
    c.stroke();
    c.font = 'bold 53px sans-serif';
    c.textAlign = 'center';
    c.fillStyle = completo ? '#ffe19c' : '#ffffff';
    c.fillText(texto.luces(n), 112, 54);
    for (let i = 0; i < n; i++) {
      c.beginPath();
      c.arc(112 + 24 * (i - (n - 1) / 2), 73, 7, 0, 2 * Math.PI);
      c.fill();
    }
    mapa.needsUpdate = true;
  }

  return {
    pintar(j: Linterna, punto: Boya | undefined, t: number) {
      b.visible = placa.visible = !!punto;
      aro.visible = !!punto && j.junto === punto;
      if (!punto) return;
      const { x, z, periodo } = punto;
      const fase = destello(j.tiempo, periodo, j.tranquilo);
      const y = alturaOla(x, z, t);
      b.position.set(x, y, z);
      b.rotation.z = 0.084 * Math.sin(t * 2.19 + x * 1.324);
      placa.position.set(x, 1.683, z - 0.22);
      aro.position.set(x, 0.078, z);
      cristal.material.color.setRGB(1, 0.31 + 0.689 * fase, 0.087 + 0.764 * fase);
      halo.material.opacity = 0.761 * fase;
      const listo = j.tranquilo || j.tiempo >= periodo;
      contar(listo ? periodo : Math.floor(j.tiempo), listo, aro.visible);
    },
    destruir: () => mapa.dispose(),
  };
}

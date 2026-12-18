import { describe, expect, it } from 'vitest';
import { Mesh, MeshBasicMaterial, PerspectiveCamera, Raycaster, Vector3 } from 'three';
import { GOLFO } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { DISTANCIA_INICIAL, mirarDetalle } from '../src/puerto/encuadre';
import { abanicoBasaltico } from '../src/puerto/sitios/abanico';
import { VASOS } from '../src/puerto/sitios/caleta-plano';
import { CHARCOS } from '../src/puerto/sitios/maceta-plano';
import { laminaDeAgua } from '../src/puerto/sitios/vasos';

describe('Piscinas de El Hierro', () => {
  it('el relieve del agua conserva la planta y la cota de los seis vasos', () => {
    for (const vaso of [...CHARCOS, ...VASOS]) {
      const geo = laminaDeAgua(vaso, 0.27, 0.7);
      const { position: p, ribera, normal } = geo.attributes;
      const area = 0.5 * vaso.reduce((s, [x, z], i) => {
        const [u, v] = vaso[(i + 1) % vaso.length];
        return s + x * v - z * u;
      }, 0);
      let triangulos = 0;
      const ids = geo.index!;
      for (let j = 0; j < ids.count; j += 3) {
        const a = ids.getX(j), b = ids.getX(j + 1), c = ids.getX(j + 2);
        triangulos += 0.5 * ((p.getZ(b) - p.getZ(a)) * (p.getX(c) - p.getX(a))
          - (p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a)));
      }
      let maximo = 0, minimo = Infinity;
      for (let i = 0; i < p.count; i++) {
        if (normal.getY(i) < 0.99 || Math.abs(p.getY(i) - 0.27) > 1e-5 || Math.abs(ribera.getY(i) - 0.7) > 1e-5)
          throw new Error('Normal, nivel o calado incorrectos en el agua');
        minimo = Math.min(minimo, ribera.getX(i));
        maximo = Math.max(maximo, ribera.getX(i));
      }
      expect(triangulos).toBeCloseTo(Math.abs(area), 3);
      expect(minimo).toBeCloseTo(0);
      expect(maximo).toBeGreaterThan(0.75);
      geo.dispose();
    }
  });

  it('el frente de la rompiente se queda en el charco que recibe el golpe de mar', () => {
    for (const [i, vaso] of CHARCOS.entries()) {
      const geo = laminaDeAgua(vaso, 0.27, 0.7, i === 0 ? [-82.2, -2.73] : undefined);
      const { ribera } = geo.attributes;
      let origen = Infinity;
      for (let j = 0; j < ribera.count; j++) origen = Math.min(origen, ribera.getZ(j));
      if (i === 0) expect(origen).toBeLessThan(0.5);
      else expect(origen).toBeGreaterThan(20);
      geo.dispose();
    }
  });

  it('la columna se puede tocar desde el merendero y se ve su perfil y su coronación', () => {
    const sitio = PUEBLOS.frontera.rincones.find(r => r.nombre === GOLFO.abanico.nombre)!;
    const piedra = new Mesh(abanicoBasaltico(), new MeshBasicMaterial());
    const rayo = new Raycaster(new Vector3(-84.7, 1.81, 8.04), new Vector3(-5.48, 0.29, -4.5).normalize());
    expect(rayo.intersectObject(piedra).length).toBeGreaterThan(0);
    for (const aspecto of [390 / 844, 320 / 568, 568 / 320, 16 / 9]) {
      const camara = new PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const giro of [sitio.vista!, sitio.detalle!.segunda]) {
        mirarDetalle(camara, sitio.detalle!, giro, DISTANCIA_INICIAL);
        camara.updateMatrixWorld();
        for (const p of [new Vector3(-90.11, 0.61, 4.24), new Vector3(-90.14, 2.84, 3.37), new Vector3(-92.42, 4.26, 0.9)]) {
          p.project(camara);
          expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.9);
          expect(Math.abs(p.z)).toBeLessThan(1);
        }
      }
    }
    piedra.material.dispose();
    piedra.geometry.dispose();
  });
});

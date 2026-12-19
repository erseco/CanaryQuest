import * as T from 'three';
import { TEROR } from '../../data/dialogos';
import type { Rincon } from '../../data/pueblos';
import type { Sitio } from '../maqueta';
import { persona } from '../persona';
import { MESAS, PUESTOS, type Puesto } from './mercado-plano';
import { puestoDeDomingo } from './puestos';

const oficios = { huerta: 'cocinera', horno: 'cafetero', miel: 'quesera' } as const;

export function mercadillo(escena: T.Group, hitos: NonNullable<Sitio['hitos']>) {
  const materiales = new Set<T.MeshStandardMaterial>();
  const mesas = MESAS.map((id, i) => {
    const { x, z, este, muestra } = PUESTOS[id];
    const { g, borde } = puestoDeDomingo(id);
    g.position.set(x, 0, z);
    g.rotation.y = este ? Math.PI / 2 : 0;
    g.name = 'puesto-' + id;
    const quien = persona(0, -0.066, false, oficios[id]);
    quien.scale.setScalar(id === 'horno' ? 1.216 : 1.168);
    quien.position.y = 0.029;
    quien.traverse(o => {
      if (o instanceof T.Mesh) o.castShadow = false;
    });
    g.add(quien);
    escena.add(g);
    const superficies: T.Mesh[] = [];
    g.traverse(o => {
      if (o instanceof T.Mesh) {
        o.userData.puesto = id;
        superficies.push(o);
        if (o.material instanceof T.MeshStandardMaterial) materiales.add(o.material);
      }
    });
    hitos.push({ nombre: TEROR[id].nombre, superficies });
    const lado = Math.sign(muestra);
    let gesto = 0;
    return (dt: number, t: number, pos: T.Vector3, reducir: boolean, mirando?: Puesto, detalle = false) => {
      const distancia = Math.hypot(pos.x - x, pos.z - z);
      const ver = mirando === id;
      const cerca = ver || distancia < 16;
      quien.visible = cerca;
      if (!cerca) return;
      const fase = reducir ? 0 : t + i * 2.017;
      const brisa = 0.101 + 0.143 * Math.cos(fase * 2.13) + 0.043 * Math.sin(fase * 5.7);
      borde.rotation.x = reducir ? 0 : -brisa;
      const venta = ver && detalle;
      // Tras saludar, cada uno mira hacia su lado del mostrador.
      const destino = venta ? 0.624 : ver ? 0.193 : 1 - T.MathUtils.smoothstep(distancia, 2.369, 5.25);
      gesto = reducir ? 0 : T.MathUtils.damp(gesto, destino, 7, dt);
      const frente = este ? pos.x - x : pos.z - z;
      const a = este ? z - pos.z : pos.x - x;
      const giro = ver || reducir ? 0 : T.MathUtils.clamp(Math.atan2(a, Math.max(1, frente)), -0.8, 0.8) * gesto;
      quien.caminar(0, 0, 0, fase);
      quien.senalar(lado, gesto * (venta ? 0.885 : 0.928 + 0.066 * Math.sin(6 * fase)));
      quien.cabeza.rotation.y += giro - lado * (venta ? 0 : 0.308) * gesto;
      quien.cabeza.rotation.x += venta ? 0.529 * gesto : 0.226 * gesto;
    };
  });
  return {
    materiales: [...materiales],
    actualizar(dt: number, t: number, pos: T.Vector3, reducir: boolean, punto?: Rincon['detalle'], segundo = false) {
      const motivo = punto?.motivo;
      const mirar = motivo === 'huerta' || motivo === 'horno' || motivo === 'miel' ? motivo : undefined;
      mesas.forEach(actualizar => actualizar(dt, t, pos, reducir, mirar, segundo));
    },
  };
}

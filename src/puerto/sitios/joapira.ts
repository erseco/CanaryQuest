import type { Sitio, Taller } from '../maqueta';
import { vencejo, vueloVencejos } from '../vencejo';
import { golfo, carretera } from '../joapira/golfo';
import { campanario } from '../joapira/torre';
import { candelaria } from '../joapira/candelaria';
import { montana } from '../joapira/montana';
import { plaza } from '../joapira/plaza';
import { terrero } from '../joapira/terrero';

/** Un vuelo rasante sobre el pilón y un largo planeo hacia la costa.
 * Las dos aves siguen la misma corriente con un desfase de varios metros. */
export function vueloJoapira() {
  return vueloVencejos([
    [6.127, 3.257, 1.22],
    [9.052, 3.872, 6.818],
    [14.311, 5.247, 8.925],
    [16.169, 7.743, 3.741],
    [6.646, 6.426, -5.993],
    [1.181, 6.289, -13.471],
    [-9.246, 10.786, -18.767],
    [-17.816, 14.917, -30.444],
    [-19.779, 13.43, -38.815],
    [-26.317, 12.797, -42.321],
    [-33.494, 13.716, -37.444],
    [-34.526, 15.711, -22.121],
    [-25.345, 12.176, -10.387],
    [-10.941, 9.496, -7.742],
    [0.954, 8.542, -8.156],
    [6.287, 5.483, -4.629],
  ]);
}

export function trazarJoapira(t: Taller): Sitio {
  const { basalto, cal, adoquin } = t.materiales;
  cal.color.setRGB(1.364, 1.455, 1.562);
  adoquin.color.setRGB(0.721, 0.747, 0.689);
  basalto.color.setRGB(0.237, 0.262, 0.312);
  const monte = montana(t),
    templo = candelaria(t),
    torre = campanario(t),
    fuente = plaza(t),
    lucha = terrero(t);
  const luzMar = golfo(t);
  carretera(t);
  const ruta = vueloJoapira(),
    aves = [vencejo(), vencejo()];
  for (const ave of aves) t.escena.add(ave.cuerpo);
  return {
    hitos: [...templo, ...monte.hitos, torre.hito, lucha.hito, fuente.hito],
    recortables: [...monte.materiales, torre.metal, lucha.material, fuente.piedra, basalto, adoquin],
    amarres: [],
    enSeco: [],
    callar: torre.callar,
    actualizar(dt, reloj, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, noche = 0, reverso) {
      luzMar(noche);
      for (let i = 0; i < aves.length; i++) ruta.colocar(aves[i], reducir ? 4.7 : reloj, i);
      fuente.actualizar(reloj, reducir, pos.x > -17 && pos.z > -24, noche);
      torre.actualizar(dt, !!reverso && (detalle?.motivo === 'esquinas' || detalle?.motivo === 'golfo'), reducir);
    },
  };
}

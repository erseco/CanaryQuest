import { GRANTECAN } from '../../data/dialogos';
import type { Rincon } from '../../data/pueblos';

/** Tres metros reales por unidad de maqueta en los edificios del Roque.
 * La parte móvil tiene 34 m de diámetro y 26 de altura. */
export const GTC = {
  x: 19.5,
  z: -38,
  base: -1.2,
  radio: 17 / 3,
  semiancho: 6.5 / 3,
  centro: (13.2 + 26 - 17) / 3,
  azimut: -1.137,
};

export const RINCON_GTC: Rincon = {
  ...GRANTECAN,
  x: 8.5,
  z: -38.5,
  vista: -2.042,
  llegar: 'roque-de-los-muchachos',
  detalle: { tema: 'gran-telescopio', x: GTC.x, z: GTC.z, y: GTC.base + GTC.centro, segunda: GTC.azimut },
};

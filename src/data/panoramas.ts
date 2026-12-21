import type { Pueblo } from './pueblos';

/** El nombre del lugar y las acciones se toman del mismo pueblo que el paseo.
 * En la portada la cámara describe un arco corto alrededor del motivo. */
export interface Panorama {
  pueblo: Pueblo;
  foco: readonly [x: number, y: number, z: number];
  giro: number;
  picado: number;
  distancia: number;
  arco?: number;
  escala?: string;
  noche?: boolean;
}

export const PANORAMAS: readonly Panorama[] = [
  { pueblo: 'mogan', foco: [-2.25, 3.325, 0.6], giro: -0.519, picado: 0.309, distancia: 28.45 },
  { pueblo: 'frontera', foco: [79.637, 2.46, 6.86], giro: 0.729, picado: 0.332, distancia: 24.753 },
  { pueblo: 'frontera', escala: 'la-maceta', foco: [-80.97, 0.4, 0.87], giro: -0.438, picado: 0.931, distancia: 30.7 },
  { pueblo: 'pedro-barba', foco: [5.943, .635, 2.573], giro: .898, picado: .371, distancia: 34.039, arco: .133 },
  { pueblo: 'la-pena', foco: [-4.78, 4.813, -9.73], giro: -2.482, picado: .27, distancia: 23.45, arco: .187 },
  { pueblo: 'los-reyes', foco: [.416, 5.729, -.574], giro: -.284, picado: .152, distancia: 16.8, arco: .187 },
  { pueblo: 'el-sabinar', foco: [-.206, 3.814, .194], giro: .958, picado: .138, distancia: 10.317, arco: .153 },
  { pueblo: 'la-estaca', foco: [-.64, .541, -2.215], giro: .43, picado: .338, distancia: 21.234, arco: .18 },
  { pueblo: 'tacoron', foco: [-.851, 1.466, 15.841], giro: -.366, picado: .454, distancia: 22.76, arco: .153 },
  { pueblo: 'pozo-de-la-salud', foco: [10.612, 3.617, -2.272], giro: -.578, picado: .408, distancia: 7.478, arco: .115 },
  { pueblo: 'charco-azul', foco: [-20.683, 1.584, -3.641], giro: .521, picado: .178, distancia: 10.423, arco: .058 },
  { pueblo: 'joapira', foco: [-4.228, 6.316, 1.165], giro: .912, picado: .213, distancia: 34.25, arco: .133 },
  { pueblo: 'guinea', foco: [-20.823, 2.71, -2.145], giro: 0.435, picado: 0.344, distancia: 22.16 },
  { pueblo: 'valverde', foco: [1.01, 5.38, -2.633], giro: -0.927, picado: 0.342, distancia: 24.7, arco: 0.19 },
  { pueblo: 'el-tamaduste', foco: [0.049, 1.13, 6.594], giro: -0.689, picado: 0.317, distancia: 19.24 },
  { pueblo: 'la-caleta', foco: [1.796, 1.78, 14.2], giro: -0.544, picado: 0.617, distancia: 33.485 },
  { pueblo: 'la-restinga', foco: [-4.84, 1.97, 8.3], giro: -0.932, picado: 0.404, distancia: 26.83, arco: 0.216 },
  { pueblo: 'dunas', foco: [-34.82, 8.425, 20.48], giro: 2.139, picado: 0.365, distancia: 46.14, arco: 0.211 },
  { pueblo: 'betancuria', foco: [-5.46, 5.03, -3.72], giro: -0.427, picado: 0.354, distancia: 32.146 },
  { pueblo: 'playa-blanca', foco: [-19.8, 1, -3.7], giro: -0.307, picado: 0.398, distancia: 26.4 },
  { pueblo: 'las-canteras', foco: [-14, 0.72, 0.581], giro: 0.59, picado: 0.351, distancia: 22.14 },
  { pueblo: 'agaete', foco: [-7.3, 2.84, -6.43], giro: 0.282, picado: 0.329, distancia: 18.996, arco: 0.204 },
  { pueblo: 'san-sebastian', foco: [-4.341, 2.63, 1.26], giro: 0.534, picado: 0.319, distancia: 27.46 },
  { pueblo: 'garajonay', foco: [-22.914, 1.4, -6.157], giro: 0.019, picado: 0.26, distancia: 7.229, arco: 0.236 },
  { pueblo: 'roque-de-los-muchachos', foco: [7.6, 4.67, -24.59], giro: -0.598, picado: 0.279, distancia: 30.457, noche: true },
  { pueblo: 'las-teresitas', foco: [3.012, 0.9, 3.19], giro: 0.841, picado: 0.23, distancia: 21.73 },
  { pueblo: 'la-laguna', foco: [4.131, 3.43, 50.84], giro: -0.386, picado: 0.416, distancia: 23.67 },
  { pueblo: 'loro-parque', foco: [34.1, 3.42, 5.049], giro: 1.214, picado: 0.314, distancia: 22.12, arco: 0.184 },
  { pueblo: 'orchilla', foco: [-4.76, 12.127, -9.19], giro: -2.146, picado: 0.244, distancia: 29.064, arco: 0.22, noche: true },
  { pueblo: 'las-playas', foco: [-4.696, 1.991, 4.582], giro: .436, picado: .229, distancia: 32.841, arco: .187 },
  { pueblo: 'roque-de-la-bonanza', foco: [10.941, 3.257, 14.86], giro: 2.267, picado: -.087, distancia: 21.538, arco: .141 },
  { pueblo: 'timijiraque', foco: [8.792, 1.948, -5.417], giro: .513, picado: .215, distancia: 34.177, arco: .149 },
  { pueblo: 'garoe', foco: [12.4, 6.614, 8.35], giro: 3.066, picado: .127, distancia: 10.317, arco: .082 },
];

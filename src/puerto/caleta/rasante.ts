import type { Paso } from '../sitios/caleta-plano';

/** Puntos de un camino cada `paso` unidades, con la dirección de avance en cada uno. */
export function muestrear(camino: Paso[], paso = 1) {
  const puntos: { x: number; z: number; y: number; dx: number; dz: number }[] = [];
  for (let i = 1; i < camino.length; i++) {
    const [ax, az, ay] = camino[i - 1],
      [bx, bz, by] = camino[i];
    const largo = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.ceil(largo / paso));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const t = k / n;
      puntos.push({
        x: ax + (bx - ax) * t,
        z: az + (bz - az) * t,
        y: ay + (by - ay) * t,
        dx: (bx - ax) / largo,
        dz: (bz - az) / largo,
      });
    }
  }
  // En los vértices, la dirección media de los dos tramos para que la cinta no se pellizque.
  return puntos.map((p, i) => {
    const q = puntos[Math.min(i + 1, puntos.length - 1)];
    const dx = p.dx + q.dx,
      dz = p.dz + q.dz,
      l = Math.hypot(dx, dz);
    return { ...p, dx: dx / l, dz: dz / l };
  });
}

/** La cinta gira por las bisectrices de sus tramos. En cada losa interpolamos
 * entre las dos secciones que la limitan. En el canto común ambos tramos
 * dan la misma altura, también al andar junto a la barandilla. */
export function rasante(camino: Paso[]) {
  // En las rectas basta con los dos extremos. Se conservan las
  // secciones inmediatamente anterior y posterior a cada curva.
  const puntos = muestrear(camino, 0.8).filter(
    (p, i, v) =>
      !i ||
      i === v.length - 1 ||
      Math.abs(2 * p.dx - v[i - 1].dx - v[i + 1].dx) + Math.abs(2 * p.dz - v[i - 1].dz - v[i + 1].dz) > 1e-8,
  );
  return (x: number, z: number) => {
    let a = puntos[0];
    let antes = (x - a.x) * a.dx + (z - a.z) * a.dz;
    if (antes <= 0) return a.y;
    for (let i = 1; i < puntos.length; i++) {
      const b = puntos[i];
      const despues = (x - b.x) * b.dx + (z - b.z) * b.dz;
      if (despues <= 0) return a.y + ((b.y - a.y) * antes) / (antes - despues);
      antes = despues;
      a = b;
    }
    return a.y;
  };
}

/** Enlace de dos cotas entre los límites de un descansillo. */
export function unir(a: number, b: number, x: number, inicio: number, fin: number) {
  const u = Math.max(0, Math.min(1, (x - inicio) / (fin - inicio)));
  return a + (b - a) * u * u * (3 - 2 * u);
}

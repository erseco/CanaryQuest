/** Una demostración en la tahona. También se puede recorrer por posturas
 * sin esperar ni depender de la velocidad de la pantalla. */
const instantes = [0, 1.752, 4.254, 6.252];
const poses = [0.943, 3.407, 5.414, 6.252];
const tramo = (t: number, desde: number, hasta: number) => {
  const s = Math.max(0, Math.min(1, (t - desde) / (hasta - desde)));
  return s * s * (3 - 2 * s);
};

export class Hornada {
  private tiempo = -1;
  get paso() {
    const t = this.tiempo;
    return t < 0 ? -1 : t < instantes[1] ? 0 : t < instantes[2] ? 1 : t < instantes[3] ? 2 : 3;
  }
  hacer(reducir: boolean) {
    const siguiente = this.paso === 3 ? 0 : this.paso + 1;
    this.tiempo = (reducir ? poses : instantes)[siguiente];
  }
  avanzar(dt: number) {
    if (this.tiempo < 0 || this.paso === 3 || !Number.isFinite(dt) || dt < 0) return;
    this.tiempo = Math.min(this.tiempo + dt, instantes[3]);
  }
  get posicion() {
    const t = Math.max(0, this.tiempo);
    const entrar = tramo(t, 0, 1.317),
      salir = tramo(t, 4.965, 6.237);
    const levar = tramo(t, 1.591, 3.737),
      tostar = tramo(t, 2.717, 4.383);
    const soltar = tramo(t, 1.313, 1.508) - tramo(t, 4.703, 4.954);
    const retirar = tramo(t, 1.52, 2.694) - tramo(t, 3.53, 4.692);
    const z = 0.874 - 1.446 * (entrar - salir);
    const altura = 0.134 * (1 - entrar + salir);
    return {
      pan: z,
      pala: z + 5.38 * retirar,
      enMano: retirar < 0.997,
      altura,
      levar,
      tostar,
      soltar,
    };
  }
}

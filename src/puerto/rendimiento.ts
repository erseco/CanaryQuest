/**
 * Medidor de FPS y tiempo de frame para depurar el rendimiento de los lugares 3D.
 * Dibuja un pequeño panel fijo en la esquina superior derecha que no intercepta
 * el puntero ni interfiere con la interfaz, y mantiene una media móvil sencilla.
 *
 * No se usa `stats.js` (no está instalado): la media se calcula aquí mismo a
 * partir del `dt` que ya mide el bucle de animación.
 */
export function crearMedidor(enabled: boolean): { frame(dt: number): void; destruir(): void } {
  if (!enabled) {
    // Sin medidor se devuelve un objeto inerte, para no repartir `if (medidor)` por el bucle.
    return { frame: (_dt: number) => {}, destruir: () => {} };
  }

  const panel = document.createElement('div');
  panel.setAttribute('aria-hidden', 'true');
  panel.style.cssText =
    'position:fixed;top:10px;right:10px;z-index:2147483647;padding:5px 9px;' +
    'background:rgba(0,0,0,0.55);color:#c9f5d1;font-family:monospace;' +
    'font-size:12px;line-height:1.4;border-radius:4px;pointer-events:none;';
  panel.textContent = '— fps · — ms';
  document.body.append(panel);

  // Media móvil exponencial del tiempo de frame, en milisegundos.
  let media = 0;
  let cuadros = 0;

  function frame(dt: number) {
    const ms = dt * 1000;
    // La primera muestra fija la media; las siguientes la acercan suavemente.
    media = media === 0 ? ms : media * 0.9 + ms * 0.1;
    cuadros++;
    // Refresca el texto cada cuarto de segundo aproximado para no forzar repintados.
    if (cuadros % 15 === 0) {
      const fps = media > 0 ? 1000 / media : 0;
      panel.textContent = `${fps.toFixed(0)} fps · ${media.toFixed(1)} ms`;
    }
  }

  function destruir() {
    panel.remove();
  }

  return { frame, destruir };
}

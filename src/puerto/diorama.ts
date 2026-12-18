/** Mantiene el mismo lienzo detrás del diálogo. Restaurar los mandos
 * antes de cerrar para que vuelva el foco aunque el navegador lo haya
 * soltado al ocultar el botón del paseo. */
export function mostrarDiorama(puerto: HTMLElement, panel: HTMLDialogElement, accion: HTMLButtonElement) {
  const origen = document.activeElement;
  document.body.append(panel);
  panel.showModal();
  puerto.classList.add('en-diorama');
  accion.focus({ preventScroll: true });
  return () => {
    puerto.classList.remove('en-diorama');
    panel.close();
    panel.remove();
    if (origen instanceof HTMLElement && puerto.contains(origen)) origen.focus({ preventScroll: true });
  };
}

/** Zona libre entre la cabecera y los controles, en píxeles de pantalla. */
export function ventanaDiorama(zona: HTMLElement, ancho: number, alto: number) {
  const libre = zona.getBoundingClientRect();
  return libre.width && libre.height ? {
    x: libre.left + libre.width / 2, y: libre.top + libre.height / 2,
    w: libre.width, h: libre.height,
  } : { x: ancho / 2, y: alto * 0.46, w: ancho * 0.94, h: alto * 0.696 };
}

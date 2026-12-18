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

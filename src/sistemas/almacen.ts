/** Si el navegador bloquea el almacenamiento o no queda espacio, seguir
 * con la última copia de esta pestaña. Reintentar en la siguiente escritura. */
export function casilla(clave: string) {
  let pendiente: string | undefined;
  let sinLeer = false;
  return {
    leer(): string | null {
      if (pendiente !== undefined) return pendiente;
      try {
        const dato = localStorage.getItem(clave);
        sinLeer = false;
        return dato;
      } catch {
        sinLeer = true;
        return null;
      }
    },
    guardar(valor: string) {
      pendiente = valor;
      try {
        // Si el primer acceso estaba bloqueado, no reemplazar datos que
        // nadie ha podido ver ni elegir desde la portada.
        if (sinLeer && localStorage.getItem(clave) !== null) return;
        sinLeer = false;
        localStorage.setItem(clave, valor);
        pendiente = undefined;
      } catch {
        // La próxima lectura usará la copia de esta sesión.
      }
    },
    borrar(): boolean {
      try {
        if (sinLeer && localStorage.getItem(clave) !== null) return false;
        localStorage.removeItem(clave);
        pendiente = undefined;
        sinLeer = false;
        return true;
      } catch {
        return false;
      }
    },
    temporal: () => pendiente !== undefined,
  };
}

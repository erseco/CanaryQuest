/** Hora del archipiélago aunque la partida se abra en otra zona. */
const reloj = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'Atlantic/Canary', hourCycle: 'h23', hour: '2-digit', minute: '2-digit',
});

export function horaCanaria(ahora: Date) {
  const partes = reloj.formatToParts(ahora);
  const hh = partes.find(p => p.type === 'hour')!.value;
  const mm = partes.find(p => p.type === 'minute')!.value;
  const h = Number(hh), m = Number(mm);
  return {
    texto: hh + ':' + mm,
    corta: (h % 12) + m / 60,
    larga: m / 5,
    etapa: h < 6 || h >= 18 ? 2 : h < 11 ? 0 : 1,
  };
}

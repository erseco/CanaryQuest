import { expect, it } from 'vitest';
import { enlaceSala, leerInvitacion } from '../src/sistemas/Invitacion';

it('conserva la ruta de Pages y guarda solo la invitación en el fragmento', () => {
  const base = 'https://erseco.github.io/CanaryQuest/';
  const url = enlaceSala(base + '?debug=1#anterior', 'la-estaca', '1234ABCD');
  expect(url).toBe(base + '#join=1234ABCD&pueblo=la-estaca');
  expect(leerInvitacion(new URL(url).hash)).toEqual({ codigo: '1234ABCD', pueblo: 'la-estaca' });
});

it.each(['', '#join=1234ABCD', '#join=ABCD&pueblo=mogan', '#join=12345678&pueblo=constructor',
  '#join=12345678&pueblo=otro', '#join=1234567X&pueblo=mogan'])('ignora una invitación inválida %s', hash => {
  expect(leerInvitacion(hash)).toBeUndefined();
});

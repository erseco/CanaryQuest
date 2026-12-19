import { describe, expect, it, vi } from 'vitest';
import { Musica } from '../src/sistemas/Musica';

vi.mock('phaser', () => ({ default: {} }));

type Sonido = Parameters<typeof Musica.progreso>[0];

describe('Sonido de las recompensas', () => {
  it('deja completar el avance y el logro con el gestor sin audio de Phaser', () => {
    const s = { locked: false, mute: false, volume: 1, play: vi.fn() };
    Musica.progreso(s as unknown as Sonido, false);
    Musica.progreso(s as unknown as Sonido, true);
    expect(s.play).not.toHaveBeenCalled();
  });

  it('conserva un solo efecto y da prioridad a la misión completada', () => {
    let pista = '';
    const oidos: string[] = [];
    const s = {
      locked: true, mute: false, volume: 1,
      isPlaying: (clave: string) => pista === clave,
      play(clave: string) {
        expect(pista).toBe('');
        pista = clave;
        oidos.push(clave);
      },
      removeByKey(clave: string) {
        expect(pista).toBe(clave);
        pista = '';
      },
    };
    const logro = (fin: boolean) => Musica.progreso(s as unknown as Sonido, fin);
    logro(true);
    s.locked = false;
    s.mute = true;
    logro(true);
    s.mute = false;
    s.volume = 0;
    logro(false);
    expect(oidos).toEqual([]);

    s.volume = 0.6;
    for (const fin of [false, false, true, true, false]) logro(fin);
    expect(oidos).toEqual(['sfx-avance', 'sfx-logro']);
  });
});

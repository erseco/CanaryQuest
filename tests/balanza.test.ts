import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { BALANZA, CUADERNO, PINAR } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { BARRA, BRAZO, CAMBIO, FIN_PESADA, MUESTRAS, estadoBalanza, pesar } from '../src/sistemas/Balanza';
import { crearInterior } from '../src/puerto/interior';
import { inicio, rutaPuerto, transitable, umbral } from '../src/puerto/paseo';

describe('La balanza del antiguo Casino', () => {
  const id = 'el-pinar';
  const casino = PUEBLOS[id].casas.find(c => c.interior === 'geologia')!;
  it('admite entrar por la puerta del Casino desde la plaza', () => {
    const puerta = umbral(casino);
    expect(casino.nombre).toBe(PINAR.casino.nombre);
    expect(transitable(puerta.x, puerta.z, id)).toBe(true);
    expect(rutaPuerto(inicio(id), puerta, id).at(-1)).toMatchObject(puerta);
    expect(CUADERNO.recuerdos[MUESTRAS]).toContain('tosca');
    expect(BALANZA.cambio).toContain('izquierda');
  });
  it('al soltar la traba baja el basalto y al cambiar los platos baja de nuevo el basalto', () => {
    const inicial = estadoBalanza('sujeta', 0, false);
    expect(inicial.angulo).toBe(0);
    expect(inicial.basalto.y).toBe(inicial.tosca.y);
    const primera = pesar('sujeta');
    const final = estadoBalanza(primera, FIN_PESADA, false);
    expect(final.angulo).toBe(BRAZO);
    expect(final.basalto.x).toBeLessThan(0);
    expect(final.basalto.y).toBeLessThan(final.tosca.y);
    const segunda = pesar(primera);
    const alCambiar = estadoBalanza(segunda, 0, true);
    expect(alCambiar.basalto.x).toBeCloseTo(final.basalto.x, 8);
    expect(alCambiar.basalto.y).toBeCloseTo(final.basalto.y, 8);
    expect(alCambiar.lista).toBe(false);
    const vuelta = estadoBalanza(segunda, CAMBIO + FIN_PESADA + 1 / 120, true);
    expect(vuelta.lista).toBe(true);
    expect(vuelta.angulo).toBe(-BRAZO);
    expect(vuelta.basalto.x).toBeGreaterThan(0);
    expect(vuelta.basalto.y).toBeLessThan(vuelta.tosca.y);
    expect(pesar(segunda)).toBe(primera);
  });
  it('las muestras no se atraviesan ni se despegan de sus platos una vez colocadas', () => {
    for (const lado of ['izquierda', 'derecha'] as const) {
      for (let paso = 0; paso <= 360; paso++) {
        const s = paso / 120;
        const { angulo, basalto: b, tosca: t, lista } = estadoBalanza(lado, s, true);
        expect(Math.hypot(t.x - b.x, t.y - b.y, t.z - b.z)).toBeGreaterThan(1.2);
        expect(Math.abs(angulo)).toBeLessThan(0.35);
        if (s >= CAMBIO)
          for (const roca of [b, t]) {
            expect(roca.z).toBeCloseTo(0);
            expect(Math.hypot(roca.x, roca.y)).toBeCloseTo(BARRA, 8);
            expect(roca.y).toBeCloseTo(roca.x * Math.tan(angulo), 8);
          }
        if (s < CAMBIO + FIN_PESADA - 0.001) expect(lista).toBe(false);
      }
    }
  });
  it('muestra el resultado sin animación y libera los objetos al salir', () => {
    const sala = crearInterior();
    sala.decorar(casino, false);
    const final = estadoBalanza('derecha', Infinity, true);
    expect(final).toEqual(estadoBalanza('derecha', 8, true));
    sala.mostrarPesada(final);
    const caja = new T.Box3().setFromObject(sala.mesa);
    expect(caja.max.y).toBeGreaterThan(2.4);
    expect(caja.max.y).toBeLessThan(2.56);
    expect(sala.vecino.children).toHaveLength(1);
    const objetos = new Set<T.BufferGeometry>();
    let liberados = 0;
    sala.grupo.traverse(o => {
      if (!(o instanceof T.Mesh) || objetos.has(o.geometry)) return;
      objetos.add(o.geometry);
      o.geometry.addEventListener('dispose', () => liberados++);
    });
    sala.decorar(PUEBLOS.mogan.casas[0], false);
    expect(liberados).toBe(objetos.size);
  });
});

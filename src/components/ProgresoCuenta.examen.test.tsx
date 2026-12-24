// @vitest-environment jsdom
import '../test/setup';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProgresoCuenta from './ProgresoCuenta';
import type { ConceptProgress } from '../lib/conceptEngine';

const base: ConceptProgress = { total: 1660, por_aprender: 1600, aprendiendo: 40, debil: 5, dominado: 10, consolidado: 5, vencidos: 3, dominio_ponderado: 0.4 };
const ready = (data: ConceptProgress) => ({ status: 'ready' as const, data });

describe('Examen cubierto (migración 66)', () => {
  it('muestra lo cubierto sobre 50, el techo de hoy y que es orientativo', () => {
    render(<ProgresoCuenta state={ready({ ...base, examen: { total: 50.1, cubierto: 3.4, disponible: 21.8 } })} />);
    const caja = document.getElementById('examen-cubierto')!;
    expect(caja).toHaveTextContent('Examen cubierto');
    expect(caja.querySelector('[data-cubierto]')).toHaveTextContent('3,4');
    expect(caja).toHaveTextContent('de 50 preguntas');
    expect(caja.querySelector('[data-disponible]')).toHaveTextContent('21,8');
    expect(caja).toHaveTextContent(/orientativo/);
    expect(caja).toHaveTextContent(/no es una nota/);
    // Va antes que los cinco estados, que siguen igual.
    expect(caja.compareDocumentPosition(document.getElementById('progreso-estados')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('nunca muestra más que el total redondeado (los pesos suman 50,1)', () => {
    render(<ProgresoCuenta state={ready({ ...base, examen: { total: 50.1, cubierto: 50.1, disponible: 50.1 } })} />);
    expect(document.querySelector('[data-cubierto]')).toHaveTextContent('50,0');
    expect(document.getElementById('examen-cubierto')).toHaveTextContent('de 50 preguntas');
  });

  it('un alumno que empieza ve 0,0 sin errores', () => {
    render(<ProgresoCuenta state={ready({ ...base, examen: { total: 50.1, cubierto: 0, disponible: 21.8 } })} />);
    expect(document.querySelector('[data-cubierto]')).toHaveTextContent('0,0');
  });

  it('si el servidor aún no manda «examen» (o viene mal), no se muestra nada y el resto sigue', () => {
    const { unmount } = render(<ProgresoCuenta state={ready(base)} />);
    expect(document.getElementById('examen-cubierto')).toBeNull();
    expect(document.getElementById('progreso-estados')).not.toBeNull();
    unmount();
    render(<ProgresoCuenta state={ready({ ...base, examen: { total: 0, cubierto: Number.NaN, disponible: 1 } })} />);
    expect(document.getElementById('examen-cubierto')).toBeNull();
    expect(screen.getByText(/conceptos disponibles/)).toBeInTheDocument();
  });
});

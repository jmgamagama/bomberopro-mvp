// @vitest-environment jsdom
import '../test/setup';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AvisoRevisionTema from './AvisoRevisionTema';

describe('AvisoRevisionTema', () => {
  it('muestra el aviso del T5 como nota accesible', () => {
    render(<AvisoRevisionTema tema={5} />);
    const nota = screen.getByRole('note', { name: 'Aviso de revisión del tema 5' });
    expect(nota).toHaveTextContent('Texto de 2012 (BOP nº 149, 6/8/2012). El Consejo de Administración del CPEI aprobó el 21/06/2022 una modificación puntual (BOP nº 145, 1/8/2022) cuyo texto no se ha publicado: pendiente de revisión');
  });
  it('no pinta nada en un tema sin aviso', () => {
    const { container } = render(<AvisoRevisionTema tema={6} />);
    expect(container).toBeEmptyDOMElement();
  });
});

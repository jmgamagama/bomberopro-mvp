// @vitest-environment jsdom
// Plantilla común de bloque: se entiende al leer y no enseña las respuestas al memorizar. Datos ficticios.
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../test/setup';

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('../lib/supabase', () => ({ supabase: { rpc } }));
vi.mock('../lib/conceptEngine', () => ({ flushConceptEvents: () => Promise.resolve(0), recordConceptEvent: vi.fn() }));
import EsquemaTema from './EsquemaTema';
import { desordenar } from './PlantillaBloque';

const bloque = {
  documento: 'X', bloque: 'General', idea: 'Idea ficticia.', conecta: 'Conexión ficticia.', fallo: 'Fallo ficticio.',
  tablas: [{ titulo: 'alfa y beta', cab: ['', 'Alfa'], filas: [['Color', 'Verde']] }],
  secuencias: [{ titulo: 'Pasos', pasos: ['Abrir', 'Cerrar', 'Batir'] }],
  lineas: [{ id: 'a', linea: 'Uno **gamma**.', imprescindible: true, respuesta: 'gamma', desarrollo: null, trampa: null, cita: null, fuente: null, pagina: null, estado: 'por_aprender', cuenta_si: true, cuenta_no: true }],
};
const pintar = () => render(<EsquemaTema tema={99} nombre="Ficticio" userId="u" onVolver={() => {}} />);

describe('Plantilla de bloque', () => {
  beforeEach(() => { rpc.mockReset(); rpc.mockResolvedValue({ data: [bloque], error: null }); });

  it('al leer muestra explicación, tabla y secuencia en orden', async () => {
    pintar();
    expect(await screen.findByText('Idea ficticia.')).toBeInTheDocument();
    expect(screen.getByText('Cómo se conecta.')).toBeInTheDocument();
    expect(screen.getByText('Dónde se falla.')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'No confundas: alfa y beta' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').slice(-3).map((e) => e.textContent)).toEqual(['Abrir', 'Cerrar', 'Batir']);
  });

  it('al memorizar esconde lo que lleva respuestas y deja ordenar los pasos', async () => {
    pintar();
    await screen.findByText('Idea ficticia.');
    fireEvent.click(screen.getByRole('radio', { name: 'Memorizar' }));
    expect(screen.queryByText('Idea ficticia.')).toBeNull();
    expect(screen.queryByRole('table')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Batir' }));
    expect(screen.getByText(/«Batir» no va ahora/)).toBeInTheDocument();
    for (const p of ['Abrir', 'Cerrar', 'Batir']) fireEvent.click(screen.getByRole('button', { name: p }));
    expect(screen.getByText('Completado con 1 fallo.')).toBeInTheDocument();
  });

  it('un bloque sin plantilla se ve como antes', async () => {
    rpc.mockResolvedValue({ data: [{ documento: 'X', bloque: 'General', lineas: bloque.lineas }], error: null });
    pintar();
    expect(await screen.findByText('gamma')).toBeInTheDocument();
    expect(screen.queryByText('Cómo se conecta.')).toBeNull();
  });

  it('los pasos nunca salen seguidos en su orden y no falta ninguno', () => {
    const pasos = ['a', 'b', 'c', 'd', 'e', 'f'];
    for (let n = 0; n < 200; n++) {
      const o = desordenar(pasos);
      expect([...o].sort()).toEqual(pasos);
      expect(o.some((p, i) => i > 0 && pasos.indexOf(p) === pasos.indexOf(o[i - 1]) + 1)).toBe(false);
    }
  });
});

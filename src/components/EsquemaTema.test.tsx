// @vitest-environment jsdom
import '../test/setup';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const { rpc, recordConceptEvent, flushConceptEvents } = vi.hoisted(() => ({ rpc: vi.fn(), recordConceptEvent: vi.fn(), flushConceptEvents: vi.fn() }));
vi.mock('../lib/supabase', () => ({ supabase: { rpc } }));
vi.mock('../lib/conceptEngine', () => ({ recordConceptEvent, flushConceptEvents }));
import EsquemaTema, { respuestaAporta } from './EsquemaTema';

const l = (id: string, linea: string, extra = {}) => ({ id, linea, imprescindible: true, respuesta: `Respuesta ${id}`, desarrollo: null, trampa: null, cita: 'cita', fuente: 'Fuente', pagina: 4, estado: 'por_aprender', cuenta_si: true, cuenta_no: true, ...extra });
const datos = [
  { documento: 'X', bloque: 'Primero', lineas: [l('a', 'Plazo: **45 días**.', { trampa: 'No son 30.' }), l('b', 'Otro **dato**.', { imprescindible: false, estado: 'debil' })] },
  { documento: 'X', bloque: 'Segundo', lineas: [l('c', 'Manda el **jefe**.')] },
];
const pintar = () => render(<EsquemaTema tema={40} nombre="Procedimientos" userId="u1" onVolver={() => {}} />);

describe('EsquemaTema', () => {
  beforeEach(() => {
    rpc.mockReset().mockResolvedValue({ data: datos, error: null });
    flushConceptEvents.mockReset().mockResolvedValue(0);
    recordConceptEvent.mockReset().mockResolvedValue({ saved: true, pending: 0, rejected: 0 });
  });

  it('leer: negrita visible y detalle con trampa y fuente al tocar', async () => {
    pintar();
    expect((await screen.findByText('45 días')).tagName).toBe('STRONG');
    expect(screen.queryByText('jefe')).toBeNull(); // el segundo bloque empieza plegado
    fireEvent.click(screen.getByText('45 días'));
    expect(screen.getByText('No son 30.', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('Fuente, pág. 4')).toBeInTheDocument();
    expect(recordConceptEvent).not.toHaveBeenCalled();
  });

  it('memorizar: el dato no está en pantalla hasta destaparlo y cada línea se guarda una vez', async () => {
    pintar();
    await screen.findByText('45 días');
    fireEvent.click(screen.getByRole('radio', { name: 'Memorizar' }));
    expect(document.body.textContent).not.toContain('45 días');
    fireEvent.click(screen.getByText('dato tapado'));
    expect(screen.getByText('45 días')).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('Respuesta a');
    fireEvent.click(screen.getByRole('button', { name: 'No lo sabía' }));
    await waitFor(() => expect(recordConceptEvent).toHaveBeenCalledWith('u1', { p_concept_id: 'a', p_kind: 'recuerdo', p_self_grade: 'no' }));
    expect(screen.queryByRole('button', { name: 'Lo sabía' })).toBeNull();
    expect(screen.getByText('Llevas 1: sabías 0.', { exact: false })).toBeInTheDocument();
    expect(recordConceptEvent).toHaveBeenCalledTimes(1);
  });

  it('«Mis fallos» une los de antes y los de ahora, y no quita la línea al acertarla', async () => {
    pintar();
    await screen.findByText('45 días');
    fireEvent.click(screen.getByRole('radio', { name: 'Memorizar' }));
    fireEvent.click(screen.getByRole('radio', { name: /Mis fallos/ }));
    expect(screen.getAllByText('dato tapado')).toHaveLength(1);
    fireEvent.click(screen.getByText('dato tapado'));
    fireEvent.click(screen.getByRole('button', { name: 'Lo sabía' }));
    expect(screen.getByLabelText('Lo sabías')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Mis fallos/ })).toHaveTextContent('0');
    await waitFor(() => expect(recordConceptEvent).toHaveBeenCalled());
  });

  it('no guarda lo que no cuenta como repaso y lo dice', async () => {
    rpc.mockResolvedValue({ data: [{ ...datos[0], lineas: [l('a', 'Plazo: **45 días**.', { cuenta_si: false }), l('b', 'Otro **dato**.', { cuenta_no: false })] }], error: null });
    pintar();
    await screen.findByText('45 días');
    fireEvent.click(screen.getByRole('radio', { name: 'Memorizar' }));
    fireEvent.click(screen.getAllByText('dato tapado')[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Lo sabía' }));
    fireEvent.click(screen.getByText('dato tapado'));
    fireEvent.click(screen.getByRole('button', { name: 'No lo sabía' }));
    expect(screen.getAllByText(/no cambia la fecha/)).toHaveLength(2);
    expect(recordConceptEvent).not.toHaveBeenCalled();
  });

  it('envía antes lo pendiente y avisa al inicio al salir si guardó algo', async () => {
    const aviso = vi.fn();
    window.addEventListener('bomberopro:concepts-saved', aviso);
    const { unmount } = pintar();
    await screen.findByText('45 días');
    expect(flushConceptEvents.mock.invocationCallOrder[0]).toBeLessThan(rpc.mock.invocationCallOrder[0]);
    fireEvent.click(screen.getByRole('radio', { name: 'Memorizar' }));
    fireEvent.click(screen.getByText('dato tapado'));
    fireEvent.click(screen.getByRole('button', { name: 'Lo sabía' }));
    await waitFor(() => expect(recordConceptEvent).toHaveBeenCalled());
    await Promise.resolve();
    unmount();
    await waitFor(() => expect(aviso).toHaveBeenCalledTimes(1));
    window.removeEventListener('bomberopro:concepts-saved', aviso);
  });

  it('dos documentos con un bloque del mismo nombre se abren por separado', async () => {
    rpc.mockResolvedValue({ data: [{ documento: 'X', bloque: 'General', lineas: [l('a', 'Uno **alfa**.')] }, { documento: 'Y', bloque: 'General', lineas: [l('b', 'Dos **beta**.')] }], error: null });
    pintar();
    await screen.findByText('alfa');
    expect(screen.queryByText('beta')).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: /General/ })[1]);
    expect(screen.getByText('beta')).toBeInTheDocument();
    expect(screen.getByText('alfa')).toBeInTheDocument();
  });

  it('no repite la respuesta que ya está en la línea', () => {
    expect(respuestaAporta({ linea: 'De 2 a 6: **cada 2 años**.', respuesta: 'Cada 2 años.' })).toBe(false);
    expect(respuestaAporta({ linea: 'Manda el **jefe**.', respuesta: 'El jefe, con apoyo del turno.' })).toBe(true);
  });

  it('avisa si la carga falla o si la respuesta no se guarda', async () => {
    recordConceptEvent.mockResolvedValue({ saved: false, pending: 1, rejected: 0 });
    const { unmount } = pintar();
    await screen.findByText('45 días');
    fireEvent.click(screen.getByRole('radio', { name: 'Memorizar' }));
    fireEvent.click(screen.getByText('dato tapado'));
    fireEvent.click(screen.getByRole('button', { name: 'Lo sabía' }));
    expect(await screen.findByText(/Sin conexión/)).toBeInTheDocument();
    unmount();
    rpc.mockResolvedValue({ data: null, error: { message: 'x' } });
    pintar();
    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido cargar el esquema');
  });
});

// @vitest-environment jsdom
import '../test/setup';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StudentConsultationModal } from './StudentConsultationDialog';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('../lib/supabase', () => ({
  supabase: { auth: { getSession: () => Promise.resolve({ data: { session: { user: { id: 'u' } } } }) }, rpc },
}));

const escribirYEnviar = async () => {
  const user = userEvent.setup();
  render(<StudentConsultationModal isOpen onClose={vi.fn()} defaultReason="Tarjetas y repasos" context="Dashboard" />);
  const boton = await screen.findByRole('button', { name: 'Enviar consulta' });
  expect(boton).toBeDisabled();
  await user.type(screen.getByRole('textbox'), 'No entiendo este repaso');
  await user.click(boton);
};

describe('consulta enviada desde la app (con sesión)', () => {
  beforeEach(() => rpc.mockReset());

  it('envía motivo, mensaje y contexto y confirma, sin pasar por el correo', async () => {
    rpc.mockResolvedValue({ data: { status: 'received' }, error: null });
    await escribirYEnviar();
    expect(rpc).toHaveBeenCalledWith('enviar_consulta', { p_motivo: 'Tarjetas y repasos', p_mensaje: 'No entiendo este repaso', p_contexto: 'Dashboard' });
    expect(await screen.findByRole('status')).toHaveTextContent('Recibida');
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Enviar consulta' })).toBeNull();
  });

  it('si falla, conserva el texto y ofrece enviarlo por correo', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'PGRST202' } });
    await escribirYEnviar();
    expect(await screen.findByRole('alert')).toHaveTextContent('Tu texto sigue aquí');
    expect(screen.getByRole('textbox')).toHaveValue('No entiendo este repaso');
    expect(decodeURIComponent(screen.getByRole('link', { name: 'Enviarla por correo' }).getAttribute('href')!)).toContain('No entiendo este repaso');
  });
});

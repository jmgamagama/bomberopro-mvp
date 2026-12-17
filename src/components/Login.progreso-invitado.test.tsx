// @vitest-environment jsdom
// Conversión (01-nov-2026): quien vuelve a la pantalla de acceso con progreso de invitado lo ve,
// puede seguir sin cuenta sin empezar de cero y sabe si se pasará a su cuenta.
import '../test/setup';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/supabase', () => ({
  supabase: { auth: { signUp: vi.fn(), signInWithPassword: vi.fn(), signInWithOtp: vi.fn(), resend: vi.fn() } },
}));

import Login, { describeGuestProgress } from './Login';
import { hasGuestSignupIntent, markGuestSignupIntent, transferGuestProgressForSession } from '../utils/guestProgress';
import { supabase } from '../lib/supabase';

function guardarProgresoInvitado() {
  localStorage.setItem('mira_recall_srs_v1:demo', JSON.stringify({ v: 1, d: { tema35: { a: [1], b: [1] } } }));
  localStorage.setItem('mira_demo_attempts_v2', JSON.stringify([{ id: 1 }]));
}

describe('Login · progreso de invitado', () => {
  beforeEach(() => localStorage.clear());

  it('tras un intento fallido cambiar de correo exige volver a pedir el traspaso', async () => {
    guardarProgresoInvitado();
    const user = userEvent.setup();
    vi.mocked(supabase!.auth.signInWithPassword).mockRejectedValue(new Error('sin conexión'));
    render(<Login onContinueGuest={() => {}} />);
    const email = screen.getByLabelText(/correo electrónico/i);
    const pedir = () => screen.getByRole('button', { name: /Pasarlo a mi cuenta/ });
    await user.click(pedir());
    fireEvent.change(email, { target: { value: 'a@example.test' } });
    fireEvent.change(screen.getByLabelText(/^contraseña$/i), { target: { value: 'ficticia' } });
    const enviar = () => user.click(screen.getByRole('button', { name: /^Entrar$/i }));
    await enviar();
    expect(supabase!.auth.signInWithPassword).toHaveBeenCalledWith(expect.objectContaining({ email: 'a@example.test' }));
    fireEvent.change(email, { target: { value: 'A@example.test' } });
    expect(hasGuestSignupIntent()).toBe(true);
    fireEvent.change(email, { target: { value: 'b@example.test' } });
    expect.soft(hasGuestSignupIntent()).toBe(false);
    await enviar();
    expect.soft(transferGuestProgressForSession('b', 'b@example.test')).toBe(false);
    expect.soft(localStorage.getItem('mira_attempts_v1:b')).toBeNull();
    await user.click(pedir());
    await enviar();
    expect(transferGuestProgressForSession('b', 'b@example.test')).toBe(true);
  });

  it.each([true, false])('el retorno por enlace requiere que se mantenga el destino original (%s)', async (mantener) => {
    guardarProgresoInvitado();
    const user = userEvent.setup();
    vi.mocked(supabase!.auth.signInWithOtp).mockResolvedValueOnce({
      data: { user: null, session: null }, error: null,
    });
    render(<Login onContinueGuest={() => {}} />);
    const email = screen.getByLabelText(/correo electrónico/i);
    fireEvent.change(email, { target: { value: 'a@example.test' } });
    await user.click(screen.getByRole('button', { name: /Pasarlo a mi cuenta/ }));
    await user.click(screen.getByRole('button', { name: /Entrar con enlace sin contraseña/ }));
    expect(supabase!.auth.signInWithOtp).toHaveBeenCalledWith(expect.objectContaining({ email: 'a@example.test' }));
    if (!mantener) fireEvent.change(email, { target: { value: 'b@example.test' } });
    expect(transferGuestProgressForSession('a', 'a@example.test')).toBe(mantener);
    expect(localStorage.getItem('mira_attempts_v1:a')).toBe(mantener ? '[{"id":1}]' : null);
    expect(transferGuestProgressForSession('b', 'b@example.test')).toBe(false);
  });

  it('retira el aviso de copia si otra pestaña revoca la solicitud', () => {
    guardarProgresoInvitado();
    markGuestSignupIntent();
    render(<Login onContinueGuest={() => {}} />);
    expect(screen.getByText(/lo pasamos a tu cuenta/i)).toBeVisible();
    const key = 'bomberopro:guest-signup-intent:v1';
    localStorage.removeItem(key);
    fireEvent(window, new StorageEvent('storage', { key }));
    expect(screen.queryByText(/lo pasamos a tu cuenta/i)).toBeNull();
    expect(screen.getByRole('button', { name: /Pasarlo a mi cuenta/ })).toBeVisible();
  });

  it('describeGuestProgress: singular/plural y solo lo que hay', () => {
    expect(describeGuestProgress({ fichas: 2, respuestas: 1 })).toBe('2 fichas repasadas y 1 respuesta de test');
    expect(describeGuestProgress({ fichas: 1, respuestas: 0 })).toBe('1 ficha repasada');
    expect(describeGuestProgress({ fichas: 0, respuestas: 15 })).toBe('15 respuestas de test');
  });

  it('sin progreso de invitado no muestra la tarjeta', () => {
    render(<Login onStartDemo={() => {}} onContinueGuest={() => {}} />);
    expect(screen.queryByRole('heading', { name: 'Tu progreso sin cuenta' })).not.toBeInTheDocument();
  });

  it('sin onContinueGuest no muestra la tarjeta aunque haya progreso', () => {
    guardarProgresoInvitado();
    render(<Login onStartDemo={() => {}} />);
    expect(screen.queryByRole('heading', { name: 'Tu progreso sin cuenta' })).not.toBeInTheDocument();
  });

  it('con progreso: lo resume con cifras reales y «Seguir sin cuenta» vuelve sin empezar de cero', async () => {
    guardarProgresoInvitado();
    const onContinueGuest = vi.fn();
    const onStartDemo = vi.fn();
    render(<Login onStartDemo={onStartDemo} onContinueGuest={onContinueGuest} />);
    expect(screen.getByText(/tienes 2 fichas repasadas y 1 respuesta de test sin cuenta/i)).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Seguir sin cuenta con mi progreso' }));
    expect(onContinueGuest).toHaveBeenCalledTimes(1);
    expect(onStartDemo).not.toHaveBeenCalled();
    // El botón de las 15 preguntas sigue disponible.
    expect(screen.getByRole('button', { name: /prueba 15 preguntas/i })).toBeInTheDocument();
  });

  it('avisa cuando no cabe la solicitud y permite repetirla', async () => {
    guardarProgresoInvitado();
    const user = userEvent.setup();
    render(<Login onContinueGuest={() => {}} />);
    const pedir = screen.getByRole('button', { name: /Pasarlo a mi cuenta/ });
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('lleno', 'QuotaExceededError');
    });
    try {
      await user.click(pedir);
      expect(screen.getByRole('alert')).toHaveTextContent(/No se pudo solicitar la copia/i);
      expect(hasGuestSignupIntent()).toBe(false);
      await user.click(pedir);
      expect(screen.queryByRole('alert')).toBeNull();
      expect(hasGuestSignupIntent()).toBe(true);
    } finally {
      spy.mockRestore();
    }
  });

  it('avisa si no se puede cancelar y permite reintentar sin borrar el progreso', async () => {
    guardarProgresoInvitado();
    markGuestSignupIntent();
    const continuar = vi.fn();
    const user = userEvent.setup();
    render(<Login onContinueGuest={continuar} />);
    const boton = screen.getByRole('button', { name: /Seguir sin cuenta con mi progreso/ });
    const spy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('bloqueado', 'SecurityError');
    });
    try {
      await user.click(boton);
      expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cancelar');
      expect(continuar).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
    await user.click(boton);
    expect(continuar).toHaveBeenCalledOnce();
    expect(hasGuestSignupIntent()).toBe(false);
    expect(localStorage.getItem('mira_demo_attempts_v2')).toBeTruthy();
  });

  it('sin intención previa, pasar el progreso exige pulsar un botón (equipo compartido)', async () => {
    guardarProgresoInvitado();
    render(<Login onStartDemo={() => {}} onContinueGuest={() => {}} />);
    expect(hasGuestSignupIntent()).toBe(false);
    expect(screen.queryByText(/lo pasamos a tu cuenta/i)).not.toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Pasarlo a mi cuenta al entrar' }));
    expect(hasGuestSignupIntent()).toBe(true);
    expect(screen.getByRole('status')).toHaveTextContent(/al entrar o activar tu cuenta en este dispositivo, lo pasamos a tu cuenta sin borrar nada/i);
    expect(screen.queryByRole('button', { name: 'Pasarlo a mi cuenta al entrar' })).not.toBeInTheDocument();
  });

  it('viniendo de «… y guardar mi progreso» ya avisa de que se pasará', () => {
    guardarProgresoInvitado();
    markGuestSignupIntent();
    render(<Login initialMode="crear" onStartDemo={() => {}} onContinueGuest={() => {}} />);
    expect(screen.getByText(/lo pasamos a tu cuenta sin borrar nada/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pasarlo a mi cuenta al entrar' })).not.toBeInTheDocument();
  });
});

// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DAILY_PENDING_KEY } from './localOwner';
import { SRS_STORAGE_KEY } from './recallSrs';
import { clearPreferLogin, guestKeyPlan, hasGuestSignupIntent, markGuestSignupIntent, markPreferLogin, migrateGuestProgress, prefersLogin } from './guestProgress';

describe('progreso de invitado → cuenta', () => {
  beforeEach(() => window.localStorage.clear());

  it('volver a invitado en otra pestaña invalida incluso una respuesta tardía del mismo correo', async () => {
    vi.resetModules();
    const origen = await import('./guestProgress');
    localStorage.setItem(SRS_STORAGE_KEY + ':demo', 'repaso');
    origen.markGuestSignupIntent();
    origen.setGuestTransferDestination('a@example.test');
    vi.resetModules();
    const otra = await import('./guestProgress');
    expect(otra.cancelGuestSignupIntent(false)).toBe(true);
    expect(origen.transferGuestProgressForSession('a', 'a@example.test')).toBe(false);
    expect(localStorage.getItem(SRS_STORAGE_KEY + ':a')).toBeNull();
    expect(localStorage.getItem(SRS_STORAGE_KEY + ':demo')).toBe('repaso');
  });

  it('una segunda pestaña no consume la solicitud compartiendo localStorage', async () => {
    localStorage.setItem(SRS_STORAGE_KEY + ':demo', 'repaso');
    markGuestSignupIntent();
    vi.resetModules();
    const otra = await import('./guestProgress');
    expect.soft(otra.hasGuestSignupIntent()).toBe(false);
    expect.soft(otra.migrateGuestProgress('b')).toEqual([]);
    expect(migrateGuestProgress('a')).toContain(SRS_STORAGE_KEY + ':a');
  });

  // El enlace de «Confirma tu correo» abre otra pestaña: mismo localStorage, memoria vacía.
  const pestanaNueva = async () => { vi.resetModules(); return import('./guestProgress'); };
  const pedirPara = async (email: string) => {
    localStorage.setItem(SRS_STORAGE_KEY + ':demo', 'repaso');
    const origen = await pestanaNueva();
    origen.markGuestSignupIntent();
    expect(origen.setGuestTransferDestination(email)).toBe(true);
    return origen;
  };

  it('confirmar desde el correo en una pestaña nueva pasa el progreso a esa misma cuenta, una sola vez', async () => {
    const origen = await pedirPara('A@example.test');
    const nueva = await pestanaNueva();
    expect(nueva.transferGuestProgressForSession('a', 'a@example.test')).toBe(true);
    expect(localStorage.getItem(SRS_STORAGE_KEY + ':a')).toBe('repaso');
    expect(origen.transferGuestProgressForSession('a', 'a@example.test')).toBe(false);
    expect((await pestanaNueva()).transferGuestProgressForSession('b', 'a@example.test')).toBe(false);
  });

  it('en una pestaña nueva, otra cuenta no hereda el progreso y la solicitud original sigue valiendo', async () => {
    const origen = await pedirPara('a@example.test');
    const nueva = await pestanaNueva();
    expect(nueva.transferGuestProgressForSession('b', 'b@example.test')).toBe(false);
    expect(nueva.transferGuestProgressForSession('c', undefined)).toBe(false);
    expect(localStorage.getItem(SRS_STORAGE_KEY + ':b')).toBeNull();
    expect(origen.transferGuestProgressForSession('a', 'a@example.test')).toBe(true);
  });

  it('cambiar de correo o entrar con otra cuenta retira la solicitud también para pestañas nuevas', async () => {
    const editada = await pedirPara('a@example.test');
    expect(editada.checkGuestTransferDestination('b@example.test')).toBe(false);
    expect((await pestanaNueva()).transferGuestProgressForSession('a', 'a@example.test')).toBe(false);
    const ajena = await pedirPara('a@example.test');
    expect(ajena.transferGuestProgressForSession('b', 'b@example.test')).toBe(false);
    expect((await pestanaNueva()).transferGuestProgressForSession('a', 'a@example.test')).toBe(false);
    expect(localStorage.getItem(SRS_STORAGE_KEY + ':a')).toBeNull();
  });

  it('una pestaña abierta antes de la solicitud no la retoma', async () => {
    const real = Date.now();
    const reloj = vi.spyOn(Date, 'now').mockReturnValue(real - 5000);
    const abierta = await pestanaNueva();
    reloj.mockRestore();
    const origen = await pedirPara('a@example.test');
    expect(abierta.transferGuestProgressForSession('a', 'a@example.test')).toBe(false);
    expect(localStorage.getItem(SRS_STORAGE_KEY + ':a')).toBeNull();
    expect(origen.transferGuestProgressForSession('a', 'a@example.test')).toBe(true);
  });

  it('la solicitud caduca a las 24 h y las marcas antiguas o dañadas no autorizan nada', async () => {
    await pedirPara('a@example.test');
    const real = Date.now();
    const reloj = vi.spyOn(Date, 'now').mockReturnValue(real + 24 * 3600_000);
    try {
      expect((await pestanaNueva()).transferGuestProgressForSession('a', 'a@example.test')).toBe(false);
    } finally { reloj.mockRestore(); }
    for (const marca of ['2026-12-01T10:00:00.000Z', '{roto', '"texto"', '{"id":"x"}']) {
      localStorage.setItem('bomberopro:guest-signup-intent:v1', marca);
      expect((await pestanaNueva()).transferGuestProgressForSession('a', 'a@example.test')).toBe(false);
    }
  });

  it('si se llena el dispositivo al copiar la tanda, otra cuenta no hereda el intento', () => {
    localStorage.setItem(SRS_STORAGE_KEY + ':demo', 'repaso');
    localStorage.setItem(DAILY_PENDING_KEY + ':demo', 'posición');
    localStorage.setItem('mira_tema_preferido_v1:demo', 'tema1');
    localStorage.setItem('mira_tema_preferido_v1:a', 'tema2');
    markGuestSignupIntent();
    const set = Storage.prototype.setItem;
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === DAILY_PENDING_KEY + ':a') throw new DOMException('lleno', 'QuotaExceededError');
      set.call(this, key, value);
    });
    try {
      migrateGuestProgress('a');
      expect(spy).toHaveBeenCalledWith(DAILY_PENDING_KEY + ':a', 'posición');
    } finally {
      spy.mockRestore();
    }
    expect.soft(migrateGuestProgress('b')).toEqual([]);
    expect.soft(localStorage.getItem(DAILY_PENDING_KEY + ':b')).toBeNull();
    expect.soft(localStorage.getItem(SRS_STORAGE_KEY + ':a')).toBeNull();
    expect(localStorage.getItem('mira_tema_preferido_v1:a')).toBe('tema2');
    expect(localStorage.getItem(DAILY_PENDING_KEY + ':demo')).toBe('posición');
    markGuestSignupIntent();
    expect(migrateGuestProgress('a')).toContain(DAILY_PENDING_KEY + ':a');
    expect(localStorage.getItem(SRS_STORAGE_KEY + ':a')).toBe('repaso');
  });

  it('sin intención explícita no copia nada (equipo compartido)', () => {
    localStorage.setItem('mira_recall_srs_v1:demo', '{"v":1}');
    expect(migrateGuestProgress('u1')).toEqual([]);
    expect(localStorage.getItem('mira_recall_srs_v1:u1')).toBeNull();
  });

  it('con intención copia fichas, racha y simulacro, sin pisar datos de la cuenta, una sola vez', () => {
    localStorage.setItem('mira_recall_srs_v1:demo', 'SRS');
    localStorage.setItem('mira_sesion_diaria_racha_v1:demo', 'RACHA');
    localStorage.setItem('mira_demo_attempts_v2', '[1]');
    localStorage.setItem('mira_demo_memory_states_v2', '{}');
    localStorage.setItem('mira_tema_preferido_v1:u1', 'YA');
    localStorage.setItem('mira_tema_preferido_v1:demo', 'NO');
    localStorage.setItem('bomberopro:pending-attempts:v1:demo', 'X');
    markGuestSignupIntent();
    expect(hasGuestSignupIntent()).toBe(true);
    const copied = migrateGuestProgress('u1');
    expect(copied.sort()).toEqual(['mira_attempts_v1:u1', 'mira_memory_states_v1:u1', 'mira_recall_srs_v1:u1', 'mira_sesion_diaria_racha_v1:u1'].sort());
    expect(localStorage.getItem('mira_recall_srs_v1:u1')).toBe('SRS');
    expect(localStorage.getItem('mira_tema_preferido_v1:u1')).toBe('YA');
    expect(localStorage.getItem('bomberopro:pending-attempts:v1:u1')).toBeNull();
    expect(localStorage.getItem('mira_recall_srs_v1:demo')).toBe('SRS'); // el original se conserva
    expect(hasGuestSignupIntent()).toBe(false);
    expect(migrateGuestProgress('u1')).toEqual([]);
  });

  it('guestKeyPlan ignora claves ajenas', () => {
    localStorage.setItem('otra_app:demo', '1');
    localStorage.setItem('mira_x_v1:u9', '1');
    expect(guestKeyPlan('u1')).toEqual([]);
  });

  it('prefersLogin: tras salir de la demo o con respuestas pendientes de una cuenta', () => {
    expect(prefersLogin()).toBe(false);
    localStorage.setItem('bomberopro:pending-attempts:v1:user-1', '[]');
    expect(prefersLogin()).toBe(true);
    localStorage.clear();
    markPreferLogin();
    expect(prefersLogin()).toBe(true);
    clearPreferLogin();
    expect(prefersLogin()).toBe(false);
    // Respuestas pendientes de una cuenta siguen mandando al acceso aunque se quite la marca.
    localStorage.setItem('bomberopro:pending-attempts:v1:user-1', '[]');
    clearPreferLogin();
    expect(prefersLogin()).toBe(true);
  });
});

describe('guestProgressSummary (solo lectura)', () => {
  beforeEach(() => window.localStorage.clear());

  it('sin nada guardado devuelve ceros', async () => {
    const { guestProgressSummary } = await import('./guestProgress');
    expect(guestProgressSummary()).toEqual({ fichas: 0, respuestas: 0 });
  });

  it('cuenta fichas de todos los mazos de la demo y las respuestas de test guardadas', async () => {
    const { guestProgressSummary } = await import('./guestProgress');
    localStorage.setItem('mira_recall_srs_v1:demo', JSON.stringify({ v: 1, d: { tema35: { a: [1], b: [1] }, tema40: { c: [1] } } }));
    localStorage.setItem('mira_demo_attempts_v2', JSON.stringify([{ id: 1 }, { id: 2 }, { id: 3 }]));
    localStorage.setItem('mira_recall_srs_v1:u1', JSON.stringify({ v: 1, d: { tema1: { z: [1] } } }));
    expect(guestProgressSummary()).toEqual({ fichas: 3, respuestas: 3 });
  });

  it('datos dañados cuentan 0 y no lanzan', async () => {
    const { guestProgressSummary } = await import('./guestProgress');
    localStorage.setItem('mira_recall_srs_v1:demo', '{roto');
    localStorage.setItem('mira_demo_attempts_v2', '"no es lista"');
    expect(guestProgressSummary()).toEqual({ fichas: 0, respuestas: 0 });
  });
});

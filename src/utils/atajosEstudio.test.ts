// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { hayVentanaModal, leerAtajo } from './atajosEstudio';

const el = (tag: string) => document.createElement(tag);

describe('leerAtajo', () => {
  it('letras = opciones, números = fila de abajo, Intro/espacio = botón principal', () => {
    expect(leerAtajo({ key: 'a' }, 3)).toEqual({ tipo: 'opcion', indice: 0 });
    expect(leerAtajo({ key: 'C' }, 3)).toEqual({ tipo: 'opcion', indice: 2 });
    expect(leerAtajo({ key: 'd' }, 3)).toBeNull();
    expect(leerAtajo({ key: '2' }, 3)).toEqual({ tipo: 'fila', indice: 1 });
    expect(leerAtajo({ key: 'Enter' }, 0)).toEqual({ tipo: 'principal' });
    expect(leerAtajo({ key: ' ' }, 0)).toEqual({ tipo: 'principal' });
  });
  it('no interfiere con atajos del navegador, repeticiones ni campos de texto', () => {
    expect(leerAtajo({ key: 'a', ctrlKey: true }, 3)).toBeNull();
    expect(leerAtajo({ key: '1', metaKey: true }, 3)).toBeNull();
    expect(leerAtajo({ key: 'Enter', repeat: true }, 3)).toBeNull();
    expect(leerAtajo({ key: 'a', target: el('textarea') }, 3)).toBeNull();
    expect(leerAtajo({ key: '1', target: el('input') }, 3)).toBeNull();
  });
  it('Intro sobre un botón con foco se deja al navegador (evita doble acción)', () => {
    expect(leerAtajo({ key: 'Enter', target: el('button') }, 3)).toBeNull();
    expect(leerAtajo({ key: 'a', target: el('button') }, 3)).toEqual({ tipo: 'opcion', indice: 0 });
  });
});

describe('hayVentanaModal', () => {
  it('detecta un diálogo modal abierto', () => {
    expect(hayVentanaModal()).toBe(false);
    const d = el('div'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    document.body.appendChild(d);
    expect(hayVentanaModal()).toBe(true);
    d.remove();
  });
});

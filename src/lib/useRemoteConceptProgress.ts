import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import type { ConceptProgress } from './conceptEngine';
import { SAVE_STATE_EVENT } from './saveAttemptToServer';

/** Respuestas de conceptos guardadas fuera de «Estudiar» (esquema): el inicio debe volver a pedir el progreso. */
export const CONCEPTS_SAVED_EVENT = 'bomberopro:concepts-saved';

export type RemoteConceptState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: ConceptProgress | null };

export function useRemoteConceptProgress(userId: string | null, active: boolean) {
  const context = useRef({ userId, active, key: 0 });
  if (context.current.userId !== userId || context.current.active !== active) {
    context.current = { userId, active, key: context.current.key + 1 };
  }
  const request = useRef(0);
  const [snapshot, setSnapshot] = useState<{ key: number; owner: string | null; state: RemoteConceptState }>({ key: -1, owner: null, state: { status: 'loading' } });
  const refresh = useCallback(async () => {
    if (!userId || !active) return;
    const key = context.current.key;
    const version = ++request.current;
    const current = () => context.current.key === key && version === request.current;
    setSnapshot({ key, owner: userId, state: { status: 'loading' } });
    try {
      if (!supabase) throw new Error('backend_not_configured');
      const { data: auth, error: authError } = await supabase.auth.getSession();
      if (authError || auth.session?.user?.id !== userId || !auth.session.access_token) throw new Error('session_mismatch');
      if (!current()) return;
      const { data, error } = await supabase.rpc('get_concept_progress', { p_topic: null })
        .setHeader('Authorization', `Bearer ${auth.session.access_token}`);
      if (error) throw error;
      if (current()) setSnapshot({ key, owner: userId, state: { status: 'ready', data: data as ConceptProgress | null } });
    } catch {
      if (current()) setSnapshot({ key, owner: userId, state: { status: 'error' } });
    }
  }, [userId, active]);

  useEffect(() => {
    if (!userId || !active) return;
    void refresh();
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { void refresh(); }, 100);
    };
    // Respuestas de conceptos que quedaron sin conexión fuera de «Estudiar» (que ya reintenta por su cuenta).
    // El motor se carga solo si hay algo pendiente, para no pesar en el inicio.
    const reenviar = () => {
      let cola: string | null = null;
      try { cola = window.localStorage.getItem('bomberopro:concept-events:v1'); } catch { /* sin almacenamiento */ }
      if (!cola || cola === '[]') return;
      void import('./conceptEngine').then((m) => m.flushConceptEvents(userId)).then(schedule).catch(() => { /* se reintenta al volver la red */ });
    };
    reenviar();
    const saved = (event: Event) => { if ((event as CustomEvent).detail?.state === 'saved') schedule(); };
    const storage = (event: StorageEvent) => { if (event.key?.startsWith('bomberopro:concept-events:v1')) schedule(); };
    window.addEventListener('focus', schedule);
    window.addEventListener('online', schedule);
    window.addEventListener('online', reenviar);
    window.addEventListener('storage', storage);
    window.addEventListener(SAVE_STATE_EVENT, saved);
    window.addEventListener(CONCEPTS_SAVED_EVENT, schedule);
    return () => {
      request.current += 1;
      window.clearTimeout(timer);
      window.removeEventListener('focus', schedule);
      window.removeEventListener('online', schedule);
      window.removeEventListener('online', reenviar);
      window.removeEventListener('storage', storage);
      window.removeEventListener(SAVE_STATE_EVENT, saved);
      window.removeEventListener(CONCEPTS_SAVED_EVENT, schedule);
    };
  }, [userId, active, refresh]);
  return { state: (snapshot.key === context.current.key || (!active && snapshot.owner === userId)) ? snapshot.state : { status: 'loading' } as RemoteConceptState, refresh };
}

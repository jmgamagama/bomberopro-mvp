/**
 * Progreso de invitado (sin cuenta) → cuenta nueva.
 *
 * Sin cuenta, el progreso vive en este navegador bajo el propietario «demo»:
 *   - claves `mira_*` / `bomberopro:*` que terminan en `:demo` (fichas, racha, tema…; ver localOwner.ts),
 *   - `mira_demo_attempts_v2` y `mira_demo_memory_states_v2` (test y simulacro; ver db.ts).
 * Solo se copia a una cuenta si el invitado pulsó «Guardar mi progreso» / «Crear cuenta» en este
 * navegador (intención explícita): así nadie hereda el progreso de otra persona en un equipo compartido.
 * Nunca se sobrescribe un dato que la cuenta ya tenga. El original de invitado se conserva.
 */
import { DAILY_PENDING_KEY, DEMO_OWNER } from './localOwner';
import { SRS_STORAGE_KEY } from './recallSrs';

const INTENT_KEY = 'bomberopro:guest-signup-intent:v1';
const DONE_PREFIX = 'bomberopro:guest-migrated-to:v1:';
const PREFIXES = ['mira_', 'bomberopro:'];
const DEMO_MAP: Record<string, string> = {
  mira_demo_attempts_v2: 'mira_attempts_v1',
  mira_demo_memory_states_v2: 'mira_memory_states_v1',
};
/** Claves de servicio que no son progreso. */
const SKIP = [INTENT_KEY, 'bomberopro:funnel-log:v1', 'bomberopro:pending-attempts:', 'bomberopro:rejected-attempts:'];

function store(): Storage | null {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
}

// La marca compartida permite revocar desde otra pestaña. Solo quien la
// creó conoce el destino, en memoria y hasta que se cierre o recargue.
let requestId: string | null = null;
let destination = '';

export function markGuestSignupIntent(): void {
  destination = '';
  requestId = null;
  try {
    const id = crypto.randomUUID();
    store()?.setItem(INTENT_KEY, id);
    requestId = id;
  } catch { /* sin almacenamiento no se autoriza el traspaso */ }
}

export function hasGuestSignupIntent(): boolean {
  try { return requestId !== null && store()?.getItem(INTENT_KEY) === requestId; }
  catch { return false; }
}

/** Editar un destino ya elegido invalida la solicitud de esta pestaña.
 * No retirar la marca compartida, que puede pertenecer a otra pestaña. */
export function checkGuestTransferDestination(email: string): boolean {
  if (!hasGuestSignupIntent() || (destination && destination !== email.trim().toLowerCase())) {
    requestId = null;
    destination = '';
    return false;
  }
  return true;
}

export function setGuestTransferDestination(email: string): boolean {
  if (!checkGuestTransferDestination(email)) return false;
  destination = email.trim().toLowerCase();
  return true;
}

export function transferGuestProgressForSession(userId: string, email?: string, onFailure?: () => void): boolean {
  if (!hasGuestSignupIntent()) return false;
  if (!destination || destination !== email?.trim().toLowerCase()) {
    requestId = null;
    destination = '';
    return false;
  }
  // El evento de alta corresponde a la sesión coincidente, incluso si
  // la cuenta ya tenía todos los datos y no hubo claves que copiar.
  if (copyGuestProgress(userId) === null) {
    onFailure?.();
    return false;
  }
  return true;
}

/** Volver a estudiar sin cuenta revoca solo la solicitud, nunca los datos. */
export function cancelGuestSignupIntent(knownIntent: boolean): boolean {
  destination = '';
  requestId = null;
  try {
    const s = store();
    if (!s) return !knownIntent;
    if (s.getItem(INTENT_KEY) === null) return true;
    s.removeItem(INTENT_KEY);
    return s.getItem(INTENT_KEY) === null;
  } catch {
    return false;
  }
}

/** Claves de progreso de invitado presentes → clave destino para `userId`. */
export function guestKeyPlan(userId: string, s: Storage | null = store()): Array<[string, string]> {
  if (!s) return [];
  const out: Array<[string, string]> = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (!k || SKIP.some((p) => k.startsWith(p))) continue;
    if (DEMO_MAP[k]) out.push([k, `${DEMO_MAP[k]}:${userId}`]);
    else if (PREFIXES.some((p) => k.startsWith(p)) && k.endsWith(':demo')) out.push([k, `${k.slice(0, -':demo'.length)}:${userId}`]);
  }
  // Copiar la posición al final, solo si también se traslada su repaso.
  // Una cuenta con SRS propio no debe reanudar una tanda de otro historial.
  const pending = `${DAILY_PENDING_KEY}:${DEMO_OWNER}`;
  if (s.getItem(pending) !== null && s.getItem(`${SRS_STORAGE_KEY}:${DEMO_OWNER}`) !== null &&
      s.getItem(`${SRS_STORAGE_KEY}:${userId}`) === null) {
    out.push([pending, `${DAILY_PENDING_KEY}:${userId}`]);
  }
  return out;
}

/**
 * Copia el progreso de invitado a la cuenta si hubo intención de registrarse. Devuelve las claves
 * copiadas. Si falla, el invitado puede volver a solicitar la copia desde el acceso.
 */
export function migrateGuestProgress(userId: string): string[] {
  return copyGuestProgress(userId) ?? [];
}

// Una cuenta que ya tenía todas sus claves no necesita escrituras.
// Distinguir ese resultado válido ([]) de una copia interrumpida (null).
function copyGuestProgress(userId: string): string[] | null {
  const s = store();
  if (!s || !userId) return null;
  const copied = new Map<string, string>();
  try {
    if (!hasGuestSignupIntent()) return [];
    requestId = null;
    destination = '';
    // Consumir antes de escribir. Una falta de espacio no debe dejar la
    // solicitud disponible para la siguiente cuenta del dispositivo.
    s.removeItem(INTENT_KEY);
    for (const [from, to] of guestKeyPlan(userId, s)) {
      if (s.getItem(to) !== null) continue;
      const v = s.getItem(from);
      if (v === null) continue;
      s.setItem(to, v);
      copied.set(to, v);
    }
  } catch {
    // No dejar SRS sin posición ni borrar cambios posteriores de otra pestaña.
    for (const [key, value] of copied) {
      try {
        if (s.getItem(key) === value) s.removeItem(key);
      } catch { /* el almacenamiento ya no está disponible */ }
    }
    return null;
  }
  try { s.setItem(DONE_PREFIX + userId, new Date().toISOString()); } catch { /* marca informativa */ }
  return [...copied.keys()];
}

export interface GuestProgressSummary {
  /** Fichas de recuerdo con al menos un repaso sin cuenta (`mira_recall_srs_v1:demo`). */
  fichas: number;
  /** Respuestas de test y simulacro guardadas sin cuenta (`mira_demo_attempts_v2`). */
  respuestas: number;
}

/**
 * Cuánto progreso de invitado hay en este navegador (solo lectura, nada sale del dispositivo).
 * Cuenta lo que de verdad hay guardado: si una clave falta o está dañada, cuenta 0.
 */
export function guestProgressSummary(s: Storage | null = store()): GuestProgressSummary {
  const out: GuestProgressSummary = { fichas: 0, respuestas: 0 };
  if (!s) return out;
  try {
    const srs = JSON.parse(s.getItem('mira_recall_srs_v1:demo') ?? 'null');
    const decks = srs && typeof srs === 'object' && srs.d && typeof srs.d === 'object' ? Object.values(srs.d) : [];
    for (const deck of decks) if (deck && typeof deck === 'object') out.fichas += Object.keys(deck as object).length;
  } catch { /* dañado: 0 */ }
  try {
    const attempts = JSON.parse(s.getItem('mira_demo_attempts_v2') ?? 'null');
    if (Array.isArray(attempts)) out.respuestas = attempts.length;
  } catch { /* dañado: 0 */ }
  return out;
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** «12 fichas repasadas y 15 respuestas de test»: solo lo que de verdad hay guardado («» si no hay nada). */
export function describeGuestProgress({ fichas, respuestas }: GuestProgressSummary): string {
  const partes = [
    fichas > 0 ? plural(fichas, 'ficha repasada', 'fichas repasadas') : null,
    respuestas > 0 ? plural(respuestas, 'respuesta de test', 'respuestas de test') : null,
  ].filter(Boolean);
  return partes.join(' y ');
}

const PREFER_LOGIN_KEY = 'bomberopro:prefer-login:v1';
/** El alumno pidió la pantalla de acceso (salió de la demo o ya tuvo sesión): no se le manda a invitado. */
export function markPreferLogin(): void { store()?.setItem(PREFER_LOGIN_KEY, '1'); }
/** El alumno eligió seguir sin cuenta: la próxima vez vuelve directo a su progreso de invitado. */
export function clearPreferLogin(): void { store()?.removeItem(PREFER_LOGIN_KEY); }
export function prefersLogin(): boolean {
  const s = store();
  if (!s) return false;
  if (s.getItem(PREFER_LOGIN_KEY) === '1') return true;
  // Respuestas pendientes de una cuenta (sesión caducada): hay que volver a entrar, no ir a invitado.
  for (let i = 0; i < s.length; i++) if (s.key(i)?.startsWith('bomberopro:pending-attempts:v1:')) return true;
  return false;
}

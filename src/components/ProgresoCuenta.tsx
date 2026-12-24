/**
 * Resumen del progreso de la cuenta dentro del cuadro de inicio (feedback de Roberto, 18/11/2026):
 * los 5 estados de los conceptos arriba y a la vista, sin barras. Antes vivía en un segundo cuadro
 * «Tu progreso» al final del inicio (RemoteDashboard).
 */
import type { RemoteConceptState } from '../lib/useRemoteConceptProgress';
import type { ExamCoverage } from '../lib/conceptEngine';
import { STATE_LABELS } from '../lib/conceptStateLabels';
import Skeleton from './Skeleton';

const ORDEN = ['por_aprender', 'aprendiendo', 'debil', 'dominado', 'consolidado'] as const;
const miles = (n: number) => new Intl.NumberFormat('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions).format(n);
const decimal = (n: number) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);

/** Datos utilizables del indicador; si el servidor no los manda (o vienen mal), no se muestra nada. */
function examenValido(e: ExamCoverage | null | undefined): e is ExamCoverage {
  return !!e && [e.total, e.cubierto, e.disponible].every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0) && e.total > 0;
}

/**
 * «Examen cubierto» (migración 66): un único número que traduce el estudio a lo que importa,
 * las preguntas del examen. Es orientativo (pesos de cinco exámenes) y no es una nota.
 */
export function ExamenCubierto({ examen }: { examen: ExamCoverage }) {
  // Los pesos suman 50,1 y no 50 justo: se escala todo al total que se muestra, para que nunca
  // aparezca «50,1 de 50» (revisión del 24/12/2026).
  const total = Math.round(examen.total);
  const escala = total / examen.total;
  const cubierto = Math.min(examen.cubierto * escala, total);
  const disponible = Math.min(examen.disponible * escala, total);
  const pct = (n: number) => Math.min(100, Math.max(0, (n / total) * 100));
  return (
    <div id="examen-cubierto" className="mt-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5">
      <p className="text-xs font-semibold text-slate-700">Examen cubierto</p>
      <p className="mt-0.5 text-slate-900">
        <strong className="text-2xl font-black tabular-nums" data-cubierto>{decimal(cubierto)}</strong>
        <span className="text-sm"> de {total} preguntas</span>
      </p>
      <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        <div className="absolute inset-y-0 left-0 bg-slate-300" style={{ width: `${pct(disponible)}%` }} />
        <div className="absolute inset-y-0 left-0 bg-[#C2410C]" style={{ width: `${pct(cubierto)}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-slate-700">
        Lo que ya sabes, según lo que suele caer de cada tema. Con el temario disponible hoy puedes llegar a{' '}
        <strong className="text-slate-900" data-disponible>{decimal(disponible)}</strong>.
        Es orientativo: sale de cinco exámenes anteriores, no es una nota.
      </p>
    </div>
  );
}

export default function ProgresoCuenta({ state, onRetry }: { state: RemoteConceptState; onRetry?: () => void }) {
  if (state.status === 'loading') return <Skeleton label="Cargando el progreso de tu cuenta…" className="mt-2" />;
  if (state.status === 'error') {
    return (
      <div className="mt-2">
        <p role="alert" className="text-sm text-red-700">No se ha podido cargar tu progreso. Comprueba la conexión y vuelve a intentarlo.</p>
        <button type="button" onClick={onRetry} className="mt-2 min-h-11 rounded-xl bg-indigo-600 px-4 font-semibold text-white">Reintentar</button>
      </div>
    );
  }
  const p = state.data;
  if (!p || p.total === 0) return <p className="mt-2 text-sm text-slate-600">Todavía no hay conceptos disponibles para estudiar. Puedes practicar por temas.</p>;
  return (
    <div id="progreso-cuenta">
      {examenValido(p.examen) && <ExamenCubierto examen={p.examen} />}
      <dl className="mt-2 grid grid-cols-2 gap-2 min-[400px]:grid-cols-3 sm:grid-cols-5" id="progreso-estados">
        {ORDEN.map((name) => (
          <div key={name} className="rounded-xl bg-slate-50 px-2.5 py-2" data-estado={name}>
            <dt className="flex items-center gap-1.5 text-xs text-slate-700">
              <span className={`h-2 w-2 shrink-0 rounded-full ${STATE_LABELS[name].color}`} aria-hidden="true" />
              {STATE_LABELS[name].label}
            </dt>
            <dd className="mt-0.5 text-xl font-bold tabular-nums text-slate-900">{miles(p[name])}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700" id="progreso-cuenta-resumen">
        <span><strong className="text-slate-900">{miles(p.total)}</strong> conceptos disponibles</span>
        <span>Repasos pendientes: <strong className="text-slate-900">{p.vencidos}</strong></span>
        <span>Recuerdo estimado: <strong className="text-slate-900">{p.dominio_ponderado == null ? 'Sin datos' : `${Math.round(p.dominio_ponderado * 100)}%`}</strong></span>
      </p>
    </div>
  );
}

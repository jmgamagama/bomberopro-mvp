/**
 * Esquema de un tema a partir de sus conceptos (migración 70): una línea por concepto y el dato clave en negrita.
 * - Leer: al tocar una línea se abre la respuesta completa, el matiz, la trampa y la cita de la fuente.
 * - Memorizar: las negritas se tapan; el alumno intenta recordar, destapa y dice si lo sabía. Esa respuesta entra
 *   en sus repasos con el mismo motor que «Estudiar» (record_concept_event, kind «recuerdo»), pero solo si cuenta:
 *   el servidor dice en cuenta_si / cuenta_no si toca. Repasar de más es práctica libre y no mueve ninguna fecha.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, Check, ChevronDown, ChevronRight, Star, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { flushConceptEvents, recordConceptEvent, type VisibleState } from '../lib/conceptEngine';
import { CONCEPTS_SAVED_EVENT } from '../lib/useRemoteConceptProgress';
import Skeleton from './Skeleton';
import { DOCUMENTOS } from './ConceptOutline';
import { Distinguir, Entender, Secuencias, type PlantillaBloque } from './PlantillaBloque';

export interface LineaEsquema {
  id: string; linea: string; imprescindible: boolean; respuesta: string; desarrollo: string | null; trampa: string | null;
  cita: string | null; fuente: string | null; pagina: number | null; estado: VisibleState;
  cuenta_si: boolean; cuenta_no: boolean;
}
export interface BloqueEsquema extends PlantillaBloque { documento: string; bloque: string; lineas: LineaEsquema[] }
type Filtro = 'imprescindible' | 'todo' | 'fallos';
type Marca = 'si' | 'no';

/** A partir de aquí se aconseja parar: cada «Lo sabía» trae mañana su comprobación en «Estudiar». */
export const TANDA = 25;

/** Dos documentos pueden tener un bloque con el mismo nombre. */
const claveBloque = (b: BloqueEsquema) => `${b.documento}|${b.bloque}`;

/** Parte «a **b** c» en trozos; los impares son la negrita. */
export const trozos = (linea: string) => linea.split('**');

const plano = (t: string) => t.toLowerCase().replace(/\*\*/g, '').replace(/[\s.]+$/, '');
/** «Cada 2 años.» no se repite debajo de una línea que ya lo dice. */
export const respuestaAporta = (l: Pick<LineaEsquema, 'linea' | 'respuesta'>) => !plano(l.linea).includes(plano(l.respuesta));
/** Quita comillas y viñetas sueltas del recorte literal; el texto no cambia. */
const limpiarCita = (c: string) => c.replace(/^[«\s•●-]+|[»\s]+$/g, '');

/** Un fallo de esta visita cuenta como fallo; un acierto de esta visita lo quita de la lista al volver a filtrar. */
const esFallo = (l: LineaEsquema, marca?: Marca) => (marca ? marca === 'no' : l.estado === 'debil');

function Texto({ linea, tapada }: { linea: string; tapada: boolean }) {
  return (
    <>
      {trozos(linea).map((t, i) => i % 2 === 0 ? t : tapada
        ? <span key={i} className="mx-0.5 inline-block w-16 rounded border-b-2 border-indigo-600 bg-indigo-50 align-bottom"><span className="sr-only">dato tapado</span>&nbsp;</span>
        : <strong key={i} className="font-bold text-slate-900">{t}</strong>)}
    </>
  );
}

function Detalle({ l }: { l: LineaEsquema }) {
  return (
    <div className="mt-2 space-y-2 text-sm text-slate-700">
      {respuestaAporta(l) && <p>{l.respuesta}</p>}
      {l.desarrollo && <p>{l.desarrollo}</p>}
      {l.trampa && (
        <p className="flex gap-2 rounded-lg border border-orange-300 bg-orange-50 p-2 text-slate-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" aria-hidden="true" />
          <span><strong>No te confundas.</strong> {l.trampa}</span>
        </p>
      )}
      {l.cita && <blockquote className="border-l-2 border-slate-300 pl-3 text-slate-600">«{limpiarCita(l.cita)}»</blockquote>}
      {l.fuente && <p className="text-xs text-slate-500">{l.fuente}{l.pagina ? `, pág. ${l.pagina}` : ''}</p>}
    </div>
  );
}

export default function EsquemaTema({ tema, nombre, userId, onVolver }: { tema: number; nombre: string; userId: string; onVolver: () => void }) {
  const [bloques, setBloques] = useState<BloqueEsquema[] | null>(null);
  const [error, setError] = useState(false);
  const [memorizar, setMemorizar] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>('imprescindible');
  const [plegados, setPlegados] = useState<Record<string, boolean>>({});
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({});
  const [marcas, setMarcas] = useState<Record<string, Marca>>({});
  const [enFallos, setEnFallos] = useState<Set<string>>(new Set());
  const [aviso, setAviso] = useState<string | null>(null);

  const guardadas = useRef(false);
  const montada = useRef(true);
  const avisarInicio = () => window.dispatchEvent(new Event(CONCEPTS_SAVED_EVENT));
  useEffect(() => {
    montada.current = true;
    return () => { montada.current = false; if (guardadas.current) avisarInicio(); };
  }, []);

  useEffect(() => {
    let vivo = true;
    setBloques(null); setError(false); setMarcas({}); setAbiertas({}); setAviso(null);
    if (!supabase) { setError(true); return; }
    const cliente = supabase;
    // Primero se envían las respuestas que quedaron sin conexión: así el estado que llega ya las incluye.
    flushConceptEvents(userId).catch(() => 0).then(() => cliente.rpc('get_concept_esquema', { p_tema: tema }))
      .then(({ data, error: e }) => {
        if (!vivo) return;
        if (e || !Array.isArray(data)) setError(true);
        else {
          setBloques(data as BloqueEsquema[]);
          // Empieza con el primer bloque abierto: la lista de bloques es el índice del tema.
          setPlegados(Object.fromEntries((data as BloqueEsquema[]).slice(1).map((b) => [claveBloque(b), true])));
        }
      })
      .catch(() => { if (vivo) setError(true); });
    return () => { vivo = false; };
  }, [tema, userId]);

  const visibles = useMemo(() => (bloques ?? []).map((b) => ({
    ...b, lineas: b.lineas.filter((l) => filtro === 'todo' || (filtro === 'imprescindible' ? l.imprescindible : enFallos.has(l.id))),
  })).filter((b) => b.lineas.length > 0), [bloques, filtro, enFallos]);

  const todas = (bloques ?? []).flatMap((b) => b.lineas);
  const cuantas: Record<Filtro, number> = {
    imprescindible: todas.filter((l) => l.imprescindible).length, todo: todas.length,
    fallos: todas.filter((l) => esFallo(l, marcas[l.id])).length,
  };

  const elegirFiltro = (f: Filtro) => {
    // La lista de fallos se fija al entrar: una línea no desaparece justo al marcar «Lo sabía».
    if (f === 'fallos') setEnFallos(new Set(todas.filter((l) => esFallo(l, marcas[l.id])).map((l) => l.id)));
    setFiltro(f);
  };
  const cambiarModo = (m: boolean) => { setMemorizar(m); setAbiertas({}); };

  const marcar = async (l: LineaEsquema, m: Marca) => {
    const id = l.id;
    if (marcas[id]) return; // una sola evidencia por línea y visita: repetirla inflaría el repaso
    setMarcas((p) => ({ ...p, [id]: m }));
    if (!(m === 'si' ? l.cuenta_si : l.cuenta_no)) return; // práctica libre
    const r = await recordConceptEvent(userId, { p_concept_id: id, p_kind: 'recuerdo', p_self_grade: m }).catch(() => null);
    if (r?.saved) { guardadas.current = true; if (!montada.current) avisarInicio(); }
    if (!montada.current) return;
    if (!r || (!r.saved && (r.storageUnavailable || (r.rejected > 0 && r.pending === r.rejected)))) setAviso('No se ha podido guardar tu respuesta. Comprueba la conexión.');
    else if (r.limitNotice) setAviso(r.limitNotice);
    else setAviso(r.saved ? null : 'Sin conexión: tus respuestas se guardarán al recuperarla.');
  };

  const opcion = (activo: boolean) => 'min-h-11 rounded-lg border px-2 text-sm font-semibold ' +
    (activo ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-slate-200 bg-white text-slate-700');
  const respondidas = Object.keys(marcas).length;
  const sabidas = Object.values(marcas).filter((m) => m === 'si').length;

  return (
    <div className="min-h-screen bg-fondo p-4">
      <div className="mx-auto max-w-2xl">
        <button type="button" onClick={onVolver} className="mb-3 flex min-h-11 items-center gap-2 text-slate-600">
          <ArrowLeft size={20} aria-hidden="true" /> Temas
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Esquema del tema {tema}</h1>
        <p className="mb-4 text-slate-600">{nombre}</p>

        {error && <p role="alert" className="text-sm text-slate-700">No se ha podido cargar el esquema. Comprueba la conexión y vuelve a entrar.</p>}
        {!error && !bloques && <Skeleton label="Cargando esquema…" block={false} lines={6} />}
        {bloques?.length === 0 && <p className="text-sm text-slate-700">Este tema todavía no tiene esquema.</p>}

        {bloques && bloques.length > 0 && (
          <>
            <div role="radiogroup" aria-label="Modo" className="mb-2 grid grid-cols-2 gap-2">
              <button type="button" role="radio" aria-checked={!memorizar} onClick={() => cambiarModo(false)} className={opcion(!memorizar)}>Leer</button>
              <button type="button" role="radio" aria-checked={memorizar} onClick={() => cambiarModo(true)} className={opcion(memorizar)}>Memorizar</button>
            </div>
            <div role="radiogroup" aria-label="Qué líneas ver" className="mb-3 grid grid-cols-3 gap-2">
              {([['imprescindible', 'Imprescindible'], ['todo', 'Todo'], ['fallos', 'Mis fallos']] as const).map(([f, t]) => (
                <button key={f} type="button" role="radio" aria-checked={filtro === f} onClick={() => elegirFiltro(f)} className={opcion(filtro === f)}>
                  {t}<span className="block text-xs font-normal text-slate-600">{cuantas[f]}</span>
                </button>
              ))}
            </div>
            <p className="mb-3 text-sm text-slate-600" aria-live="polite">
              {memorizar
                ? respondidas >= TANDA ? `Llevas ${respondidas}: sabías ${sabidas}. Buen momento para parar: mañana comprobarás en «Estudiar» lo que has marcado.`
                : respondidas > 0 ? `Llevas ${respondidas}: sabías ${sabidas}. Lo que falles volverá en tus repasos.` : 'Recuerda el dato tapado, toca la línea y di si lo sabías.'
                : 'Toca una línea para ver la explicación y la fuente.'}
            </p>
            {aviso && <p role="status" className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-slate-900">{aviso}</p>}
            {visibles.length === 0 && <p className="text-sm text-slate-700">No tienes fallos en este tema.</p>}

            {visibles.map((b, i) => {
              const abierto = filtro === 'fallos' || !plegados[claveBloque(b)];
              return (
                <section key={claveBloque(b)} aria-label={b.bloque} className="mb-2">
                  {b.documento !== visibles[i - 1]?.documento && (
                    <h2 className="mb-2 mt-4 text-sm font-semibold text-slate-600">{DOCUMENTOS[b.documento] ?? b.documento}</h2>
                  )}
                  <div className="rounded-lg border border-slate-200 bg-white">
                    <h3>
                      <button type="button" aria-expanded={abierto} onClick={() => setPlegados((p) => ({ ...p, [claveBloque(b)]: !p[claveBloque(b)] }))}
                        className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-base font-bold text-slate-900">
                        <span className="flex items-center gap-1.5">
                          {abierto ? <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" /> : <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />}{b.bloque}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">{b.lineas.length}</span>
                      </button>
                    </h3>
                    {abierto && !memorizar && filtro !== 'fallos' && <Entender b={b} />}
                    {abierto && (
                      <ul className="divide-y divide-slate-100 border-t border-slate-100">
                        {b.lineas.map((l) => {
                          const abierta = !!abiertas[l.id];
                          const marca = marcas[l.id];
                          return (
                            <li key={l.id} className="px-3 py-2">
                              <button type="button" aria-expanded={abierta} onClick={() => setAbiertas((p) => ({ ...p, [l.id]: !p[l.id] }))}
                                className="flex min-h-11 w-full items-center gap-2 text-left text-base leading-relaxed text-slate-700">
                                <span className="flex-1"><Texto linea={l.linea} tapada={memorizar && !abierta} /></span>
                                {filtro === 'todo' && l.imprescindible && <Star className="h-4 w-4 shrink-0 text-orange-700" aria-label="Imprescindible" />}
                                {marca && (marca === 'si'
                                  ? <Check className="h-5 w-5 shrink-0 text-emerald-700" aria-label="Lo sabías" />
                                  : <X className="h-5 w-5 shrink-0 text-rose-800" aria-label="No lo sabías" />)}
                              </button>
                              {abierta && memorizar && !marca && (
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                  <button type="button" onClick={() => void marcar(l, 'no')} className="min-h-11 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800">No lo sabía</button>
                                  <button type="button" onClick={() => void marcar(l, 'si')} className="min-h-11 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800">Lo sabía</button>
                                </div>
                              )}
                              {abierta && marca && !(marca === 'si' ? l.cuenta_si : l.cuenta_no) && (
                                <p className="mt-1 text-xs text-slate-600">Ya está en tus repasos: esta práctica no cambia la fecha.</p>
                              )}
                              {abierta && (!memorizar || marca) && <Detalle l={l} />}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {/* Las tablas llevan las respuestas: no se enseñan mientras se memoriza. */}
                    {abierto && !memorizar && filtro !== 'fallos' && <Distinguir tablas={b.tablas ?? []} />}
                    {abierto && filtro !== 'fallos' && <Secuencias secuencias={b.secuencias ?? []} practicar={memorizar} />}
                  </div>
                </section>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}

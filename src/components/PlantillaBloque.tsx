/**
 * Plantilla común de un bloque del esquema (migración 71), igual en todos los temas:
 * Entender (idea, cómo se conecta, dónde se falla), No confundas (tablas) y Ordena los pasos (secuencias).
 * Ordenar es práctica libre: el repaso se programa solo con la línea del concepto, para no contar dos veces lo mismo.
 */
import { useState } from 'react';

export interface TablaBloque { titulo: string; cab: string[]; filas: string[][] }
export interface SecuenciaBloque { titulo: string; pasos: string[] }
export interface PlantillaBloque {
  idea?: string | null; conecta?: string | null; fallo?: string | null; tablas?: TablaBloque[]; secuencias?: SecuenciaBloque[];
}

const TITULO = 'text-sm font-bold text-slate-900';

export function Entender({ b }: { b: PlantillaBloque }) {
  if (!b.idea) return null;
  return (
    <div className="space-y-2 border-t border-slate-100 bg-slate-50 px-3 py-3 text-sm leading-relaxed text-slate-700">
      <p className="text-base text-slate-900">{b.idea}</p>
      {b.conecta && <p><strong className="text-slate-900">Cómo se conecta.</strong> {b.conecta}</p>}
      {b.fallo && <p><strong className="text-slate-900">Dónde se falla.</strong> {b.fallo}</p>}
    </div>
  );
}

export function Distinguir({ tablas }: { tablas: TablaBloque[] }) {
  return (
    <>
      {tablas.map((t) => (
        <div key={t.titulo} className="border-t border-slate-100 px-3 py-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <caption className={`${TITULO} mb-2 text-left`}>No confundas: {t.titulo}</caption>
              <thead>
                <tr>{t.cab.map((c, i) => c
                  ? <th key={i} scope="col" className="border-b border-slate-300 py-1.5 pr-3 font-semibold text-slate-900">{c}</th>
                  : <td key={i} className="border-b border-slate-300" />)}</tr>
              </thead>
              <tbody>
                {t.filas.map((f, i) => (
                  <tr key={i} className="border-b border-slate-100 align-top last:border-0">
                    {f.map((c, j) => <td key={j} className="py-1.5 pr-3">{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </>
  );
}

/** Mezcla al azar en la que ningún paso queda justo detrás del que le precede: el orden no se lee de los botones. */
export function desordenar(pasos: string[], azar: () => number = Math.random): string[] {
  const seguidos = (o: string[]) => o.filter((p, i) => i > 0 && pasos.indexOf(p) === pasos.indexOf(o[i - 1]) + 1).length;
  let mejor = [...pasos].reverse(); // sirve siempre: en orden inverso no hay dos seguidos
  for (let n = 0; n < 40; n++) {
    const o = [...pasos];
    for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(azar() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; }
    if (seguidos(o) === 0) { mejor = o; break; }
  }
  return mejor;
}

function Ordenar({ s }: { s: SecuenciaBloque }) {
  const [opciones, setOpciones] = useState(() => desordenar(s.pasos));
  const [hechos, setHechos] = useState(0);
  const [fallos, setFallos] = useState(0);
  const [mal, setMal] = useState<string | null>(null);
  const acabado = hechos === s.pasos.length;
  const elegir = (p: string) => {
    if (p === s.pasos[hechos]) { setHechos(hechos + 1); setMal(null); } else { setFallos(fallos + 1); setMal(p); }
  };
  return (
    <>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-800">
        {s.pasos.slice(0, hechos).map((p) => <li key={p}>{p}</li>)}
      </ol>
      {!acabado && (
        <div className="mt-2 flex flex-wrap gap-2">
          {opciones.filter((p) => !s.pasos.slice(0, hechos).includes(p)).map((p) => (
            <button key={p} type="button" onClick={() => elegir(p)}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-left text-sm font-semibold text-slate-800">{p}</button>
          ))}
        </div>
      )}
      <p role="status" className="mt-2 text-sm text-slate-600">
        {acabado ? (fallos === 0 ? 'Bien: todo en orden y sin fallos.' : `Completado con ${fallos} ${fallos === 1 ? 'fallo' : 'fallos'}.`)
          : mal ? `«${mal}» no va ahora. Prueba con otro.` : hechos === 0 ? 'Toca los pasos en orden.' : ''}
      </p>
      {acabado && (
        <button type="button" onClick={() => { setOpciones(desordenar(s.pasos)); setHechos(0); setFallos(0); setMal(null); }} className="min-h-11 text-sm font-semibold text-indigo-700 underline">Repetir</button>
      )}
    </>
  );
}

export function Secuencias({ secuencias, practicar }: { secuencias: SecuenciaBloque[]; practicar: boolean }) {
  return (
    <>
      {secuencias.map((s) => (
        <div key={s.titulo} role="group" aria-label={s.titulo} className="border-t border-slate-100 px-3 py-3">
          <h4 className={`${TITULO} mb-2`}>{practicar ? 'Ordena los pasos' : 'En orden'}: {s.titulo}</h4>
          {practicar ? <Ordenar s={s} /> : (
            <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700">{s.pasos.map((p) => <li key={p}>{p}</li>)}</ol>
          )}
        </div>
      ))}
    </>
  );
}

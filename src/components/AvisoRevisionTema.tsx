import { AlertTriangle } from 'lucide-react';
import { avisoRevisionTema } from '../data/avisosRevisionTema';

/** Aviso visible de «pendiente de revisión» de un tema (src/data/avisosRevisionTema.ts). No pinta nada si no hay. */
export default function AvisoRevisionTema({ tema, className = '' }: { tema: number | undefined; className?: string }) {
  const texto = avisoRevisionTema(tema);
  if (!texto) return null;
  return (
    <p
      role="note"
      aria-label={`Aviso de revisión del tema ${tema}`}
      data-testid="aviso-revision-tema"
      className={`flex items-start gap-2 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm leading-relaxed text-slate-800 break-words ${className}`}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C]" aria-hidden="true" />
      <span>{texto}</span>
    </p>
  );
}

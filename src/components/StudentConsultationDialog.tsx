/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Diálogo de consulta al equipo. Va en su propio chunk (rendimiento-2, 01/11/2026): el inicio solo pinta el botón o
// la tarjeta (StudentConsultationModal.tsx) y el diálogo se descarga al abrirlo por primera vez.

import React, { useState, useEffect, useRef } from 'react';
import { LifeBuoy, Mail, X, BookOpen, HelpCircle, RotateCcw, Activity, ArrowRight, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const CONSULTATION_REASONS = [
  'Temario y estudio',
  'Tests y simulacros',
  'Tarjetas y repasos',
  'Pruebas físicas y psicotécnicos',
] as const;

export type ConsultationReason = (typeof CONSULTATION_REASONS)[number];

const REASON_DETAILS: Record<ConsultationReason, { icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>; description: string }> = {
  'Temario y estudio': {
    icon: BookOpen,
    description: 'Dudas sobre normativa, artículos, teoría o aclaración conceptual.',
  },
  'Tests y simulacros': {
    icon: HelpCircle,
    description: 'Preguntas ambiguas, opciones de respuesta, ritmo o resultados de simulacros.',
  },
  'Tarjetas y repasos': {
    icon: RotateCcw,
    description: 'Curva de olvido, frecuencia de repaso espaciado o intervalos de memoria.',
  },
  'Pruebas físicas y psicotécnicos': {
    icon: Activity,
    description: 'Estrategia de preparación física, baremos o ejercicios psicotécnicos.',
  },
};

const CONSULTATION_EMAIL = 'ahoraopositando@gmail.com';

interface StudentConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultReason?: ConsultationReason;
  context?: string;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

export function StudentConsultationModal({
  isOpen,
  onClose,
  defaultReason = 'Temario y estudio',
  context,
  triggerRef,
}: StudentConsultationModalProps) {
  const [selectedReason, setSelectedReason] = useState<ConsultationReason>(defaultReason);
  const [userNote, setUserNote] = useState('');
  // Con sesión, la consulta se envía desde la app; sin ella (demo), por correo como siempre.
  const [conSesion, setConSesion] = useState(false);
  const [envio, setEnvio] = useState<'editando' | 'enviando' | 'recibida' | 'error' | 'limite'>('editando');

  useEffect(() => {
    if (!isOpen || !supabase) return;
    let vigente = true;
    supabase.auth.getSession().then(
      ({ data }) => { if (vigente) setConSesion(Boolean(data.session)); },
      () => { if (vigente) setConSesion(false); },
    );
    return () => { vigente = false; };
  }, [isOpen]);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  // Sync default reason when prop changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedReason(defaultReason);
      setUserNote('');
      setEnvio('editando');
    }
  }, [isOpen, defaultReason]);

  // Accessibility: Focus management on open and return focus on close
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      // Focus close button immediately upon opening
      closeButtonRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef?.current?.focus();
    }
  }, [isOpen, triggerRef]);

  // Accessibility: Handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Build contextual subject & mailto link
  const contextualSubject = `[BomberoPro] Consulta: ${selectedReason}${context ? ` (${context})` : ''}`;
  const mailBody = userNote.trim()
    ? `Hola equipo de BomberoPro,\n\nTengo la siguiente consulta sobre ${selectedReason}:\n\n${userNote.trim()}\n\n---\nContexto: ${context || 'General'}\nPlataforma: BomberoPro`
    : `Hola equipo de BomberoPro,\n\nTengo una consulta sobre ${selectedReason}:\n\n[Escribe aquí tu duda]\n\n---\nContexto: ${context || 'General'}\nPlataforma: BomberoPro`;

  const mailtoUrl = `mailto:${CONSULTATION_EMAIL}?subject=${encodeURIComponent(contextualSubject)}&body=${encodeURIComponent(mailBody)}`;

  const enviar = async () => {
    if (envio === 'enviando' || userNote.trim().length < 5) return;
    setEnvio('enviando');
    try {
      const { data, error } = await supabase!.rpc('enviar_consulta', {
        p_motivo: selectedReason, p_mensaje: userNote.trim(), p_contexto: context ?? null,
      });
      if (!error && (data as { status?: string } | null)?.status === 'received') setEnvio('recibida');
      else setEnvio(error?.message === 'rate_limited' ? 'limite' : 'error');
    } catch {
      setEnvio('error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consultation-dialog-title"
        aria-describedby="consultation-dialog-description"
        className="relative w-full max-w-xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 sm:p-6 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-xs">
              <LifeBuoy className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 break-words">
              <h3 id="consultation-dialog-title" className="text-lg font-bold text-slate-900">
                Consulta pedagógica y de estudio
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Atención directa para opositores de BomberoPro
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar diálogo de consulta"
            className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          {/* Explanation note */}
          <div
            id="consultation-dialog-description"
            className="p-4 bg-indigo-50/80 border border-indigo-100 rounded-xl text-xs text-indigo-900 leading-relaxed"
          >
            <p className="font-semibold text-indigo-950 mb-1 flex items-center gap-1.5">
              <span>El equipo revisará tu consulta de forma personalizada</span>
            </p>
            <p className="text-indigo-800/90">
              {conSesion ? (
                'Escribe tu duda y pulsa «Enviar consulta». Se guarda en tu cuenta y te respondemos al correo con el que entras.'
              ) : (
                <>
                  Selecciona el motivo de tu duda. Al pulsar en el enlace se preparará un correo a{' '}
                  <strong className="font-semibold text-indigo-950">{CONSULTATION_EMAIL}</strong> con el asunto contextual listo. No se envía nada automáticamente ni se registran datos en la base de datos.
                </>
              )}
            </p>
          </div>

          {/* Reason Selection */}
          <div className="space-y-2.5">
            <label id="consultation-reasons-label" className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Motivo de la consulta
            </label>
            <div
              role="radiogroup"
              aria-labelledby="consultation-reasons-label"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            >
              {CONSULTATION_REASONS.map((reason) => {
                const isSelected = selectedReason === reason;
                const { icon: ReasonIcon, description } = REASON_DETAILS[reason];
                return (
                  <label
                    key={reason}
                    className={`flex items-start gap-3 p-3 rounded-xl border text-left cursor-pointer transition ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="consultation-reason"
                      value={reason}
                      checked={isSelected}
                      onChange={() => setSelectedReason(reason)}
                      className="sr-only"
                    />
                    <div
                      className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                        isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                      aria-hidden="true"
                    >
                      <ReasonIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">{reason}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-1" aria-hidden="true" />}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{description}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Optional Message Field */}
          <div className="space-y-1.5">
            <label htmlFor="consultation-note-input" className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>{conSesion ? 'Tu duda' : 'Detalle de tu duda (opcional)'}</span>
              <span className="text-[11px] text-slate-500 font-normal">{conSesion ? 'Mínimo 5 caracteres' : 'Se incluirá en el borrador'}</span>
            </label>
            <textarea
              id="consultation-note-input"
              rows={3}
              value={userNote}
              onChange={(e) => setUserNote(e.target.value)}
              maxLength={2000}
              placeholder={conSesion ? 'Escribe tu duda...' : 'Escribe brevemente tu duda si deseas que aparezca prellenada en el correo...'}
              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-hidden resize-none bg-slate-50/50 placeholder:text-slate-500 text-slate-800"
            />
          </div>

          {/* Contextual subject preview */}
          {!conSesion && <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-600 space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-500">Destinatario:</span>
              <span className="font-mono text-slate-800">{CONSULTATION_EMAIL}</span>
            </div>
            <div className="flex items-start gap-1.5">
              <span className="font-semibold text-slate-500 shrink-0">Asunto previsto:</span>
              <span className="font-mono text-slate-700 break-all">{contextualSubject}</span>
            </div>
          </div>}

          {envio === 'recibida' && (
            <p role="status" className="p-3 rounded-xl border border-emerald-300 bg-emerald-50 text-sm text-emerald-900">
              Recibida. Te responderemos al correo de tu cuenta.
            </p>
          )}
          {(envio === 'error' || envio === 'limite') && (
            <p role="alert" className="p-3 rounded-xl border border-rose-300 bg-rose-50 text-sm text-rose-900">
              {envio === 'limite' ? 'Has llegado al máximo de consultas de hoy. ' : 'No se ha podido enviar. Tu texto sigue aquí. '}
              <a href={mailtoUrl} className="font-semibold underline">Enviarla por correo</a>
            </p>
          )}

        </div>

        {/* Footer actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/70 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/50 rounded-xl transition cursor-pointer"
          >
            {envio === 'recibida' ? 'Cerrar' : 'Cancelar'}
          </button>
          {conSesion ? envio !== 'recibida' && (
            <button
              type="button"
              onClick={enviar}
              disabled={envio === 'enviando' || userNote.trim().length < 5}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
            >
              {envio === 'enviando' ? 'Enviando…' : 'Enviar consulta'}
            </button>
          ) : <a
            href={mailtoUrl}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition cursor-pointer"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Abrir correo con asunto preparado</span>
            <ArrowRight className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
          </a>}
        </div>
      </div>
    </div>
  );
}

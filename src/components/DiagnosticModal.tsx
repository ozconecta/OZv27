import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import {
  DiagnosticObjective,
  DiagnosticTiming,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../data/ozData';

interface DiagnosticModalProps {
  isOpen: boolean;
  objective: DiagnosticObjective;
  timing: DiagnosticTiming;
  onChangeObjective: (obj: DiagnosticObjective) => void;
  onChangeTiming: (timing: DiagnosticTiming) => void;
  onClose: () => void;
}

const OBJECTIVES: DiagnosticObjective[] = [
  'Assinar um SaaS',
  'Site + Sistema Sob Medida',
  'VPS cPanel Gerenciada',
  'Landing Page + SEO/GEO',
];

const TIMINGS: DiagnosticTiming[] = ['Imediato', 'Próximos 30 dias', 'Planejamento'];

const RECOMMENDATION_MAP: Record<
  DiagnosticObjective,
  { stack: string; estimate: string; nextStep: string }
> = {
  'Assinar um SaaS': {
    stack: 'GestorPlus · OZGESTOR · Broox · OzMart',
    estimate: 'Ativação em 24h a 48h com onboarding assistido',
    nextStep: 'Demonstração do módulo ideal + liberação de ambiente',
  },
  'Site + Sistema Sob Medida': {
    stack: 'React · TypeScript · Node/Express · Docker · Postgres',
    estimate: 'MVP funcional entre 3 e 6 semanas conforme regras de negócio',
    nextStep: 'Reunião de mapeamento funcional e matriz de escopo',
  },
  'VPS cPanel Gerenciada': {
    stack: 'AlmaLinux · WHM/cPanel · NVMe RAID-10 · AutoSSL',
    estimate: 'Provisionamento e migração assistida em até 24h',
    nextStep: 'Dimensionamento de vCPU/RAM e agenda de migração sem downtime',
  },
  'Landing Page + SEO/GEO': {
    stack: 'React / WordPress Otimizado · Schema JSON-LD · OZGESTOR CRM',
    estimate: 'Publicação entre 5 e 10 dias úteis com rastreamento ativo',
    nextStep: 'Definição das palavras-chave locais, rota /l/* e integração CRM',
  },
};

export const DiagnosticModal: React.FC<DiagnosticModalProps> = ({
  isOpen,
  objective,
  timing,
  onChangeObjective,
  onChangeTiming,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const recommendation = RECOMMENDATION_MAP[objective];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Informe seu nome completo para registrarmos o diagnóstico.');
      return;
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailValid) {
      setError('Informe um endereço de e-mail corporativo válido.');
      return;
    }
    const phoneDigits = whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setError('Informe um número de WhatsApp com DDD válido.');
      return;
    }

    setError(null);
    setSubmitted(true);

    void fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'diagnostico',
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        objective,
        timing,
        notes: notes.trim(),
        pageSlug: typeof window !== 'undefined' ? window.location.pathname : '/',
      }),
    }).catch(() => {});
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError(null);
    onClose();
  };

  const whatsappSummaryHref = buildWhatsAppUrl(
    `Olá OZ Digital! Realizei o diagnóstico no site:\n- Nome: ${name || 'Não informado'}\n- Empresa: ${company || 'Não informada'}\n- Objetivo: ${objective}\n- Momento: ${timing}\n- E-mail: ${email || '-'}\n- Observações: ${notes || 'Sem observações adicionais'}`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="diagnostic-modal-title"
    >
      <div className="bg-[#18181B] text-[#F8FAFC] border border-[#27272A] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#27272A] sticky top-0 bg-[#18181B] z-10">
          <div>
            <div className="font-mono text-xs text-[#F97316]">DIAGNÓSTICO TÉCNICO B2B</div>
            <h2 id="diagnostic-modal-title" className="font-display font-bold text-xl text-white mt-0.5">
              Simulador de Escopo &amp; Arquitetura
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Fechar modal de diagnóstico"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#27272A] bg-[#09090B] text-zinc-300 hover:text-white hover:border-[#F97316] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {submitted ? (
            <div className="space-y-6">
              <div className="bg-[#09090B] border border-[#F97316]/60 rounded-lg p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[#F97316]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="font-display font-bold text-base text-white">
                    Diagnóstico estruturado para {company ? company : name}
                  </span>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Seu cenário foi mapeado com base no objetivo <strong className="text-white">{objective}</strong> e prazo <strong className="text-white">{timing}</strong>. Envie o resumo diretamente no WhatsApp técnico para agilizar o atendimento.
                </p>
              </div>

              <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-[#27272A] pb-2">
                  <span className="text-zinc-400">Stack / Produto Indicado</span>
                  <span className="font-mono text-xs text-white text-right">{recommendation.stack}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#27272A] pb-2">
                  <span className="text-zinc-400">Janela Estimada</span>
                  <span className="text-zinc-200 text-right">{recommendation.estimate}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">Próximo Passo</span>
                  <span className="text-zinc-200 text-right">{recommendation.nextStep}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2.5 text-sm font-medium text-zinc-300 hover:text-white border border-[#27272A] rounded-md cursor-pointer"
                >
                  Editar Dados
                </button>
                <a
                  href={whatsappSummaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-sm px-5 py-2.5 rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Enviar Resumo para WhatsApp {WHATSAPP_DISPLAY}</span>
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Objective & Timing Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="diag-objective" className="block text-xs font-medium text-zinc-300">
                    Objetivo principal
                  </label>
                  <select
                    id="diag-objective"
                    value={objective}
                    onChange={(e) => onChangeObjective(e.target.value as DiagnosticObjective)}
                    className="w-full bg-[#09090B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {OBJECTIVES.map((obj) => (
                      <option key={obj} value={obj}>
                        {obj}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="diag-timing" className="block text-xs font-medium text-zinc-300">
                    Momento de implantação
                  </label>
                  <select
                    id="diag-timing"
                    value={timing}
                    onChange={(e) => onChangeTiming(e.target.value as DiagnosticTiming)}
                    className="w-full bg-[#09090B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {TIMINGS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dynamic Technical Preview Box */}
              <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-4 space-y-1.5">
                <div className="text-[11px] font-mono text-[#F97316]">PRÉ-DIAGNÓSTICO AUTOMÁTICO</div>
                <div className="text-xs text-zinc-200 font-medium">{recommendation.stack}</div>
                <div className="text-xs text-zinc-400">{recommendation.estimate}</div>
              </div>

              {/* Contact Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="diag-name" className="block text-xs font-medium text-zinc-300">
                    Seu nome *
                  </label>
                  <input
                    id="diag-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Carlos Eduardo"
                    className="w-full bg-[#09090B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="diag-company" className="block text-xs font-medium text-zinc-300">
                    Empresa
                  </label>
                  <input
                    id="diag-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Nome da empresa"
                    className="w-full bg-[#09090B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="diag-email" className="block text-xs font-medium text-zinc-300">
                    E-mail corporativo *
                  </label>
                  <input
                    id="diag-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@empresa.com.br"
                    className="w-full bg-[#09090B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="diag-whatsapp" className="block text-xs font-medium text-zinc-300">
                    WhatsApp com DDD *
                  </label>
                  <input
                    id="diag-whatsapp"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="(48) 99999-9999"
                    className="w-full bg-[#09090B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="diag-notes" className="block text-xs font-medium text-zinc-300">
                  Resumo da necessidade ou integrações desejadas
                </label>
                <textarea
                  id="diag-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Precisamos migrar 3 aplicações para VPS cPanel e integrar captura de leads com OZGESTOR."
                  className="w-full bg-[#09090B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none resize-none"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-xs text-[#EF4444] bg-[#DC2626]/10 border border-[#DC2626]/40 rounded-md px-3 py-2"
                >
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#27272A]">
                <span className="text-xs text-zinc-400">
                  Resposta técnica direta sem robôs genéricos.
                </span>
                <button
                  type="submit"
                  className="bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-sm px-6 py-3 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Gerar Resumo de Diagnóstico
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

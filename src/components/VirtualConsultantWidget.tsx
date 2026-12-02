import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  MessageSquare,
  RotateCcw,
  X,
} from 'lucide-react';
import { DiagnosticObjective, WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../data/ozData';
import { createLeadSubmission } from '../services/cmsFirestore';

interface VirtualConsultantWidgetProps {
  onApplyToDiagnosticModal?: (objective: DiagnosticObjective) => void;
}

const STEP_OBJECTIVES: Array<{ label: DiagnosticObjective; hint: string }> = [
  { label: 'Assinar um SaaS', hint: 'GestorPlus, OZGESTOR, Broox ou OzMart' },
  { label: 'Site + Sistema Sob Medida', hint: 'Arquitetura exclusiva React / Node / Docker' },
  { label: 'VPS cPanel Gerenciada', hint: 'Infraestrutura NVMe com AutoSSL e WHM' },
  { label: 'Landing Page + SEO/GEO', hint: 'Captura orgânica integrada ao CRM' },
];

const SCOPE_OPTIONS: Record<DiagnosticObjective, string[]> = {
  'Assinar um SaaS': [
    'Implantação imediata para equipe comercial / financeira',
    'Migração de planilhas ou sistema atual para SaaS',
    'Assinatura + integração com API / CRM',
  ],
  'Site + Sistema Sob Medida': [
    'Portal B2B / Área do Cliente com login e regras próprias',
    'ERP / Painel operacional sob medida em Docker',
    'Site institucional de alta performance + módulo web',
  ],
  'VPS cPanel Gerenciada': [
    'Migrar sites ou WordPress lento para VPS NVMe',
    'Servidor dedicado para aplicação SaaS / Docker',
    'Cluster WHM/cPanel para múltiplos domínios',
  ],
  'Landing Page + SEO/GEO': [
    'Página /l/* focada em geração de leads B2B',
    'Otimização SEO local + Google Meu Negócio + GEO',
    'Pacote completo LP + integração direta OZGESTOR',
  ],
};

export const VirtualConsultantWidget: React.FC<VirtualConsultantWidgetProps> = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedObjective, setSelectedObjective] = useState<DiagnosticObjective>('Assinar um SaaS');
  const [selectedScope, setSelectedScope] = useState<string>(SCOPE_OPTIONS['Assinar um SaaS'][0]);
  const [contactName, setContactName] = useState('');
  const [contactChannel, setContactChannel] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);

  const handleSelectObjective = (obj: DiagnosticObjective) => {
    setSelectedObjective(obj);
    setSelectedScope(SCOPE_OPTIONS[obj][0]);
    setStep(2);
  };

  const handleSelectScope = (scope: string) => {
    setSelectedScope(scope);
    setStep(3);
  };

  const handleFinishContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactName.trim().length < 2) {
      setContactError('Informe seu nome para montar o resumo estratégico.');
      return;
    }
    if (contactChannel.trim().length < 5) {
      setContactError('Informe um WhatsApp ou e-mail válido.');
      return;
    }
    setContactError(null);
    setStep(4);

    const isEmail = contactChannel.includes('@');
    void createLeadSubmission({
      source: 'consultor-virtual',
      name: contactName.trim(),
      company: '',
      email: isEmail ? contactChannel.trim() : '',
      whatsapp: isEmail ? '' : contactChannel.trim(),
      objective: selectedObjective,
      timing: 'Imediato',
      notes: selectedScope,
      pageSlug: typeof window !== 'undefined' ? window.location.pathname : '/',
    }).catch((err) => {
      console.error('Erro ao salvar atendimento consultor virtual:', err);
    });
  };

  const handleReset = () => {
    setStep(1);
    setContactError(null);
  };

  const getRecommendedArchitecture = () => {
    switch (selectedObjective) {
      case 'Assinar um SaaS':
        return 'Plataforma SaaS OZCONECTA em VPS NVMe dedicada com onboarding em 48h.';
      case 'Site + Sistema Sob Medida':
        return 'Arquitetura full-stack em React + Node/Express containerizada com Docker.';
      case 'VPS cPanel Gerenciada':
        return 'VPS KVM AlmaLinux com WHM/cPanel, AutoSSL, backup diário e migração assistida.';
      case 'Landing Page + SEO/GEO':
        return 'Rota /l/* de alta velocidade com Schema JSON-LD e webhook para o OZGESTOR.';
    }
  };

  const whatsappSummaryUrl = buildWhatsAppUrl(
    `Olá Consultor OZCONECTA! Concluí o atendimento no site:\n- Nome: ${contactName}\n- Contato: ${contactChannel}\n- Objetivo: ${selectedObjective}\n- Escopo: ${selectedScope}`
  );

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      {isOpen ? (
        <div
          className="w-[calc(100vw-2rem)] sm:w-96 bg-[#09090B] text-[#F8FAFC] border border-[#27272A] rounded-xl shadow-2xl overflow-hidden flex flex-col"
          role="dialog"
          aria-label="Consultor Virtual OZCONECTA"
        >
          {/* Header */}
          <div className="bg-[#18181B] border-b border-[#27272A] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-[#F97316] text-white flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <div className="font-display font-bold text-sm text-white leading-tight">
                  Consultor Virtual OZCONECTA
                </div>
                <div className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  Etapa 0{step} de 04
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar Consultor Virtual"
              className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-[#27272A] text-zinc-300 hover:text-white hover:border-[#F97316] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="h-1 bg-[#18181B]">
            <div
              className="h-full bg-[#F97316] transition-all duration-200"
              style={{ width: `${step * 25}%` }}
            />
          </div>

          {/* Step Body */}
          <div className="p-4 space-y-4 max-h-[65vh] overflow-y-auto">
            {step === 1 && (
              <div className="space-y-3">
                <div className="bg-[#18181B] border border-[#27272A] rounded-lg p-3 text-xs text-zinc-200 leading-relaxed">
                  Olá! Para direcionar sua demanda ao especialista certo, qual é o seu objetivo principal hoje?
                </div>
                <div className="space-y-2">
                  {STEP_OBJECTIVES.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleSelectObjective(item.label)}
                      className="w-full text-left bg-[#18181B] hover:bg-[#27272A]/70 border border-[#27272A] hover:border-[#F97316] rounded-lg p-3 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-white">{item.label}</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">{item.hint}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <div className="bg-[#18181B] border border-[#27272A] rounded-lg p-3 text-xs text-zinc-200 leading-relaxed">
                  Certo, <strong className="text-[#F97316]">{selectedObjective}</strong>. Qual cenário descreve melhor o escopo atual?
                </div>
                <div className="space-y-2">
                  {SCOPE_OPTIONS[selectedObjective].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectScope(opt)}
                      className="w-full text-left bg-[#18181B] hover:bg-[#27272A]/70 border border-[#27272A] hover:border-[#F97316] rounded-lg p-3 text-xs text-zinc-200 transition-colors cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Voltar para objetivo</span>
                </button>
              </div>
            )}

            {step === 3 && (
              <form onSubmit={handleFinishContact} className="space-y-3" noValidate>
                <div className="bg-[#18181B] border border-[#27272A] rounded-lg p-3 text-xs text-zinc-200 leading-relaxed">
                  Excelente. Informe seu nome e contato para gerarmos o Resumo Estratégico personalizado.
                </div>

                <div className="space-y-2">
                  <div>
                    <label htmlFor="vc-name" className="block text-[11px] text-zinc-400 mb-1">
                      Nome completo
                    </label>
                    <input
                      id="vc-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Ex: Marina Souza"
                      className="w-full bg-[#18181B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="vc-contact" className="block text-[11px] text-zinc-400 mb-1">
                      WhatsApp ou E-mail
                    </label>
                    <input
                      id="vc-contact"
                      type="text"
                      value={contactChannel}
                      onChange={(e) => setContactChannel(e.target.value)}
                      placeholder="(48) 99999-9999 ou email@empresa.com"
                      className="w-full bg-[#18181B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                    />
                  </div>
                </div>

                {contactError && <p className="text-[11px] text-[#EF4444]">{contactError}</p>}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Voltar</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-xs px-4 py-2 rounded-md transition-colors cursor-pointer"
                  >
                    <span>Gerar Resumo</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {step === 4 && (
              <div className="space-y-3">
                <div className="bg-[#18181B] border border-[#F97316]/60 rounded-lg p-3.5 space-y-2 text-xs">
                  <div className="font-mono text-[11px] text-[#F97316]">RESUMO ESTRATÉGICO</div>
                  <div className="text-zinc-300">
                    <strong className="text-white">Solicitante:</strong> {contactName} ({contactChannel})
                  </div>
                  <div className="text-zinc-300">
                    <strong className="text-white">Objetivo:</strong> {selectedObjective}
                  </div>
                  <div className="text-zinc-300">
                    <strong className="text-white">Escopo:</strong> {selectedScope}
                  </div>
                  <div className="pt-2 border-t border-[#27272A] text-zinc-200">
                    <strong className="text-white">Arquitetura recomendada:</strong>{' '}
                    {getRecommendedArchitecture()}
                  </div>
                </div>

                <a
                  href={whatsappSummaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-xs px-4 py-2.5 rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Continuar no WhatsApp {WHATSAPP_DISPLAY}</span>
                </a>

                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-zinc-400 hover:text-white py-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reiniciar atendimento</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir Consultor Virtual OZCONECTA"
          className="inline-flex items-center gap-2.5 bg-[#09090B] hover:bg-[#18181B] text-[#F8FAFC] border border-[#F97316] shadow-xl px-4 py-3 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
        >
          <span className="w-7 h-7 rounded-md bg-[#F97316] text-white flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
            Consultor Virtual
          </span>
        </button>
      )}
    </div>
  );
};

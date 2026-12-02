import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, MessageCircle, X } from 'lucide-react';
import {
  BLOG_ARTICLES,
  CatalogItem,
  DiagnosticObjective,
  ROADMAP_MVP2_ITEMS,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../data/ozData';
import { createLeadSubmission } from '../services/cmsFirestore';

interface ProductDetailModalProps {
  item: CatalogItem | null;
  onClose: () => void;
  onSimulateItem: (preset: DiagnosticObjective) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  onClose,
  onSimulateItem,
}) => {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const whatsappItemHref = buildWhatsAppUrl(
    `Olá OZCONECTA! Tenho interesse na solução "${item.name}" (${item.contractModel}) e gostaria de detalhes técnicos.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-[#18181B] text-[#F8FAFC] border border-[#27272A] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#27272A] sticky top-0 bg-[#18181B] z-10">
          <div>
            <div className="font-mono text-xs text-[#F97316]">
              {item.badgeText} · {item.contractModel}
            </div>
            <h2 id="product-modal-title" className="font-display font-bold text-2xl text-white mt-0.5">
              {item.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#27272A] bg-[#09090B] text-zinc-300 hover:text-white hover:border-[#F97316] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">{item.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-4 space-y-2.5">
              <h3 className="font-display font-bold text-sm text-white">Principais Recursos</h3>
              <ul className="space-y-2 text-xs text-zinc-300">
                {item.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#F97316] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-4 space-y-2.5">
              <h3 className="font-display font-bold text-sm text-white">O que está incluso</h3>
              <ul className="space-y-2 text-xs text-zinc-300">
                {item.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] text-zinc-400">ARQUITETURA &amp; STACK</div>
              <div className="text-xs text-zinc-200 mt-1">{item.architectureNote}</div>
            </div>
            <div className="font-mono text-xs text-[#F97316] shrink-0">{item.stack.join(' · ')}</div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#27272A]">
            <span className="text-xs font-mono text-zinc-400">{item.priceIndicator}</span>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={whatsappItemHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#27272A] hover:border-[#F97316] text-zinc-200 hover:text-white font-semibold text-sm px-4 py-2.5 rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                <span>WhatsApp {WHATSAPP_DISPLAY}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  const preset = item.objectivePreset;
                  onClose();
                  onSimulateItem(preset);
                }}
                className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-sm px-5 py-2.5 rounded-md transition-colors cursor-pointer"
              >
                <span>Simular Contratação</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoadmapModal: React.FC<RoadmapModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [registered, setRegistered] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleJoinWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Informe um e-mail válido para receber acesso antecipado ao MVP 2.');
      return;
    }
    setError(null);
    setRegistered(true);

    void createLeadSubmission({
      source: 'roadmap',
      name: 'Lista Piloto MVP 2',
      company: '',
      email: email.trim(),
      whatsapp: '',
      objective: 'Automação n8n & Atendimento IA (MVP 2)',
      timing: 'Planejamento',
      notes: 'Inscrição na lista piloto MVP 2 pelo modal do roadmap.',
      pageSlug: typeof window !== 'undefined' ? window.location.pathname : '/',
    }).catch((err) => {
      console.error('Erro ao salvar inscrição roadmap:', err);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roadmap-modal-title"
    >
      <div className="bg-[#18181B] text-[#F8FAFC] border border-[#DC2626]/70 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#27272A]">
          <div>
            <div className="font-mono text-xs text-[#EF4444]">ROADMAP MVP 2 · AUTOMAÇÃO &amp; IA</div>
            <h2 id="roadmap-modal-title" className="font-display font-bold text-2xl text-white mt-0.5">
              Orquestração n8n, WhatsApp &amp; Agentes B2B
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar roadmap MVP 2"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#27272A] bg-[#09090B] text-zinc-300 hover:text-white hover:border-[#DC2626] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm text-zinc-300 leading-relaxed">
            O MVP 2 da OZCONECTA conecta automaticamente atendimento no WhatsApp, qualificação contextual por IA e gravação estruturada no OZGESTOR — sem substituir o atendimento humano consultivo na etapa de fechamento.
          </p>

          <div className="space-y-3">
            {ROADMAP_MVP2_ITEMS.map((item) => (
              <div
                key={item.phase}
                className="bg-[#09090B] border border-[#27272A] rounded-lg p-4 space-y-1"
              >
                <div className="font-mono text-xs text-[#F97316]">{item.phase}</div>
                <h3 className="font-display font-bold text-sm text-white">{item.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

          {registered ? (
            <div className="bg-[#09090B] border border-[#F97316]/60 rounded-lg p-4 flex items-center gap-3 text-sm text-zinc-200">
              <CheckCircle2 className="w-5 h-5 text-[#F97316] shrink-0" aria-hidden="true" />
              <span>
                Inscrição registrada para <strong className="text-white">{email}</strong>. Avisaremos assim que os fluxos piloto de n8n + OZGESTOR forem liberados.
              </span>
            </div>
          ) : (
            <form onSubmit={handleJoinWaitlist} className="space-y-3 pt-2 border-t border-[#27272A]" noValidate>
              <label htmlFor="roadmap-email" className="block text-xs font-medium text-zinc-300">
                Antecipar acesso ao programa piloto MVP 2
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="roadmap-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu-email@empresa.com.br"
                  className="flex-1 bg-[#09090B] border border-[#27272A] focus:border-[#DC2626] rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#DC2626] hover:bg-[#EF4444] text-white font-semibold text-sm px-5 py-2.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Solicitar Acesso Piloto
                </button>
              </div>
              {error && <p className="text-xs text-[#EF4444]">{error}</p>}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface BlogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BlogModal: React.FC<BlogModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blog-modal-title"
    >
      <div className="bg-white text-[#0F172A] border border-[#E2E8F0] rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E2E8F0] sticky top-0 bg-white z-10">
          <div>
            <div className="font-mono text-xs text-[#F97316]">ENGENHARIA &amp; AQUISIÇÃO B2B</div>
            <h2 id="blog-modal-title" className="font-display font-bold text-2xl text-[#0F172A] mt-0.5">
              Notas Técnicas OZCONECTA
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar artigos do blog"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:border-[#F97316] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {BLOG_ARTICLES.map((article) => (
            <article
              key={article.id}
              className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-[#F97316]">{article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{article.date}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime}</span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#0F172A] leading-snug">
                {article.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{article.excerpt}</p>
              <ul className="space-y-1.5 pt-2 border-t border-[#E2E8F0] text-xs text-slate-700">
                {article.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#F97316] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

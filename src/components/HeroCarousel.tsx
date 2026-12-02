import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  GitBranch,
  HardDrive,
  Layers,
  MessageSquare,
  Pause,
  Play,
  Server,
  ShieldCheck,
  Terminal,
  Workflow,
} from 'lucide-react';
import { DiagnosticObjective, HERO_SLIDES, HeroSlide } from '../data/ozData';

interface HeroCarouselProps {
  slides?: HeroSlide[];
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  onExploreSolutions: () => void;
  onSimulateProject: (presetObjective?: DiagnosticObjective) => void;
}

const HeroSlidePreview: React.FC<{ slide: HeroSlide }> = ({ slide }) => {
  if (slide.previewType === 'saas') {
    return (
      <div className="h-full bg-[#18181B] border border-[#27272A] rounded-xl p-5 flex flex-col justify-between gap-4">
        {/* Window Top */}
        <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <Layers className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
            <span>oz-suite / gestorplus · ozgestor</span>
          </div>
          <span className="text-xs font-mono text-zinc-300 bg-[#09090B] border border-[#27272A] px-2 py-0.5 rounded">
            Produção Multi-Tenant
          </span>
        </div>

        {/* SaaS Split Light & Dark Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Dark CRM Module */}
          <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F8FAFC]">OZGESTOR CRM</span>
              <span className="text-[11px] font-mono text-[#F97316] tabular-nums">+34% conv.</span>
            </div>
            <div className="space-y-2">
              {[
                { stage: 'Leads /l/vps-cpanel', count: '42', bar: 'w-4/5 bg-[#F97316]' },
                { stage: 'Proposta Técnica', count: '18', bar: 'w-3/5 bg-[#DC2626]' },
                { stage: 'Contrato Recorrente', count: '11', bar: 'w-2/5 bg-zinc-400' },
              ].map((row) => (
                <div key={row.stage} className="space-y-1">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span className="truncate">{row.stage}</span>
                    <span className="font-mono text-zinc-200 tabular-nums">{row.count}</span>
                  </div>
                  <div className="h-1.5 bg-[#18181B] rounded-sm overflow-hidden">
                    <div className={`h-full ${row.bar}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Light Finance Module */}
          <div className="bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] rounded-lg p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0F172A]">GestorPlus ERP</span>
              <span className="text-[11px] font-mono text-[#DC2626] font-medium tabular-nums">MRR Ativo</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white border border-[#E2E8F0] rounded p-2">
                <div className="text-[10px] text-slate-500">Faturamento</div>
                <div className="text-sm font-bold font-mono tabular-nums text-[#0F172A]">R$ 148,4k</div>
              </div>
              <div className="bg-white border border-[#E2E8F0] rounded p-2">
                <div className="text-[10px] text-slate-500">Contratos</div>
                <div className="text-sm font-bold font-mono tabular-nums text-[#F97316]">124</div>
              </div>
            </div>
            <div className="flex items-end gap-1.5 h-10 pt-1">
              {[38, 52, 47, 68, 61, 84, 94].map((height, idx) => (
                <div
                  key={idx}
                  className={`flex-1 rounded-t-sm ${idx === 6 ? 'bg-[#F97316]' : 'bg-slate-300'}`}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Modules Strip */}
        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[#27272A]">
          {['GestorPlus', 'OZGESTOR', 'Broox', 'OzMart'].map((product) => (
            <div
              key={product}
              className="bg-[#09090B] border border-[#27272A] rounded px-2.5 py-2 text-center text-xs font-medium text-zinc-200 truncate"
            >
              {product}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slide.previewType === 'vps') {
    return (
      <div className="h-full bg-[#18181B] border border-[#27272A] rounded-xl p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <Server className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
            <span>whm-cluster-01 · cPanel Managed</span>
          </div>
          <span className="text-xs font-mono text-[#F97316] bg-[#09090B] border border-[#F97316]/40 px-2 py-0.5 rounded tabular-nums">
            Uptime 99.98%
          </span>
        </div>

        {/* Server Metric Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mb-1">
              <Cpu className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>vCPU Dedicada</span>
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#F8FAFC]">22.4%</div>
            <div className="text-[11px] text-zinc-500 font-mono">8 Cores KVM</div>
          </div>
          <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mb-1">
              <HardDrive className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
              <span>NVMe RAID-10</span>
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#F8FAFC]">0.4 ms</div>
            <div className="text-[11px] text-zinc-500 font-mono">3.2 GB/s I/O</div>
          </div>
          <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>AutoSSL</span>
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#F8FAFC]">TLS 1.3</div>
            <div className="text-[11px] text-zinc-500 font-mono">Backup Diário</div>
          </div>
        </div>

        {/* Containers & cPanel Services */}
        <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3.5 space-y-2.5 font-mono text-xs">
          <div className="flex items-center justify-between text-zinc-400 border-b border-[#27272A] pb-2">
            <span>Serviço / Container</span>
            <span>Latência</span>
          </div>
          {[
            { name: 'cpanel-whm-core · AlmaLinux 9', metric: '1.8 ms' },
            { name: 'docker-api-express · Node 22 LTS', metric: '4.2 ms' },
            { name: 'postgres-16-primary · NVMe Pool', metric: '0.9 ms' },
          ].map((svc) => (
            <div key={svc.name} className="flex items-center justify-between text-zinc-200">
              <span className="truncate pr-2">{svc.name}</span>
              <span className="text-[#F97316] tabular-nums shrink-0">{svc.metric}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // n8n & IA Roadmap preview
  return (
    <div className="h-full bg-[#18181B] border border-[#27272A] rounded-xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <Workflow className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
          <span>n8n-orchestrator · Fluxo MVP 2</span>
        </div>
        <span className="text-xs font-mono text-[#DC2626] bg-[#09090B] border border-[#DC2626]/40 px-2 py-0.5 rounded">
          Roadmap IA
        </span>
      </div>

      {/* Node Graph Visual */}
      <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="bg-[#18181B] border border-[#27272A] rounded-lg p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC] mb-1">
              <MessageSquare className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>WhatsApp API</span>
            </div>
            <p className="text-[11px] text-zinc-400">Captura instantânea de lead e contexto</p>
          </div>

          <div className="bg-[#18181B] border border-[#F97316]/60 rounded-lg p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC] mb-1">
              <GitBranch className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
              <span>Agente IA + n8n</span>
            </div>
            <p className="text-[11px] text-zinc-400">Qualifica escopo, prazo e prioridade</p>
          </div>

          <div className="bg-[#18181B] border border-[#27272A] rounded-lg p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC] mb-1">
              <Database className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>OZGESTOR CRM</span>
            </div>
            <p className="text-[11px] text-zinc-400">Card criado no funil com resumo técnico</p>
          </div>
        </div>

        <div className="border-t border-[#27272A] pt-3 flex items-center justify-between text-[11px] font-mono text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
            webhook /v2/ozgestor/qualify
          </span>
          <span className="text-zinc-200 tabular-nums">SLA resposta &lt; 5s</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3">
          <div className="text-zinc-400">Triagem automática</div>
          <div className="font-semibold text-[#F8FAFC] mt-0.5">WhatsApp → CRM sem planilhas</div>
        </div>
        <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3">
          <div className="text-zinc-400">Escalonamento humano</div>
          <div className="font-semibold text-[#F8FAFC] mt-0.5">Handoff direto com briefing</div>
        </div>
      </div>
    </div>
  );
};

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  slides,
  primaryCtaLabel = 'Explorar Soluções',
  secondaryCtaLabel = 'Simular Projeto',
  onExploreSolutions,
  onSimulateProject,
}) => {
  const activeSlides = slides && slides.length > 0 ? slides : HERO_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = activeIndex >= activeSlides.length ? 0 : activeIndex;
  const currentSlide = activeSlides[safeIndex];

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPaused || prefersReducedMotion || activeSlides.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [isPaused, activeSlides.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % activeSlides.length);
  };

  return (
    <section
      id="hero"
      className="bg-[#09090B] text-[#F8FAFC] pt-28 pb-24 lg:pt-32 lg:pb-28 border-b border-[#27272A]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Core Copy + Fixed CTAs + Carousel Controls */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <div className="flex items-center gap-3 text-xs font-mono text-[#F97316] tracking-wide">
                <span>{currentSlide.kicker}</span>
              </div>

              <h1
                className="font-display font-extrabold tracking-tight text-[#F8FAFC] leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)' }}
              >
                {currentSlide.title}
              </h1>

              <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
                {currentSlide.subtitle}
              </p>

              <div className="font-mono text-xs text-zinc-400 pt-1 tracking-wide">
                {currentSlide.stackLabel}
              </div>
            </div>

            {/* Fixed Hero CTAs */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onExploreSolutions}
                  className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-sm px-6 py-3.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onSimulateProject(currentSlide.objectivePreset)}
                  className="inline-flex items-center gap-2 bg-transparent hover:bg-[#18181B] text-[#F8FAFC] border border-[#27272A] hover:border-[#F97316] font-semibold text-sm px-6 py-3.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                >
                  <span>{secondaryCtaLabel}</span>
                </button>
              </div>

              {/* Carousel Controls: Bar Indicators + Prev/Next + Pause */}
              <div className="flex items-center justify-between pt-4 border-t border-[#27272A]">
                <div className="flex items-center gap-2.5" role="tablist" aria-label="Slides dos pilares OZCONECTA">
                  {activeSlides.map((slide, index) => {
                    const isActive = index === safeIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Slide ${index + 1}: ${slide.kicker}`}
                        onClick={() => setActiveIndex(index)}
                        className="group py-2 px-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded"
                      >
                        <span
                          className={`block h-1.5 rounded-sm transition-all duration-200 ${
                            isActive
                              ? index === 2
                                ? 'w-12 bg-[#DC2626]'
                                : 'w-12 bg-[#F97316]'
                              : 'w-6 bg-[#27272A] group-hover:bg-zinc-500'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs font-mono text-zinc-400 tabular-nums">
                    0{safeIndex + 1} / 0{activeSlides.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPaused((prev) => !prev)}
                    aria-label={isPaused ? 'Retomar carrossel' : 'Pausar carrossel'}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#27272A] bg-[#18181B] text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Slide anterior"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#27272A] bg-[#18181B] text-zinc-300 hover:text-white hover:border-[#F97316] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Próximo slide"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#27272A] bg-[#18181B] text-zinc-300 hover:text-white hover:border-[#F97316] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Visual Preview */}
          <div className="lg:col-span-6">
            <HeroSlidePreview slide={currentSlide} />
          </div>
        </div>
      </div>
    </section>
  );
};

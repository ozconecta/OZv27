import React from 'react';
import { ArrowRight, CheckCircle2, Clock, Layers } from 'lucide-react';
import { CmsHomeContent, DEFAULT_HOME_CONTENT } from '../../shared/seoTypes';
import { DiagnosticObjective, DiagnosticTiming } from '../data/ozData';

interface DiagnosticBarAndMetricsProps {
  homeContent?: CmsHomeContent;
  objective: DiagnosticObjective;
  timing: DiagnosticTiming;
  onChangeObjective: (obj: DiagnosticObjective) => void;
  onChangeTiming: (timing: DiagnosticTiming) => void;
  onStartDiagnostic: () => void;
}

const OBJECTIVES: DiagnosticObjective[] = [
  'Assinar um SaaS',
  'Site + Sistema Sob Medida',
  'VPS cPanel Gerenciada',
  'Landing Page + SEO/GEO',
];

const TIMINGS: DiagnosticTiming[] = ['Imediato', 'Próximos 30 dias', 'Planejamento'];

export const DiagnosticBarAndMetrics: React.FC<DiagnosticBarAndMetricsProps> = ({
  homeContent = DEFAULT_HOME_CONTENT,
  objective,
  timing,
  onChangeObjective,
  onChangeTiming,
  onStartDiagnostic,
}) => {
  const verticalMetrics =
    homeContent.verticalMetrics.length > 0
      ? homeContent.verticalMetrics
      : DEFAULT_HOME_CONTENT.verticalMetrics;
  const pillars =
    homeContent.mvp1Pillars.length > 0
      ? homeContent.mvp1Pillars
      : DEFAULT_HOME_CONTENT.mvp1Pillars;

  return (
    <section className="bg-white text-[#0F172A] pb-20 lg:pb-24 border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Floating Diagnostic Card Overlapping Dark -> Light Transition */}
        <div className="-mt-12 relative z-20 bg-white border border-[#E2E8F0] rounded-xl shadow-lg shadow-slate-950/10 p-5 sm:p-6 lg:p-7">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-4 flex-1">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display font-bold text-lg sm:text-xl text-[#0F172A]">
                  {homeContent.diagnosticTitle}
                </h2>
                <span className="hidden sm:inline font-mono text-xs text-slate-500">
                  Simulador de escopo B2B
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Objective Selector */}
                <div className="md:col-span-7 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Layers className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
                    <span>Objetivo principal</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F1F5F9] rounded-lg border border-[#E2E8F0]">
                    {OBJECTIVES.map((item) => {
                      const active = objective === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => onChangeObjective(item)}
                          className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                            active
                              ? 'bg-[#09090B] text-white shadow-sm'
                              : 'text-slate-700 hover:text-[#0F172A] hover:bg-white/70'
                          }`}
                          title={item}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Timing Selector */}
                <div className="md:col-span-5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                    <span>Momento do projeto</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F5F9] rounded-lg border border-[#E2E8F0]">
                    {TIMINGS.map((item) => {
                      const active = timing === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => onChangeTiming(item)}
                          className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                            active
                              ? 'bg-white text-[#0F172A] border border-[#E2E8F0] shadow-sm font-semibold'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                          title={item}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="w-full lg:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#F97316] to-[#DC2626] hover:from-[#FF5500] hover:to-[#EF4444] text-white font-semibold text-sm px-6 py-3.5 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]"
              >
                <span>Iniciar Diagnóstico</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Asymmetric Grid: Vertical Dark Column Left + 3 MVP1 Pillars Right */}
        <div className="mt-16 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Vertical Featured Column */}
          <div className="lg:col-span-5 bg-[#18181B] text-[#F8FAFC] border border-[#F97316]/80 rounded-xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="font-mono text-xs text-[#F97316] tracking-wide mb-3">
                {homeContent.verticalCardKicker}
              </div>
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#F8FAFC] leading-tight text-balance">
                {homeContent.verticalCardTitle}
              </h3>
              <p className="text-sm text-zinc-300 mt-3 leading-relaxed">
                {homeContent.verticalCardSubtitle}
              </p>
            </div>

            <dl className="mt-8 divide-y divide-[#27272A] border-t border-[#27272A]">
              {verticalMetrics.map((metric, idx) => (
                <div key={`${metric.label}-${idx}`} className="py-4 first:pt-5 last:pb-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-sm font-medium text-zinc-200">{metric.label}</dt>
                    <dd className="font-display font-extrabold text-xl sm:text-2xl text-[#F97316] font-mono tabular-nums shrink-0">
                      {metric.value}
                    </dd>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{metric.detail}</p>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Column: MVP 1 Capability Pillars */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="font-mono text-xs text-[#DC2626] tracking-wide">
                {homeContent.pillarsKicker}
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] tracking-tight text-balance">
                {homeContent.pillarsTitle}
              </h2>
            </div>

            <div className="space-y-4">
              {pillars.map((pillar, idx) => (
                <article
                  key={`${pillar.number}-${idx}`}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#F97316]/60 rounded-xl p-5 sm:p-6 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <span className="font-mono text-sm font-semibold text-[#F97316] tabular-nums pt-0.5 shrink-0">
                      {pillar.number}.
                    </span>
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-lg text-[#0F172A]">
                          {pillar.title}
                        </h3>
                        <CheckCircle2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{pillar.description}</p>
                      <div className="text-xs font-mono text-slate-500 pt-1">{pillar.meta}</div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

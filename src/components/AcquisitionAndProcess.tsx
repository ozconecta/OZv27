import React, { useState } from 'react';
import { ArrowRight, Check, Database, Globe, MapPin, Server } from 'lucide-react';
import { CmsHomeContent, DEFAULT_HOME_CONTENT } from '../../shared/seoTypes';
import { ACQUISITION_STAGES } from '../data/ozData';

interface AcquisitionAndProcessProps {
  homeContent?: CmsHomeContent;
}

export const AcquisitionAndProcess: React.FC<AcquisitionAndProcessProps> = ({
  homeContent = DEFAULT_HOME_CONTENT,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<string>(ACQUISITION_STAGES[0].id);
  const activeStage =
    ACQUISITION_STAGES.find((stage) => stage.id === selectedStageId) ?? ACQUISITION_STAGES[0];

  const bullets =
    homeContent.acquisitionBullets.length > 0
      ? homeContent.acquisitionBullets
      : DEFAULT_HOME_CONTENT.acquisitionBullets;

  const processSteps =
    homeContent.processSteps.length > 0
      ? homeContent.processSteps
      : DEFAULT_HOME_CONTENT.processSteps;

  const getStageIcon = (id: string) => {
    switch (id) {
      case 'discovery':
        return <MapPin className="w-4 h-4" aria-hidden="true" />;
      case 'landing':
        return <Globe className="w-4 h-4" aria-hidden="true" />;
      case 'crm':
        return <Database className="w-4 h-4" aria-hidden="true" />;
      default:
        return <Server className="w-4 h-4" aria-hidden="true" />;
    }
  };

  return (
    <section id="aquisicao" className="bg-[#F8FAFC] text-[#0F172A] py-20 lg:py-24 border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Top Block: Visibility & Capture (SEO + GEO + Google Meu Negócio + LPs) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Explanation */}
          <div className="lg:col-span-5 space-y-5">
            <div className="font-mono text-xs text-[#F97316] font-medium tracking-wide">
              {homeContent.acquisitionKicker}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] tracking-tight leading-tight text-balance">
              {homeContent.acquisitionTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {homeContent.acquisitionDescription}
            </p>

            <ul className="space-y-3 pt-2 text-sm text-slate-700">
              {bullets.map((item, idx) => (
                <li key={`${item}-${idx}`} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Interactive Flow Diagram */}
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
              <div>
                <h3 className="font-display font-bold text-base text-[#0F172A]">
                  Arquitetura do Funil Orgânico ao SaaS / VPS
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Selecione uma etapa do fluxo para inspecionar os parâmetros técnicos
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                4 estágios integrados
              </span>
            </div>

            {/* Flow Nodes */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-stretch">
              {ACQUISITION_STAGES.map((stage, idx) => {
                const isSelected = stage.id === activeStage.id;
                return (
                  <div key={stage.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedStageId(stage.id)}
                      className={`w-full h-full text-left rounded-lg p-3.5 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                        isSelected
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#F97316]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums ${
                            isSelected ? 'text-[#F97316]' : 'text-slate-500'
                          }`}
                        >
                          {stage.step}
                        </span>
                        <span className={isSelected ? 'text-[#F97316]' : 'text-slate-500'}>
                          {getStageIcon(stage.id)}
                        </span>
                      </div>
                      <div className="font-display font-bold text-xs sm:text-sm leading-snug">
                        {stage.title}
                      </div>
                      <div
                        className={`text-[11px] mt-1 truncate ${
                          isSelected ? 'text-zinc-400' : 'text-slate-500'
                        }`}
                      >
                        {stage.shortLabel}
                      </div>
                    </button>
                    {idx < ACQUISITION_STAGES.length - 1 && (
                      <ArrowRight
                        className="hidden sm:block w-3.5 h-3.5 text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected Stage Detail Panel */}
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#F97316] tabular-nums">
                    Etapa {activeStage.step}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span className="font-display font-bold text-sm sm:text-base text-[#0F172A]">
                    {activeStage.title}
                  </span>
                </div>
                <span className="font-mono text-xs text-slate-600">
                  {activeStage.routeHint} · {activeStage.metricLabel}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {activeStage.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
                {activeStage.technicalPoints.map((point) => (
                  <div
                    key={point}
                    className="bg-white border border-[#E2E8F0] rounded-md p-2.5 text-xs text-slate-700 leading-snug"
                  >
                    {point}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Block: Delivery Process */}
        <div id="processo" className="pt-12 border-t border-[#E2E8F0] space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="font-mono text-xs text-[#DC2626] font-medium tracking-wide">
                {homeContent.processKicker}
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] tracking-tight">
                {homeContent.processTitle}
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              {homeContent.processSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {processSteps.map((step, idx) => (
              <div
                key={`${step.number}-${idx}`}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg font-bold text-[#F97316] tabular-nums">
                      {step.number}.
                    </span>
                    <span className="text-xs font-mono text-slate-500">{step.subtitle}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0F172A]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E2E8F0] text-xs font-mono text-slate-700">
                  Entrega: {step.deliverable}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

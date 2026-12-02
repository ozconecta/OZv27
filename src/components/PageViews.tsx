import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Cpu,
  Globe,
  HardDrive,
  Layers,
  MapPin,
  Server,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import {
  CmsHomeContent,
  DEFAULT_HOME_CONTENT,
  PageSeoRecord,
} from '../../shared/seoTypes';
import {
  BLOG_ARTICLES,
  CATALOG_ITEMS,
  CatalogCategory,
  CatalogItem,
  DiagnosticObjective,
  ROADMAP_MVP2_ITEMS,
} from '../data/ozData';
import { AcquisitionAndProcess } from './AcquisitionAndProcess';
import { EcosystemCatalog } from './EcosystemCatalog';

interface PageHeaderBannerProps {
  page: PageSeoRecord;
  onNavigate: (slug: string) => void;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
}

const PageHeaderBanner: React.FC<PageHeaderBannerProps> = ({
  page,
  onNavigate,
  primaryActionLabel,
  onPrimaryAction,
}) => (
  <section className="bg-[#09090B] text-[#F8FAFC] pt-28 pb-16 border-b border-[#27272A]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-zinc-400">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="hover:text-[#F97316] transition-colors cursor-pointer"
        >
          Início
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
        <span className="text-[#F97316]">{page.navLabel}</span>
        <span className="text-zinc-600" aria-hidden="true">·</span>
        <span className="text-zinc-500">{page.slug}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-8 space-y-4">
          <div className="font-mono text-xs text-[#F97316] tracking-wide">
            {page.schemaType} · {page.geoRegion}
          </div>
          <h1
            className="font-display font-extrabold tracking-tight text-white leading-[1.1] text-balance"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
          >
            {page.pageHeadline}
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-3xl">
            {page.pageSubheadline}
          </p>
        </div>

        <div className="lg:col-span-4 flex lg:justify-end">
          {onPrimaryAction && (
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-sm px-6 py-3.5 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{primaryActionLabel || page.ctaLabel || 'Simular Escopo'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  </section>
);

const EditableBodySection: React.FC<{ page: PageSeoRecord }> = ({ page }) => {
  if (page.bodyParagraphs.length === 0 && page.highlights.length === 0) {
    return null;
  }

  return (
    <section className="bg-[#09090B] text-[#F8FAFC] py-12 border-b border-[#27272A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {page.bodyParagraphs.length > 0 && (
          <div className={`${page.highlights.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
            {page.bodyParagraphs.map((paragraph, idx) => (
              <p key={idx} className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        )}
        {page.highlights.length > 0 && (
          <div
            className={`${
              page.bodyParagraphs.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
            } bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-3`}
          >
            <div className="font-mono text-xs text-[#F97316]">DIFERENCIAIS DA SOLUÇÃO</div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-200">
              {page.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

const GeoAndFaqSection: React.FC<{ page: PageSeoRecord }> = ({ page }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!page.geoSummary && page.geoFacts.length === 0 && page.faqItems.length === 0) {
    return null;
  }

  return (
    <section className="bg-white text-[#0F172A] py-16 lg:py-20 border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* GEO Entity Fact Sheet */}
          <div className="lg:col-span-6 space-y-4">
            <div className="font-mono text-xs text-[#F97316] font-medium">
              SÍNTESE TÉCNICA &amp; GEO ({page.geoRegion})
            </div>
            <h2 className="font-display font-extrabold text-2xl text-[#0F172A]">
              Especificações verificáveis da operação
            </h2>
            {page.geoSummary && (
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {page.geoSummary}
              </p>
            )}
            {page.geoFacts.length > 0 && (
              <ul className="space-y-2.5 pt-2">
                {page.geoFacts.map((fact) => (
                  <li
                    key={fact}
                    className="flex items-start gap-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 text-sm text-slate-700"
                  >
                    <Check className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* FAQ Schema Accordion */}
          <div className="lg:col-span-6 space-y-4">
            <div className="font-mono text-xs text-[#DC2626] font-medium">
              PERGUNTAS FREQUENTES (FAQ SCHEMA)
            </div>
            <h2 className="font-display font-extrabold text-2xl text-[#0F172A]">
              Dúvidas comuns sobre contratação e arquitetura
            </h2>
            {page.faqItems.length > 0 ? (
              <div className="space-y-3">
                {page.faqItems.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={`${faq.question}-${idx}`}
                      className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 p-4 text-left font-display font-bold text-sm sm:text-base text-[#0F172A] cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#F97316] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-[#E2E8F0] pt-3 bg-white">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Consulte nosso especialista técnico no WhatsApp para detalhes específicos desta página.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

interface SubPageProps {
  page: PageSeoRecord;
  catalogItems?: CatalogItem[];
  homeContent?: CmsHomeContent;
  onNavigate: (slug: string) => void;
  onOpenDiagnostic: (preset?: DiagnosticObjective) => void;
  onSelectCatalogItem: (item: CatalogItem) => void;
}

export const SistemasSaasPage: React.FC<SubPageProps> = ({
  page,
  catalogItems,
  onNavigate,
  onOpenDiagnostic,
  onSelectCatalogItem,
}) => {
  const source = catalogItems && catalogItems.length > 0 ? catalogItems : CATALOG_ITEMS;
  const saasAndCustom = source.filter(
    (item) => item.category === 'saas' || item.id === 'sistema-sob-medida'
  );

  return (
    <div>
      <PageHeaderBanner
        page={page}
        onNavigate={onNavigate}
        primaryActionLabel={page.ctaLabel || 'Simular SaaS ou Sistema'}
        onPrimaryAction={() => onOpenDiagnostic(page.ctaObjective || 'Site + Sistema Sob Medida')}
      />

      <EditableBodySection page={page} />

      <section className="bg-[#111827] text-[#F8FAFC] py-16 lg:py-20 border-b border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {saasAndCustom.map((item) => (
              <article
                key={item.id}
                className="bg-[#18181B] border border-[#27272A] hover:border-[#F97316] rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-xl text-white">{item.name}</h2>
                    <span className="font-mono text-xs text-[#F97316]">{item.badgeText}</span>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">{item.description}</p>
                  <ul className="space-y-1.5 pt-2 text-xs text-zinc-300">
                    {item.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#F97316] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#27272A] flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-zinc-400">{item.stack.join(' · ')}</span>
                  <button
                    type="button"
                    onClick={() => onSelectCatalogItem(item)}
                    className="text-xs font-semibold text-[#F97316] hover:text-[#FF5500] cursor-pointer whitespace-nowrap"
                  >
                    Ver Especificação
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <GeoAndFaqSection page={page} />
    </div>
  );
};

export const VpsCpanelPage: React.FC<SubPageProps> = ({
  page,
  catalogItems,
  onNavigate,
  onOpenDiagnostic,
  onSelectCatalogItem,
}) => {
  const source = catalogItems && catalogItems.length > 0 ? catalogItems : CATALOG_ITEMS;
  const vpsItems = source.filter((item) => item.category === 'vps');

  return (
    <div>
      <PageHeaderBanner
        page={page}
        onNavigate={onNavigate}
        primaryActionLabel={page.ctaLabel || 'Dimensionar VPS cPanel'}
        onPrimaryAction={() => onOpenDiagnostic(page.ctaObjective || 'VPS cPanel Gerenciada')}
      />

      <EditableBodySection page={page} />

      <section className="bg-[#111827] text-[#F8FAFC] py-16 lg:py-20 border-b border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {vpsItems.map((vps) => (
              <div
                key={vps.id}
                className="bg-[#18181B] border border-[#27272A] hover:border-[#F97316] rounded-xl p-7 flex flex-col justify-between gap-6 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-2xl text-white">{vps.name}</h2>
                    <span className="font-mono text-xs text-[#F97316]">{vps.priceIndicator}</span>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">{vps.description}</p>
                  <div className="grid grid-cols-3 gap-3">
                    {vps.stack.map((spec) => (
                      <div
                        key={spec}
                        className="bg-[#09090B] border border-[#27272A] rounded-md p-3 text-center font-mono text-xs text-white tabular-nums"
                      >
                        {spec}
                      </div>
                    ))}
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-zinc-300 pt-2">
                    {vps.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#27272A]">
                  <span className="text-xs text-zinc-400">{vps.architectureNote}</span>
                  <button
                    type="button"
                    onClick={() => onSelectCatalogItem(vps)}
                    className="bg-[#F97316] hover:bg-[#FF5500] text-white text-xs font-semibold px-4 py-2.5 rounded-md whitespace-nowrap cursor-pointer"
                  >
                    Ver Plano Completo
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <Server className="w-5 h-5 text-[#F97316]" aria-hidden="true" />,
                title: 'WHM / cPanel Completo',
                desc: 'Gerenciamento isolado de domínios, contas de e-mail, bancos PostgreSQL/MySQL e versões PHP/Node.',
              },
              {
                icon: <HardDrive className="w-5 h-5 text-[#DC2626]" aria-hidden="true" />,
                title: 'Discos NVMe RAID-10',
                desc: 'Leitura e escrita corporativa para zerar gargalos de TTFB em sites, lojas e APIs.',
              },
              {
                icon: <Cpu className="w-5 h-5 text-[#F97316]" aria-hidden="true" />,
                title: 'Migração Assistida Sem Downtime',
                desc: 'Nossa engenharia transfere seus arquivos, bancos e DNS sem tirar sua operação do ar.',
              },
            ].map((feat) => (
              <div key={feat.title} className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-2">
                {feat.icon}
                <h3 className="font-display font-bold text-base text-white">{feat.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <GeoAndFaqSection page={page} />
    </div>
  );
};

export const SitesLpsPage: React.FC<SubPageProps> = ({
  page,
  onNavigate,
  onOpenDiagnostic,
}) => {
  return (
    <div>
      <PageHeaderBanner
        page={page}
        onNavigate={onNavigate}
        primaryActionLabel={page.ctaLabel || 'Orçar Site ou Landing Page'}
        onPrimaryAction={() => onOpenDiagnostic(page.ctaObjective || 'Landing Page + SEO/GEO')}
      />

      <EditableBodySection page={page} />

      <section className="bg-[#111827] text-[#F8FAFC] py-16 lg:py-20 border-b border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-[#18181B] border border-[#F97316]/70 rounded-xl p-7 space-y-4">
            <div className="font-mono text-xs text-[#F97316]">STACK DE ALTA VELOCIDADE</div>
            <h2 className="font-display font-bold text-2xl text-white">
              Landing Pages (/l/*) em React + Node
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Ideal para campanhas de performance, captação B2B e páginas conectadas diretamente ao CRM OZGESTOR com Core Web Vitals acima de 95.
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                <span>Carregamento sub-segundo e zero plugins vulneráveis</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                <span>Rastreamento nativo de UTMs e envio via webhook ao CRM</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                <span>Schema.org JSON-LD dinâmico por rota /l/*</span>
              </li>
            </ul>
          </div>

          <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-7 space-y-4">
            <div className="font-mono text-xs text-zinc-400">AUTONOMIA EDITORIAL</div>
            <h2 className="font-display font-bold text-2xl text-white">
              Sites &amp; LPs em WordPress VPS Gerenciado
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Suporte opcional a WordPress endurecido em VPS cPanel NVMe para times de marketing que precisam publicar artigos e editar blocos com autonomia.
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                <span>Configuração estilo Yoast SEO &amp; GEO integrada</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                <span>Cache avançado, Redis e firewall na camada da VPS</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                <span>Backup diário automatizado e AutoSSL</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <GeoAndFaqSection page={page} />
    </div>
  );
};

export const SeoGeoPage: React.FC<SubPageProps> = ({
  page,
  homeContent,
  onNavigate,
  onOpenDiagnostic,
}) => {
  return (
    <div>
      <PageHeaderBanner
        page={page}
        onNavigate={onNavigate}
        primaryActionLabel={page.ctaLabel || 'Auditar SEO & GEO do Projeto'}
        onPrimaryAction={() => onOpenDiagnostic(page.ctaObjective || 'Landing Page + SEO/GEO')}
      />

      <EditableBodySection page={page} />

      <AcquisitionAndProcess homeContent={homeContent} />

      {/* Live Schema.org & GEO Inspector */}
      <section className="bg-[#111827] text-[#F8FAFC] py-16 border-b border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-xs text-[#F97316]">INDEXAÇÃO PARA MOTORES DE IA</div>
            <h2 className="font-display font-bold text-2xl text-white">
              SEO Tradicional vs. GEO (Generative Engine Optimization)
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Enquanto o SEO posiciona links no Google e Google Maps, o GEO prepara sua marca para ser citada com precisão nas respostas de ChatGPT, Gemini e Perplexity usando fatos estruturados e Schema.org.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/admin-seo')}
              className="inline-flex items-center gap-2 border border-[#F97316] text-[#F97316] hover:bg-[#F97316] hover:text-white text-xs font-semibold px-4 py-2.5 rounded-md transition-colors cursor-pointer"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>Abrir Gerenciador CMS &amp; SEO/GEO</span>
            </button>
          </div>

          <div className="lg:col-span-7 bg-[#09090B] border border-[#27272A] rounded-xl p-5 font-mono text-xs text-zinc-300 overflow-x-auto">
            <div className="text-zinc-500 mb-2">JSON-LD ativo nesta página ({page.slug})</div>
            <pre className="leading-relaxed">
              {JSON.stringify(
                {
                  '@context': 'https://schema.org',
                  '@type': page.schemaType,
                  name: page.seoTitle,
                  areaServed: page.geoRegion,
                  description: page.geoSummary,
                  knowsAbout: page.geoFacts,
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      </section>

      <GeoAndFaqSection page={page} />
    </div>
  );
};

export const ProjetosPage: React.FC<SubPageProps> = ({
  page,
  catalogItems,
  homeContent,
  onNavigate,
  onOpenDiagnostic,
  onSelectCatalogItem,
}) => {
  const [tab, setTab] = useState<CatalogCategory>('todos');

  return (
    <div>
      <PageHeaderBanner
        page={page}
        onNavigate={onNavigate}
        primaryActionLabel={page.ctaLabel || 'Iniciar Novo Projeto'}
        onPrimaryAction={() => onOpenDiagnostic(page.ctaObjective || 'Site + Sistema Sob Medida')}
      />
      <EditableBodySection page={page} />
      <EcosystemCatalog
        items={catalogItems}
        kicker={homeContent?.catalogKicker}
        title={homeContent?.catalogTitle}
        subtitle={homeContent?.catalogSubtitle}
        activeTab={tab}
        onTabChange={setTab}
        onSelectItem={onSelectCatalogItem}
      />
      <GeoAndFaqSection page={page} />
    </div>
  );
};

export const ProcessoPage: React.FC<SubPageProps> = ({
  page,
  homeContent = DEFAULT_HOME_CONTENT,
  onNavigate,
  onOpenDiagnostic,
}) => {
  const steps =
    homeContent.processSteps.length > 0
      ? homeContent.processSteps
      : DEFAULT_HOME_CONTENT.processSteps;

  return (
    <div>
      <PageHeaderBanner
        page={page}
        onNavigate={onNavigate}
        primaryActionLabel={page.ctaLabel || 'Agendar Diagnóstico'}
        onPrimaryAction={() => onOpenDiagnostic(page.ctaObjective || 'Site + Sistema Sob Medida')}
      />

      <EditableBodySection page={page} />

      <section className="bg-white text-[#0F172A] py-16 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step, idx) => (
              <div
                key={`${step.number}-${idx}`}
                className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xl font-bold text-[#F97316] tabular-nums">
                      {step.number}.
                    </span>
                    <span className="text-xs font-mono text-slate-500">{step.subtitle}</span>
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#0F172A]">{step.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
                </div>
                <div className="pt-3 border-t border-[#E2E8F0] text-xs font-mono text-slate-700">
                  Entrega: {step.deliverable}
                </div>
              </div>
            ))}
          </div>

          {/* Roadmap MVP 2 */}
          <div className="bg-[#09090B] text-[#F8FAFC] border border-[#DC2626]/70 rounded-xl p-7 sm:p-8 space-y-6">
            <div className="flex items-center gap-2 font-mono text-xs text-[#EF4444]">
              <Workflow className="w-4 h-4" aria-hidden="true" />
              <span>EVOLUÇÃO CONTÍNUA · ROADMAP MVP 2</span>
            </div>
            <h2 className="font-display font-bold text-2xl text-white">
              Automação n8n &amp; Atendimento IA integrado ao OZGESTOR
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ROADMAP_MVP2_ITEMS.map((item) => (
                <div key={item.phase} className="bg-[#18181B] border border-[#27272A] rounded-lg p-5 space-y-2">
                  <div className="font-mono text-xs text-[#F97316]">{item.phase}</div>
                  <h3 className="font-display font-bold text-base text-white">{item.title}</h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <GeoAndFaqSection page={page} />
    </div>
  );
};

export const BlogPage: React.FC<SubPageProps> = ({
  page,
  onNavigate,
  onOpenDiagnostic,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const categories = ['Todos', ...Array.from(new Set(BLOG_ARTICLES.map((a) => a.category)))];
  const visibleArticles =
    selectedCategory === 'Todos'
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div>
      <PageHeaderBanner
        page={page}
        onNavigate={onNavigate}
        primaryActionLabel={page.ctaLabel || 'Falar com Engenharia'}
        onPrimaryAction={() => onOpenDiagnostic(page.ctaObjective || 'Landing Page + SEO/GEO')}
      />

      <EditableBodySection page={page} />

      <section className="bg-[#F8FAFC] text-[#0F172A] py-16 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#09090B] text-white'
                    : 'bg-white text-slate-700 border border-[#E2E8F0] hover:border-[#F97316]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {visibleArticles.map((article) => (
              <article
                key={article.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#F97316]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h2 className="font-display font-bold text-xl text-[#0F172A] leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{article.excerpt}</p>
                </div>

                <ul className="space-y-2 pt-4 border-t border-[#E2E8F0] text-xs text-slate-700">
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
      </section>

      <GeoAndFaqSection page={page} />
    </div>
  );
};

export const CustomLandingPage: React.FC<SubPageProps> = ({
  page,
  homeContent = DEFAULT_HOME_CONTENT,
  onNavigate,
  onOpenDiagnostic,
}) => {
  const pillars =
    homeContent.mvp1Pillars.length > 0
      ? homeContent.mvp1Pillars
      : DEFAULT_HOME_CONTENT.mvp1Pillars;

  return (
    <div>
      <PageHeaderBanner
        page={page}
        onNavigate={onNavigate}
        primaryActionLabel={page.ctaLabel || 'Solicitar Proposta'}
        onPrimaryAction={() => onOpenDiagnostic(page.ctaObjective || 'Landing Page + SEO/GEO')}
      />

      <EditableBodySection page={page} />

      <section className="bg-[#111827] text-[#F8FAFC] py-16 border-b border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((pillar, idx) => (
            <div key={`${pillar.number}-${idx}`} className="bg-[#18181B] border border-[#27272A] rounded-xl p-6 space-y-2">
              <div className="font-mono text-xs text-[#F97316]">{pillar.number}.</div>
              <h2 className="font-display font-bold text-lg text-white">{pillar.title}</h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>

      <GeoAndFaqSection page={page} />

      <section className="bg-[#F8FAFC] text-[#0F172A] py-10 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
            Região atendida: {page.geoRegion}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Globe className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
            Rota indexável: {page.slug}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Layers className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
            Schema: {page.schemaType}
          </span>
        </div>
      </section>
    </div>
  );
};

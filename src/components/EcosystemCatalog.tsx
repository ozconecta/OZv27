import React from 'react';
import { ArrowUpRight, Cpu, Globe, Kanban, Package, Server, Shield, TrendingUp } from 'lucide-react';
import { DEFAULT_HOME_CONTENT } from '../../shared/seoTypes';
import { CATALOG_ITEMS, CatalogCategory, CatalogItem } from '../data/ozData';

interface EcosystemCatalogProps {
  items?: CatalogItem[];
  kicker?: string;
  title?: string;
  subtitle?: string;
  activeTab: CatalogCategory;
  onTabChange: (tab: CatalogCategory) => void;
  onSelectItem: (item: CatalogItem) => void;
}

const TABS: Array<{ id: CatalogCategory; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'saas', label: 'Produtos SaaS' },
  { id: 'sob-medida', label: 'Sob Medida & LPs' },
  { id: 'vps', label: 'Hospedagem VPS cPanel' },
];

const BadgeLabel: React.FC<{ text: string; variant: CatalogItem['badgeVariant'] }> = ({
  text,
  variant,
}) => {
  const styles: Record<CatalogItem['badgeVariant'], string> = {
    orange: 'bg-[#F97316]/15 text-[#F97316] border border-[#F97316]/40',
    red: 'bg-[#DC2626]/15 text-[#EF4444] border border-[#DC2626]/40',
    white: 'bg-white text-[#09090B] border border-white',
    gray: 'bg-[#27272A] text-zinc-200 border border-zinc-600/50',
  };

  return (
    <span
      className={`inline-block rounded-sm px-2 py-0.5 text-[11px] font-mono font-medium whitespace-nowrap shrink-0 ${styles[variant]}`}
    >
      {text}
    </span>
  );
};

const CardMiniPreview: React.FC<{ kind: CatalogItem['previewKind'] }> = ({ kind }) => {
  switch (kind) {
    case 'gestorplus':
      return (
        <div className="h-24 bg-[#09090B] border border-[#27272A] rounded-md p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
              Fluxo & DRE
            </span>
            <span className="text-zinc-200 tabular-nums">+18.4%</span>
          </div>
          <div className="flex items-end gap-1.5 h-10">
            {[35, 50, 44, 66, 75, 92].map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-xs ${i >= 4 ? 'bg-[#F97316]' : 'bg-[#27272A]'}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      );

    case 'ozgestor':
      return (
        <div className="h-24 bg-[#09090B] border border-[#27272A] rounded-md p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
            <span className="flex items-center gap-1">
              <Kanban className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
              Funil CRM
            </span>
            <span className="text-[#F97316] tabular-nums">38 leads</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {['Novo', 'Qualif.', 'Proposta'].map((col, idx) => (
              <div key={col} className="bg-[#18181B] border border-[#27272A] rounded p-1.5 space-y-1">
                <div className="text-[9px] text-zinc-400 truncate">{col}</div>
                <div className={`h-1.5 rounded-xs ${idx === 1 ? 'bg-[#F97316]' : 'bg-zinc-600'}`} />
                <div className="h-1.5 w-2/3 rounded-xs bg-[#27272A]" />
              </div>
            ))}
          </div>
        </div>
      );

    case 'broox':
      return (
        <div className="h-24 bg-[#09090B] border border-[#27272A] rounded-md p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
            <span>Rotinas & SLA</span>
            <span className="text-zinc-200 tabular-nums">94% no prazo</span>
          </div>
          <div className="space-y-1.5">
            {[
              { label: 'Ordem #412', pct: '100%' },
              { label: 'Ordem #413', pct: '72%' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-[10px] font-mono">
                <span className="text-zinc-400 shrink-0">{item.label}</span>
                <div className="flex-1 h-1.5 bg-[#18181B] rounded-xs overflow-hidden">
                  <div className="h-full bg-[#F97316]" style={{ width: item.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'ozmart':
      return (
        <div className="h-24 bg-[#09090B] border border-[#27272A] rounded-md p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
            <span className="flex items-center gap-1">
              <Package className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
              Catálogo B2B
            </span>
            <span className="text-zinc-200 tabular-nums">0% taxa</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-[#18181B] border border-[#27272A] rounded p-1.5 flex flex-col justify-between h-12"
              >
                <div className="w-full h-3 bg-[#27272A] rounded-xs" />
                <div className="h-1.5 w-3/4 bg-[#F97316]/80 rounded-xs" />
              </div>
            ))}
          </div>
        </div>
      );

    case 'custom':
      return (
        <div className="h-24 bg-[#09090B] border border-[#27272A] rounded-md p-2.5 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span className="flex items-center gap-1">
              <Cpu className="w-3 h-3 text-[#EF4444]" aria-hidden="true" />
              docker-compose.yml
            </span>
            <span className="text-[#EF4444]">Full-Stack</span>
          </div>
          <div className="text-[10px] text-zinc-300 space-y-0.5 leading-tight">
            <div className="truncate">api-express · porta 3000</div>
            <div className="truncate text-zinc-400">client-react · vite build</div>
            <div className="truncate text-zinc-500">postgres-16 · volume nvme</div>
          </div>
        </div>
      );

    case 'landing':
      return (
        <div className="h-24 bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] rounded-md p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-600">
            <span className="flex items-center gap-1">
              <Globe className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
              /l/captura-b2b
            </span>
            <span className="font-semibold text-[#0F172A] tabular-nums">CWV 99</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 space-y-1">
              <div className="h-2 w-4/5 bg-slate-900 rounded-xs" />
              <div className="h-1.5 w-3/5 bg-slate-300 rounded-xs" />
            </div>
            <div className="w-12 h-6 bg-[#F97316] rounded-xs" />
          </div>
        </div>
      );

    case 'vps-start':
      return (
        <div className="h-24 bg-[#09090B] border border-[#27272A] rounded-md p-2.5 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span className="flex items-center gap-1">
              <Server className="w-3 h-3 text-zinc-300" aria-hidden="true" />
              cPanel / WHM
            </span>
            <span className="text-zinc-200 tabular-nums">99.98% SLA</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="bg-[#18181B] border border-[#27272A] rounded px-2 py-1 text-zinc-300">
              AutoSSL Ativo
            </div>
            <div className="bg-[#18181B] border border-[#27272A] rounded px-2 py-1 text-zinc-300">
              Backup Diário
            </div>
          </div>
        </div>
      );

    case 'vps-pro':
      return (
        <div className="h-24 bg-[#09090B] border border-[#27272A] rounded-md p-2.5 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#EF4444]" aria-hidden="true" />
              Cluster Isolado
            </span>
            <span className="text-[#EF4444] tabular-nums">NVMe RAID</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-zinc-300">
              <span>Carga CPU</span>
              <span className="tabular-nums text-[#F97316]">18%</span>
            </div>
            <div className="h-1.5 bg-[#18181B] rounded-xs overflow-hidden">
              <div className="h-full w-1/5 bg-[#EF4444]" />
            </div>
          </div>
        </div>
      );
  }
};

export const EcosystemCatalog: React.FC<EcosystemCatalogProps> = ({
  items,
  kicker = DEFAULT_HOME_CONTENT.catalogKicker,
  title = DEFAULT_HOME_CONTENT.catalogTitle,
  subtitle = DEFAULT_HOME_CONTENT.catalogSubtitle,
  activeTab,
  onTabChange,
  onSelectItem,
}) => {
  const sourceItems = items && items.length > 0 ? items : CATALOG_ITEMS;
  const filteredItems =
    activeTab === 'todos'
      ? sourceItems
      : sourceItems.filter((item) => item.category === activeTab);

  return (
    <section id="catalogo" className="bg-[#111827] text-[#F8FAFC] py-20 lg:py-24 border-b border-[#27272A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="font-mono text-xs text-[#F97316] tracking-wide">
            {kicker}
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight text-balance">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-zinc-300">
            {subtitle}
          </p>
        </div>

        {/* Interactive Filter Tabs with #F97316 Underline */}
        <div
          className="mt-10 flex items-center justify-start sm:justify-center gap-2 sm:gap-6 border-b border-[#27272A] overflow-x-auto"
          role="tablist"
          aria-label="Filtrar ecossistema OZCONECTA"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`relative pb-3.5 px-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-t ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F97316]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 4x2 Grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="group bg-[#18181B] border border-[#27272A] hover:border-[#F97316] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors duration-200"
            >
              <div className="space-y-3.5">
                {/* Title + Badge */}
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display font-bold text-base text-[#F8FAFC] leading-snug">
                    {item.name}
                  </h3>
                  <BadgeLabel text={item.badgeText} variant={item.badgeVariant} />
                </div>

                {/* Mini UI Preview */}
                <CardMiniPreview kind={item.previewKind} />

                {/* Description */}
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#27272A]">
                {/* Stack Tags (clean unboxed monospace with middot separator) */}
                <div className="font-mono text-[11px] text-zinc-400 truncate">
                  {item.stack.join(' · ')}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs text-zinc-300 font-medium truncate">
                    {item.contractModel}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:text-[#FF5500] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded px-1 py-0.5"
                  >
                    <span>Ver Detalhes</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

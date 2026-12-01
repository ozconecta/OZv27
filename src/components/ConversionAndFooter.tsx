import React from 'react';
import { ArrowRight, Mail, MapPin, MessageCircle, Search, ShieldCheck } from 'lucide-react';
import { WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../data/ozData';
import { OzGeometricLogo } from './Navbar';

interface ConversionAndFooterProps {
  onRequestQuote: () => void;
  onOpenRoadmap: () => void;
  onNavigatePage: (slug: string) => void;
}

export const ConversionAndFooter: React.FC<ConversionAndFooterProps> = ({
  onRequestQuote,
  onOpenRoadmap,
  onNavigatePage,
}) => {
  const whatsappDirect = buildWhatsAppUrl(
    'Olá OZ Digital! Vim pelo site e gostaria de falar com o suporte técnico / comercial.'
  );

  const handleAnchorRoute = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    e.preventDefault();
    onNavigatePage(slug);
  };

  return (
    <footer className="bg-[#09090B] text-[#F8FAFC]">
      {/* Dual Conversion Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left Card (Orange Border) */}
          <div className="bg-[#18181B] border border-[#F97316] rounded-xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="font-mono text-xs text-[#F97316] tracking-wide">
                ENGENHARIA SOB MEDIDA &amp; SAAS
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight text-balance">
                Precisa de um Sistema Web ou SaaS Exclusivo?
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Solicite um escopo técnico personalizado com arquitetura React, Node/Express, Docker e deploy assistido em infraestrutura VPS dedicada.
              </p>
            </div>

            <div>
              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-sm px-6 py-3.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Solicitar Orçamento</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Card (Red Border) */}
          <div className="bg-[#18181B] border border-[#DC2626] rounded-xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="font-mono text-xs text-[#EF4444] tracking-wide">
                ROADMAP DE EVOLUÇÃO · MVP 2
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight text-balance">
                Automação n8n &amp; Atendimento IA (MVP 2)
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Antecipe a integração de agentes inteligentes no seu WhatsApp e CRM OZGESTOR para qualificar leads 24/7 sem perda de contexto comercial.
              </p>
            </div>

            <div>
              <button
                type="button"
                onClick={onOpenRoadmap}
                className="inline-flex items-center gap-2 bg-transparent hover:bg-[#09090B] text-[#F8FAFC] border border-[#DC2626] hover:border-[#EF4444] font-semibold text-sm px-6 py-3.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444]"
              >
                <span>Conhecer Roadmap</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Column Technical Footer */}
      <div className="border-t border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Column 1: Brand & Institutional */}
            <div className="space-y-4">
              <a
                href="/"
                onClick={(e) => handleAnchorRoute(e, '/')}
                className="inline-flex items-center gap-2.5"
              >
                <OzGeometricLogo className="w-7 h-7 shrink-0" />
                <span className="font-display font-extrabold tracking-tight text-lg text-white">
                  OZ DIGITAL
                </span>
              </a>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Engenharia de Software B2B, plataformas SaaS recorrentes, hospedagem VPS cPanel gerenciada e motores de aquisição orgânica SEO/GEO.
              </p>
            </div>

            {/* Column 2: Soluções (Dedicated URLs) */}
            <div className="space-y-3.5">
              <h3 className="font-display font-bold text-sm text-white">Soluções</h3>
              <ul className="space-y-2.5 text-sm text-zinc-400">
                <li>
                  <a
                    href="/sistemas-saas"
                    onClick={(e) => handleAnchorRoute(e, '/sistemas-saas')}
                    className="hover:text-[#F97316] transition-colors"
                  >
                    Produtos SaaS &amp; Sob Medida
                  </a>
                </li>
                <li>
                  <a
                    href="/vps-cpanel"
                    onClick={(e) => handleAnchorRoute(e, '/vps-cpanel')}
                    className="hover:text-[#F97316] transition-colors"
                  >
                    VPS cPanel Gerenciada
                  </a>
                </li>
                <li>
                  <a
                    href="/sites-lps"
                    onClick={(e) => handleAnchorRoute(e, '/sites-lps')}
                    className="hover:text-[#F97316] transition-colors"
                  >
                    Sites &amp; Landing Pages (/l/*)
                  </a>
                </li>
                <li>
                  <a
                    href="/seo-geo"
                    onClick={(e) => handleAnchorRoute(e, '/seo-geo')}
                    className="hover:text-[#F97316] transition-colors"
                  >
                    SEO Técnico &amp; GEO
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Empresa (Dedicated URLs + Yoast SEO/GEO Panel) */}
            <div className="space-y-3.5">
              <h3 className="font-display font-bold text-sm text-white">Empresa</h3>
              <ul className="space-y-2.5 text-sm text-zinc-400">
                <li>
                  <a
                    href="/"
                    onClick={(e) => handleAnchorRoute(e, '/')}
                    className="hover:text-[#F97316] transition-colors"
                  >
                    Início / Visão Geral
                  </a>
                </li>
                <li>
                  <a
                    href="/projetos"
                    onClick={(e) => handleAnchorRoute(e, '/projetos')}
                    className="hover:text-[#F97316] transition-colors"
                  >
                    Projetos
                  </a>
                </li>
                <li>
                  <a
                    href="/processo"
                    onClick={(e) => handleAnchorRoute(e, '/processo')}
                    className="hover:text-[#F97316] transition-colors"
                  >
                    Processo
                  </a>
                </li>
                <li>
                  <a
                    href="/blog"
                    onClick={(e) => handleAnchorRoute(e, '/blog')}
                    className="hover:text-[#F97316] transition-colors"
                  >
                    Blog
                  </a>
                </li>
                <li className="pt-1">
                  <a
                    href="/admin-seo"
                    onClick={(e) => handleAnchorRoute(e, '/admin-seo')}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#F97316] hover:text-[#FF5500] transition-colors"
                  >
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Painel SEO &amp; GEO (Yoast)</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Contato */}
            <div className="space-y-3.5">
              <h3 className="font-display font-bold text-sm text-white">Contato</h3>
              <ul className="space-y-3 text-sm text-zinc-400">
                <li>
                  <a
                    href={whatsappDirect}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-zinc-200 hover:text-[#F97316] transition-colors font-mono tabular-nums"
                  >
                    <MessageCircle className="w-4 h-4 text-[#F97316] shrink-0" aria-hidden="true" />
                    <span>WhatsApp {WHATSAPP_DISPLAY}</span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onRequestQuote}
                    className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
                    <span>Suporte Técnico</span>
                  </button>
                </li>
                <li className="inline-flex items-center gap-2 text-zinc-400">
                  <MapPin className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
                  <span>Florianópolis / SC</span>
                </li>
                <li>
                  <a
                    href="mailto:contato@ozdigital.com.br"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <Mail className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
                    <span>contato@ozdigital.com.br</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#27272A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
            <p>© {new Date().getFullYear()} OZ Digital. Todos os direitos reservados.</p>
            <p className="font-mono">Florianópolis, Santa Catarina · Engenharia SaaS &amp; Cloud</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

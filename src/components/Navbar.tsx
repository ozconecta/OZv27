import React, { useState } from 'react';
import { MessageCircle, Menu, X } from 'lucide-react';
import { PageSeoRecord } from '../../shared/seoTypes';
import { WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../data/ozData';

interface NavbarProps {
  currentSlug: string;
  navPages?: PageSeoRecord[];
  onNavigatePage: (slug: string) => void;
}

export const OzGeometricLogo: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="28" height="28" rx="4" stroke="#27272A" strokeWidth="1.5" fill="#18181B" />
    <path
      d="M9 11.5C9 9.567 10.567 8 12.5 8H14.5C16.433 8 18 9.567 18 11.5V20.5C18 22.433 16.433 24 14.5 24H12.5C10.567 24 9 22.433 9 20.5V11.5Z"
      stroke="#F8FAFC"
      strokeWidth="2.2"
    />
    <path
      d="M19.5 10H24.5L19.5 22H24.5"
      stroke="#F97316"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);

const FALLBACK_NAV_LINKS: Array<{ label: string; slug: string }> = [
  { label: 'Sistemas & SaaS', slug: '/sistemas-saas' },
  { label: 'VPS cPanel', slug: '/vps-cpanel' },
  { label: 'Sites & LPs', slug: '/sites-lps' },
  { label: 'SEO & GEO', slug: '/seo-geo' },
  { label: 'Projetos', slug: '/projetos' },
  { label: 'Processo', slug: '/processo' },
  { label: 'Blog', slug: '/blog' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentSlug,
  navPages = [],
  onNavigatePage,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const dynamicLinks = navPages
    .filter((p) => p.published && p.showInNav && p.slug !== '/')
    .sort((a, b) => a.navOrder - b.navOrder)
    .map((p) => ({ label: p.navLabel, slug: p.slug }));

  const navLinks = dynamicLinks.length > 0 ? dynamicLinks : FALLBACK_NAV_LINKS;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigatePage(slug);
  };

  const whatsappHref = buildWhatsAppUrl(
    'Olá equipe OZCONECTA! Gostaria de conversar sobre soluções SaaS, sistemas sob medida ou VPS cPanel.'
  );

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-[#09090B]/90 backdrop-blur-md border-b border-[#27272A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Geometric Brand Mark + Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex items-center gap-2.5 text-[#F8FAFC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded"
        >
          <OzGeometricLogo className="w-7 h-7 shrink-0" />
          <span className="font-display font-extrabold tracking-tight text-base sm:text-lg text-[#F8FAFC]">
            OZCONECTA
          </span>
        </a>

        {/* Zone 2: Desktop Navigation Links (Real Dedicated Page URLs) */}
        <nav aria-label="Navegação principal" className="hidden xl:flex items-center gap-5 overflow-x-auto">
          {navLinks.map((item) => {
            const isActive = currentSlug === item.slug;
            return (
              <a
                key={item.slug}
                href={item.slug}
                onClick={(e) => handleLinkClick(e, item.slug)}
                aria-current={isActive ? 'page' : undefined}
                className={`text-sm font-medium relative py-1 whitespace-nowrap shrink-0 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:bg-[#F97316] after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-sm ${
                  isActive
                    ? 'text-white after:w-full'
                    : 'text-zinc-300 hover:text-[#F8FAFC] after:w-0 hover:after:w-full'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary WhatsApp CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#FF5500] text-white font-semibold text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">WhatsApp</span>
            <span className="font-mono tabular-nums">{WHATSAPP_DISPLAY}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#27272A] bg-[#18181B] text-[#F8FAFC] hover:border-[#F97316] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#09090B] border-b border-[#27272A] px-4 py-4">
          <nav aria-label="Menu mobile" className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-7xl mx-auto">
            {navLinks.map((item) => {
              const isActive = currentSlug === item.slug;
              return (
                <a
                  key={item.slug}
                  href={item.slug}
                  onClick={(e) => handleLinkClick(e, item.slug)}
                  className={`px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate border ${
                    isActive
                      ? 'bg-[#18181B] text-white border-[#F97316]'
                      : 'bg-[#18181B] text-zinc-200 hover:text-white border-[#27272A] hover:border-[#F97316]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};

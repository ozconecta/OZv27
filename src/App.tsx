/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DEFAULT_SEO_PAGES, PageSeoRecord } from '../shared/seoTypes';
import { AcquisitionAndProcess } from './components/AcquisitionAndProcess';
import { ConversionAndFooter } from './components/ConversionAndFooter';
import { DiagnosticBarAndMetrics } from './components/DiagnosticBarAndMetrics';
import { DiagnosticModal } from './components/DiagnosticModal';
import { EcosystemCatalog } from './components/EcosystemCatalog';
import { HeroCarousel } from './components/HeroCarousel';
import { Navbar } from './components/Navbar';
import {
  BlogPage,
  CustomLandingPage,
  ProcessoPage,
  ProjetosPage,
  SeoGeoPage,
  SistemasSaasPage,
  SitesLpsPage,
  VpsCpanelPage,
} from './components/PageViews';
import { ProductDetailModal, RoadmapModal } from './components/SecondaryModals';
import { SeoAdminPanel } from './components/SeoAdminPanel';
import { VirtualConsultantWidget } from './components/VirtualConsultantWidget';
import {
  CatalogCategory,
  CatalogItem,
  DiagnosticObjective,
  DiagnosticTiming,
} from './data/ozData';
import { normalizeClientSlug, syncHeadMetadata } from './utils/seoClient';

export default function App() {
  const [currentSlug, setCurrentSlug] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizeClientSlug(window.location.pathname) : '/'
  );
  const [pages, setPages] = useState<PageSeoRecord[]>(DEFAULT_SEO_PAGES);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [catalogTab, setCatalogTab] = useState<CatalogCategory>('todos');
  const [diagnosticObjective, setDiagnosticObjective] =
    useState<DiagnosticObjective>('Assinar um SaaS');
  const [diagnosticTiming, setDiagnosticTiming] = useState<DiagnosticTiming>('Imediato');

  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<CatalogItem | null>(null);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);

  // Load SEO/GEO page records from Express backend
  useEffect(() => {
    fetch('/api/pages')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { pages?: PageSeoRecord[] } | null) => {
        if (data?.pages && Array.isArray(data.pages) && data.pages.length > 0) {
          setPages(data.pages);
        }
      })
      .catch(() => {});
  }, []);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setCurrentSlug(normalizeClientSlug(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Active page record & head meta/JSON-LD sync
  const activePage: PageSeoRecord =
    pages.find((p) => normalizeClientSlug(p.slug) === currentSlug) ??
    pages.find((p) => p.slug === '/') ??
    DEFAULT_SEO_PAGES[0];

  useEffect(() => {
    if (currentSlug === '/admin-seo') {
      document.title = 'Painel SEO & GEO Estilo Yoast — OZ Digital';
      return;
    }
    syncHeadMetadata(activePage);
  }, [activePage, currentSlug]);

  const navigateToPage = (rawSlug: string) => {
    const targetSlug = normalizeClientSlug(rawSlug);
    if (typeof window !== 'undefined' && normalizeClientSlug(window.location.pathname) !== targetSlug) {
      window.history.pushState({}, '', targetSlug);
    }
    setCurrentSlug(targetSlug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDiagnostic = (presetObjective?: DiagnosticObjective) => {
    if (presetObjective) {
      setDiagnosticObjective(presetObjective);
    }
    setIsDiagnosticOpen(true);
  };

  const renderRouteContent = () => {
    if (currentSlug === '/admin-seo') {
      return (
        <SeoAdminPanel
          pages={pages}
          adminToken={adminToken}
          onSetAdminToken={setAdminToken}
          onPagesUpdated={(updatedPages) => setPages(updatedPages)}
          onNavigatePage={navigateToPage}
        />
      );
    }

    if (currentSlug === '/sistemas-saas') {
      return (
        <SistemasSaasPage
          page={activePage}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    if (currentSlug === '/vps-cpanel') {
      return (
        <VpsCpanelPage
          page={activePage}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    if (currentSlug === '/sites-lps') {
      return (
        <SitesLpsPage
          page={activePage}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    if (currentSlug === '/seo-geo') {
      return (
        <SeoGeoPage
          page={activePage}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    if (currentSlug === '/projetos') {
      return (
        <ProjetosPage
          page={activePage}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    if (currentSlug === '/processo') {
      return (
        <ProcessoPage
          page={activePage}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    if (currentSlug === '/blog') {
      return (
        <BlogPage
          page={activePage}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    if (currentSlug !== '/' && pages.some((p) => normalizeClientSlug(p.slug) === currentSlug)) {
      return (
        <CustomLandingPage
          page={activePage}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    // Default Home Page (/)
    return (
      <>
        <HeroCarousel
          onExploreSolutions={() => navigateToPage('/projetos')}
          onSimulateProject={(preset) => handleOpenDiagnostic(preset)}
        />

        <DiagnosticBarAndMetrics
          objective={diagnosticObjective}
          timing={diagnosticTiming}
          onChangeObjective={setDiagnosticObjective}
          onChangeTiming={setDiagnosticTiming}
          onStartDiagnostic={() => handleOpenDiagnostic()}
        />

        <EcosystemCatalog
          activeTab={catalogTab}
          onTabChange={setCatalogTab}
          onSelectItem={(item) => setSelectedCatalogItem(item)}
        />

        <AcquisitionAndProcess />
      </>
    );
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F8FAFC]">
      <Navbar currentSlug={currentSlug} onNavigatePage={navigateToPage} />

      <main>{renderRouteContent()}</main>

      <ConversionAndFooter
        onRequestQuote={() => handleOpenDiagnostic('Site + Sistema Sob Medida')}
        onOpenRoadmap={() => setIsRoadmapOpen(true)}
        onNavigatePage={navigateToPage}
      />

      <VirtualConsultantWidget
        onApplyToDiagnosticModal={(objective) => handleOpenDiagnostic(objective)}
      />

      <DiagnosticModal
        isOpen={isDiagnosticOpen}
        objective={diagnosticObjective}
        timing={diagnosticTiming}
        onChangeObjective={setDiagnosticObjective}
        onChangeTiming={setDiagnosticTiming}
        onClose={() => setIsDiagnosticOpen(false)}
      />

      <ProductDetailModal
        item={selectedCatalogItem}
        onClose={() => setSelectedCatalogItem(null)}
        onSimulateItem={(preset) => handleOpenDiagnostic(preset)}
      />

      <RoadmapModal
        isOpen={isRoadmapOpen}
        onClose={() => setIsRoadmapOpen(false)}
      />
    </div>
  );
}

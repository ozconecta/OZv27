/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  CmsHomeContent,
  DEFAULT_HOME_CONTENT,
  DEFAULT_SEO_PAGES,
  PageSeoRecord,
} from '../shared/seoTypes';
import { AcquisitionAndProcess } from './components/AcquisitionAndProcess';
import { ConversionAndFooter } from './components/ConversionAndFooter';
import { DiagnosticBarAndMetrics } from './components/DiagnosticBarAndMetrics';
import { DiagnosticModal } from './components/DiagnosticModal';
import { EcosystemCatalog } from './components/EcosystemCatalog';
import { ErrorBoundary } from './components/ErrorBoundary';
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
  CATALOG_ITEMS,
  CatalogCategory,
  CatalogItem,
  DiagnosticObjective,
  DiagnosticTiming,
} from './data/ozData';
import {
  subscribeCatalogItems,
  subscribeHomeContent,
  subscribePublishedPages,
} from './services/cmsFirestore';
import { normalizeClientSlug, syncHeadMetadata } from './utils/seoClient';

export default function App() {
  const [currentSlug, setCurrentSlug] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizeClientSlug(window.location.pathname) : '/'
  );
  const [pages, setPages] = useState<PageSeoRecord[]>(DEFAULT_SEO_PAGES);
  const [homeContent, setHomeContent] = useState<CmsHomeContent>(DEFAULT_HOME_CONTENT);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(CATALOG_ITEMS);

  const [catalogTab, setCatalogTab] = useState<CatalogCategory>('todos');
  const [diagnosticObjective, setDiagnosticObjective] =
    useState<DiagnosticObjective>('Assinar um SaaS');
  const [diagnosticTiming, setDiagnosticTiming] = useState<DiagnosticTiming>('Imediato');

  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<CatalogItem | null>(null);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);

  // Real-time Firestore CMS subscriptions
  useEffect(() => {
    const unsubPages = subscribePublishedPages((livePages) => {
      setPages(livePages);
    });
    const unsubHome = subscribeHomeContent((liveHome) => {
      setHomeContent(liveHome);
    });
    const unsubCatalog = subscribeCatalogItems((liveCatalog) => {
      setCatalogItems(liveCatalog);
    });

    return () => {
      unsubPages();
      unsubHome();
      unsubCatalog();
    };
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
    if (currentSlug === '/admin-seo' || currentSlug === '/admin') {
      document.title = 'Gerenciador CMS & SEO/GEO Estilo Yoast — OZCONECTA';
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
    if (currentSlug === '/admin-seo' || currentSlug === '/admin') {
      return <SeoAdminPanel onNavigatePage={navigateToPage} />;
    }

    if (currentSlug === '/sistemas-saas') {
      return (
        <SistemasSaasPage
          page={activePage}
          catalogItems={catalogItems}
          homeContent={homeContent}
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
          catalogItems={catalogItems}
          homeContent={homeContent}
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
          catalogItems={catalogItems}
          homeContent={homeContent}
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
          catalogItems={catalogItems}
          homeContent={homeContent}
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
          catalogItems={catalogItems}
          homeContent={homeContent}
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
          catalogItems={catalogItems}
          homeContent={homeContent}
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
          catalogItems={catalogItems}
          homeContent={homeContent}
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
          catalogItems={catalogItems}
          homeContent={homeContent}
          onNavigate={navigateToPage}
          onOpenDiagnostic={handleOpenDiagnostic}
          onSelectCatalogItem={setSelectedCatalogItem}
        />
      );
    }

    // Default Home Page (/) fully driven by Firestore cms_home & cms_catalog
    return (
      <>
        <HeroCarousel
          slides={homeContent.heroSlides}
          primaryCtaLabel={homeContent.heroPrimaryCta}
          secondaryCtaLabel={homeContent.heroSecondaryCta}
          onExploreSolutions={() => navigateToPage('/projetos')}
          onSimulateProject={(preset) => handleOpenDiagnostic(preset)}
        />

        <DiagnosticBarAndMetrics
          homeContent={homeContent}
          objective={diagnosticObjective}
          timing={diagnosticTiming}
          onChangeObjective={setDiagnosticObjective}
          onChangeTiming={setDiagnosticTiming}
          onStartDiagnostic={() => handleOpenDiagnostic()}
        />

        <EcosystemCatalog
          items={catalogItems}
          kicker={homeContent.catalogKicker}
          title={homeContent.catalogTitle}
          subtitle={homeContent.catalogSubtitle}
          activeTab={catalogTab}
          onTabChange={setCatalogTab}
          onSelectItem={(item) => setSelectedCatalogItem(item)}
        />

        <AcquisitionAndProcess homeContent={homeContent} />
      </>
    );
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#09090B] text-[#F8FAFC]">
        <Navbar
          currentSlug={currentSlug}
          navPages={pages}
          onNavigatePage={navigateToPage}
        />

        <main>{renderRouteContent()}</main>

        <ConversionAndFooter
          homeContent={homeContent}
          navPages={pages}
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
    </ErrorBoundary>
  );
}

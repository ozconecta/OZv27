import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  FileText,
  Globe,
  Home,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  CmsHomeContent,
  DEFAULT_HOME_CONTENT,
  DEFAULT_SEO_PAGES,
  DiagnosticObjective,
  FaqItem,
  HomeHeroSlide,
  HomeMetricItem,
  HomePillarItem,
  HomeProcessStep,
  LeadRecord,
  PageSeoRecord,
  RobotsDirective,
  SchemaTypeOption,
} from '../../shared/seoTypes';
import { CATALOG_ITEMS, CatalogCategory, CatalogItem } from '../data/ozData';
import { auth, AUTHORIZED_ADMIN_EMAIL, googleAuthProvider } from '../lib/firebase';
import {
  createCmsPage,
  deleteCatalogItem,
  deleteCmsPage,
  deleteLeadSubmission,
  normalizePageSlug,
  sanitizeId,
  saveCmsHomeContent,
  seedInitialCmsIfEmpty,
  subscribeAllPagesAdmin,
  subscribeCatalogItems,
  subscribeHomeContent,
  subscribeLeads,
  updateCmsPage,
  upsertCatalogItem,
} from '../services/cmsFirestore';
import { runYoastSeoAnalysis } from '../utils/seoClient';

interface SeoAdminPanelProps {
  onNavigatePage: (slug: string) => void;
}

type PanelTab = 'pages' | 'home' | 'catalog' | 'leads';
type PageEditorSubTab = 'content' | 'seo' | 'geo' | 'social';

const SCHEMA_OPTIONS: SchemaTypeOption[] = [
  'Organization',
  'WebPage',
  'SoftwareApplication',
  'Service',
  'CollectionPage',
  'Blog',
];

const ROBOTS_OPTIONS: RobotsDirective[] = ['index, follow', 'noindex, follow', 'noindex, nofollow'];

const OBJECTIVE_OPTIONS: DiagnosticObjective[] = [
  'Assinar um SaaS',
  'Site + Sistema Sob Medida',
  'VPS cPanel Gerenciada',
  'Landing Page + SEO/GEO',
];

const PREVIEW_KIND_OPTIONS: CatalogItem['previewKind'][] = [
  'gestorplus',
  'ozgestor',
  'broox',
  'ozmart',
  'custom',
  'landing',
  'vps-start',
  'vps-pro',
];

const BADGE_VARIANT_OPTIONS: CatalogItem['badgeVariant'][] = ['orange', 'red', 'white', 'gray'];

const CATEGORY_OPTIONS: Array<{ value: Exclude<CatalogCategory, 'todos'>; label: string }> = [
  { value: 'saas', label: 'Produtos SaaS' },
  { value: 'sob-medida', label: 'Sob Medida & LPs' },
  { value: 'vps', label: 'Hospedagem VPS cPanel' },
];

export const SeoAdminPanel: React.FC<SeoAdminPanelProps> = ({ onNavigatePage }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [panelTab, setPanelTab] = useState<PanelTab>('pages');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmSeedReset, setConfirmSeedReset] = useState(false);

  // Live Firestore Admin Data
  const [pages, setPages] = useState<PageSeoRecord[]>(DEFAULT_SEO_PAGES);
  const [homeDraft, setHomeDraft] = useState<CmsHomeContent>(DEFAULT_HOME_CONTENT);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(CATALOG_ITEMS);
  const [leads, setLeads] = useState<LeadRecord[]>([]);

  // Page Editor State
  const [selectedPageId, setSelectedPageId] = useState<string>('home');
  const [pageDraft, setPageDraft] = useState<PageSeoRecord>(DEFAULT_SEO_PAGES[0]);
  const [pageSubTab, setPageSubTab] = useState<PageEditorSubTab>('content');
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [secondaryKwInput, setSecondaryKwInput] = useState('');
  const [newParagraphInput, setNewParagraphInput] = useState('');
  const [newHighlightInput, setNewHighlightInput] = useState('');
  const [newFactInput, setNewFactInput] = useState('');
  const [confirmDeletePageId, setConfirmDeletePageId] = useState<string | null>(null);

  // New Page Form State
  const [newPageOpen, setNewPageOpen] = useState(false);
  const [newPageSlug, setNewPageSlug] = useState('/l/nova-landing-page');
  const [newPageLabel, setNewPageLabel] = useState('');
  const [newPageShowInNav, setNewPageShowInNav] = useState(false);

  // Catalog Editor State
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>(CATALOG_ITEMS[0].id);
  const [catalogDraft, setCatalogDraft] = useState<CatalogItem>(CATALOG_ITEMS[0]);
  const [isCreatingCatalog, setIsCreatingCatalog] = useState(false);
  const [catalogStackInput, setCatalogStackInput] = useState(CATALOG_ITEMS[0].stack.join(', '));
  const [confirmDeleteCatalogId, setConfirmDeleteCatalogId] = useState<string | null>(null);

  // Home Draft bullet helper
  const [newAcqBullet, setNewAcqBullet] = useState('');

  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase() &&
    user?.emailVerified === true;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isAuthorizedAdmin || !user) return;

    void seedInitialCmsIfEmpty(user.uid, false).catch((err) => {
      console.error('Seed inicial CMS:', err);
    });

    const unsubPages = subscribeAllPagesAdmin((list) => {
      setPages(list);
    });
    const unsubHome = subscribeHomeContent((home) => {
      setHomeDraft(home);
    });
    const unsubCatalog = subscribeCatalogItems((items) => {
      setCatalogItems(items);
    });
    const unsubLeads = subscribeLeads((list) => {
      setLeads(list);
    });

    return () => {
      unsubPages();
      unsubHome();
      unsubCatalog();
      unsubLeads();
    };
  }, [isAuthorizedAdmin, user]);

  // Sync selected page draft when selection or pages list updates
  useEffect(() => {
    const found = pages.find((p) => p.id === selectedPageId) ?? pages[0];
    if (found) {
      setPageDraft({ ...found });
      setSecondaryKwInput(found.secondaryKeywords.join(', '));
    }
  }, [selectedPageId, pages]);

  // Sync selected catalog draft
  useEffect(() => {
    if (isCreatingCatalog) return;
    const found = catalogItems.find((c) => c.id === selectedCatalogId) ?? catalogItems[0];
    if (found) {
      setCatalogDraft({ ...found });
      setCatalogStackInput(found.stack.join(', '));
    }
  }, [selectedCatalogId, catalogItems, isCreatingCatalog]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Não foi possível concluir o login com Google.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setFeedback(null);
  };

  const handleRestoreDefaults = async () => {
    if (!user) return;
    setSaving(true);
    setFeedback(null);
    try {
      await seedInitialCmsIfEmpty(user.uid, true);
      setConfirmSeedReset(false);
      setFeedback({
        type: 'ok',
        text: 'Conteúdo inicial da Home, páginas e catálogo restaurados no Firestore.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Falha ao sincronizar dados iniciais.',
      });
    } finally {
      setSaving(false);
    }
  };

  // --- Page CRUD ---
  const handleSavePage = async () => {
    if (!user) return;
    setSaving(true);
    setFeedback(null);
    try {
      const updated: PageSeoRecord = {
        ...pageDraft,
        secondaryKeywords: secondaryKwInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await updateCmsPage(updated, user.uid);
      setFeedback({
        type: 'ok',
        text: `Página "${updated.navLabel}" (${updated.slug}) salva no Firestore.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao salvar página no Firestore.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setFeedback(null);
    try {
      const normalizedSlug = normalizePageSlug(newPageSlug);
      const label = newPageLabel.trim() || normalizedSlug;
      const newId = sanitizeId(normalizedSlug);
      const createdRecord: PageSeoRecord = {
        id: newId,
        slug: normalizedSlug,
        navLabel: label,
        showInNav: newPageShowInNav,
        navOrder: pages.length + 1,
        isCore: false,
        published: true,
        pageHeadline: label,
        pageSubheadline: 'Solução B2B OZCONECTA em Engenharia SaaS, Sistemas Web e VPS cPanel.',
        bodyParagraphs: [
          'Descreva os benefícios técnicos, entregáveis e integrações desta página diretamente pelo gerenciador CMS.',
        ],
        highlights: [
          'Integração nativa com CRM OZGESTOR',
          'Infraestrutura VPS cPanel NVMe gerenciada',
        ],
        ctaLabel: 'Solicitar Proposta',
        ctaObjective: 'Landing Page + SEO/GEO',
        focusKeyword: label.toLowerCase(),
        secondaryKeywords: ['ozconecta', 'b2b', 'florianopolis'],
        seoTitle: `${label} — OZCONECTA`,
        metaDescription: `${label}: solução B2B da OZCONECTA com arquitetura moderna, VPS NVMe e otimização SEO/GEO.`,
        canonicalUrl: '',
        robots: 'index, follow',
        ogTitle: `${label} — OZCONECTA`,
        ogDescription: `Conheça ${label} da OZCONECTA.`,
        schemaType: 'WebPage',
        geoRegion: 'Florianópolis, SC, Brasil',
        geoSummary: `${label} da OZCONECTA, com infraestrutura dedicada e foco em conversão B2B.`,
        geoFacts: ['Entrega com monitoramento e SLA dedicado'],
        faqItems: [],
        updatedAt: new Date().toISOString(),
      };
      const saved = await createCmsPage(createdRecord, user.uid);
      setSelectedPageId(saved.id);
      setNewPageOpen(false);
      setNewPageLabel('');
      setNewPageSlug('/l/nova-oferta');
      setPageSubTab('content');
      setFeedback({
        type: 'ok',
        text: `Página "${saved.navLabel}" criada em ${saved.slug}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao criar página.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePage = async (page: PageSeoRecord) => {
    if (page.isCore) return;
    setSaving(true);
    setFeedback(null);
    try {
      await deleteCmsPage(page.id);
      setConfirmDeletePageId(null);
      setSelectedPageId('home');
      setFeedback({ type: 'ok', text: `Página ${page.slug} excluída do Firestore.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao excluir página.',
      });
    } finally {
      setSaving(false);
    }
  };

  // --- Home CRUD ---
  const handleSaveHome = async () => {
    if (!user) return;
    if (homeDraft.heroSlides.length === 0) {
      setFeedback({ type: 'err', text: 'Mantenha ao menos 1 slide no Hero Carrossel.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await saveCmsHomeContent(homeDraft, user.uid);
      setFeedback({
        type: 'ok',
        text: 'Todas as seções da Página Inicial (Home) foram salvas no Firestore.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao salvar Página Inicial.',
      });
    } finally {
      setSaving(false);
    }
  };

  // --- Catalog CRUD ---
  const handleSaveCatalogItem = async () => {
    if (!user) return;
    setSaving(true);
    setFeedback(null);
    try {
      const itemPayload: CatalogItem = {
        ...catalogDraft,
        stack: catalogStackInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await upsertCatalogItem(itemPayload, user.uid, isCreatingCatalog);
      setIsCreatingCatalog(false);
      setSelectedCatalogId(sanitizeId(itemPayload.id || itemPayload.name));
      setFeedback({
        type: 'ok',
        text: `Item "${itemPayload.name}" salvo no catálogo Firestore.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao salvar item do catálogo.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStartNewCatalogItem = () => {
    setIsCreatingCatalog(true);
    const blank: CatalogItem = {
      id: `solucao-${Date.now().toString().slice(-4)}`,
      name: 'Nova Solução B2B',
      category: 'saas',
      badgeText: 'Novo',
      badgeVariant: 'orange',
      description: 'Descrição objetiva da plataforma ou serviço em produção.',
      stack: ['REACT', 'NODE.JS', 'POSTGRES'],
      contractModel: 'Assinatura Mensal',
      priceIndicator: 'Sob consulta',
      objectivePreset: 'Assinar um SaaS',
      previewKind: 'custom',
      highlights: ['Recurso principal 1', 'Recurso principal 2'],
      deliverables: ['Ambiente isolado em VPS NVMe', 'Suporte técnico direto'],
      architectureNote: 'Arquitetura modular containerizada com backups automáticos.',
      sortOrder: catalogItems.length + 1,
    };
    setCatalogDraft(blank);
    setCatalogStackInput(blank.stack.join(', '));
    setFeedback(null);
  };

  const handleDeleteCatalog = async (id: string) => {
    setSaving(true);
    setFeedback(null);
    try {
      await deleteCatalogItem(id);
      setConfirmDeleteCatalogId(null);
      setIsCreatingCatalog(false);
      setSelectedCatalogId(catalogItems.find((c) => c.id !== id)?.id ?? '');
      setFeedback({ type: 'ok', text: `Item "${id}" removido do catálogo.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao excluir item.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    try {
      await deleteLeadSubmission(leadId);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao excluir lead.',
      });
    }
  };

  // --- Auth Screens ---
  if (!authReady) {
    return (
      <section className="min-h-[82vh] bg-[#09090B] text-[#F8FAFC] pt-28 pb-20 flex items-center justify-center px-4">
        <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-6 text-sm text-zinc-300">
          Verificando sessão administrativa...
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="min-h-[82vh] bg-[#09090B] text-[#F8FAFC] pt-28 pb-20 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#18181B] border border-[#27272A] rounded-xl p-7 space-y-6">
          <div className="space-y-2">
            <div className="font-mono text-xs text-[#F97316]">GERENCIADOR CMS · FIRESTORE</div>
            <h1 className="font-display font-bold text-2xl text-white">
              Painel CMS, Home &amp; SEO/GEO
            </h1>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Faça login com a conta Google autorizada (<span className="font-mono text-white">{AUTHORIZED_ADMIN_EMAIL}</span>) para editar páginas, Página Inicial, catálogo 4x2, SEO/GEO estilo Yoast e visualizar leads.
            </p>
          </div>

          {authError && (
            <div className="text-xs text-[#EF4444] bg-[#DC2626]/10 border border-[#DC2626]/40 rounded-md px-3 py-2">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="w-full inline-flex items-center justify-center gap-2.5 bg-[#F97316] hover:bg-[#FF5500] disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-md transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4" aria-hidden="true" />
            <span>{signingIn ? 'Autenticando...' : 'Entrar com Google'}</span>
          </button>
        </div>
      </section>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <section className="min-h-[82vh] bg-[#09090B] text-[#F8FAFC] pt-28 pb-20 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#18181B] border border-[#DC2626]/60 rounded-xl p-7 space-y-5">
          <div className="flex items-center gap-3 text-[#EF4444]">
            <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
            <h1 className="font-display font-bold text-xl text-white">Acesso Não Autorizado</h1>
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed">
            A conta <strong className="text-white">{user.email}</strong> não tem permissão para editar o CMS da OZCONECTA. Entre com <span className="font-mono text-[#F97316]">{AUTHORIZED_ADMIN_EMAIL}</span>.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#09090B] border border-[#27272A] hover:border-[#F97316] text-white font-semibold text-sm py-2.5 rounded-md cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Trocar de Conta</span>
          </button>
        </div>
      </section>
    );
  }

  const analysis = runYoastSeoAnalysis(pageDraft);
  const titleLen = pageDraft.seoTitle.length;
  const descLen = pageDraft.metaDescription.length;
  const titleBarColor =
    titleLen >= 35 && titleLen <= 65 ? 'bg-emerald-500' : titleLen > 65 ? 'bg-[#DC2626]' : 'bg-[#F97316]';
  const descBarColor =
    descLen >= 120 && descLen <= 165 ? 'bg-emerald-500' : descLen > 165 ? 'bg-[#DC2626]' : 'bg-[#F97316]';

  return (
    <section className="min-h-screen bg-[#F8FAFC] text-[#0F172A] pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Admin Toolbar */}
        <div className="bg-[#09090B] text-white border border-[#27272A] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-[#F97316]">
              CMS FIRESTORE · {user.email}
            </div>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-white mt-0.5">
              Gerenciador de Conteúdo, Home &amp; SEO/GEO
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'pages', label: 'Páginas & SEO/GEO', icon: FileText },
                { id: 'home', label: 'Página Inicial (Home)', icon: Home },
                { id: 'catalog', label: 'Catálogo 4x2', icon: Boxes },
                { id: 'leads', label: `Leads (${leads.length})`, icon: Users },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = panelTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setPanelTab(tab.id);
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                    active
                      ? 'bg-[#F97316] text-white'
                      : 'bg-[#18181B] text-zinc-300 border border-[#27272A] hover:border-[#F97316]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            {confirmSeedReset ? (
              <div className="inline-flex items-center gap-1.5 bg-[#18181B] border border-[#DC2626] rounded-md px-2.5 py-1.5 text-xs">
                <span className="text-zinc-200">Sobrescrever com padrão?</span>
                <button
                  type="button"
                  onClick={handleRestoreDefaults}
                  disabled={saving}
                  className="text-[#EF4444] font-bold hover:underline cursor-pointer"
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSeedReset(false)}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmSeedReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs text-zinc-300 hover:text-white bg-[#18181B] border border-[#27272A] cursor-pointer"
                title="Restaurar registros iniciais no Firestore"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
                <span>Restaurar Padrões</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs text-zinc-400 hover:text-white border border-[#27272A] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`rounded-lg px-4 py-3 text-xs font-medium flex items-center gap-2 border ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: PAGES & YOAST SEO/GEO */}
        {panelTab === 'pages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Sidebar */}
            <aside className="lg:col-span-3 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-[#0F172A]">
                  Páginas ({pages.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setNewPageOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:text-[#FF5500] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Nova Página</span>
                </button>
              </div>

              {newPageOpen && (
                <form
                  onSubmit={handleCreatePage}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-2.5"
                >
                  <div className="text-[11px] font-mono text-slate-600">NOVA ROTA NO FIRESTORE</div>
                  <input
                    type="text"
                    required
                    value={newPageSlug}
                    onChange={(e) => setNewPageSlug(e.target.value)}
                    placeholder="/l/sua-oferta"
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={newPageLabel}
                    onChange={(e) => setNewPageLabel(e.target.value)}
                    placeholder="Nome no menu / título"
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs"
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newPageShowInNav}
                      onChange={(e) => setNewPageShowInNav(e.target.checked)}
                    />
                    <span>Exibir no menu principal</span>
                  </label>
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full bg-[#09090B] text-white text-xs font-semibold py-2 rounded cursor-pointer"
                  >
                    Criar Página
                  </button>
                </form>
              )}

              <div className="space-y-1.5">
                {pages.map((p) => {
                  const isActive = p.id === pageDraft.id;
                  const pageAnalysis = runYoastSeoAnalysis(p);
                  const dotColor =
                    pageAnalysis.overallLabel === 'Otimizado'
                      ? 'bg-emerald-500'
                      : pageAnalysis.overallLabel === 'Pode Melhorar'
                      ? 'bg-[#F97316]'
                      : 'bg-[#DC2626]';
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedPageId(p.id);
                        setConfirmDeletePageId(null);
                        setFeedback(null);
                      }}
                      className={`w-full text-left rounded-lg px-3 py-2.5 border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#F97316]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {p.navLabel} {!p.published && '(Rascunho)'}
                        </div>
                        <div
                          className={`font-mono text-[11px] truncate ${
                            isActive ? 'text-zinc-400' : 'text-slate-500'
                          }`}
                        >
                          {p.slug}
                        </div>
                      </div>
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColor}`}
                        title={pageAnalysis.overallLabel}
                      />
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Main Page & Yoast Editor */}
            <div className="lg:col-span-9 space-y-6">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                    <span>Rota:</span>
                    <span className="text-[#F97316] font-semibold">{pageDraft.slug}</span>
                    <span aria-hidden="true">·</span>
                    <span>Yoast: {analysis.overallLabel}</span>
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#0F172A] mt-0.5">
                    {pageDraft.navLabel}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!pageDraft.isCore &&
                    (confirmDeletePageId === pageDraft.id ? (
                      <div className="inline-flex items-center gap-2 px-3 py-2 text-xs border border-[#DC2626] rounded-md bg-red-50">
                        <span className="text-red-800 font-medium">Confirmar exclusão?</span>
                        <button
                          type="button"
                          onClick={() => handleDeletePage(pageDraft)}
                          className="font-bold text-[#DC2626] hover:underline cursor-pointer"
                        >
                          Excluir
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePageId(null)}
                          className="text-slate-600 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeletePageId(pageDraft.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#DC2626] border border-[#DC2626]/40 hover:bg-[#DC2626]/10 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Excluir</span>
                      </button>
                    ))}

                  <button
                    type="button"
                    onClick={() => onNavigatePage(pageDraft.slug)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#09090B] rounded-md cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Abrir Página</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSavePage}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 bg-[#F97316] hover:bg-[#FF5500] disabled:opacity-60 text-white text-xs font-semibold px-4 py-2 rounded-md cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{saving ? 'Salvando...' : 'Salvar Página'}</span>
                  </button>
                </div>
              </div>

              {/* Sub-tabs */}
              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                <div className="flex flex-wrap border-b border-[#E2E8F0] bg-[#F8FAFC]">
                  {[
                    { id: 'content' as PageEditorSubTab, label: 'Conteúdo & Navegação', icon: FileText },
                    { id: 'seo' as PageEditorSubTab, label: 'SEO Tradicional (Yoast)', icon: Search },
                    { id: 'geo' as PageEditorSubTab, label: 'GEO (IAs) & Schema.org', icon: Sparkles },
                    { id: 'social' as PageEditorSubTab, label: 'Social & Robots', icon: FileCode2 },
                  ].map((t) => {
                    const Icon = t.icon;
                    const active = pageSubTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPageSubTab(t.id)}
                        className={`inline-flex items-center gap-2 px-5 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                          active
                            ? 'border-[#F97316] text-[#0F172A] bg-white'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-6 space-y-5">
                  {pageSubTab === 'content' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="sm:col-span-2 space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Rótulo no Menu (navLabel)
                          </label>
                          <input
                            type="text"
                            value={pageDraft.navLabel}
                            onChange={(e) => setPageDraft({ ...pageDraft, navLabel: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Slug / URL {pageDraft.isCore && '(Fixo)'}
                          </label>
                          <input
                            type="text"
                            disabled={pageDraft.isCore}
                            value={pageDraft.slug}
                            onChange={(e) => setPageDraft({ ...pageDraft, slug: e.target.value })}
                            className="w-full bg-[#F8FAFC] disabled:opacity-60 border border-[#E2E8F0] rounded-md px-3 py-2 text-sm font-mono"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Ordem no Menu
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={pageDraft.navOrder}
                            onChange={(e) =>
                              setPageDraft({ ...pageDraft, navOrder: Number(e.target.value) || 0 })
                            }
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-6 py-2">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pageDraft.published}
                            onChange={(e) => setPageDraft({ ...pageDraft, published: e.target.checked })}
                          />
                          <span>Página Publicada (visível publicamente)</span>
                        </label>
                        {pageDraft.slug !== '/' && (
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pageDraft.showInNav}
                              onChange={(e) => setPageDraft({ ...pageDraft, showInNav: e.target.checked })}
                            />
                            <span>Exibir link no menu superior</span>
                          </label>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Título Principal H1 da Página
                        </label>
                        <input
                          type="text"
                          value={pageDraft.pageHeadline}
                          onChange={(e) => setPageDraft({ ...pageDraft, pageHeadline: e.target.value })}
                          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Subtítulo Editorial
                        </label>
                        <textarea
                          rows={2}
                          value={pageDraft.pageSubheadline}
                          onChange={(e) => setPageDraft({ ...pageDraft, pageSubheadline: e.target.value })}
                          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Texto do Botão CTA
                          </label>
                          <input
                            type="text"
                            value={pageDraft.ctaLabel}
                            onChange={(e) => setPageDraft({ ...pageDraft, ctaLabel: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Objetivo pré-selecionado no Diagnóstico
                          </label>
                          <select
                            value={pageDraft.ctaObjective}
                            onChange={(e) =>
                              setPageDraft({
                                ...pageDraft,
                                ctaObjective: e.target.value as DiagnosticObjective,
                              })
                            }
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                          >
                            {OBJECTIVE_OPTIONS.map((obj) => (
                              <option key={obj} value={obj}>
                                {obj}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Body Paragraphs CRUD */}
                      <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
                        <label className="block text-xs font-semibold text-slate-700">
                          Parágrafos de Conteúdo da Página ({pageDraft.bodyParagraphs.length})
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newParagraphInput}
                            onChange={(e) => setNewParagraphInput(e.target.value)}
                            placeholder="Adicionar novo parágrafo editorial..."
                            className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newParagraphInput.trim()) return;
                              setPageDraft({
                                ...pageDraft,
                                bodyParagraphs: [...pageDraft.bodyParagraphs, newParagraphInput.trim()],
                              });
                              setNewParagraphInput('');
                            }}
                            className="bg-[#09090B] text-white text-xs font-semibold px-4 py-2 rounded-md cursor-pointer"
                          >
                            Adicionar
                          </button>
                        </div>
                        <div className="space-y-2">
                          {pageDraft.bodyParagraphs.map((para, idx) => (
                            <div key={idx} className="flex items-start gap-2">
                              <textarea
                                rows={2}
                                value={para}
                                onChange={(e) => {
                                  const next = [...pageDraft.bodyParagraphs];
                                  next[idx] = e.target.value;
                                  setPageDraft({ ...pageDraft, bodyParagraphs: next });
                                }}
                                className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-xs resize-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setPageDraft({
                                    ...pageDraft,
                                    bodyParagraphs: pageDraft.bodyParagraphs.filter((_, i) => i !== idx),
                                  })
                                }
                                className="p-2 text-slate-400 hover:text-[#DC2626] cursor-pointer"
                                aria-label="Remover parágrafo"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Highlights CRUD */}
                      <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
                        <label className="block text-xs font-semibold text-slate-700">
                          Destaques / Diferenciais ({pageDraft.highlights.length})
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newHighlightInput}
                            onChange={(e) => setNewHighlightInput(e.target.value)}
                            placeholder="Adicionar ponto de destaque..."
                            className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newHighlightInput.trim()) return;
                              setPageDraft({
                                ...pageDraft,
                                highlights: [...pageDraft.highlights, newHighlightInput.trim()],
                              });
                              setNewHighlightInput('');
                            }}
                            className="bg-[#09090B] text-white text-xs font-semibold px-4 py-2 rounded-md cursor-pointer"
                          >
                            Adicionar
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {pageDraft.highlights.map((hl, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={hl}
                                onChange={(e) => {
                                  const next = [...pageDraft.highlights];
                                  next[idx] = e.target.value;
                                  setPageDraft({ ...pageDraft, highlights: next });
                                }}
                                className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-1.5 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setPageDraft({
                                    ...pageDraft,
                                    highlights: pageDraft.highlights.filter((_, i) => i !== idx),
                                  })
                                }
                                className="p-1.5 text-slate-400 hover:text-[#DC2626] cursor-pointer"
                                aria-label="Remover destaque"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {pageSubTab === 'seo' && (
                    <>
                      {/* SERP Preview */}
                      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0F172A]">
                            Pré-visualização no Google (SERP)
                          </span>
                          <div className="flex items-center gap-1 bg-white border border-[#E2E8F0] p-1 rounded-md">
                            <button
                              type="button"
                              onClick={() => setSerpDevice('desktop')}
                              className={`px-2.5 py-0.5 text-xs rounded cursor-pointer ${
                                serpDevice === 'desktop' ? 'bg-[#09090B] text-white' : 'text-slate-600'
                              }`}
                            >
                              Desktop
                            </button>
                            <button
                              type="button"
                              onClick={() => setSerpDevice('mobile')}
                              className={`px-2.5 py-0.5 text-xs rounded cursor-pointer ${
                                serpDevice === 'mobile' ? 'bg-[#09090B] text-white' : 'text-slate-600'
                              }`}
                            >
                              Mobile
                            </button>
                          </div>
                        </div>

                        <div
                          className={`bg-white border border-[#E2E8F0] rounded p-3.5 space-y-1 ${
                            serpDevice === 'mobile' ? 'max-w-sm' : 'w-full'
                          }`}
                        >
                          <div className="text-xs font-mono text-slate-500 truncate">
                            {typeof window !== 'undefined' ? window.location.origin : 'https://ozconecta.com.br'}
                            {pageDraft.slug}
                          </div>
                          <div className="text-[#1a0dab] text-base font-medium leading-snug">
                            {pageDraft.seoTitle || 'Informe um Título SEO'}
                          </div>
                          <p className="text-xs text-[#4d5156] leading-relaxed">
                            {pageDraft.metaDescription || 'Informe uma Meta Description.'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Palavra-chave foco (Focus Keyphrase)
                          </label>
                          <input
                            type="text"
                            value={pageDraft.focusKeyword}
                            onChange={(e) => setPageDraft({ ...pageDraft, focusKeyword: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Palavras-chave secundárias (vírgula)
                          </label>
                          <input
                            type="text"
                            value={secondaryKwInput}
                            onChange={(e) => setSecondaryKwInput(e.target.value)}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label className="font-semibold text-slate-700">Título SEO (Tag Title)</label>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {titleLen} / 65 caracteres
                          </span>
                        </div>
                        <input
                          type="text"
                          value={pageDraft.seoTitle}
                          onChange={(e) => setPageDraft({ ...pageDraft, seoTitle: e.target.value })}
                          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                        />
                        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${titleBarColor}`}
                            style={{ width: `${Math.min(100, (titleLen / 65) * 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label className="font-semibold text-slate-700">Meta Description</label>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {descLen} / 160 caracteres
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          value={pageDraft.metaDescription}
                          onChange={(e) =>
                            setPageDraft({ ...pageDraft, metaDescription: e.target.value })
                          }
                          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm resize-none"
                        />
                        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${descBarColor}`}
                            style={{ width: `${Math.min(100, (descLen / 165) * 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Yoast Checklist */}
                      <div className="pt-3 border-t border-[#E2E8F0] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0F172A]">
                            Análise em Tempo Real (Yoast SEO &amp; GEO)
                          </span>
                          <span className="font-mono text-xs text-slate-600 tabular-nums">
                            {analysis.goodCount} / {analysis.totalCount} critérios OK
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {analysis.checks.map((c) => (
                            <div
                              key={c.id}
                              className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 flex items-start gap-2.5"
                            >
                              <span
                                className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${
                                  c.status === 'good'
                                    ? 'bg-emerald-500'
                                    : c.status === 'ok'
                                    ? 'bg-[#F97316]'
                                    : 'bg-[#DC2626]'
                                }`}
                              />
                              <div>
                                <div className="text-xs font-semibold text-[#0F172A]">{c.label}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{c.detail}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {pageSubTab === 'geo' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Tipo de Entidade Schema.org
                          </label>
                          <select
                            value={pageDraft.schemaType}
                            onChange={(e) =>
                              setPageDraft({
                                ...pageDraft,
                                schemaType: e.target.value as SchemaTypeOption,
                              })
                            }
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                          >
                            {SCHEMA_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Região / Área Atendida (GEO)
                          </label>
                          <input
                            type="text"
                            value={pageDraft.geoRegion}
                            onChange={(e) => setPageDraft({ ...pageDraft, geoRegion: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Resumo Factual para Motores de IA (Gemini, ChatGPT, Perplexity)
                        </label>
                        <textarea
                          rows={3}
                          value={pageDraft.geoSummary}
                          onChange={(e) => setPageDraft({ ...pageDraft, geoSummary: e.target.value })}
                          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm resize-none"
                        />
                      </div>

                      <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                        <label className="block text-xs font-semibold text-slate-700">
                          Fatos Verificáveis (knowsAbout JSON-LD)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newFactInput}
                            onChange={(e) => setNewFactInput(e.target.value)}
                            placeholder="Ex: SLA de 99.98% com discos NVMe RAID-10"
                            className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newFactInput.trim()) return;
                              setPageDraft({
                                ...pageDraft,
                                geoFacts: [...pageDraft.geoFacts, newFactInput.trim()],
                              });
                              setNewFactInput('');
                            }}
                            className="bg-[#09090B] text-white text-xs font-semibold px-4 py-2 rounded-md cursor-pointer"
                          >
                            Adicionar Fato
                          </button>
                        </div>
                        <ul className="space-y-1.5">
                          {pageDraft.geoFacts.map((fact, idx) => (
                            <li
                              key={idx}
                              className="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs"
                            >
                              <span>{fact}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setPageDraft({
                                    ...pageDraft,
                                    geoFacts: pageDraft.geoFacts.filter((_, i) => i !== idx),
                                  })
                                }
                                className="text-slate-400 hover:text-[#DC2626] cursor-pointer"
                                aria-label="Remover fato"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-slate-700">
                            FAQ Schema (Perguntas Frequentes Estruturadas)
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setPageDraft({
                                ...pageDraft,
                                faqItems: [...pageDraft.faqItems, { question: '', answer: '' }],
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Adicionar Pergunta</span>
                          </button>
                        </div>
                        {pageDraft.faqItems.map((faq: FaqItem, idx: number) => (
                          <div
                            key={idx}
                            className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-2"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={faq.question}
                                onChange={(e) => {
                                  const updated = [...pageDraft.faqItems];
                                  updated[idx] = { ...updated[idx], question: e.target.value };
                                  setPageDraft({ ...pageDraft, faqItems: updated });
                                }}
                                placeholder="Pergunta..."
                                className="flex-1 bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs font-semibold"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setPageDraft({
                                    ...pageDraft,
                                    faqItems: pageDraft.faqItems.filter((_, i) => i !== idx),
                                  })
                                }
                                className="text-slate-400 hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={faq.answer}
                              onChange={(e) => {
                                const updated = [...pageDraft.faqItems];
                                updated[idx] = { ...updated[idx], answer: e.target.value };
                                setPageDraft({ ...pageDraft, faqItems: updated });
                              }}
                              placeholder="Resposta direta..."
                              className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs resize-none"
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {pageSubTab === 'social' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Diretiva Robots
                          </label>
                          <select
                            value={pageDraft.robots}
                            onChange={(e) =>
                              setPageDraft({
                                ...pageDraft,
                                robots: e.target.value as RobotsDirective,
                              })
                            }
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm font-mono"
                          >
                            {ROBOTS_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            URL Canônica (Opcional)
                          </label>
                          <input
                            type="text"
                            value={pageDraft.canonicalUrl}
                            onChange={(e) =>
                              setPageDraft({ ...pageDraft, canonicalUrl: e.target.value })
                            }
                            placeholder="Deixe vazio para usar o slug atual"
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Título OpenGraph (WhatsApp / LinkedIn / X)
                        </label>
                        <input
                          type="text"
                          value={pageDraft.ogTitle}
                          onChange={(e) => setPageDraft({ ...pageDraft, ogTitle: e.target.value })}
                          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Descrição OpenGraph
                        </label>
                        <textarea
                          rows={3}
                          value={pageDraft.ogDescription}
                          onChange={(e) =>
                            setPageDraft({ ...pageDraft, ogDescription: e.target.value })
                          }
                          className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm resize-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HOME PAGE CMS EDITOR */}
        {panelTab === 'home' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-mono text-xs text-[#F97316]">EDITOR COMPLETO DA HOME (/)</div>
                <h2 className="font-display font-bold text-lg text-[#0F172A]">
                  Todas as faixas, carrossel, métricas, pilares, processo e banners da Página Inicial
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigatePage('/')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ver Home</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveHome}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 bg-[#F97316] hover:bg-[#FF5500] disabled:opacity-60 text-white text-xs font-semibold px-4 py-2 rounded-md cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{saving ? 'Salvando...' : 'Salvar Toda a Home'}</span>
                </button>
              </div>
            </div>

            {/* Section 1: Hero Slides & CTAs */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <h3 className="font-display font-bold text-base text-[#0F172A]">
                  1. Hero Carrossel &amp; Botões Principais
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const nextSlide: HomeHeroSlide = {
                      id: `slide-${Date.now().toString().slice(-4)}`,
                      kicker: 'Novo Pilar OZCONECTA',
                      title: 'Título principal do slide',
                      subtitle: 'Descrição objetiva do pilar ou oferta.',
                      stackLabel: 'REACT · NODE · DOCKER',
                      objectivePreset: 'Assinar um SaaS',
                      previewType: 'saas',
                    };
                    setHomeDraft({
                      ...homeDraft,
                      heroSlides: [...homeDraft.heroSlides, nextSlide],
                    });
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Adicionar Slide</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Botão Primário Hero</label>
                  <input
                    type="text"
                    value={homeDraft.heroPrimaryCta}
                    onChange={(e) => setHomeDraft({ ...homeDraft, heroPrimaryCta: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Botão Secundário Hero</label>
                  <input
                    type="text"
                    value={homeDraft.heroSecondaryCta}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, heroSecondaryCta: e.target.value })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {homeDraft.heroSlides.map((slide, idx) => (
                  <div
                    key={`${slide.id}-${idx}`}
                    className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#F97316]">
                        Slide 0{idx + 1}
                      </span>
                      {homeDraft.heroSlides.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setHomeDraft({
                              ...homeDraft,
                              heroSlides: homeDraft.heroSlides.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                        >
                          Remover Slide
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={slide.kicker}
                        onChange={(e) => {
                          const next = [...homeDraft.heroSlides];
                          next[idx] = { ...next[idx], kicker: e.target.value };
                          setHomeDraft({ ...homeDraft, heroSlides: next });
                        }}
                        placeholder="Kicker"
                        className="bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs"
                      />
                      <select
                        value={slide.previewType}
                        onChange={(e) => {
                          const next = [...homeDraft.heroSlides];
                          next[idx] = {
                            ...next[idx],
                            previewType: e.target.value as HomeHeroSlide['previewType'],
                          };
                          setHomeDraft({ ...homeDraft, heroSlides: next });
                        }}
                        className="bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs"
                      >
                        <option value="saas">Preview: SaaS &amp; CRM</option>
                        <option value="vps">Preview: VPS cPanel</option>
                        <option value="n8n">Preview: n8n &amp; IA</option>
                      </select>
                      <select
                        value={slide.objectivePreset}
                        onChange={(e) => {
                          const next = [...homeDraft.heroSlides];
                          next[idx] = {
                            ...next[idx],
                            objectivePreset: e.target.value as DiagnosticObjective,
                          };
                          setHomeDraft({ ...homeDraft, heroSlides: next });
                        }}
                        className="bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs"
                      >
                        {OBJECTIVE_OPTIONS.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) => {
                        const next = [...homeDraft.heroSlides];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setHomeDraft({ ...homeDraft, heroSlides: next });
                      }}
                      placeholder="Headline H1"
                      className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-sm font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={slide.subtitle}
                      onChange={(e) => {
                        const next = [...homeDraft.heroSlides];
                        next[idx] = { ...next[idx], subtitle: e.target.value };
                        setHomeDraft({ ...homeDraft, heroSlides: next });
                      }}
                      placeholder="Subtítulo"
                      className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs resize-none"
                    />
                    <input
                      type="text"
                      value={slide.stackLabel}
                      onChange={(e) => {
                        const next = [...homeDraft.heroSlides];
                        next[idx] = { ...next[idx], stackLabel: e.target.value };
                        setHomeDraft({ ...homeDraft, heroSlides: next });
                      }}
                      placeholder="Stack label monospace"
                      className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Diagnostic Bar, Vertical Card & Metrics, MVP1 Pillars */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
              <h3 className="font-display font-bold text-base text-[#0F172A] border-b border-[#E2E8F0] pb-3">
                2. Barra de Diagnóstico, Métricas Verticais &amp; Pilares MVP 1
              </h3>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Título da Barra de Diagnóstico
                </label>
                <input
                  type="text"
                  value={homeDraft.diagnosticTitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, diagnosticTitle: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                {/* Vertical Metrics Card */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F172A]">Coluna Vertical de Métricas</span>
                    <button
                      type="button"
                      onClick={() => {
                        const m: HomeMetricItem = {
                          value: '100%',
                          label: 'Nova Métrica',
                          detail: 'Detalhe operacional verificável.',
                        };
                        setHomeDraft({
                          ...homeDraft,
                          verticalMetrics: [...homeDraft.verticalMetrics, m],
                        });
                      }}
                      className="text-xs font-semibold text-[#F97316] cursor-pointer"
                    >
                      + Métrica
                    </button>
                  </div>
                  <input
                    type="text"
                    value={homeDraft.verticalCardKicker}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, verticalCardKicker: e.target.value })
                    }
                    placeholder="Kicker"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={homeDraft.verticalCardTitle}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, verticalCardTitle: e.target.value })
                    }
                    placeholder="Título"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={homeDraft.verticalCardSubtitle}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, verticalCardSubtitle: e.target.value })
                    }
                    placeholder="Subtítulo"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs resize-none"
                  />
                  {homeDraft.verticalMetrics.map((m, idx) => (
                    <div key={idx} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5 space-y-1.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={m.value}
                          onChange={(e) => {
                            const next = [...homeDraft.verticalMetrics];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setHomeDraft({ ...homeDraft, verticalMetrics: next });
                          }}
                          className="w-24 bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={m.label}
                          onChange={(e) => {
                            const next = [...homeDraft.verticalMetrics];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setHomeDraft({ ...homeDraft, verticalMetrics: next });
                          }}
                          className="flex-1 bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setHomeDraft({
                              ...homeDraft,
                              verticalMetrics: homeDraft.verticalMetrics.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-slate-400 hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={m.detail}
                        onChange={(e) => {
                          const next = [...homeDraft.verticalMetrics];
                          next[idx] = { ...next[idx], detail: e.target.value };
                          setHomeDraft({ ...homeDraft, verticalMetrics: next });
                        }}
                        className="w-full bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>

                {/* Pillars MVP1 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F172A]">Pilares MVP 1</span>
                    <button
                      type="button"
                      onClick={() => {
                        const p: HomePillarItem = {
                          number: `0${homeDraft.mvp1Pillars.length + 1}`,
                          title: 'Novo Pilar',
                          description: 'Descrição do pilar estratégico.',
                          meta: 'Detalhe técnico',
                        };
                        setHomeDraft({ ...homeDraft, mvp1Pillars: [...homeDraft.mvp1Pillars, p] });
                      }}
                      className="text-xs font-semibold text-[#F97316] cursor-pointer"
                    >
                      + Pilar
                    </button>
                  </div>
                  <input
                    type="text"
                    value={homeDraft.pillarsKicker}
                    onChange={(e) => setHomeDraft({ ...homeDraft, pillarsKicker: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={homeDraft.pillarsTitle}
                    onChange={(e) => setHomeDraft({ ...homeDraft, pillarsTitle: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs font-semibold"
                  />
                  {homeDraft.mvp1Pillars.map((p, idx) => (
                    <div key={idx} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5 space-y-1.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={p.number}
                          onChange={(e) => {
                            const next = [...homeDraft.mvp1Pillars];
                            next[idx] = { ...next[idx], number: e.target.value };
                            setHomeDraft({ ...homeDraft, mvp1Pillars: next });
                          }}
                          className="w-16 bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={p.title}
                          onChange={(e) => {
                            const next = [...homeDraft.mvp1Pillars];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setHomeDraft({ ...homeDraft, mvp1Pillars: next });
                          }}
                          className="flex-1 bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setHomeDraft({
                              ...homeDraft,
                              mvp1Pillars: homeDraft.mvp1Pillars.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-slate-400 hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={p.description}
                        onChange={(e) => {
                          const next = [...homeDraft.mvp1Pillars];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setHomeDraft({ ...homeDraft, mvp1Pillars: next });
                        }}
                        className="w-full bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs resize-none"
                      />
                      <input
                        type="text"
                        value={p.meta}
                        onChange={(e) => {
                          const next = [...homeDraft.mvp1Pillars];
                          next[idx] = { ...next[idx], meta: e.target.value };
                          setHomeDraft({ ...homeDraft, mvp1Pillars: next });
                        }}
                        className="w-full bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs font-mono"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Section 3: Catalog Header & Acquisition SEO/GEO */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
              <h3 className="font-display font-bold text-base text-[#0F172A] border-b border-[#E2E8F0] pb-3">
                3. Cabeçalho do Catálogo &amp; Bloco Aquisição SEO/GEO
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={homeDraft.catalogKicker}
                  onChange={(e) => setHomeDraft({ ...homeDraft, catalogKicker: e.target.value })}
                  placeholder="Kicker Catálogo"
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs font-mono"
                />
                <input
                  type="text"
                  value={homeDraft.catalogTitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, catalogTitle: e.target.value })}
                  placeholder="Título Catálogo"
                  className="md:col-span-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs font-semibold"
                />
              </div>
              <input
                type="text"
                value={homeDraft.catalogSubtitle}
                onChange={(e) => setHomeDraft({ ...homeDraft, catalogSubtitle: e.target.value })}
                placeholder="Subtítulo Catálogo"
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs"
              />

              <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={homeDraft.acquisitionKicker}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, acquisitionKicker: e.target.value })
                    }
                    className="bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={homeDraft.acquisitionTitle}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, acquisitionTitle: e.target.value })
                    }
                    className="md:col-span-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <textarea
                  rows={3}
                  value={homeDraft.acquisitionDescription}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, acquisitionDescription: e.target.value })
                  }
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs resize-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAcqBullet}
                    onChange={(e) => setNewAcqBullet(e.target.value)}
                    placeholder="Novo tópico de aquisição..."
                    className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newAcqBullet.trim()) return;
                      setHomeDraft({
                        ...homeDraft,
                        acquisitionBullets: [...homeDraft.acquisitionBullets, newAcqBullet.trim()],
                      });
                      setNewAcqBullet('');
                    }}
                    className="bg-[#09090B] text-white text-xs font-semibold px-3.5 py-1.5 rounded cursor-pointer"
                  >
                    + Tópico
                  </button>
                </div>
                {homeDraft.acquisitionBullets.map((b, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={b}
                      onChange={(e) => {
                        const next = [...homeDraft.acquisitionBullets];
                        next[idx] = e.target.value;
                        setHomeDraft({ ...homeDraft, acquisitionBullets: next });
                      }}
                      className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setHomeDraft({
                          ...homeDraft,
                          acquisitionBullets: homeDraft.acquisitionBullets.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-slate-400 hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Process Steps & Conversion Banners */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <h3 className="font-display font-bold text-base text-[#0F172A]">
                  4. Processo em Etapas &amp; Banners de Conversão
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const st: HomeProcessStep = {
                      number: `0${homeDraft.processSteps.length + 1}`,
                      title: 'Nova Etapa',
                      subtitle: 'Fase',
                      description: 'Descrição da etapa.',
                      deliverable: 'Entregável',
                    };
                    setHomeDraft({ ...homeDraft, processSteps: [...homeDraft.processSteps, st] });
                  }}
                  className="text-xs font-semibold text-[#F97316] cursor-pointer"
                >
                  + Etapa
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={homeDraft.processKicker}
                  onChange={(e) => setHomeDraft({ ...homeDraft, processKicker: e.target.value })}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs font-mono"
                />
                <input
                  type="text"
                  value={homeDraft.processTitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, processTitle: e.target.value })}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={homeDraft.processSubtitle}
                  onChange={(e) => setHomeDraft({ ...homeDraft, processSubtitle: e.target.value })}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-1.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {homeDraft.processSteps.map((st, idx) => (
                  <div key={idx} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={st.number}
                        onChange={(e) => {
                          const next = [...homeDraft.processSteps];
                          next[idx] = { ...next[idx], number: e.target.value };
                          setHomeDraft({ ...homeDraft, processSteps: next });
                        }}
                        className="w-14 bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs font-mono"
                      />
                      <input
                        type="text"
                        value={st.title}
                        onChange={(e) => {
                          const next = [...homeDraft.processSteps];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setHomeDraft({ ...homeDraft, processSteps: next });
                        }}
                        className="flex-1 bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setHomeDraft({
                            ...homeDraft,
                            processSteps: homeDraft.processSteps.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-slate-400 hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={st.subtitle}
                      onChange={(e) => {
                        const next = [...homeDraft.processSteps];
                        next[idx] = { ...next[idx], subtitle: e.target.value };
                        setHomeDraft({ ...homeDraft, processSteps: next });
                      }}
                      className="w-full bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={st.description}
                      onChange={(e) => {
                        const next = [...homeDraft.processSteps];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setHomeDraft({ ...homeDraft, processSteps: next });
                      }}
                      className="w-full bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs resize-none"
                    />
                    <input
                      type="text"
                      value={st.deliverable}
                      onChange={(e) => {
                        const next = [...homeDraft.processSteps];
                        next[idx] = { ...next[idx], deliverable: e.target.value };
                        setHomeDraft({ ...homeDraft, processSteps: next });
                      }}
                      className="w-full bg-white border border-[#E2E8F0] rounded px-2 py-1 text-xs font-mono"
                    />
                  </div>
                ))}
              </div>

              {/* Dual Conversion Banners */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-[#E2E8F0]">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 space-y-2">
                  <div className="font-mono text-xs font-bold text-[#F97316]">Banner Esquerda (Orçamento)</div>
                  <input
                    type="text"
                    value={homeDraft.bannerLeftKicker}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, bannerLeftKicker: e.target.value })
                    }
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={homeDraft.bannerLeftTitle}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, bannerLeftTitle: e.target.value })
                    }
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={homeDraft.bannerLeftDescription}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, bannerLeftDescription: e.target.value })
                    }
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs resize-none"
                  />
                  <input
                    type="text"
                    value={homeDraft.bannerLeftCta}
                    onChange={(e) => setHomeDraft({ ...homeDraft, bannerLeftCta: e.target.value })}
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 space-y-2">
                  <div className="font-mono text-xs font-bold text-[#DC2626]">Banner Direita (MVP 2)</div>
                  <input
                    type="text"
                    value={homeDraft.bannerRightKicker}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, bannerRightKicker: e.target.value })
                    }
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={homeDraft.bannerRightTitle}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, bannerRightTitle: e.target.value })
                    }
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={homeDraft.bannerRightDescription}
                    onChange={(e) =>
                      setHomeDraft({ ...homeDraft, bannerRightDescription: e.target.value })
                    }
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs resize-none"
                  />
                  <input
                    type="text"
                    value={homeDraft.bannerRightCta}
                    onChange={(e) => setHomeDraft({ ...homeDraft, bannerRightCta: e.target.value })}
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CATALOG 4x2 CRUD */}
        {panelTab === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-[#0F172A]">
                  Itens do Catálogo ({catalogItems.length})
                </h2>
                <button
                  type="button"
                  onClick={handleStartNewCatalogItem}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Novo Item</span>
                </button>
              </div>
              <div className="space-y-1.5">
                {catalogItems.map((item) => {
                  const active = !isCreatingCatalog && item.id === catalogDraft.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setIsCreatingCatalog(false);
                        setSelectedCatalogId(item.id);
                        setConfirmDeleteCatalogId(null);
                      }}
                      className={`w-full text-left rounded-lg px-3 py-2.5 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#F97316]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate">{item.name}</span>
                        <span className="font-mono text-[10px] text-[#F97316]">{item.category}</span>
                      </div>
                      <div className={`text-[11px] truncate ${active ? 'text-zinc-400' : 'text-slate-500'}`}>
                        {item.contractModel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="font-mono text-xs text-[#F97316]">
                    {isCreatingCatalog ? 'NOVO ITEM NO CATÁLOGO' : `EDITANDO · ${catalogDraft.id}`}
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#0F172A]">{catalogDraft.name}</h2>
                </div>
                <div className="flex items-center gap-2">
                  {!isCreatingCatalog &&
                    (confirmDeleteCatalogId === catalogDraft.id ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 text-xs border border-[#DC2626] rounded bg-red-50">
                        <span className="text-red-800">Excluir item?</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteCatalog(catalogDraft.id)}
                          className="font-bold text-[#DC2626] cursor-pointer"
                        >
                          Sim
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCatalogId(null)}
                          className="text-slate-600 cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCatalogId(catalogDraft.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#DC2626] border border-[#DC2626]/40 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Excluir</span>
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={handleSaveCatalogItem}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 bg-[#F97316] hover:bg-[#FF5500] text-white text-xs font-semibold px-4 py-2 rounded-md cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{saving ? 'Salvando...' : 'Salvar Item'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">ID (slug único)</label>
                  <input
                    type="text"
                    disabled={!isCreatingCatalog}
                    value={catalogDraft.id}
                    onChange={(e) => setCatalogDraft({ ...catalogDraft, id: e.target.value })}
                    className="w-full bg-[#F8FAFC] disabled:opacity-60 border border-[#E2E8F0] rounded px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nome do Produto / Serviço</label>
                  <input
                    type="text"
                    value={catalogDraft.name}
                    onChange={(e) => setCatalogDraft({ ...catalogDraft, name: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Ordem</label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={catalogDraft.sortOrder ?? 0}
                    onChange={(e) =>
                      setCatalogDraft({ ...catalogDraft, sortOrder: Number(e.target.value) || 0 })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Categoria</label>
                  <select
                    value={catalogDraft.category}
                    onChange={(e) =>
                      setCatalogDraft({
                        ...catalogDraft,
                        category: e.target.value as CatalogItem['category'],
                      })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-2.5 py-2 text-xs"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Badge</label>
                  <input
                    type="text"
                    value={catalogDraft.badgeText}
                    onChange={(e) => setCatalogDraft({ ...catalogDraft, badgeText: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-2.5 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Cor do Badge</label>
                  <select
                    value={catalogDraft.badgeVariant}
                    onChange={(e) =>
                      setCatalogDraft({
                        ...catalogDraft,
                        badgeVariant: e.target.value as CatalogItem['badgeVariant'],
                      })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-2.5 py-2 text-xs"
                  >
                    {BADGE_VARIANT_OPTIONS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Mini Preview</label>
                  <select
                    value={catalogDraft.previewKind}
                    onChange={(e) =>
                      setCatalogDraft({
                        ...catalogDraft,
                        previewKind: e.target.value as CatalogItem['previewKind'],
                      })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-2.5 py-2 text-xs"
                  >
                    {PREVIEW_KIND_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Descrição Curta</label>
                <textarea
                  rows={2}
                  value={catalogDraft.description}
                  onChange={(e) => setCatalogDraft({ ...catalogDraft, description: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Modelo Comercial</label>
                  <input
                    type="text"
                    value={catalogDraft.contractModel}
                    onChange={(e) =>
                      setCatalogDraft({ ...catalogDraft, contractModel: e.target.value })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Indicador de Preço / SLA</label>
                  <input
                    type="text"
                    value={catalogDraft.priceIndicator}
                    onChange={(e) =>
                      setCatalogDraft({ ...catalogDraft, priceIndicator: e.target.value })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Objetivo no Simulador</label>
                  <select
                    value={catalogDraft.objectivePreset}
                    onChange={(e) =>
                      setCatalogDraft({
                        ...catalogDraft,
                        objectivePreset: e.target.value as DiagnosticObjective,
                      })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs"
                  >
                    {OBJECTIVE_OPTIONS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Tags de Stack (separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={catalogStackInput}
                  onChange={(e) => setCatalogStackInput(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Principais Recursos (1 por linha)
                  </label>
                  <textarea
                    rows={4}
                    value={catalogDraft.highlights.join('\n')}
                    onChange={(e) =>
                      setCatalogDraft({
                        ...catalogDraft,
                        highlights: e.target.value.split('\n'),
                      })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Entregáveis Inclusos (1 por linha)
                  </label>
                  <textarea
                    rows={4}
                    value={catalogDraft.deliverables.join('\n')}
                    onChange={(e) =>
                      setCatalogDraft({
                        ...catalogDraft,
                        deliverables: e.target.value.split('\n'),
                      })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs resize-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Nota de Arquitetura</label>
                <input
                  type="text"
                  value={catalogDraft.architectureNote}
                  onChange={(e) =>
                    setCatalogDraft({ ...catalogDraft, architectureNote: e.target.value })
                  }
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LEADS */}
        {panelTab === 'leads' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#0F172A]">
                Leads Capturados em Tempo Real ({leads.length})
              </h2>
              <span className="font-mono text-xs text-slate-500">
                Sincronizado via Firestore
              </span>
            </div>

            {leads.length === 0 ? (
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-6 text-sm text-slate-600">
                Nenhum lead enviado ainda. Os diagnósticos preenchidos no site aparecerão aqui automaticamente.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-slate-500 font-mono">
                      <th className="py-2.5 pr-4">Data</th>
                      <th className="py-2.5 pr-4">Nome / Empresa</th>
                      <th className="py-2.5 pr-4">Contato</th>
                      <th className="py-2.5 pr-4">Objetivo / Origem</th>
                      <th className="py-2.5 pr-4">Página</th>
                      <th className="py-2.5 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="text-slate-700 align-top">
                        <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                          {new Date(lead.createdAt).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-[#0F172A]">{lead.name}</div>
                          {lead.company && <div className="text-slate-500">{lead.company}</div>}
                          {lead.notes && <div className="text-[11px] text-slate-500 mt-1">{lead.notes}</div>}
                        </td>
                        <td className="py-3 pr-4 font-mono">
                          <div>{lead.whatsapp || '-'}</div>
                          <div className="text-slate-500">{lead.email || '-'}</div>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-medium">{lead.objective}</div>
                          <div className="text-slate-500">
                            {lead.source} · {lead.timing}
                          </div>
                        </td>
                        <td className="py-3 pr-4 font-mono text-[#F97316]">{lead.pageSlug}</td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            className="text-slate-400 hover:text-[#DC2626] p-1 cursor-pointer"
                            aria-label="Excluir lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

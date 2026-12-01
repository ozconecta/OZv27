import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileCode2,
  Globe,
  KeyRound,
  Lock,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  FaqItem,
  LeadRecord,
  PageSeoRecord,
  RobotsDirective,
  SchemaTypeOption,
} from '../../shared/seoTypes';
import { runYoastSeoAnalysis } from '../utils/seoClient';

interface SeoAdminPanelProps {
  pages: PageSeoRecord[];
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onPagesUpdated: (pages: PageSeoRecord[]) => void;
  onNavigatePage: (slug: string) => void;
}

type EditorTab = 'seo' | 'geo' | 'social';
type PanelMode = 'editor' | 'leads';

const SCHEMA_OPTIONS: SchemaTypeOption[] = [
  'Organization',
  'WebPage',
  'SoftwareApplication',
  'Service',
  'CollectionPage',
  'Blog',
];

const ROBOTS_OPTIONS: RobotsDirective[] = ['index, follow', 'noindex, follow', 'noindex, nofollow'];

export const SeoAdminPanel: React.FC<SeoAdminPanelProps> = ({
  pages,
  adminToken,
  onSetAdminToken,
  onPagesUpdated,
  onNavigatePage,
}) => {
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    needsBootstrap: boolean;
    envManaged: boolean;
  }>({ loading: true, needsBootstrap: false, envManaged: false });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [panelMode, setPanelMode] = useState<PanelMode>('editor');
  const [selectedSlug, setSelectedSlug] = useState<string>(pages[0]?.slug ?? '/');
  const [draft, setDraft] = useState<PageSeoRecord | null>(pages[0] ?? null);
  const [editorTab, setEditorTab] = useState<EditorTab>('seo');
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');

  const [newFactInput, setNewFactInput] = useState('');
  const [secondaryKwInput, setSecondaryKwInput] = useState('');
  const [newPageModalOpen, setNewPageModalOpen] = useState(false);
  const [newPageSlug, setNewPageSlug] = useState('/l/nova-landing-page');
  const [newPageTitle, setNewPageTitle] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data: { needsBootstrap?: boolean; envManaged?: boolean }) => {
        setAuthStatus({
          loading: false,
          needsBootstrap: Boolean(data.needsBootstrap),
          envManaged: Boolean(data.envManaged),
        });
      })
      .catch(() => {
        setAuthStatus({ loading: false, needsBootstrap: false, envManaged: false });
      });
  }, []);

  useEffect(() => {
    const found = pages.find((p) => p.slug === selectedSlug) ?? pages[0] ?? null;
    if (found) {
      setDraft({ ...found });
      setSecondaryKwInput(found.secondaryKeywords.join(', '));
    }
  }, [selectedSlug, pages]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.needsBootstrap ? '/api/admin/bootstrap' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Falha na autenticação.');
      } else {
        onSetAdminToken(data.token);
        setPasswordInput('');
        setAuthStatus((prev) => ({ ...prev, needsBootstrap: false }));
      }
    } catch {
      setAuthError('Erro de conexão com o backend.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleFetchLeads = async () => {
    if (!adminToken) return;
    setLoadingLeads(true);
    try {
      const res = await fetch('/api/admin/leads', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onSetAdminToken(null);
        return;
      }
      const data = (await res.json()) as { leads?: LeadRecord[] };
      if (Array.isArray(data.leads)) setLeads(data.leads);
    } finally {
      setLoadingLeads(false);
    }
  };

  useEffect(() => {
    if (panelMode === 'leads' && adminToken) {
      void handleFetchLeads();
    }
  }, [panelMode, adminToken]);

  const handleSavePage = async () => {
    if (!draft || !adminToken) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const payload = {
        ...draft,
        originalSlug: selectedSlug,
        secondaryKeywords: secondaryKwInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch('/api/admin/pages', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        onSetAdminToken(null);
        return;
      }
      const data = (await res.json()) as { page?: PageSeoRecord; pages?: PageSeoRecord[]; error?: string };
      if (!res.ok || !data.pages) {
        setSaveMessage({ type: 'err', text: data.error || 'Erro ao salvar página.' });
      } else {
        onPagesUpdated(data.pages);
        if (data.page) setSelectedSlug(data.page.slug);
        setSaveMessage({
          type: 'ok',
          text: 'Dados de SEO & GEO salvos no backend e aplicados ao sitemap.xml.',
        });
      }
    } catch {
      setSaveMessage({ type: 'err', text: 'Falha de rede ao salvar metadados.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateNewPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const titleToUse = newPageTitle.trim() || `Nova Página ${newPageSlug} — OZ Digital`;
      const res = await fetch('/api/admin/pages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          slug: newPageSlug,
          navLabel: newPageTitle.trim() || newPageSlug,
          seoTitle: titleToUse,
          metaDescription:
            'Página dedicada da OZ Digital otimizada para SEO técnico, busca local e motores de IA (GEO).',
          pageHeadline: titleToUse,
          pageSubheadline: 'Soluções B2B em Engenharia SaaS, Sistemas Sob Medida e VPS cPanel.',
          focusKeyword: 'oz digital',
          schemaType: 'WebPage',
          robots: 'index, follow',
          geoRegion: 'Florianópolis, SC, Brasil',
          geoSummary:
            'Página de solução ou campanha (/l/*) da OZ Digital integrada ao CRM OZGESTOR para captação B2B.',
          geoFacts: ['Integração nativa com CRM OZGESTOR', 'Hospedada em VPS cPanel NVMe'],
          faqItems: [],
        }),
      });
      const data = (await res.json()) as { page?: PageSeoRecord; pages?: PageSeoRecord[]; error?: string };
      if (!res.ok || !data.pages || !data.page) {
        setSaveMessage({ type: 'err', text: data.error || 'Não foi possível criar a página.' });
      } else {
        onPagesUpdated(data.pages);
        setSelectedSlug(data.page.slug);
        setNewPageModalOpen(false);
        setNewPageTitle('');
        setSaveMessage({ type: 'ok', text: `Página ${data.page.slug} criada no backend.` });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustomPage = async (slugToDelete: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/pages?slug=${encodeURIComponent(slugToDelete)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = (await res.json()) as { pages?: PageSeoRecord[]; error?: string };
    if (res.ok && data.pages) {
      onPagesUpdated(data.pages);
      setSelectedSlug('/');
      setSaveMessage({ type: 'ok', text: `Página ${slugToDelete} removida.` });
    } else {
      setSaveMessage({ type: 'err', text: data.error || 'Erro ao remover página.' });
    }
  };

  // Auth Gate
  if (!adminToken) {
    return (
      <section className="min-h-[82vh] bg-[#09090B] text-[#F8FAFC] pt-28 pb-20 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#18181B] border border-[#27272A] rounded-xl p-7 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#F97316]/15 border border-[#F97316]/40 flex items-center justify-center text-[#F97316]">
              {authStatus.needsBootstrap ? <KeyRound className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <div className="font-mono text-xs text-[#F97316]">BACKEND CMS · SEO &amp; GEO</div>
              <h1 className="font-display font-bold text-xl text-white">
                {authStatus.needsBootstrap
                  ? 'Configurar Acesso do Painel'
                  : 'Painel SEO & GEO Estilo Yoast'}
              </h1>
            </div>
          </div>

          {authStatus.loading ? (
            <p className="text-sm text-zinc-400">Verificando status do servidor...</p>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {authStatus.needsBootstrap
                  ? 'Primeiro acesso detectado. Defina a senha administrativa que protegerá o editor de SEO, GEO e leads no backend.'
                  : 'Informe sua senha administrativa para editar títulos SEO, meta descriptions, Schema.org, dados GEO e visualizar leads.'}
              </p>

              <div className="space-y-1.5">
                <label htmlFor="admin-pass" className="block text-xs font-medium text-zinc-300">
                  {authStatus.needsBootstrap ? 'Nova senha (mínimo 6 caracteres)' : 'Senha administrativa'}
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#09090B] border border-[#27272A] focus:border-[#F97316] rounded-md px-3.5 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>

              {authError && (
                <div className="text-xs text-[#EF4444] bg-[#DC2626]/10 border border-[#DC2626]/40 rounded-md px-3 py-2">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full bg-[#F97316] hover:bg-[#FF5500] disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-md transition-colors cursor-pointer"
              >
                {authSubmitting
                  ? 'Autenticando...'
                  : authStatus.needsBootstrap
                  ? 'Criar Senha e Acessar Painel'
                  : 'Entrar no Painel SEO & GEO'}
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  const analysis = draft ? runYoastSeoAnalysis(draft) : null;
  const titleLen = draft?.seoTitle.length ?? 0;
  const descLen = draft?.metaDescription.length ?? 0;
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
            <div className="font-mono text-xs text-[#F97316]">CMS BACKEND · ESTILO YOAST SEO &amp; GEO</div>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-white mt-0.5">
              Gerenciador de Páginas, Search &amp; Generative Engine Optimization
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPanelMode('editor')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                panelMode === 'editor'
                  ? 'bg-[#F97316] text-white'
                  : 'bg-[#18181B] text-zinc-300 border border-[#27272A]'
              }`}
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Editor SEO / GEO</span>
            </button>

            <button
              type="button"
              onClick={() => setPanelMode('leads')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                panelMode === 'leads'
                  ? 'bg-[#F97316] text-white'
                  : 'bg-[#18181B] text-zinc-300 border border-[#27272A]'
              }`}
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Leads Capturados</span>
            </button>

            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-mono text-zinc-300 hover:text-white bg-[#18181B] border border-[#27272A]"
            >
              <FileCode2 className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>sitemap.xml</span>
            </a>

            <button
              type="button"
              onClick={() => onSetAdminToken(null)}
              className="px-3 py-2 rounded-md text-xs text-zinc-400 hover:text-white border border-[#27272A] cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>

        {panelMode === 'leads' ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#0F172A]">
                Leads e Diagnósticos Salvos no Backend
              </h2>
              <button
                type="button"
                onClick={handleFetchLeads}
                className="text-xs font-semibold text-[#F97316] hover:underline cursor-pointer"
              >
                Atualizar lista
              </button>
            </div>

            {loadingLeads ? (
              <p className="text-sm text-slate-500">Carregando registros...</p>
            ) : leads.length === 0 ? (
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
                      <th className="py-2.5">Página</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="text-slate-700">
                        <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                          {new Date(lead.createdAt).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-[#0F172A]">{lead.name}</div>
                          {lead.company && <div className="text-slate-500">{lead.company}</div>}
                        </td>
                        <td className="py-3 pr-4 font-mono">
                          <div>{lead.whatsapp || '-'}</div>
                          <div className="text-slate-500">{lead.email}</div>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-medium">{lead.objective}</div>
                          <div className="text-slate-500">{lead.source} · {lead.timing}</div>
                        </td>
                        <td className="py-3 font-mono text-[#F97316]">{lead.pageSlug}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar: Pages List */}
            <aside className="lg:col-span-3 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-[#0F172A]">
                  Páginas Indexadas ({pages.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setNewPageModalOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:text-[#FF5500] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Nova LP</span>
                </button>
              </div>

              {newPageModalOpen && (
                <form
                  onSubmit={handleCreateNewPage}
                  className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-2.5"
                >
                  <div className="text-[11px] font-mono text-slate-600">CRIAR ROTA /l/*</div>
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
                    value={newPageTitle}
                    onChange={(e) => setNewPageTitle(e.target.value)}
                    placeholder="Nome / Título da página"
                    className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#09090B] text-white text-xs font-semibold py-2 rounded cursor-pointer"
                  >
                    Criar Página no Backend
                  </button>
                </form>
              )}

              <div className="space-y-1.5">
                {pages.map((p) => {
                  const isActive = p.slug === selectedSlug;
                  const pageAnalysis = runYoastSeoAnalysis(p);
                  const dotColor =
                    pageAnalysis.overallLabel === 'Otimizado'
                      ? 'bg-emerald-500'
                      : pageAnalysis.overallLabel === 'Pode Melhorar'
                      ? 'bg-[#F97316]'
                      : 'bg-[#DC2626]';
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => {
                        setSelectedSlug(p.slug);
                        setSaveMessage(null);
                      }}
                      className={`w-full text-left rounded-lg px-3 py-2.5 border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#F97316]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{p.navLabel}</div>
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

            {/* Right Main Yoast Editor */}
            {draft && analysis && (
              <div className="lg:col-span-9 space-y-6">
                {/* Action Header */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                      <span>Editando rota:</span>
                      <span className="text-[#F97316] font-semibold">{draft.slug}</span>
                      <span aria-hidden="true">·</span>
                      <span>Status Yoast: {analysis.overallLabel}</span>
                    </div>
                    <h2 className="font-display font-bold text-lg text-[#0F172A] mt-0.5">
                      {draft.navLabel}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {!draft.isCore && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomPage(draft.slug)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#DC2626] border border-[#DC2626]/40 hover:bg-[#DC2626]/10 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Excluir</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onNavigatePage(draft.slug)}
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
                      <span>{saving ? 'Salvando...' : 'Salvar SEO & GEO'}</span>
                    </button>
                  </div>
                </div>

                {saveMessage && (
                  <div
                    role="status"
                    className={`rounded-lg px-4 py-3 text-xs font-medium flex items-center gap-2 border ${
                      saveMessage.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {saveMessage.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{saveMessage.text}</span>
                  </div>
                )}

                {/* Google SERP Preview Card (Yoast Style) */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                      <Eye className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                      <span>Pré-visualização no Google (SERP)</span>
                    </div>
                    <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-md">
                      <button
                        type="button"
                        onClick={() => setSerpDevice('desktop')}
                        className={`px-2.5 py-1 text-xs rounded cursor-pointer ${
                          serpDevice === 'desktop' ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                        }`}
                      >
                        Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setSerpDevice('mobile')}
                        className={`px-2.5 py-1 text-xs rounded cursor-pointer ${
                          serpDevice === 'mobile' ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                        }`}
                      >
                        Mobile
                      </button>
                    </div>
                  </div>

                  <div
                    className={`bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 space-y-1 ${
                      serpDevice === 'mobile' ? 'max-w-sm' : 'w-full'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Globe className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      <span className="truncate font-mono">
                        {typeof window !== 'undefined' ? window.location.origin : 'https://ozdigital.com.br'}
                        {draft.slug}
                      </span>
                    </div>
                    <div className="text-[#1a0dab] text-lg font-medium leading-snug hover:underline">
                      {draft.seoTitle || 'Informe um Título SEO'}
                    </div>
                    <p className="text-xs sm:text-sm text-[#4d5156] leading-relaxed">
                      {draft.metaDescription || 'Informe uma Meta Description atrativa.'}
                    </p>
                  </div>
                </div>

                {/* Yoast Editor Tabs */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                  <div className="flex border-b border-[#E2E8F0] bg-[#F8FAFC]">
                    {[
                      { id: 'seo' as EditorTab, label: 'SEO Tradicional (Yoast)', icon: Search },
                      { id: 'geo' as EditorTab, label: 'GEO (IAs) & Schema.org', icon: Sparkles },
                      { id: 'social' as EditorTab, label: 'Social, Robots & Canônica', icon: FileCode2 },
                    ].map((t) => {
                      const Icon = t.icon;
                      const active = editorTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setEditorTab(t.id)}
                          className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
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
                    {editorTab === 'seo' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                              Palavra-chave foco (Focus Keyphrase)
                            </label>
                            <input
                              type="text"
                              value={draft.focusKeyword}
                              onChange={(e) => setDraft({ ...draft, focusKeyword: e.target.value })}
                              placeholder="Ex: hospedagem vps cpanel gerenciada"
                              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#F97316] rounded-md px-3 py-2 text-sm focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                              Palavras-chave secundárias (separadas por vírgula)
                            </label>
                            <input
                              type="text"
                              value={secondaryKwInput}
                              onChange={(e) => setSecondaryKwInput(e.target.value)}
                              placeholder="Ex: vps nvme, autossl, whm"
                              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#F97316] rounded-md px-3 py-2 text-sm focus:outline-none"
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
                            value={draft.seoTitle}
                            onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#F97316] rounded-md px-3 py-2 text-sm focus:outline-none"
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
                            value={draft.metaDescription}
                            onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#F97316] rounded-md px-3 py-2 text-sm focus:outline-none resize-none"
                          />
                          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${descBarColor}`}
                              style={{ width: `${Math.min(100, (descLen / 165) * 100)}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
                          <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                              Título H1 visível na Página
                            </label>
                            <input
                              type="text"
                              value={draft.pageHeadline}
                              onChange={(e) => setDraft({ ...draft, pageHeadline: e.target.value })}
                              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#F97316] rounded-md px-3 py-2 text-sm focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                              Slug / URL {draft.isCore ? '(Rota fixa de navegação)' : '(Editável)'}
                            </label>
                            <input
                              type="text"
                              disabled={draft.isCore}
                              value={draft.slug}
                              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                              className="w-full bg-[#F8FAFC] disabled:opacity-60 border border-[#E2E8F0] rounded-md px-3 py-2 text-sm font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            Subtítulo Editorial da Página
                          </label>
                          <textarea
                            rows={2}
                            value={draft.pageSubheadline}
                            onChange={(e) => setDraft({ ...draft, pageSubheadline: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#F97316] rounded-md px-3 py-2 text-sm focus:outline-none resize-none"
                          />
                        </div>
                      </>
                    )}

                    {editorTab === 'geo' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                              Tipo de Entidade Schema.org
                            </label>
                            <select
                              value={draft.schemaType}
                              onChange={(e) =>
                                setDraft({ ...draft, schemaType: e.target.value as SchemaTypeOption })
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
                              Região / Área Atendida (GEO Local)
                            </label>
                            <input
                              type="text"
                              value={draft.geoRegion}
                              onChange={(e) => setDraft({ ...draft, geoRegion: e.target.value })}
                              placeholder="Ex: Florianópolis, SC, Brasil"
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
                            value={draft.geoSummary}
                            onChange={(e) => setDraft({ ...draft, geoSummary: e.target.value })}
                            placeholder="Descreva em linguagem factual direta quem é a OZ Digital, o que entrega nesta página e seus diferenciais verificáveis."
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm resize-none"
                          />
                        </div>

                        {/* GEO Facts */}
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
                                setDraft({
                                  ...draft,
                                  geoFacts: [...draft.geoFacts, newFactInput.trim()],
                                });
                                setNewFactInput('');
                              }}
                              className="bg-[#09090B] text-white text-xs font-semibold px-4 py-2 rounded-md cursor-pointer"
                            >
                              Adicionar Fato
                            </button>
                          </div>
                          <ul className="space-y-1.5">
                            {draft.geoFacts.map((fact, idx) => (
                              <li
                                key={idx}
                                className="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-xs"
                              >
                                <span>{fact}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraft({
                                      ...draft,
                                      geoFacts: draft.geoFacts.filter((_, i) => i !== idx),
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

                        {/* FAQ Schema Editor */}
                        <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-slate-700">
                              FAQ Schema (Perguntas Frequentes Estruturadas)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  faqItems: [...draft.faqItems, { question: '', answer: '' }],
                                })
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Adicionar Pergunta</span>
                            </button>
                          </div>

                          {draft.faqItems.map((faq: FaqItem, idx: number) => (
                            <div
                              key={idx}
                              className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-2"
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={faq.question}
                                  onChange={(e) => {
                                    const updated = [...draft.faqItems];
                                    updated[idx] = { ...updated[idx], question: e.target.value };
                                    setDraft({ ...draft, faqItems: updated });
                                  }}
                                  placeholder="Pergunta frequente..."
                                  className="flex-1 bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs font-semibold"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraft({
                                      ...draft,
                                      faqItems: draft.faqItems.filter((_, i) => i !== idx),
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
                                  const updated = [...draft.faqItems];
                                  updated[idx] = { ...updated[idx], answer: e.target.value };
                                  setDraft({ ...draft, faqItems: updated });
                                }}
                                placeholder="Resposta direta e factual..."
                                className="w-full bg-white border border-[#E2E8F0] rounded px-2.5 py-1.5 text-xs resize-none"
                              />
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {editorTab === 'social' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                              Diretiva Robots (Indexação)
                            </label>
                            <select
                              value={draft.robots}
                              onChange={(e) =>
                                setDraft({ ...draft, robots: e.target.value as RobotsDirective })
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
                              Canonical URL (Opcional — vazio usa domínio atual + slug)
                            </label>
                            <input
                              type="text"
                              value={draft.canonicalUrl}
                              onChange={(e) => setDraft({ ...draft, canonicalUrl: e.target.value })}
                              placeholder="https://ozdigital.com.br/..."
                              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            OpenGraph Title (WhatsApp / LinkedIn / X)
                          </label>
                          <input
                            type="text"
                            value={draft.ogTitle}
                            onChange={(e) => setDraft({ ...draft, ogTitle: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-700">
                            OpenGraph Description
                          </label>
                          <textarea
                            rows={2}
                            value={draft.ogDescription}
                            onChange={(e) => setDraft({ ...draft, ogDescription: e.target.value })}
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-sm resize-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Yoast Live Checklist Analysis */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                    <div>
                      <h3 className="font-display font-bold text-base text-[#0F172A]">
                        Análise em Tempo Real (Critérios Yoast SEO &amp; GEO)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Diagnóstico automático com base nos campos preenchidos acima
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#F1F5F9] text-[#0F172A] tabular-nums">
                      {analysis.goodCount} / {analysis.totalCount} critérios ótimos
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {analysis.checks.map((chk) => {
                      const dotClass =
                        chk.status === 'good'
                          ? 'bg-emerald-500'
                          : chk.status === 'ok'
                          ? 'bg-[#F97316]'
                          : 'bg-[#DC2626]';
                      return (
                        <div
                          key={chk.id}
                          className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 flex items-start gap-3"
                        >
                          <span className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${dotClass}`} />
                          <div>
                            <div className="text-xs font-semibold text-[#0F172A]">{chk.label}</div>
                            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                              {chk.detail}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

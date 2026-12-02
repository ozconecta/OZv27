import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  CmsHomeContent,
  DEFAULT_HOME_CONTENT,
  DEFAULT_SEO_PAGES,
  LeadRecord,
  PageSeoRecord,
} from '../../shared/seoTypes';
import { CATALOG_ITEMS, CatalogItem } from '../data/ozData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const PAGES_COL = 'cms_pages';
const HOME_COL = 'cms_home';
const HOME_DOC_ID = 'main';
const CATALOG_COL = 'cms_catalog';
const LEADS_COL = 'leads';

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function sanitizeId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);
  return cleaned || `item-${Date.now()}`;
}

export function normalizePageSlug(raw: string): string {
  const cleaned = raw.trim().split('?')[0].split('#')[0];
  if (!cleaned || cleaned === '/') return '/';
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return withLeading.length > 1 && withLeading.endsWith('/')
    ? withLeading.slice(0, -1)
    : withLeading;
}

function mapDocToPage(id: string, data: Record<string, unknown>): PageSeoRecord {
  return {
    id,
    slug: typeof data.slug === 'string' ? data.slug : '/',
    navLabel: typeof data.navLabel === 'string' ? data.navLabel : id,
    showInNav: typeof data.showInNav === 'boolean' ? data.showInNav : false,
    navOrder: typeof data.navOrder === 'number' ? data.navOrder : 99,
    isCore: typeof data.isCore === 'boolean' ? data.isCore : false,
    published: typeof data.published === 'boolean' ? data.published : true,
    pageHeadline: typeof data.pageHeadline === 'string' ? data.pageHeadline : '',
    pageSubheadline: typeof data.pageSubheadline === 'string' ? data.pageSubheadline : '',
    bodyParagraphs: Array.isArray(data.bodyParagraphs)
      ? data.bodyParagraphs.filter((s): s is string => typeof s === 'string')
      : [],
    highlights: Array.isArray(data.highlights)
      ? data.highlights.filter((s): s is string => typeof s === 'string')
      : [],
    ctaLabel: typeof data.ctaLabel === 'string' ? data.ctaLabel : 'Simular Projeto',
    ctaObjective:
      (data.ctaObjective as PageSeoRecord['ctaObjective']) ?? 'Assinar um SaaS',
    focusKeyword: typeof data.focusKeyword === 'string' ? data.focusKeyword : '',
    secondaryKeywords: Array.isArray(data.secondaryKeywords)
      ? data.secondaryKeywords.filter((s): s is string => typeof s === 'string')
      : [],
    seoTitle: typeof data.seoTitle === 'string' ? data.seoTitle : '',
    metaDescription: typeof data.metaDescription === 'string' ? data.metaDescription : '',
    canonicalUrl: typeof data.canonicalUrl === 'string' ? data.canonicalUrl : '',
    robots: (data.robots as PageSeoRecord['robots']) ?? 'index, follow',
    ogTitle: typeof data.ogTitle === 'string' ? data.ogTitle : '',
    ogDescription: typeof data.ogDescription === 'string' ? data.ogDescription : '',
    schemaType: (data.schemaType as PageSeoRecord['schemaType']) ?? 'WebPage',
    geoRegion: typeof data.geoRegion === 'string' ? data.geoRegion : 'Florianópolis, SC, Brasil',
    geoSummary: typeof data.geoSummary === 'string' ? data.geoSummary : '',
    geoFacts: Array.isArray(data.geoFacts)
      ? data.geoFacts.filter((s): s is string => typeof s === 'string')
      : [],
    faqItems: Array.isArray(data.faqItems)
      ? data.faqItems
          .filter(
            (f): f is { question: string; answer: string } =>
              typeof f === 'object' &&
              f !== null &&
              typeof (f as { question?: unknown }).question === 'string' &&
              typeof (f as { answer?: unknown }).answer === 'string'
          )
          .map((f) => ({ question: f.question, answer: f.answer }))
      : [],
    updatedByUid: typeof data.updatedByUid === 'string' ? data.updatedByUid : undefined,
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function buildStrictPagePayload(page: PageSeoRecord, uid: string) {
  const safeId = sanitizeId(page.id || page.slug);
  const safeSlug = normalizePageSlug(page.slug).slice(0, 160);
  const seoTitle = page.seoTitle.trim().slice(0, 140) || 'OZCONECTA';
  const metaDescription = page.metaDescription.trim().slice(0, 320) || seoTitle;

  return {
    id: safeId,
    slug: safeSlug,
    navLabel: (page.navLabel.trim() || safeSlug).slice(0, 60),
    showInNav: Boolean(page.showInNav),
    navOrder: Math.max(0, Math.min(1000, Math.round(Number(page.navOrder) || 0))),
    isCore: Boolean(page.isCore),
    published: Boolean(page.published),
    pageHeadline: (page.pageHeadline.trim() || seoTitle).slice(0, 200),
    pageSubheadline: page.pageSubheadline.trim().slice(0, 600),
    bodyParagraphs: page.bodyParagraphs.map((s) => s.trim().slice(0, 500)).filter(Boolean).slice(0, 12),
    highlights: page.highlights.map((s) => s.trim().slice(0, 500)).filter(Boolean).slice(0, 12),
    ctaLabel: page.ctaLabel.trim().slice(0, 80),
    ctaObjective: page.ctaObjective || 'Assinar um SaaS',
    focusKeyword: page.focusKeyword.trim().slice(0, 120),
    secondaryKeywords: page.secondaryKeywords
      .map((s) => s.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 15),
    seoTitle,
    metaDescription,
    canonicalUrl: page.canonicalUrl.trim().slice(0, 300),
    robots: page.robots || 'index, follow',
    ogTitle: (page.ogTitle.trim() || seoTitle).slice(0, 140),
    ogDescription: (page.ogDescription.trim() || metaDescription).slice(0, 320),
    schemaType: page.schemaType || 'WebPage',
    geoRegion: (page.geoRegion.trim() || 'Florianópolis, SC, Brasil').slice(0, 120),
    geoSummary: page.geoSummary.trim().slice(0, 1200),
    geoFacts: page.geoFacts.map((s) => s.trim().slice(0, 500)).filter(Boolean).slice(0, 15),
    faqItems: page.faqItems
      .map((f) => ({ question: f.question.trim().slice(0, 240), answer: f.answer.trim().slice(0, 600) }))
      .filter((f) => f.question && f.answer)
      .slice(0, 15),
    updatedByUid: uid,
  };
}

function buildStrictHomePayload(home: CmsHomeContent, uid: string) {
  return {
    id: HOME_DOC_ID,
    heroSlides: home.heroSlides.slice(0, 6).map((s, idx) => ({
      id: sanitizeId(s.id || `slide-${idx + 1}`),
      kicker: s.kicker.trim().slice(0, 120),
      title: s.title.trim().slice(0, 200),
      subtitle: s.subtitle.trim().slice(0, 500),
      stackLabel: s.stackLabel.trim().slice(0, 160),
      objectivePreset: s.objectivePreset || 'Assinar um SaaS',
      previewType: s.previewType || 'saas',
    })),
    heroPrimaryCta: (home.heroPrimaryCta.trim() || 'Explorar Soluções').slice(0, 60),
    heroSecondaryCta: (home.heroSecondaryCta.trim() || 'Simular Projeto').slice(0, 60),
    diagnosticTitle: (home.diagnosticTitle.trim() || 'O que você precisa resolver?').slice(0, 140),
    verticalCardKicker: home.verticalCardKicker.trim().slice(0, 100),
    verticalCardTitle: (home.verticalCardTitle.trim() || 'Infraestrutura própria').slice(0, 180),
    verticalCardSubtitle: home.verticalCardSubtitle.trim().slice(0, 400),
    verticalMetrics: home.verticalMetrics.slice(0, 8),
    pillarsKicker: home.pillarsKicker.trim().slice(0, 100),
    pillarsTitle: (home.pillarsTitle.trim() || 'Pilares MVP 1').slice(0, 180),
    mvp1Pillars: home.mvp1Pillars.slice(0, 8),
    catalogKicker: home.catalogKicker.trim().slice(0, 100),
    catalogTitle: (home.catalogTitle.trim() || 'Ecossistema OZCONECTA').slice(0, 180),
    catalogSubtitle: home.catalogSubtitle.trim().slice(0, 400),
    acquisitionKicker: home.acquisitionKicker.trim().slice(0, 100),
    acquisitionTitle: (home.acquisitionTitle.trim() || 'Aquisição SEO & GEO').slice(0, 180),
    acquisitionDescription: home.acquisitionDescription.trim().slice(0, 800),
    acquisitionBullets: home.acquisitionBullets
      .map((b) => b.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 8),
    processKicker: home.processKicker.trim().slice(0, 100),
    processTitle: (home.processTitle.trim() || 'Processo em 4 Etapas').slice(0, 180),
    processSubtitle: home.processSubtitle.trim().slice(0, 300),
    processSteps: home.processSteps.slice(0, 8),
    bannerLeftKicker: home.bannerLeftKicker.trim().slice(0, 100),
    bannerLeftTitle: (home.bannerLeftTitle.trim() || 'Sistema Web Exclusivo').slice(0, 180),
    bannerLeftDescription: home.bannerLeftDescription.trim().slice(0, 400),
    bannerLeftCta: (home.bannerLeftCta.trim() || 'Solicitar Orçamento').slice(0, 60),
    bannerRightKicker: home.bannerRightKicker.trim().slice(0, 100),
    bannerRightTitle: (home.bannerRightTitle.trim() || 'Automação n8n & IA').slice(0, 180),
    bannerRightDescription: home.bannerRightDescription.trim().slice(0, 400),
    bannerRightCta: (home.bannerRightCta.trim() || 'Conhecer Roadmap').slice(0, 60),
    updatedByUid: uid,
  };
}

function buildStrictCatalogPayload(item: CatalogItem, uid: string, indexFallback = 0) {
  const safeId = sanitizeId(item.id || item.name);
  return {
    id: safeId,
    name: (item.name.trim() || safeId).slice(0, 100),
    category: item.category || 'saas',
    badgeText: (item.badgeText.trim() || 'SaaS').slice(0, 40),
    badgeVariant: item.badgeVariant || 'orange',
    description: (item.description.trim() || item.name).slice(0, 400),
    stack: item.stack.map((s) => s.trim().slice(0, 500)).filter(Boolean).slice(0, 8),
    contractModel: (item.contractModel.trim() || 'Assinatura').slice(0, 80),
    priceIndicator: (item.priceIndicator.trim() || 'Sob consulta').slice(0, 80),
    objectivePreset: item.objectivePreset || 'Assinar um SaaS',
    previewKind: item.previewKind || 'gestorplus',
    highlights: item.highlights.map((s) => s.trim().slice(0, 500)).filter(Boolean).slice(0, 8),
    deliverables: item.deliverables.map((s) => s.trim().slice(0, 500)).filter(Boolean).slice(0, 8),
    architectureNote: item.architectureNote.trim().slice(0, 300),
    sortOrder: Math.max(0, Math.min(1000, Math.round(item.sortOrder ?? indexFallback))),
    updatedByUid: uid,
  };
}

// --- Subscriptions ---

export function subscribePublishedPages(onData: (pages: PageSeoRecord[]) => void): () => void {
  const q = query(collection(db, PAGES_COL), where('published', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(DEFAULT_SEO_PAGES);
        return;
      }
      const list = snapshot.docs
        .map((d) => mapDocToPage(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.navOrder - b.navOrder);
      onData(list);
    },
    (error) => {
      console.warn('Public pages snapshot fallback:', error.message);
      onData(DEFAULT_SEO_PAGES);
    }
  );
}

export function subscribeAllPagesAdmin(onData: (pages: PageSeoRecord[]) => void): () => void {
  const q = query(collection(db, PAGES_COL));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(DEFAULT_SEO_PAGES);
        return;
      }
      const list = snapshot.docs
        .map((d) => mapDocToPage(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.navOrder - b.navOrder);
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, PAGES_COL);
    }
  );
}

export function subscribeHomeContent(onData: (home: CmsHomeContent) => void): () => void {
  const ref = doc(db, HOME_COL, HOME_DOC_ID);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_HOME_CONTENT);
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      onData({
        ...DEFAULT_HOME_CONTENT,
        ...(data as Partial<CmsHomeContent>),
        id: snap.id,
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      });
    },
    (error) => {
      console.warn('Home content snapshot fallback:', error.message);
      onData(DEFAULT_HOME_CONTENT);
    }
  );
}

export function subscribeCatalogItems(onData: (items: CatalogItem[]) => void): () => void {
  const q = query(collection(db, CATALOG_COL));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(CATALOG_ITEMS);
        return;
      }
      const list = snapshot.docs
        .map((d) => ({ ...(d.data() as CatalogItem), id: d.id }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      onData(list);
    },
    (error) => {
      console.warn('Catalog snapshot fallback:', error.message);
      onData(CATALOG_ITEMS);
    }
  );
}

export function subscribeLeads(onData: (leads: LeadRecord[]) => void): () => void {
  const q = query(collection(db, LEADS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: LeadRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          source: (data.source as LeadRecord['source']) ?? 'diagnostico',
          name: typeof data.name === 'string' ? data.name : '',
          company: typeof data.company === 'string' ? data.company : '',
          email: typeof data.email === 'string' ? data.email : '',
          whatsapp: typeof data.whatsapp === 'string' ? data.whatsapp : '',
          objective: typeof data.objective === 'string' ? data.objective : '',
          timing: typeof data.timing === 'string' ? data.timing : '',
          notes: typeof data.notes === 'string' ? data.notes : '',
          pageSlug: typeof data.pageSlug === 'string' ? data.pageSlug : '/',
          createdAt: timestampToIso(data.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, LEADS_COL);
    }
  );
}

// --- CRUD Mutations ---

export async function seedInitialCmsIfEmpty(uid: string, forceOverwrite = false): Promise<void> {
  try {
    const batch = writeBatch(db);
    let ops = 0;

    const homeRef = doc(db, HOME_COL, HOME_DOC_ID);
    const homeSnap = await getDoc(homeRef);
    if (forceOverwrite || !homeSnap.exists()) {
      const payload = buildStrictHomePayload(DEFAULT_HOME_CONTENT, uid);
      if (homeSnap.exists()) {
        batch.update(homeRef, { ...payload, updatedAt: serverTimestamp() });
      } else {
        batch.set(homeRef, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      ops++;
    }

    const existingPagesSnap = await getDocs(collection(db, PAGES_COL));
    const existingPageIds = new Set(existingPagesSnap.docs.map((d) => d.id));
    for (const defPage of DEFAULT_SEO_PAGES) {
      if (forceOverwrite || !existingPageIds.has(defPage.id)) {
        const pageRef = doc(db, PAGES_COL, defPage.id);
        const payload = buildStrictPagePayload(defPage, uid);
        if (existingPageIds.has(defPage.id)) {
          batch.update(pageRef, { ...payload, updatedAt: serverTimestamp() });
        } else {
          batch.set(pageRef, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
        }
        ops++;
      }
    }

    const existingCatalogSnap = await getDocs(collection(db, CATALOG_COL));
    const existingCatalogIds = new Set(existingCatalogSnap.docs.map((d) => d.id));
    CATALOG_ITEMS.forEach((item, idx) => {
      if (forceOverwrite || !existingCatalogIds.has(item.id)) {
        const itemRef = doc(db, CATALOG_COL, item.id);
        const payload = buildStrictCatalogPayload(item, uid, idx);
        if (existingCatalogIds.has(item.id)) {
          batch.update(itemRef, { ...payload, updatedAt: serverTimestamp() });
        } else {
          batch.set(itemRef, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
        }
        ops++;
      }
    });

    if (ops > 0) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cms_seed');
  }
}

export async function createCmsPage(page: PageSeoRecord, uid: string): Promise<PageSeoRecord> {
  const payload = buildStrictPagePayload(page, uid);
  const path = `${PAGES_COL}/${payload.id}`;
  try {
    const ref = doc(db, PAGES_COL, payload.id);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      throw new Error(`Já existe uma página com o identificador "${payload.id}".`);
    }
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...page, ...payload, updatedAt: new Date().toISOString() };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Já existe')) throw error;
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCmsPage(page: PageSeoRecord, uid: string): Promise<void> {
  const payload = buildStrictPagePayload(page, uid);
  const path = `${PAGES_COL}/${payload.id}`;
  try {
    const ref = doc(db, PAGES_COL, payload.id);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { id: _id, isCore: _isCore, ...updatable } = payload;
      await updateDoc(ref, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCmsPage(pageId: string): Promise<void> {
  const safeId = sanitizeId(pageId);
  const path = `${PAGES_COL}/${safeId}`;
  try {
    await deleteDoc(doc(db, PAGES_COL, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCmsHomeContent(home: CmsHomeContent, uid: string): Promise<void> {
  const payload = buildStrictHomePayload(home, uid);
  const path = `${HOME_COL}/${HOME_DOC_ID}`;
  try {
    const ref = doc(db, HOME_COL, HOME_DOC_ID);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { id: _id, ...updatable } = payload;
      await updateDoc(ref, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertCatalogItem(item: CatalogItem, uid: string, isNew: boolean): Promise<void> {
  const payload = buildStrictCatalogPayload(item, uid, item.sortOrder ?? 10);
  const path = `${CATALOG_COL}/${payload.id}`;
  try {
    const ref = doc(db, CATALOG_COL, payload.id);
    const existing = await getDoc(ref);
    if (isNew && existing.exists()) {
      throw new Error(`Já existe um item no catálogo com ID "${payload.id}".`);
    }
    if (!existing.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { id: _id, ...updatable } = payload;
      await updateDoc(ref, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Já existe')) throw error;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCatalogItem(itemId: string): Promise<void> {
  const safeId = sanitizeId(itemId);
  const path = `${CATALOG_COL}/${safeId}`;
  try {
    await deleteDoc(doc(db, CATALOG_COL, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createLeadSubmission(lead: Omit<LeadRecord, 'id' | 'createdAt'>): Promise<void> {
  const leadId = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${LEADS_COL}/${leadId}`;
  try {
    await setDoc(doc(db, LEADS_COL, leadId), {
      source: lead.source,
      name: (lead.name.trim() || 'Contato').slice(0, 120),
      company: lead.company.trim().slice(0, 120),
      email: lead.email.trim().slice(0, 160),
      whatsapp: lead.whatsapp.trim().slice(0, 40),
      objective: lead.objective.trim().slice(0, 120),
      timing: lead.timing.trim().slice(0, 60),
      notes: lead.notes.trim().slice(0, 1000),
      pageSlug: normalizePageSlug(lead.pageSlug || '/').slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteLeadSubmission(leadId: string): Promise<void> {
  const safeId = sanitizeId(leadId);
  const path = `${LEADS_COL}/${safeId}`;
  try {
    await deleteDoc(doc(db, LEADS_COL, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

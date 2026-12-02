import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  appendLead,
  getEnvPasscode,
  getPageBySlug,
  hashPassword,
  isSafeHttpOrRelativeUrl,
  issueAdminToken,
  loadCmsDb,
  normalizeSlug,
  saveCmsDb,
  verifyAdminToken,
  verifyEnvPasscode,
  verifyPasswordHash,
} from './server/cmsStore.ts';
import { FaqItem, PageSeoRecord, RobotsDirective, SchemaTypeOption } from './shared/seoTypes.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value: string): string {
  return escapeHtmlAttr(value);
}

function resolveOrigin(req: Request): string {
  const envUrl = (process.env.APP_URL ?? '').trim().replace(/\/$/, '');
  if (envUrl && (envUrl.startsWith('https://') || envUrl.startsWith('http://')) && !envUrl.includes('MY_APP_URL')) {
    return envUrl;
  }
  const proto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim() || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim() || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function buildJsonLd(page: PageSeoRecord, origin: string): Record<string, unknown>[] {
  const pageUrl = page.canonicalUrl.trim()
    ? page.canonicalUrl.startsWith('http')
      ? page.canonicalUrl
      : `${origin}${normalizeSlug(page.canonicalUrl)}`
    : `${origin}${normalizeSlug(page.slug)}`;

  const mainEntity: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': page.schemaType,
    name: page.seoTitle,
    description: page.geoSummary || page.metaDescription,
    url: pageUrl,
    inLanguage: 'pt-BR',
    areaServed: page.geoRegion || 'Brasil',
    provider: {
      '@type': 'Organization',
      name: 'OZCONECTA',
      url: origin,
      telephone: '+55-48-99198-4678',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Florianópolis',
        addressRegion: 'SC',
        addressCountry: 'BR',
      },
    },
  };

  if (page.schemaType === 'SoftwareApplication') {
    mainEntity.applicationCategory = 'BusinessApplication';
    mainEntity.operatingSystem = 'Web';
  }

  if (page.geoFacts.length > 0) {
    mainEntity.knowsAbout = page.geoFacts;
  }

  const graphs: Record<string, unknown>[] = [mainEntity];

  if (page.faqItems.length > 0) {
    graphs.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqItems.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return graphs;
}

function injectSeoMetaIntoHtml(html: string, req: Request): string {
  const db = loadCmsDb();
  const reqSlug = normalizeSlug(req.path);
  const page =
    getPageBySlug(db, reqSlug) ??
      (reqSlug === '/admin-seo' || reqSlug === '/admin'
        ? {
            id: 'admin-seo',
            slug: '/admin-seo',
            navLabel: 'Painel CMS & SEO/GEO',
            showInNav: false,
            navOrder: 99,
            isCore: true,
            published: false,
            pageHeadline: 'Painel CMS & SEO/GEO — OZCONECTA',
            pageSubheadline: 'Gerenciador de conteúdo e metadados SEO/GEO.',
            bodyParagraphs: [],
            highlights: [],
            ctaLabel: 'Acessar Painel',
            ctaObjective: 'Assinar um SaaS' as PageSeoRecord['ctaObjective'],
            focusKeyword: 'painel seo geo',
            secondaryKeywords: [],
            seoTitle: 'Gerenciador CMS & SEO/GEO Estilo Yoast — OZCONECTA',
            metaDescription: 'Gerenciamento interno de páginas, conteúdo, SEO, Schema.org e GEO da OZCONECTA.',
            canonicalUrl: '',
            robots: 'noindex, nofollow' as RobotsDirective,
            ogTitle: 'Gerenciador CMS & SEO/GEO — OZCONECTA',
            ogDescription: 'Gerenciamento interno de CMS, SEO & GEO.',
            schemaType: 'WebPage' as SchemaTypeOption,
            geoRegion: 'Florianópolis, SC, Brasil',
            geoSummary: '',
            geoFacts: [],
            faqItems: [],
            updatedAt: new Date().toISOString(),
          }
        : getPageBySlug(db, '/'));

  if (!page) return html;

  const origin = resolveOrigin(req);
  const resolvedCanonical = page.canonicalUrl.trim()
    ? page.canonicalUrl.startsWith('http')
      ? page.canonicalUrl
      : `${origin}${normalizeSlug(page.canonicalUrl)}`
    : `${origin}${normalizeSlug(page.slug)}`;

  const jsonLdScripts = buildJsonLd(page, origin)
    .map(
      (obj) =>
        `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n    ');

  const metaBlock = [
    `<title>${escapeHtmlAttr(page.seoTitle)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(page.metaDescription)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(page.robots)}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(resolvedCanonical)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(page.ogTitle || page.seoTitle)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(page.ogDescription || page.metaDescription)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(resolvedCanonical)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(page.ogTitle || page.seoTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(page.ogDescription || page.metaDescription)}" />`,
    jsonLdScripts,
  ].join('\n    ');

  let updated = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/i, '')
    .replace(/<meta\s+property="og:title"[^>]*>/i, '')
    .replace(/<meta\s+property="og:description"[^>]*>/i, '')
    .replace(/<meta\s+property="og:type"[^>]*>/i, '')
    .replace(/<meta\s+name="twitter:card"[^>]*>/i, '');

  updated = updated.replace('</head>', `    ${metaBlock}\n  </head>`);
  return updated;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization ?? '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !verifyAdminToken(match[1])) {
    res.status(401).json({ error: 'Autenticação administrativa necessária.' });
    return;
  }
  next();
}

const VALID_SCHEMA_TYPES: SchemaTypeOption[] = [
  'Organization',
  'WebPage',
  'SoftwareApplication',
  'Service',
  'CollectionPage',
  'Blog',
];

const VALID_ROBOTS: RobotsDirective[] = ['index, follow', 'noindex, follow', 'noindex, nofollow'];

function sanitizePagePayload(
  body: Record<string, unknown>,
  existing?: PageSeoRecord
): { error?: string; record?: PageSeoRecord } {
  const rawSlug = typeof body.slug === 'string' ? body.slug : existing?.slug ?? '';
  const slug = normalizeSlug(rawSlug);
  if (!/^\/[a-z0-9\-/]*$/i.test(slug) || slug === '/admin-seo' || slug.startsWith('/api')) {
    return { error: 'Slug inválido. Use apenas letras, números, hífens e barras (ex: /l/oferta-saas).' };
  }

  const seoTitle = typeof body.seoTitle === 'string' ? body.seoTitle.trim() : existing?.seoTitle ?? '';
  const metaDescription =
    typeof body.metaDescription === 'string'
      ? body.metaDescription.trim()
      : existing?.metaDescription ?? '';
  if (!seoTitle || seoTitle.length > 140) {
    return { error: 'SEO Title é obrigatório e deve ter no máximo 140 caracteres.' };
  }
  if (!metaDescription || metaDescription.length > 320) {
    return { error: 'Meta Description é obrigatória e deve ter no máximo 320 caracteres.' };
  }

  const canonicalUrl =
    typeof body.canonicalUrl === 'string' ? body.canonicalUrl.trim() : existing?.canonicalUrl ?? '';
  if (!isSafeHttpOrRelativeUrl(canonicalUrl)) {
    return { error: 'URL canônica inválida. Utilize URL http(s) ou caminho relativo iniciando com /.' };
  }

  const schemaType =
    typeof body.schemaType === 'string' && VALID_SCHEMA_TYPES.includes(body.schemaType as SchemaTypeOption)
      ? (body.schemaType as SchemaTypeOption)
      : existing?.schemaType ?? 'WebPage';

  const robots =
    typeof body.robots === 'string' && VALID_ROBOTS.includes(body.robots as RobotsDirective)
      ? (body.robots as RobotsDirective)
      : existing?.robots ?? 'index, follow';

  const secondaryKeywords = Array.isArray(body.secondaryKeywords)
    ? body.secondaryKeywords.filter((k): k is string => typeof k === 'string').map((k) => k.trim()).filter(Boolean)
    : existing?.secondaryKeywords ?? [];

  const geoFacts = Array.isArray(body.geoFacts)
    ? body.geoFacts.filter((f): f is string => typeof f === 'string').map((f) => f.trim()).filter(Boolean)
    : existing?.geoFacts ?? [];

  const faqItems: FaqItem[] = Array.isArray(body.faqItems)
    ? body.faqItems
        .filter(
          (item): item is FaqItem =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as FaqItem).question === 'string' &&
            typeof (item as FaqItem).answer === 'string'
        )
        .map((item) => ({ question: item.question.trim(), answer: item.answer.trim() }))
        .filter((item) => item.question.length > 0 && item.answer.length > 0)
    : existing?.faqItems ?? [];

  const record: PageSeoRecord = {
    id: existing?.id ?? (slug.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'custom-page'),
    slug,
    navLabel:
      typeof body.navLabel === 'string' && body.navLabel.trim()
        ? body.navLabel.trim()
        : existing?.navLabel ?? slug,
    showInNav: typeof body.showInNav === 'boolean' ? body.showInNav : existing?.showInNav ?? false,
    navOrder: typeof body.navOrder === 'number' ? body.navOrder : existing?.navOrder ?? 99,
    isCore: existing?.isCore ?? false,
    published: typeof body.published === 'boolean' ? body.published : existing?.published ?? true,
    pageHeadline:
      typeof body.pageHeadline === 'string' && body.pageHeadline.trim()
        ? body.pageHeadline.trim()
        : existing?.pageHeadline ?? seoTitle,
    pageSubheadline:
      typeof body.pageSubheadline === 'string'
        ? body.pageSubheadline.trim()
        : existing?.pageSubheadline ?? metaDescription,
    bodyParagraphs: Array.isArray(body.bodyParagraphs)
      ? body.bodyParagraphs.filter((s): s is string => typeof s === 'string')
      : existing?.bodyParagraphs ?? [],
    highlights: Array.isArray(body.highlights)
      ? body.highlights.filter((s): s is string => typeof s === 'string')
      : existing?.highlights ?? [],
    ctaLabel:
      typeof body.ctaLabel === 'string' && body.ctaLabel.trim()
        ? body.ctaLabel.trim()
        : existing?.ctaLabel ?? 'Solicitar Proposta',
    ctaObjective:
      (body.ctaObjective as PageSeoRecord['ctaObjective']) ?? existing?.ctaObjective ?? 'Assinar um SaaS',
    focusKeyword:
      typeof body.focusKeyword === 'string' ? body.focusKeyword.trim() : existing?.focusKeyword ?? '',
    secondaryKeywords,
    seoTitle,
    metaDescription,
    canonicalUrl,
    robots,
    ogTitle:
      typeof body.ogTitle === 'string' && body.ogTitle.trim() ? body.ogTitle.trim() : seoTitle,
    ogDescription:
      typeof body.ogDescription === 'string' && body.ogDescription.trim()
        ? body.ogDescription.trim()
        : metaDescription,
    schemaType,
    geoRegion:
      typeof body.geoRegion === 'string' && body.geoRegion.trim()
        ? body.geoRegion.trim()
        : existing?.geoRegion ?? 'Florianópolis, SC, Brasil',
    geoSummary:
      typeof body.geoSummary === 'string' ? body.geoSummary.trim() : existing?.geoSummary ?? '',
    geoFacts,
    faqItems,
    updatedAt: new Date().toISOString(),
  };

  return { record };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '512kb' }));

  // Public API Routes
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'ozconecta-cms' });
  });

  app.get('/api/pages', (_req, res) => {
    const db = loadCmsDb();
    res.json({ pages: db.pages });
  });

  app.get('/api/pages/by-slug', (req, res) => {
    const rawSlug = typeof req.query.slug === 'string' ? req.query.slug : '/';
    const db = loadCmsDb();
    const page = getPageBySlug(db, rawSlug);
    if (!page) {
      res.status(404).json({ error: 'Página não encontrada.' });
      return;
    }
    res.json({ page });
  });

  app.post('/api/leads', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const whatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.trim() : '';
    const objective = typeof body.objective === 'string' ? body.objective.trim() : '';
    const timing = typeof body.timing === 'string' ? body.timing.trim() : '';
    const company = typeof body.company === 'string' ? body.company.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    const pageSlug = typeof body.pageSlug === 'string' ? normalizeSlug(body.pageSlug) : '/';
    const source =
      body.source === 'roadmap' || body.source === 'consultor-virtual'
        ? body.source
        : 'diagnostico';

    if (!name && !email && !whatsapp) {
      res.status(400).json({ error: 'Informe ao menos nome e um canal de contato.' });
      return;
    }

    const saved = appendLead({
      source,
      name: name || 'Contato Rápido',
      company,
      email,
      whatsapp,
      objective,
      timing,
      notes,
      pageSlug,
    });
    res.status(201).json({ lead: saved });
  });

  // Admin Auth Status & Login / Bootstrap
  app.get('/api/admin/status', (_req, res) => {
    const db = loadCmsDb();
    const envManaged = getEnvPasscode().length > 0;
    const needsBootstrap = !envManaged && db.admin === null;
    res.json({ envManaged, needsBootstrap });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    const db = loadCmsDb();
    if (getEnvPasscode().length > 0 || db.admin !== null) {
      res.status(409).json({ error: 'A senha administrativa já foi configurada.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6) {
      res.status(400).json({ error: 'Escolha uma senha com pelo menos 6 caracteres.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    db.admin = { salt, hash, createdAt: new Date().toISOString() };
    saveCmsDb(db);

    const token = issueAdminToken();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Informe a senha de acesso.' });
      return;
    }

    const db = loadCmsDb();
    const envPass = getEnvPasscode();

    let valid = false;
    if (envPass) {
      valid = verifyEnvPasscode(password);
    } else if (db.admin) {
      valid = verifyPasswordHash(password, db.admin.salt, db.admin.hash);
    } else {
      res.status(400).json({ error: 'Configure a senha inicial do painel antes de entrar.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Senha inválida.' });
      return;
    }

    const token = issueAdminToken();
    res.json({ token });
  });

  // Protected Admin CMS Routes
  app.put('/api/admin/pages', requireAdminAuth, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const targetSlug = typeof body.originalSlug === 'string' ? body.originalSlug : (typeof body.slug === 'string' ? body.slug : '');
    const db = loadCmsDb();
    const index = db.pages.findIndex((p) => normalizeSlug(p.slug) === normalizeSlug(targetSlug));
    if (index === -1) {
      res.status(404).json({ error: 'Página não encontrada no CMS.' });
      return;
    }

    const existing = db.pages[index];
    const { error, record } = sanitizePagePayload(body, existing);
    if (error || !record) {
      res.status(400).json({ error: error || 'Dados inválidos.' });
      return;
    }

    // Core pages preserve their canonical core slug
    if (existing.isCore) {
      record.slug = existing.slug;
      record.isCore = true;
    } else if (
      normalizeSlug(record.slug) !== normalizeSlug(existing.slug) &&
      db.pages.some((p) => normalizeSlug(p.slug) === normalizeSlug(record.slug))
    ) {
      res.status(409).json({ error: 'Já existe uma página cadastrada com este slug.' });
      return;
    }

    db.pages[index] = record;
    saveCmsDb(db);
    res.json({ page: record, pages: db.pages });
  });

  app.post('/api/admin/pages', requireAdminAuth, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const db = loadCmsDb();
    const { error, record } = sanitizePagePayload(body);
    if (error || !record) {
      res.status(400).json({ error: error || 'Dados inválidos.' });
      return;
    }

    if (db.pages.some((p) => normalizeSlug(p.slug) === normalizeSlug(record.slug))) {
      res.status(409).json({ error: 'Já existe uma página cadastrada com este slug.' });
      return;
    }

    db.pages.push(record);
    saveCmsDb(db);
    res.status(201).json({ page: record, pages: db.pages });
  });

  app.delete('/api/admin/pages', requireAdminAuth, (req, res) => {
    const rawSlug = typeof req.query.slug === 'string' ? req.query.slug : '';
    const db = loadCmsDb();
    const existing = getPageBySlug(db, rawSlug);
    if (!existing) {
      res.status(404).json({ error: 'Página não encontrada.' });
      return;
    }
    if (existing.isCore) {
      res.status(400).json({ error: 'Páginas principais da navegação não podem ser removidas.' });
      return;
    }
    db.pages = db.pages.filter((p) => normalizeSlug(p.slug) !== normalizeSlug(existing.slug));
    saveCmsDb(db);
    res.json({ pages: db.pages });
  });

  app.get('/api/admin/leads', requireAdminAuth, (_req, res) => {
    const db = loadCmsDb();
    res.json({ leads: db.leads });
  });

  // Dynamic XML Sitemap & Robots.txt for SEO / GEO Crawlers
  app.get('/sitemap.xml', (req, res) => {
    const db = loadCmsDb();
    const origin = resolveOrigin(req);
    const urls = db.pages
      .filter((p) => p.robots.startsWith('index'))
      .map((p) => {
        const loc = `${origin}${normalizeSlug(p.slug)}`;
        const lastmod = p.updatedAt ? p.updatedAt.slice(0, 10) : new Date().toISOString().slice(0, 10);
        const priority = p.slug === '/' ? '1.0' : '0.8';
        return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  app.get('/robots.txt', (req, res) => {
    const origin = resolveOrigin(req);
    const robotsTxt = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin-seo',
      'Disallow: /api/admin/',
      '',
      'User-agent: Googlebot',
      'Allow: /',
      '',
      'User-agent: GPTBot',
      'Allow: /',
      '',
      'User-agent: OAI-SearchBot',
      'Allow: /',
      '',
      'User-agent: Google-Extended',
      'Allow: /',
      '',
      'User-agent: PerplexityBot',
      'Allow: /',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
    ].join('\n');
    res.type('text/plain').send(robotsTxt);
  });

  // Frontend Serving + Server-Side Route SEO/GEO Metadata Injection
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('/{*splat}', async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const rawHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const finalHtml = injectSeoMetaIntoHtml(transformed, req);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(finalHtml);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.use('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        res.status(404).send('Build não encontrado.');
        return;
      }
      const rawHtml = fs.readFileSync(indexPath, 'utf-8');
      const finalHtml = injectSeoMetaIntoHtml(rawHtml, req);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OZCONECTA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

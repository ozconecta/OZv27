import { PageSeoRecord } from '../../shared/seoTypes';

export interface YoastCheckItem {
  id: string;
  status: 'good' | 'ok' | 'bad';
  label: string;
  detail: string;
}

export function normalizeClientSlug(raw: string): string {
  const cleaned = raw.trim().split('?')[0].split('#')[0];
  if (!cleaned || cleaned === '/') return '/';
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return withLeading.length > 1 && withLeading.endsWith('/')
    ? withLeading.slice(0, -1)
    : withLeading;
}

export function syncHeadMetadata(page: PageSeoRecord): void {
  if (typeof document === 'undefined') return;

  const origin = window.location.origin;
  const resolvedCanonical = page.canonicalUrl.trim()
    ? page.canonicalUrl.startsWith('http')
      ? page.canonicalUrl
      : `${origin}${normalizeClientSlug(page.canonicalUrl)}`
    : `${origin}${normalizeClientSlug(page.slug)}`;

  document.title = page.seoTitle;

  const setMeta = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
    let el = document.head.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', page.metaDescription);
  setMeta('meta[name="robots"]', 'name', 'robots', page.robots);
  setMeta('meta[property="og:title"]', 'property', 'og:title', page.ogTitle || page.seoTitle);
  setMeta(
    'meta[property="og:description"]',
    'property',
    'og:description',
    page.ogDescription || page.metaDescription
  );
  setMeta('meta[property="og:url"]', 'property', 'og:url', resolvedCanonical);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', page.ogTitle || page.seoTitle);
  setMeta(
    'meta[name="twitter:description"]',
    'name',
    'twitter:description',
    page.ogDescription || page.metaDescription
  );

  let canonicalEl = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute('href', resolvedCanonical);

  const jsonLdPayload: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': page.schemaType,
      name: page.seoTitle,
      description: page.geoSummary || page.metaDescription,
      url: resolvedCanonical,
      inLanguage: 'pt-BR',
      areaServed: page.geoRegion || 'Brasil',
      knowsAbout: page.geoFacts,
      provider: {
        '@type': 'Organization',
        name: 'OZ Digital',
        url: origin,
        telephone: '+55-48-99198-4678',
      },
    },
  ];

  if (page.faqItems.length > 0) {
    jsonLdPayload.push({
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

  let scriptEl = document.head.querySelector<HTMLScriptElement>('script#oz-dynamic-jsonld');
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'oz-dynamic-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(jsonLdPayload);
}

export function runYoastSeoAnalysis(page: PageSeoRecord): {
  checks: YoastCheckItem[];
  goodCount: number;
  totalCount: number;
  overallLabel: 'Otimizado' | 'Pode Melhorar' | 'Requer Atenção';
} {
  const kw = page.focusKeyword.trim().toLowerCase();
  const title = page.seoTitle.trim();
  const desc = page.metaDescription.trim();
  const slugLower = page.slug.toLowerCase();

  const checks: YoastCheckItem[] = [];

  // 1. Focus keyword defined
  if (!kw) {
    checks.push({
      id: 'kw-defined',
      status: 'bad',
      label: 'Palavra-chave foco ausente',
      detail: 'Defina uma palavra-chave principal para orientar SEO e citações GEO.',
    });
  } else {
    checks.push({
      id: 'kw-defined',
      status: 'good',
      label: 'Palavra-chave foco definida',
      detail: `Termo principal configurado: "${page.focusKeyword}".`,
    });
  }

  // 2. Focus keyword in SEO Title
  const kwTokens = kw.split(/\s+/).filter((t) => t.length > 2);
  const titleLower = title.toLowerCase();
  const titleExact = kw && titleLower.includes(kw);
  const titlePartial =
    kwTokens.length > 0 && kwTokens.filter((t) => titleLower.includes(t)).length >= Math.ceil(kwTokens.length / 2);

  if (!kw) {
    checks.push({
      id: 'kw-title',
      status: 'bad',
      label: 'Palavra-chave no Título SEO',
      detail: 'Informe uma palavra-chave foco para verificar presença no título.',
    });
  } else if (titleExact) {
    checks.push({
      id: 'kw-title',
      status: 'good',
      label: 'Palavra-chave presente no Título SEO',
      detail: 'A correspondência exata aparece no título exibido nos resultados do Google.',
    });
  } else if (titlePartial) {
    checks.push({
      id: 'kw-title',
      status: 'ok',
      label: 'Palavra-chave parcial no Título SEO',
      detail: 'Os principais termos estão no título, mas vale aproximar a frase exata.',
    });
  } else {
    checks.push({
      id: 'kw-title',
      status: 'bad',
      label: 'Palavra-chave ausente no Título SEO',
      detail: 'Inclua a palavra-chave foco no início do Título SEO para maior relevância.',
    });
  }

  // 3. SEO Title Length
  if (title.length >= 35 && title.length <= 65) {
    checks.push({
      id: 'title-len',
      status: 'good',
      label: `Comprimento do Título SEO ideal (${title.length} caracteres)`,
      detail: 'Dentro da faixa recomendada (35–65 caracteres) sem cortes no snippet.',
    });
  } else if (title.length > 0 && title.length < 35) {
    checks.push({
      id: 'title-len',
      status: 'ok',
      label: `Título SEO curto (${title.length} caracteres)`,
      detail: 'Aproveite o espaço até 60 caracteres para incluir marca ou diferencial.',
    });
  } else {
    checks.push({
      id: 'title-len',
      status: 'bad',
      label: `Título SEO excede o limite (${title.length} caracteres)`,
      detail: 'Títulos acima de 65 caracteres sofrem truncamento na SERP.',
    });
  }

  // 4. Meta Description Length & Keyword
  const descLower = desc.toLowerCase();
  if (desc.length >= 120 && desc.length <= 165) {
    checks.push({
      id: 'desc-len',
      status: 'good',
      label: `Meta Description no tamanho ideal (${desc.length} caracteres)`,
      detail: 'Faixa recomendada de 120–165 caracteres para Desktop e Mobile.',
    });
  } else if (desc.length >= 70 && desc.length < 120) {
    checks.push({
      id: 'desc-len',
      status: 'ok',
      label: `Meta Description pode ser expandida (${desc.length} caracteres)`,
      detail: 'Adicione proposta de valor e chamada para ação até ~155 caracteres.',
    });
  } else {
    checks.push({
      id: 'desc-len',
      status: 'bad',
      label:
        desc.length === 0
          ? 'Meta Description vazia'
          : `Meta Description longa (${desc.length} caracteres)`,
      detail: 'Mantenha entre 120 e 160 caracteres para evitar truncamento no Google.',
    });
  }

  // 5. Keyword in Meta Description
  if (kw && kwTokens.some((t) => descLower.includes(t))) {
    checks.push({
      id: 'kw-desc',
      status: 'good',
      label: 'Termos-chave presentes na Meta Description',
      detail: 'O Google destaca os termos pesquisados em negrito no snippet.',
    });
  } else {
    checks.push({
      id: 'kw-desc',
      status: 'ok',
      label: 'Inclua a palavra-chave na Meta Description',
      detail: 'Ajuda na taxa de cliques (CTR) orgânica e contexto semântico.',
    });
  }

  // 6. Slug check
  if (page.slug === '/') {
    checks.push({
      id: 'slug',
      status: 'good',
      label: 'URL raiz canônica (/) configurada',
      detail: 'Página principal devidamente indexada na raiz do domínio.',
    });
  } else if (kw && kwTokens.some((t) => slugLower.includes(t))) {
    checks.push({
      id: 'slug',
      status: 'good',
      label: `Slug amigável contém termo-chave (${page.slug})`,
      detail: 'URL limpa melhora rastreamento por Googlebot e leitura humana.',
    });
  } else {
    checks.push({
      id: 'slug',
      status: 'ok',
      label: `URL limpa (${page.slug})`,
      detail: 'URL sem parâmetros dinâmicos; se possível, alinhe termos com a palavra-chave.',
    });
  }

  // 7. GEO Summary for LLMs
  if (page.geoSummary.trim().length >= 80) {
    checks.push({
      id: 'geo-summary',
      status: 'good',
      label: 'GEO: Resumo factual para IAs preenchido',
      detail: 'Facilita extração direta por Gemini, ChatGPT Search e Perplexity.',
    });
  } else {
    checks.push({
      id: 'geo-summary',
      status: 'bad',
      label: 'GEO: Resumo factual curto ou vazio',
      detail: 'Escreva um resumo objetivo (80+ caracteres) definindo entidade, serviço e região.',
    });
  }

  // 8. GEO Entity Facts + FAQ Schema
  if (page.geoFacts.length >= 2 && page.faqItems.length >= 1) {
    checks.push({
      id: 'geo-schema',
      status: 'good',
      label: `GEO & Schema: ${page.geoFacts.length} fatos + ${page.faqItems.length} FAQ(s) ativos`,
      detail: 'Dados estruturados JSON-LD e FAQPage prontos para rich snippets e IAs.',
    });
  } else if (page.geoFacts.length >= 1 || page.faqItems.length >= 1) {
    checks.push({
      id: 'geo-schema',
      status: 'ok',
      label: 'GEO & Schema parcialmente preenchidos',
      detail: 'Adicione ao menos 2 fatos verificáveis e 1 item de FAQ para máxima cobertura.',
    });
  } else {
    checks.push({
      id: 'geo-schema',
      status: 'bad',
      label: 'GEO & FAQ Schema sem itens',
      detail: 'Cadastre fatos verificáveis e perguntas frequentes na aba GEO & Schema.',
    });
  }

  const goodCount = checks.filter((c) => c.status === 'good').length;
  const badCount = checks.filter((c) => c.status === 'bad').length;
  const overallLabel =
    badCount === 0 && goodCount >= 6
      ? 'Otimizado'
      : badCount <= 2
      ? 'Pode Melhorar'
      : 'Requer Atenção';

  return { checks, goodCount, totalCount: checks.length, overallLabel };
}

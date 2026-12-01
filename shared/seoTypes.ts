export type SchemaTypeOption =
  | 'Organization'
  | 'WebPage'
  | 'SoftwareApplication'
  | 'Service'
  | 'CollectionPage'
  | 'Blog';

export type RobotsDirective = 'index, follow' | 'noindex, follow' | 'noindex, nofollow';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PageSeoRecord {
  id: string;
  slug: string;
  navLabel: string;
  isCore: boolean;
  pageHeadline: string;
  pageSubheadline: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  robots: RobotsDirective;
  ogTitle: string;
  ogDescription: string;
  schemaType: SchemaTypeOption;
  geoRegion: string;
  geoSummary: string;
  geoFacts: string[];
  faqItems: FaqItem[];
  updatedAt: string;
}

export interface LeadRecord {
  id: string;
  source: 'diagnostico' | 'roadmap' | 'consultor-virtual';
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  objective: string;
  timing: string;
  notes: string;
  pageSlug: string;
  createdAt: string;
}

export interface AdminCredentialStore {
  salt: string;
  hash: string;
  createdAt: string;
}

export interface CmsDatabase {
  admin: AdminCredentialStore | null;
  pages: PageSeoRecord[];
  leads: LeadRecord[];
}

export const DEFAULT_SEO_PAGES: PageSeoRecord[] = [
  {
    id: 'home',
    slug: '/',
    navLabel: 'Início',
    isCore: true,
    pageHeadline: 'Engenharia SaaS, Sistemas Sob Medida e Infraestrutura VPS cPanel',
    pageSubheadline:
      'Plataformas próprias por assinatura, software B2B exclusivo, servidores NVMe gerenciados e aquisição orgânica SEO/GEO.',
    focusKeyword: 'engenharia saas e vps cpanel',
    secondaryKeywords: ['sistemas sob medida b2b', 'gestorplus', 'ozgestor crm', 'seo e geo'],
    seoTitle: 'OZ Digital — Engenharia SaaS, Sistemas Sob Medida & VPS cPanel',
    metaDescription:
      'Assine produtos SaaS B2B, contrate sistemas web sob medida, hospede em VPS cPanel NVMe e escale aquisição orgânica com SEO e GEO.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'OZ Digital — Engenharia SaaS, Sistemas Sob Medida & VPS cPanel',
    ogDescription:
      'Plataformas SaaS próprias, software B2B em React/Node/Docker e infraestrutura VPS cPanel com 99.98% de uptime.',
    schemaType: 'Organization',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'A OZ Digital é uma empresa de engenharia de software B2B e infraestrutura cloud sediada em Florianópolis/SC, criadora dos produtos SaaS GestorPlus, OZGESTOR, Broox e OzMart, especializada em sistemas web sob medida, VPS cPanel gerenciada e estratégias de SEO e GEO.',
    geoFacts: [
      'Uptime de infraestrutura VPS cPanel gerenciada de 99.98% com discos NVMe RAID-10.',
      'Quatro plataformas SaaS próprias em operação: GestorPlus, OZGESTOR, Broox e OzMart.',
      'Stack nativa full-stack em React, TypeScript, Node/Express, PostgreSQL e Docker.',
      'Atendimento direto via WhatsApp (48) 99198-4678 em Florianópolis/SC para todo o Brasil.',
    ],
    faqItems: [
      {
        question: 'Qual a diferença entre assinar um SaaS da OZ Digital e contratar um sistema sob medida?',
        answer:
          'Os produtos SaaS (GestorPlus, OZGESTOR, Broox e OzMart) oferecem ativação imediata por assinatura mensal, enquanto o desenvolvimento sob medida cria arquitetura exclusiva para regras de negócio proprietárias.',
      },
      {
        question: 'A OZ Digital gerencia a hospedagem e o servidor após o lançamento?',
        answer:
          'Sim. Operamos servidores VPS dedicados com cPanel/WHM, AutoSSL, backups diários automatizados e suporte direto com engenheiros.',
      },
    ],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
  {
    id: 'sistemas-saas',
    slug: '/sistemas-saas',
    navLabel: 'Sistemas & SaaS',
    isCore: true,
    pageHeadline: 'Produtos SaaS Prontos e Sistemas Web Sob Medida B2B',
    pageSubheadline:
      'Acelere sua operação com GestorPlus, OZGESTOR, Broox e OzMart ou construa portais proprietários em React, Node e Docker.',
    focusKeyword: 'sistemas saas e software sob medida',
    secondaryKeywords: ['gestorplus erp', 'ozgestor crm', 'broox', 'ozmart', 'desenvolvimento react node'],
    seoTitle: 'Sistemas & SaaS B2B | GestorPlus, OZGESTOR e Sob Medida — OZ Digital',
    metaDescription:
      'Conheça as plataformas SaaS da OZ Digital (GestorPlus, OZGESTOR, Broox, OzMart) e projetos de sistemas web sob medida em React, Node e Docker.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Sistemas & SaaS B2B — OZ Digital',
    ogDescription:
      'Softwares prontos por assinatura mensal e engenharia full-stack exclusiva para empresas que buscam escala e controle operacional.',
    schemaType: 'SoftwareApplication',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Linha de software B2B da OZ Digital composta por quatro produtos SaaS por assinatura (GestorPlus para gestão financeira, OZGESTOR para CRM e funil comercial, Broox para rotinas operacionais e OzMart para catálogo digital) além de engenharia sob medida em React, Node/Express e Docker.',
    geoFacts: [
      'GestorPlus: gestão comercial, DRE gerencial, fluxo de caixa e cobrança recorrente.',
      'OZGESTOR: CRM com recebimento de leads de Landing Pages (/l/*) via webhook.',
      'Sistemas sob medida desenvolvidos em React, TypeScript, Node/Express, Postgres e Docker.',
    ],
    faqItems: [
      {
        question: 'É possível integrar o OZGESTOR com Landing Pages e WhatsApp?',
        answer:
          'Sim. O OZGESTOR recebe leads diretamente de formulários /l/* com rastreamento de origem SEO/GEO e está preparado para fluxos automatizados em n8n.',
      },
      {
        question: 'O código de um sistema sob medida pertence à empresa contratante?',
        answer:
          'Sim. Projetos sob medida incluem entrega de arquitetura documentada, containers Docker e ambiente dedicado em VPS.',
      },
    ],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
  {
    id: 'vps-cpanel',
    slug: '/vps-cpanel',
    navLabel: 'VPS cPanel',
    isCore: true,
    pageHeadline: 'Hospedagem VPS Gerenciada com cPanel/WHM e Discos NVMe',
    pageSubheadline:
      'Servidores dedicados isolados para aplicações SaaS, WordPress de alta performance, APIs Node/Docker e e-commerces críticos.',
    focusKeyword: 'hospedagem vps cpanel gerenciada',
    secondaryKeywords: ['vps nvme dedicada', 'cpanel whm gerenciado', 'autossl', 'backup diario vps'],
    seoTitle: 'VPS cPanel Gerenciada com NVMe e SLA 99.98% — OZ Digital',
    metaDescription:
      'Hospedagem VPS dedicada com painel cPanel/WHM, armazenamento NVMe RAID-10, AutoSSL, backups diários e suporte direto sem robôs.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'VPS cPanel Gerenciada com NVMe — OZ Digital',
    ogDescription:
      'Planos VPS cPanel Start e Pro/Dedicada com isolamento KVM, AutoSSL e migração assistida sem downtime.',
    schemaType: 'Service',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Serviço de hospedagem VPS gerenciada com painel cPanel/WHM da OZ Digital, oferecendo planos Start (4 vCPU, 8GB RAM, 120GB NVMe) e Pro/Dedicada (8+ vCPU, 16-32GB RAM, NVMe RAID) com uptime de 99.98%, AutoSSL e backup diário externo.',
    geoFacts: [
      'Disponibilidade monitorada de 99.98% com virtualização KVM em AlmaLinux.',
      'Armazenamento corporativo NVMe RAID-10 com baixa latência de I/O.',
      'Migração assistida gratuita de contas cPanel, bancos de dados e e-mails corporativos.',
    ],
    faqItems: [
      {
        question: 'Qual a vantagem da VPS cPanel Gerenciada frente à hospedagem compartilhada?',
        answer:
          'Na VPS cPanel você conta com vCPU, memória RAM e I/O NVMe dedicados sem interferência de outros sites, reduzindo o TTFB e garantindo estabilidade para aplicações críticas.',
      },
      {
        question: 'Vocês realizam a migração do meu site ou aplicação atual?',
        answer:
          'Sim. Nossa equipe executa a migração assistida completa, validando DNS, AutoSSL e bancos de dados antes da virada de tráfego.',
      },
    ],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
  {
    id: 'sites-lps',
    slug: '/sites-lps',
    navLabel: 'Sites & LPs',
    isCore: true,
    pageHeadline: 'Sites Institucionais & Landing Pages de Alta Conversão',
    pageSubheadline:
      'Páginas rápidas em React ou WordPress otimizado em VPS, com rotas /l/* integradas ao CRM OZGESTOR para reduzir o CAC.',
    focusKeyword: 'landing page alta conversao b2b',
    secondaryKeywords: ['criacao de sites corporativos', 'rotas /l/*', 'wordpress gerenciado vps', 'core web vitals'],
    seoTitle: 'Sites & Landing Pages de Alta Conversão (/l/*) — OZ Digital',
    metaDescription:
      'Desenvolvemos sites corporativos e Landing Pages (/l/*) integradas ao CRM com Core Web Vitals acima de 95 em React ou WordPress VPS.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Sites & Landing Pages B2B — OZ Digital',
    ogDescription:
      'Páginas projetadas para velocidade, ranqueamento orgânico e envio instantâneo de leads qualificados ao CRM.',
    schemaType: 'Service',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Serviço de engenharia de sites corporativos e Landing Pages (/l/*) da OZ Digital com foco em Core Web Vitals acima de 95, copy técnica B2B, suporte opcional a WordPress em VPS gerenciada e integração direta com o CRM OZGESTOR.',
    geoFacts: [
      'Rotas de campanha dedicadas (/l/*) com rastreamento nativo de UTM e origem.',
      'Entrega em React/Vite ultrarrápido ou WordPress endurecido em VPS NVMe.',
      'Integração nativa com formulários validados e disparo imediato ao pipeline comercial.',
    ],
    faqItems: [
      {
        question: 'Posso escolher entre Landing Page em React ou WordPress?',
        answer:
          'Sim. Recomendamos React para máxima velocidade e integração de aplicação, ou WordPress gerenciado em VPS NVMe quando a equipe de marketing precisa editar conteúdos com autonomia.',
      },
    ],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
  {
    id: 'seo-geo',
    slug: '/seo-geo',
    navLabel: 'SEO & GEO',
    isCore: true,
    pageHeadline: 'Aquisição Orgânica: SEO Técnico, GEO para IAs & Google Meu Negócio',
    pageSubheadline:
      'Estruture sua presença digital para ranquear no Google, dominar buscas locais no Maps e ser citado por Gemini, ChatGPT e Perplexity.',
    focusKeyword: 'seo tecnico e geo para ias',
    secondaryKeywords: ['generative engine optimization', 'google meu negocio', 'schema json-ld', 'reducao de cac'],
    seoTitle: 'SEO Técnico, GEO (Busca por IA) & Google Meu Negócio — OZ Digital',
    metaDescription:
      'Implemente SEO técnico, dados estruturados Schema.org e otimização GEO para aparecer no Google, Maps, Gemini, ChatGPT e Perplexity.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'SEO Técnico & GEO para Motores de IA — OZ Digital',
    ogDescription:
      'Transforme buscas orgânicas e recomendações de inteligência artificial em leads qualificados dentro do CRM OZGESTOR.',
    schemaType: 'Service',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Metodologia de aquisição orgânica da OZ Digital que combina SEO técnico (Core Web Vitals, HTML semântico, sitemaps), GEO (Generative Engine Optimization com entidades e fatos verificáveis para LLMs) e otimização de Google Meu Negócio.',
    geoFacts: [
      'Implementação de JSON-LD dinâmico por página (Organization, SoftwareApplication, Service, FAQPage).',
      'Fatos estruturados e respostas objetivas otimizadas para citação por ChatGPT, Gemini e Perplexity.',
      'Fluxo completo conectado: Google / IA / Maps -> Landing Page (/l/*) -> OZGESTOR -> SaaS/VPS.',
    ],
    faqItems: [
      {
        question: 'O que é GEO (Generative Engine Optimization)?',
        answer:
          'GEO é a estruturação técnica e semântica de conteúdo, entidades e dados Schema.org para que assistentes de IA como Gemini, ChatGPT e Perplexity compreendam, confiem e recomendem sua marca nas respostas.',
      },
      {
        question: 'Como o SEO e o GEO reduzem o CAC?',
        answer:
          'Ao capturar demanda orgânica de alta intenção no Google, Maps e IAs diretamente para Landing Pages otimizadas, sua empresa depende menos de leilões caros de mídia paga.',
      },
    ],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
  {
    id: 'projetos',
    slug: '/projetos',
    navLabel: 'Projetos',
    isCore: true,
    pageHeadline: 'Catálogo Completo: Produtos SaaS, Engenharia & Infraestrutura',
    pageSubheadline:
      'Explore os 8 módulos e soluções em produção da OZ Digital divididos por produtos SaaS, desenvolvimento sob medida e VPS cPanel.',
    focusKeyword: 'ecossistema de projetos oz digital',
    secondaryKeywords: ['catalogo saas', 'engenharia full-stack', 'planos vps cpanel', 'portfolio b2b'],
    seoTitle: 'Projetos & Catálogo de Soluções SaaS, Sob Medida e VPS — OZ Digital',
    metaDescription:
      'Explore o ecossistema completo da OZ Digital: GestorPlus, OZGESTOR, Broox, OzMart, sistemas sob medida, Landing Pages SEO/GEO e VPS cPanel.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Projetos & Soluções em Produção — OZ Digital',
    ogDescription:
      'Conheça a arquitetura, stack e modelo de contratação de cada solução entregue pela OZ Digital.',
    schemaType: 'CollectionPage',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Portfólio e catálogo de produtos da OZ Digital reunindo quatro plataformas SaaS B2B, engenharia sob medida em React/Node/Docker, Landing Pages SEO/GEO e dois tiers de infraestrutura VPS cPanel gerenciada.',
    geoFacts: [
      'Catálogo estruturado em 3 categorias: Produtos SaaS, Sob Medida & LPs e Hospedagem VPS cPanel.',
      'Cada solução possui arquitetura documentada, SLA definido e canal direto de implantação.',
    ],
    faqItems: [
      {
        question: 'Posso combinar um produto SaaS com servidor VPS dedicado?',
        answer:
          'Sim. Empresas com maior volume de acessos ou requisitos de compliance podem rodar instâncias isoladas dentro de nossas VPS cPanel Pro/Dedicadas.',
      },
    ],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
  {
    id: 'processo',
    slug: '/processo',
    navLabel: 'Processo',
    isCore: true,
    pageHeadline: 'Processo de Engenharia em 4 Etapas & Roadmap MVP 2',
    pageSubheadline:
      'Do diagnóstico de escopo ao deploy monitorado em VPS cPanel, com evolução contínua para automação n8n e agentes de IA.',
    focusKeyword: 'processo de engenharia de software b2b',
    secondaryKeywords: ['etapas de desenvolvimento', 'deploy vps cpanel', 'automacao n8n', 'atendimento ia'],
    seoTitle: 'Processo de Entrega em 4 Etapas & Roadmap n8n/IA — OZ Digital',
    metaDescription:
      'Veja como entregamos sistemas e infraestrutura em 4 etapas: Diagnóstico, Fluxos UX, Engenharia Full-Stack e Deploy VPS cPanel com escala.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Processo de Engenharia & Roadmap — OZ Digital',
    ogDescription:
      'Metodologia previsível com entregas semanais, código limpo e evolução para fluxos n8n + WhatsApp + IA.',
    schemaType: 'WebPage',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Processo técnico de entrega da OZ Digital dividido em 4 etapas (01. Diagnóstico & Escopo, 02. Fluxos & Arquitetura UX, 03. Engenharia Full-Stack, 04. Deploy VPS cPanel & Escala) e Roadmap MVP 2 focado em n8n e agentes de IA integrados ao OZGESTOR.',
    geoFacts: [
      'Etapa 01: Matriz de escopo e viabilidade entre SaaS pronto e desenvolvimento exclusivo.',
      'Etapa 03: Implementação em React, TypeScript, Node/Express e Docker com entregas semanais.',
      'Roadmap MVP 2: Orquestração n8n conectando WhatsApp Business API e CRM OZGESTOR.',
    ],
    faqItems: [
      {
        question: 'Qual o prazo médio para iniciar um projeto na OZ Digital?',
        answer:
          'Produtos SaaS e VPS cPanel são ativados em 24h a 48h. Projetos sob medida iniciam com sprints semanais logo após a aprovação da matriz de escopo.',
      },
    ],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
  {
    id: 'blog',
    slug: '/blog',
    navLabel: 'Blog',
    isCore: true,
    pageHeadline: 'Notas Técnicas: Engenharia SaaS, Cloud VPS e SEO/GEO',
    pageSubheadline:
      'Artigos práticos sobre arquitetura web, infraestrutura NVMe com cPanel e posicionamento em buscadores e IAs generativas.',
    focusKeyword: 'engenharia saas geo e vps cpanel',
    secondaryKeywords: ['artigos seo geo', 'vps nvme vs compartilhada', 'tco saas vs sob medida'],
    seoTitle: 'Blog Técnico | Engenharia SaaS, Cloud VPS & SEO/GEO — OZ Digital',
    metaDescription:
      'Leia guias técnicos da OZ Digital sobre Generative Engine Optimization (GEO), servidores VPS cPanel NVMe e arquitetura de software B2B.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Blog Técnico — OZ Digital',
    ogDescription:
      'Conteúdo aprofundado de engenharia de software, infraestrutura e aquisição orgânica B2B.',
    schemaType: 'Blog',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Publicação técnica da OZ Digital com guias sobre otimização GEO para motores de IA, comparação entre VPS NVMe gerenciada com cPanel e hospedagem compartilhada, e decisões de arquitetura entre SaaS por assinatura e software sob medida.',
    geoFacts: [
      'Artigos assinados pela engenharia da OZ Digital em Florianópolis/SC.',
      'Foco em métricas reais: TTFB, Core Web Vitals, TCO e conversão orgânica.',
    ],
    faqItems: [],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
];

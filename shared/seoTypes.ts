export type SchemaTypeOption =
  | 'Organization'
  | 'WebPage'
  | 'SoftwareApplication'
  | 'Service'
  | 'CollectionPage'
  | 'Blog';

export type RobotsDirective = 'index, follow' | 'noindex, follow' | 'noindex, nofollow';

export type DiagnosticObjective =
  | 'Assinar um SaaS'
  | 'Site + Sistema Sob Medida'
  | 'VPS cPanel Gerenciada'
  | 'Landing Page + SEO/GEO';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PageSeoRecord {
  id: string;
  slug: string;
  navLabel: string;
  showInNav: boolean;
  navOrder: number;
  isCore: boolean;
  published: boolean;
  pageHeadline: string;
  pageSubheadline: string;
  bodyParagraphs: string[];
  highlights: string[];
  ctaLabel: string;
  ctaObjective: DiagnosticObjective;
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
  updatedByUid?: string;
  createdAt?: string;
  updatedAt: string;
}

export interface HomeHeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  stackLabel: string;
  objectivePreset: DiagnosticObjective;
  previewType: 'saas' | 'vps' | 'n8n';
}

export interface HomeMetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface HomePillarItem {
  number: string;
  title: string;
  description: string;
  meta: string;
}

export interface HomeProcessStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverable: string;
}

export interface CmsHomeContent {
  id: string;
  heroSlides: HomeHeroSlide[];
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  diagnosticTitle: string;
  verticalCardKicker: string;
  verticalCardTitle: string;
  verticalCardSubtitle: string;
  verticalMetrics: HomeMetricItem[];
  pillarsKicker: string;
  pillarsTitle: string;
  mvp1Pillars: HomePillarItem[];
  catalogKicker: string;
  catalogTitle: string;
  catalogSubtitle: string;
  acquisitionKicker: string;
  acquisitionTitle: string;
  acquisitionDescription: string;
  acquisitionBullets: string[];
  processKicker: string;
  processTitle: string;
  processSubtitle: string;
  processSteps: HomeProcessStep[];
  bannerLeftKicker: string;
  bannerLeftTitle: string;
  bannerLeftDescription: string;
  bannerLeftCta: string;
  bannerRightKicker: string;
  bannerRightTitle: string;
  bannerRightDescription: string;
  bannerRightCta: string;
  updatedByUid?: string;
  createdAt?: string;
  updatedAt?: string;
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

export const DEFAULT_HOME_CONTENT: CmsHomeContent = {
  id: 'main',
  heroSlides: [
    {
      id: 'saas-sob-medida',
      kicker: 'Pilar 01 · Engenharia B2B & Plataformas SaaS',
      title: 'Produtos SaaS prontos para escalar e Sistemas Web sob medida.',
      subtitle:
        'Assine plataformas próprias consolidadas (GestorPlus, OZGESTOR, Broox, OzMart) ou contrate engenharia B2B exclusiva em arquitetura full-stack sem código legado.',
      stackLabel: 'REACT · TYPESCRIPT · NODE/EXPRESS · POSTGRES · DOCKER',
      objectivePreset: 'Site + Sistema Sob Medida',
      previewType: 'saas',
    },
    {
      id: 'vps-cpanel',
      kicker: 'Pilar 02 · Cloud & Infraestrutura Dedicada',
      title: 'Infraestrutura VPS dedicada com cPanel/WHM e alta disponibilidade.',
      subtitle:
        'Servidores com armazenamento NVMe corporativo, isolamento estrito de recursos, AutoSSL automatizado, snapshots diários e suporte técnico direto com quem opera o cluster.',
      stackLabel: 'ALMALINUX · CPANEL/WHM · NVME RAID-10 · DOCKER · AUTOSSL',
      objectivePreset: 'VPS cPanel Gerenciada',
      previewType: 'vps',
    },
    {
      id: 'n8n-ia-roadmap',
      kicker: 'Pilar 03 · Roadmap MVP 2 · Orquestração & IA',
      title: 'Fluxos inteligentes com n8n conectando WhatsApp, CRM e IA.',
      subtitle:
        'Automação de triagem comercial, qualificação instantânea de leads em tempo real e sincronização bidirecional direta com o funil do OZGESTOR e APIs corporativas.',
      stackLabel: 'N8N WORKFLOWS · WHATSAPP API · WEBHOOKS · OZGESTOR CRM',
      objectivePreset: 'Assinar um SaaS',
      previewType: 'n8n',
    },
  ],
  heroPrimaryCta: 'Explorar Soluções',
  heroSecondaryCta: 'Simular Projeto',
  diagnosticTitle: 'O que você precisa resolver?',
  verticalCardKicker: 'ENGENHARIA & CONFIABILIDADE',
  verticalCardTitle: 'Infraestrutura própria e código de produção sem atalhos.',
  verticalCardSubtitle:
    'Cada sistema, site ou servidor entregue pela OZCONECTA opera com métricas monitoradas e foco em receita recorrente.',
  verticalMetrics: [
    {
      value: '99.98%',
      label: 'Uptime VPS Gerenciada',
      detail: 'Monitoramento contínuo e SLA dedicado em datacenters Tier III.',
    },
    {
      value: '+4',
      label: 'Produtos SaaS Ativos',
      detail: 'GestorPlus, OZGESTOR, Broox e OzMart em operação recorrente.',
    },
    {
      value: '100%',
      label: 'Stack Full-Stack Nativa',
      detail: 'React, TypeScript, Node/Express, Docker e PostgreSQL sem atalhos.',
    },
    {
      value: 'B2B',
      label: 'Foco em Recorrência & Escala',
      detail: 'Arquitetura projetada para reduzir CAC e sustentar operação crítica.',
    },
  ],
  pillarsKicker: 'ARQUITETURA DE ENTREGA MVP 1',
  pillarsTitle: 'Três frentes integradas para sustentar operação e aquisição B2B',
  mvp1Pillars: [
    {
      number: '01',
      title: 'Plataformas SaaS & Sob Medida',
      description:
        'Modelo híbrido que une agilidade imediata com nossos softwares prontos por assinatura e engenharia sob medida para regras de negócio exclusivas.',
      meta: 'Assinatura mensal · Projeto fechado ou squad dedicado',
    },
    {
      number: '02',
      title: 'Hospedagem VPS cPanel Gerenciada',
      description:
        'Servidores dedicados com painel cPanel/WHM configurados para sustentar aplicações críticas, portais, SaaS multi-tenant e e-commerces sem gargalos.',
      meta: 'NVMe Enterprise · AutoSSL · Backups automatizados',
    },
    {
      number: '03',
      title: 'Aquisição Orgânica (SEO + GEO + Google Meu Negócio)',
      description:
        'Estruturação semântica e Schema.org para posicionar sua operação no Google tradicional, buscas locais no Maps e recomendações de IAs generativas (ChatGPT, Gemini, Perplexity).',
      meta: 'Schema JSON-LD · Captura direta para CRM',
    },
  ],
  catalogKicker: 'SOLUÇÕES EM PRODUÇÃO',
  catalogTitle: 'Ecossistema de Produtos SaaS, Engenharia & Infraestrutura',
  catalogSubtitle:
    'Escolha plataformas prontas por assinatura, projetos de software exclusivos ou servidores VPS cPanel gerenciados.',
  acquisitionKicker: 'MOTOR DE AQUISIÇÃO ORGÂNICA',
  acquisitionTitle: 'Visibilidade em SEO, GEO e Google Meu Negócio conectada ao CRM',
  acquisitionDescription:
    'Não entregamos páginas isoladas. Cada Landing Page (/l/*) nasce estruturada para ranquear no Google, converter tráfego local do Maps e ser recomendada por motores de IA generativa (ChatGPT, Gemini, Perplexity), reduzindo o CAC antes de enviar o lead direto para o OZGESTOR.',
  acquisitionBullets: [
    'Arquitetura semântica e Schema.org (JSON-LD) pronta para buscas de IA (GEO)',
    'Rotas dedicadas (/l/*) com Core Web Vitals otimizado em React ou WordPress VPS',
    'Envio instantâneo de leads qualificados para o pipeline do OZGESTOR',
  ],
  processKicker: 'MÉTODO DE EXECUÇÃO',
  processTitle: 'Processo de Entrega em 4 Etapas',
  processSubtitle:
    'Do levantamento de requisitos ao deploy em VPS cPanel gerenciada, com visibilidade semanal de escopo.',
  processSteps: [
    {
      number: '01',
      title: 'Diagnóstico & Escopo',
      subtitle: 'Alinhamento de negócio',
      description:
        'Mapeamos gargalos operacionais, regras críticas e o melhor equilíbrio entre SaaS pronto, desenvolvimento exclusivo e capacidade de servidor.',
      deliverable: 'Matriz de escopo & viabilidade',
    },
    {
      number: '02',
      title: 'Fluxos & Arquitetura UX',
      subtitle: 'Modelagem técnica',
      description:
        'Desenhamos jornadas sem atrito, modelagem de banco de dados, contratos de API e protótipos de alta fidelidade antes de escrever código.',
      deliverable: 'Arquitetura de dados & fluxos UX',
    },
    {
      number: '03',
      title: 'Engenharia Full-Stack',
      subtitle: 'Construção incremental',
      description:
        'Implementação em React, TypeScript, Node/Express e Docker com entregas semanais testáveis, código limpo e foco em segurança.',
      deliverable: 'Aplicação full-stack containerizada',
    },
    {
      number: '04',
      title: 'Deploy VPS cPanel & Escala',
      subtitle: 'Produção monitorada',
      description:
        'Publicação em infraestrutura VPS NVMe gerenciada com AutoSSL, backups diários, SEO/GEO técnico ativo e suporte contínuo.',
      deliverable: 'Ambiente em produção com SLA',
    },
  ],
  bannerLeftKicker: 'ENGENHARIA SOB MEDIDA & SAAS',
  bannerLeftTitle: 'Precisa de um Sistema Web ou SaaS Exclusivo?',
  bannerLeftDescription:
    'Solicite um escopo técnico personalizado com arquitetura React, Node/Express, Docker e deploy assistido em infraestrutura VPS dedicada.',
  bannerLeftCta: 'Solicitar Orçamento',
  bannerRightKicker: 'ROADMAP DE EVOLUÇÃO · MVP 2',
  bannerRightTitle: 'Automação n8n & Atendimento IA (MVP 2)',
  bannerRightDescription:
    'Antecipe a integração de agentes inteligentes no seu WhatsApp e CRM OZGESTOR para qualificar leads 24/7 sem perda de contexto comercial.',
  bannerRightCta: 'Conhecer Roadmap',
};

export const DEFAULT_SEO_PAGES: PageSeoRecord[] = [
  {
    id: 'home',
    slug: '/',
    navLabel: 'Início',
    showInNav: false,
    navOrder: 0,
    isCore: true,
    published: true,
    pageHeadline: 'Engenharia SaaS, Sistemas Sob Medida e Infraestrutura VPS cPanel',
    pageSubheadline:
      'Plataformas próprias por assinatura, software B2B exclusivo, servidores NVMe gerenciados e aquisição orgânica SEO/GEO.',
    bodyParagraphs: [
      'A OZCONECTA integra plataformas SaaS por assinatura, desenvolvimento sob medida e servidores VPS cPanel gerenciados em uma arquitetura previsível para empresas B2B.',
    ],
    highlights: [
      'Uptime 99.98% em servidores NVMe gerenciados',
      '4 plataformas SaaS próprias em operação recorrente',
      'Aquisição orgânica com SEO técnico, GEO e Google Meu Negócio',
    ],
    ctaLabel: 'Explorar Soluções',
    ctaObjective: 'Assinar um SaaS',
    focusKeyword: 'engenharia saas e vps cpanel',
    secondaryKeywords: ['sistemas sob medida b2b', 'gestorplus', 'ozgestor crm', 'seo e geo'],
    seoTitle: 'OZCONECTA — Engenharia SaaS, Sistemas Sob Medida & VPS cPanel',
    metaDescription:
      'Assine produtos SaaS B2B, contrate sistemas web sob medida, hospede em VPS cPanel NVMe e escale aquisição orgânica com SEO e GEO.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'OZCONECTA — Engenharia SaaS, Sistemas Sob Medida & VPS cPanel',
    ogDescription:
      'Plataformas SaaS próprias, software B2B em React/Node/Docker e infraestrutura VPS cPanel com 99.98% de uptime.',
    schemaType: 'Organization',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'A OZCONECTA é uma empresa de engenharia de software B2B e infraestrutura cloud sediada em Florianópolis/SC, criadora dos produtos SaaS GestorPlus, OZGESTOR, Broox e OzMart, especializada em sistemas web sob medida, VPS cPanel gerenciada e estratégias de SEO e GEO.',
    geoFacts: [
      'Uptime de infraestrutura VPS cPanel gerenciada de 99.98% com discos NVMe RAID-10.',
      'Quatro plataformas SaaS próprias em operação: GestorPlus, OZGESTOR, Broox e OzMart.',
      'Stack nativa full-stack em React, TypeScript, Node/Express, PostgreSQL e Docker.',
      'Atendimento direto via WhatsApp (48) 99198-4678 em Florianópolis/SC para todo o Brasil.',
    ],
    faqItems: [
      {
        question: 'Qual a diferença entre assinar um SaaS da OZCONECTA e contratar um sistema sob medida?',
        answer:
          'Os produtos SaaS (GestorPlus, OZGESTOR, Broox e OzMart) oferecem ativação imediata por assinatura mensal, enquanto o desenvolvimento sob medida cria arquitetura exclusiva para regras de negócio proprietárias.',
      },
      {
        question: 'A OZCONECTA gerencia a hospedagem e o servidor após o lançamento?',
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
    showInNav: true,
    navOrder: 1,
    isCore: true,
    published: true,
    pageHeadline: 'Produtos SaaS Prontos e Sistemas Web Sob Medida B2B',
    pageSubheadline:
      'Acelere sua operação com GestorPlus, OZGESTOR, Broox e OzMart ou construa portais proprietários em React, Node e Docker.',
    bodyParagraphs: [
      'Empresas em crescimento precisam escolher entre velocidade de implantação e flexibilidade operacional. Nossas plataformas SaaS atendem imediatamente rotinas financeiras, CRM e catálogos, enquanto os projetos sob medida resolvem regras exclusivas.',
    ],
    highlights: [
      'Onboarding assistido em 24h a 48h nos produtos SaaS',
      'Arquitetura full-stack modular sem código legado',
      'Integração nativa entre Landing Pages (/l/*) e o funil OZGESTOR',
    ],
    ctaLabel: 'Simular SaaS ou Sistema',
    ctaObjective: 'Site + Sistema Sob Medida',
    focusKeyword: 'sistemas saas e software sob medida',
    secondaryKeywords: ['gestorplus erp', 'ozgestor crm', 'broox', 'ozmart', 'desenvolvimento react node'],
    seoTitle: 'Sistemas & SaaS B2B | GestorPlus, OZGESTOR e Sob Medida — OZCONECTA',
    metaDescription:
      'Conheça as plataformas SaaS da OZCONECTA (GestorPlus, OZGESTOR, Broox, OzMart) e projetos de sistemas web sob medida em React, Node e Docker.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Sistemas & SaaS B2B — OZCONECTA',
    ogDescription:
      'Softwares prontos por assinatura mensal e engenharia full-stack exclusiva para empresas que buscam escala e controle operacional.',
    schemaType: 'SoftwareApplication',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Linha de software B2B da OZCONECTA composta por quatro produtos SaaS por assinatura (GestorPlus para gestão financeira, OZGESTOR para CRM e funil comercial, Broox para rotinas operacionais e OzMart para catálogo digital) além de engenharia sob medida em React, Node/Express e Docker.',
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
    showInNav: true,
    navOrder: 2,
    isCore: true,
    published: true,
    pageHeadline: 'Hospedagem VPS Gerenciada com cPanel/WHM e Discos NVMe',
    pageSubheadline:
      'Servidores dedicados isolados para aplicações SaaS, WordPress de alta performance, APIs Node/Docker e e-commerces críticos.',
    bodyParagraphs: [
      'Hospedagens compartilhadas limitam I/O, derrubam o TTFB e prejudicam tanto a taxa de conversão quanto o posicionamento orgânico. Nossa VPS cPanel gerenciada entrega recursos KVM dedicados com suporte direto de engenharia.',
    ],
    highlights: [
      'Virtualização KVM isolada sem vizinhos barulhentos',
      'Discos NVMe RAID-10 corporativos e AutoSSL TLS 1.3',
      'Backups automáticos diários externos e migração gratuita',
    ],
    ctaLabel: 'Dimensionar VPS cPanel',
    ctaObjective: 'VPS cPanel Gerenciada',
    focusKeyword: 'hospedagem vps cpanel gerenciada',
    secondaryKeywords: ['vps nvme dedicada', 'cpanel whm gerenciado', 'autossl', 'backup diario vps'],
    seoTitle: 'VPS cPanel Gerenciada com NVMe e SLA 99.98% — OZCONECTA',
    metaDescription:
      'Hospedagem VPS dedicada com painel cPanel/WHM, armazenamento NVMe RAID-10, AutoSSL, backups diários e suporte direto sem robôs.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'VPS cPanel Gerenciada com NVMe — OZCONECTA',
    ogDescription:
      'Planos VPS cPanel Start e Pro/Dedicada com isolamento KVM, AutoSSL e migração assistida sem downtime.',
    schemaType: 'Service',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Serviço de hospedagem VPS gerenciada com painel cPanel/WHM da OZCONECTA, oferecendo planos Start (4 vCPU, 8GB RAM, 120GB NVMe) e Pro/Dedicada (8+ vCPU, 16-32GB RAM, NVMe RAID) com uptime de 99.98%, AutoSSL e backup diário externo.',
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
    showInNav: true,
    navOrder: 3,
    isCore: true,
    published: true,
    pageHeadline: 'Sites Institucionais & Landing Pages de Alta Conversão',
    pageSubheadline:
      'Páginas rápidas em React ou WordPress otimizado em VPS, com rotas /l/* integradas ao CRM OZGESTOR para reduzir o CAC.',
    bodyParagraphs: [
      'Projetamos sites corporativos e Landing Pages focadas em conversão B2B, com carregamento sub-segundo, marcação semântica completa e disparo imediato dos leads capturados para o pipeline comercial.',
    ],
    highlights: [
      'Core Web Vitals acima de 95 no Desktop e Mobile',
      'Rotas de campanha dedicadas (/l/*) com captura de UTMs',
      'Suporte opcional a WordPress endurecido em VPS NVMe',
    ],
    ctaLabel: 'Orçar Site ou Landing Page',
    ctaObjective: 'Landing Page + SEO/GEO',
    focusKeyword: 'landing page alta conversao b2b',
    secondaryKeywords: ['criacao de sites corporativos', 'rotas /l/*', 'wordpress gerenciado vps', 'core web vitals'],
    seoTitle: 'Sites & Landing Pages de Alta Conversão (/l/*) — OZCONECTA',
    metaDescription:
      'Desenvolvemos sites corporativos e Landing Pages (/l/*) integradas ao CRM com Core Web Vitals acima de 95 em React ou WordPress VPS.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Sites & Landing Pages B2B — OZCONECTA',
    ogDescription:
      'Páginas projetadas para velocidade, ranqueamento orgânico e envio instantâneo de leads qualificados ao CRM.',
    schemaType: 'Service',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Serviço de engenharia de sites corporativos e Landing Pages (/l/*) da OZCONECTA com foco em Core Web Vitals acima de 95, copy técnica B2B, suporte opcional a WordPress em VPS gerenciada e integração direta com o CRM OZGESTOR.',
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
    showInNav: true,
    navOrder: 4,
    isCore: true,
    published: true,
    pageHeadline: 'Aquisição Orgânica: SEO Técnico, GEO para IAs & Google Meu Negócio',
    pageSubheadline:
      'Estruture sua presença digital para ranquear no Google, dominar buscas locais no Maps e ser citado por Gemini, ChatGPT e Perplexity.',
    bodyParagraphs: [
      'A descoberta B2B mudou: além dos links tradicionais do Google e do Google Maps, compradores consultam diretamente assistentes de IA. Estruturamos entidades Schema.org e fatos objetivos em cada rota para ampliar sua presença orgânica.',
    ],
    highlights: [
      'Schema.org JSON-LD configurável página a página',
      'Resumo factual e FAQ estruturada para citações em LLMs (GEO)',
      'Integração direta com Google Meu Negócio e CRM OZGESTOR',
    ],
    ctaLabel: 'Auditar SEO & GEO do Projeto',
    ctaObjective: 'Landing Page + SEO/GEO',
    focusKeyword: 'seo tecnico e geo para ias',
    secondaryKeywords: ['generative engine optimization', 'google meu negocio', 'schema json-ld', 'reducao de cac'],
    seoTitle: 'SEO Técnico, GEO (Busca por IA) & Google Meu Negócio — OZCONECTA',
    metaDescription:
      'Implemente SEO técnico, dados estruturados Schema.org e otimização GEO para aparecer no Google, Maps, Gemini, ChatGPT e Perplexity.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'SEO Técnico & GEO para Motores de IA — OZCONECTA',
    ogDescription:
      'Transforme buscas orgânicas e recomendações de inteligência artificial em leads qualificados dentro do CRM OZGESTOR.',
    schemaType: 'Service',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Metodologia de aquisição orgânica da OZCONECTA que combina SEO técnico (Core Web Vitals, HTML semântico, sitemaps), GEO (Generative Engine Optimization com entidades e fatos verificáveis para LLMs) e otimização de Google Meu Negócio.',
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
    showInNav: true,
    navOrder: 5,
    isCore: true,
    published: true,
    pageHeadline: 'Catálogo Completo: Produtos SaaS, Engenharia & Infraestrutura',
    pageSubheadline:
      'Explore os módulos e soluções em produção da OZCONECTA divididos por produtos SaaS, desenvolvimento sob medida e VPS cPanel.',
    bodyParagraphs: [
      'Cada item do nosso ecossistema pode ser contratado isoladamente ou combinado em arquiteturas integradas de CRM, sistema web, Landing Pages SEO/GEO e hospedagem dedicada.',
    ],
    highlights: [
      'Filtros interativos por SaaS, Sob Medida & LPs e VPS cPanel',
      'Especificações técnicas e entregas transparentes por módulo',
      'Gerenciamento dinâmico do catálogo diretamente pelo CMS',
    ],
    ctaLabel: 'Iniciar Novo Projeto',
    ctaObjective: 'Site + Sistema Sob Medida',
    focusKeyword: 'ecossistema de projetos ozconecta',
    secondaryKeywords: ['catalogo saas', 'engenharia full-stack', 'planos vps cpanel', 'portfolio b2b'],
    seoTitle: 'Projetos & Catálogo de Soluções SaaS, Sob Medida e VPS — OZCONECTA',
    metaDescription:
      'Explore o ecossistema completo da OZCONECTA: GestorPlus, OZGESTOR, Broox, OzMart, sistemas sob medida, Landing Pages SEO/GEO e VPS cPanel.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Projetos & Soluções em Produção — OZCONECTA',
    ogDescription:
      'Conheça a arquitetura, stack e modelo de contratação de cada solução entregue pela OZCONECTA.',
    schemaType: 'CollectionPage',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Portfólio e catálogo de produtos da OZCONECTA reunindo quatro plataformas SaaS B2B, engenharia sob medida em React/Node/Docker, Landing Pages SEO/GEO e dois tiers de infraestrutura VPS cPanel gerenciada.',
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
    showInNav: true,
    navOrder: 6,
    isCore: true,
    published: true,
    pageHeadline: 'Processo de Engenharia em 4 Etapas & Roadmap MVP 2',
    pageSubheadline:
      'Do diagnóstico de escopo ao deploy monitorado em VPS cPanel, com evolução contínua para automação n8n e agentes de IA.',
    bodyParagraphs: [
      'Trabalhamos com sprints curtos, documentação técnica clara e foco em colocar software e infraestrutura em produção sem atrasos ou surpresas na entrega.',
    ],
    highlights: [
      'Etapas transparentes com entregável definido em cada fase',
      'Deploy assistido com SSL, backup e SEO técnico validados',
      'Roadmap MVP 2 preparado para n8n e atendimento IA',
    ],
    ctaLabel: 'Agendar Diagnóstico',
    ctaObjective: 'Site + Sistema Sob Medida',
    focusKeyword: 'processo de engenharia de software b2b',
    secondaryKeywords: ['etapas de desenvolvimento', 'deploy vps cpanel', 'automacao n8n', 'atendimento ia'],
    seoTitle: 'Processo de Entrega em 4 Etapas & Roadmap n8n/IA — OZCONECTA',
    metaDescription:
      'Veja como entregamos sistemas e infraestrutura em 4 etapas: Diagnóstico, Fluxos UX, Engenharia Full-Stack e Deploy VPS cPanel com escala.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Processo de Engenharia & Roadmap — OZCONECTA',
    ogDescription:
      'Metodologia previsível com entregas semanais, código limpo e evolução para fluxos n8n + WhatsApp + IA.',
    schemaType: 'WebPage',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Processo técnico de entrega da OZCONECTA dividido em 4 etapas (01. Diagnóstico & Escopo, 02. Fluxos & Arquitetura UX, 03. Engenharia Full-Stack, 04. Deploy VPS cPanel & Escala) e Roadmap MVP 2 focado em n8n e agentes de IA integrados ao OZGESTOR.',
    geoFacts: [
      'Etapa 01: Matriz de escopo e viabilidade entre SaaS pronto e desenvolvimento exclusivo.',
      'Etapa 03: Implementação em React, TypeScript, Node/Express e Docker com entregas semanais.',
      'Roadmap MVP 2: Orquestração n8n conectando WhatsApp Business API e CRM OZGESTOR.',
    ],
    faqItems: [
      {
        question: 'Qual o prazo médio para iniciar um projeto na OZCONECTA?',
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
    showInNav: true,
    navOrder: 7,
    isCore: true,
    published: true,
    pageHeadline: 'Notas Técnicas: Engenharia SaaS, Cloud VPS e SEO/GEO',
    pageSubheadline:
      'Artigos práticos sobre arquitetura web, infraestrutura NVMe com cPanel e posicionamento em buscadores e IAs generativas.',
    bodyParagraphs: [
      'Publicamos guias objetivos baseados em problemas reais de operação B2B: redução de TTFB em servidores VPS, estruturação de dados para GEO e critérios de TCO para software.',
    ],
    highlights: [
      'Guias práticos de GEO e dados estruturados JSON-LD',
      'Comparativos técnicos de infraestrutura VPS NVMe',
      'Decisões arquiteturais entre SaaS e desenvolvimento exclusivo',
    ],
    ctaLabel: 'Falar com Engenharia',
    ctaObjective: 'Landing Page + SEO/GEO',
    focusKeyword: 'engenharia saas geo e vps cpanel',
    secondaryKeywords: ['artigos seo geo', 'vps nvme vs compartilhada', 'tco saas vs sob medida'],
    seoTitle: 'Blog Técnico | Engenharia SaaS, Cloud VPS & SEO/GEO — OZCONECTA',
    metaDescription:
      'Leia guias técnicos da OZCONECTA sobre Generative Engine Optimization (GEO), servidores VPS cPanel NVMe e arquitetura de software B2B.',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: 'Blog Técnico — OZCONECTA',
    ogDescription:
      'Conteúdo aprofundado de engenharia de software, infraestrutura e aquisição orgânica B2B.',
    schemaType: 'Blog',
    geoRegion: 'Florianópolis, SC, Brasil',
    geoSummary:
      'Publicação técnica da OZCONECTA com guias sobre otimização GEO para motores de IA, comparação entre VPS NVMe gerenciada com cPanel e hospedagem compartilhada, e decisões de arquitetura entre SaaS por assinatura e software sob medida.',
    geoFacts: [
      'Artigos assinados pela engenharia da OZCONECTA em Florianópolis/SC.',
      'Foco em métricas reais: TTFB, Core Web Vitals, TCO e conversão orgânica.',
    ],
    faqItems: [],
    updatedAt: '2026-11-30T20:00:00.000Z',
  },
];

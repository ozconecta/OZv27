import { DEFAULT_HOME_CONTENT } from '../../shared/seoTypes';
import type {
  DiagnosticObjective as SharedDiagnosticObjective,
  HomeHeroSlide,
} from '../../shared/seoTypes';

export type DiagnosticObjective = SharedDiagnosticObjective;
export type DiagnosticTiming = 'Imediato' | 'Próximos 30 dias' | 'Planejamento';

export type CatalogCategory = 'todos' | 'saas' | 'sob-medida' | 'vps';

export interface CatalogItem {
  id: string;
  name: string;
  category: Exclude<CatalogCategory, 'todos'>;
  badgeText: string;
  badgeVariant: 'orange' | 'red' | 'white' | 'gray';
  description: string;
  stack: string[];
  contractModel: string;
  priceIndicator: string;
  objectivePreset: DiagnosticObjective;
  previewKind:
    | 'gestorplus'
    | 'ozgestor'
    | 'broox'
    | 'ozmart'
    | 'custom'
    | 'landing'
    | 'vps-start'
    | 'vps-pro';
  highlights: string[];
  deliverables: string[];
  architectureNote: string;
  sortOrder: number;
}

export type HeroSlide = HomeHeroSlide;

export interface BlogArticle {
  id: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  points: string[];
}

export interface AcquisitionStage {
  id: string;
  step: string;
  title: string;
  shortLabel: string;
  routeHint: string;
  metricLabel: string;
  description: string;
  technicalPoints: string[];
}

export interface RoadmapItem {
  phase: string;
  title: string;
  description: string;
}

export const HERO_SLIDES: HeroSlide[] = DEFAULT_HOME_CONTENT.heroSlides;

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'gestorplus',
    name: 'GestorPlus',
    category: 'saas',
    badgeText: 'ERP SaaS',
    badgeVariant: 'orange',
    description: 'Plataforma de gestão empresarial com recursos para rotinas comerciais e financeiras.',
    stack: ['GestorPlus', 'ERP', 'SaaS'],
    contractModel: 'Assinatura',
    priceIndicator: 'Sob consulta',
    objectivePreset: 'Assinar um SaaS',
    previewKind: 'gestorplus',
    highlights: ['Gestão de rotinas empresariais', 'Informações centralizadas'],
    deliverables: ['Onboarding da plataforma', 'Orientação inicial de uso'],
    architectureNote: 'Plataforma SaaS GestorPlus.',
    sortOrder: 1,
  },
  {
    id: 'ozgestor',
    name: 'OZGESTOR',
    category: 'saas',
    badgeText: 'CRM',
    badgeVariant: 'red',
    description: 'CRM para organizar contatos, oportunidades e etapas do relacionamento comercial.',
    stack: ['OZGESTOR', 'CRM', 'SaaS'],
    contractModel: 'Assinatura',
    priceIndicator: 'Sob consulta',
    objectivePreset: 'Assinar um SaaS',
    previewKind: 'ozgestor',
    highlights: ['Organização do funil comercial', 'Acompanhamento de leads'],
    deliverables: ['Configuração inicial', 'Orientação de uso'],
    architectureNote: 'CRM OZGESTOR para gestão do relacionamento comercial.',
    sortOrder: 2,
  },
  {
    id: 'broox',
    name: 'Broox',
    category: 'saas',
    badgeText: 'Operações',
    badgeVariant: 'gray',
    description: 'Ferramentas para organizar tarefas, ordens de serviço e rotinas operacionais.',
    stack: ['Broox', 'Operações', 'SaaS'],
    contractModel: 'Assinatura',
    priceIndicator: 'Sob consulta',
    objectivePreset: 'Assinar um SaaS',
    previewKind: 'broox',
    highlights: ['Organização de tarefas', 'Acompanhamento de ordens de serviço'],
    deliverables: ['Configuração inicial', 'Orientação de uso'],
    architectureNote: 'Plataforma Broox para organização operacional.',
    sortOrder: 3,
  },
  {
    id: 'ozmart',
    name: 'OzMart',
    category: 'saas',
    badgeText: 'B2B',
    badgeVariant: 'white',
    description: 'Catálogo digital para apresentar produtos e apoiar operações comerciais B2B.',
    stack: ['OzMart', 'Catálogo B2B', 'SaaS'],
    contractModel: 'Assinatura',
    priceIndicator: 'Sob consulta',
    objectivePreset: 'Assinar um SaaS',
    previewKind: 'ozmart',
    highlights: ['Catálogo digital', 'Apresentação de produtos'],
    deliverables: ['Configuração inicial', 'Orientação de uso'],
    architectureNote: 'Plataforma OzMart para catálogo e operações B2B.',
    sortOrder: 4,
  },
  {
    id: 'sistemas-sob-medida',
    name: 'Sistemas Sob Medida',
    category: 'sob-medida',
    badgeText: 'Projeto',
    badgeVariant: 'orange',
    description: 'Desenvolvimento de sistemas web alinhados aos processos e requisitos do negócio.',
    stack: ['React', 'TypeScript', 'Node.js', 'Docker'],
    contractModel: 'Projeto sob escopo',
    priceIndicator: 'Sob consulta',
    objectivePreset: 'Site + Sistema Sob Medida',
    previewKind: 'custom',
    highlights: ['Escopo definido com o cliente', 'Arquitetura adequada ao projeto'],
    deliverables: ['Mapeamento de requisitos', 'Implementação e orientação de entrega'],
    architectureNote: 'Arquitetura web definida conforme os requisitos do projeto.',
    sortOrder: 5,
  },
  {
    id: 'landing-pages',
    name: 'Landing Pages',
    category: 'sob-medida',
    badgeText: 'Web',
    badgeVariant: 'red',
    description: 'Páginas web para apresentar ofertas, captar contatos e apoiar a presença digital.',
    stack: ['React', 'Vite', 'SEO'],
    contractModel: 'Projeto sob escopo',
    priceIndicator: 'Sob consulta',
    objectivePreset: 'Landing Page + SEO/GEO',
    previewKind: 'landing',
    highlights: ['Conteúdo focado em objetivos definidos', 'Estrutura preparada para busca'],
    deliverables: ['Implementação da página', 'Configuração de metadados'],
    architectureNote: 'Página web construída conforme o escopo acordado.',
    sortOrder: 6,
  },
  {
    id: 'vps-cpanel',
    name: 'VPS cPanel Gerenciada',
    category: 'vps',
    badgeText: 'Infraestrutura',
    badgeVariant: 'gray',
    description: 'Serviços de VPS com administração cPanel/WHM e suporte técnico.',
    stack: ['VPS', 'cPanel', 'WHM', 'AutoSSL'],
    contractModel: 'Plano recorrente',
    priceIndicator: 'Sob consulta',
    objectivePreset: 'VPS cPanel Gerenciada',
    previewKind: 'vps-start',
    highlights: ['Administração cPanel/WHM', 'Suporte técnico'],
    deliverables: ['Provisionamento conforme plano', 'Orientação inicial'],
    architectureNote: 'Ambiente VPS administrado conforme o plano contratado.',
    sortOrder: 7,
  },
  {
    id: 'vps-cpanel-avancada',
    name: 'VPS cPanel para Projetos',
    category: 'vps',
    badgeText: 'Projeto',
    badgeVariant: 'red',
    description: 'Ambiente VPS gerenciado para aplicações e projetos que precisam de configuração dedicada.',
    stack: ['VPS', 'cPanel/WHM', 'Docker', 'AutoSSL'],
    contractModel: 'Plano sob consulta',
    priceIndicator: 'Sob consulta',
    objectivePreset: 'VPS cPanel Gerenciada',
    previewKind: 'vps-pro',
    highlights: ['Configuração conforme a aplicação', 'Acompanhamento técnico'],
    deliverables: ['Avaliação de requisitos', 'Provisionamento conforme escopo'],
    architectureNote: 'Recursos e configuração definidos conforme as necessidades do projeto.',
    sortOrder: 8,
  },
];

export const ACQUISITION_STAGES: AcquisitionStage[] = [
  {
    id: 'discovery',
    step: '01',
    title: 'Descoberta',
    shortLabel: 'Objetivo e público',
    routeHint: '/diagnostico',
    metricLabel: 'Escopo definido',
    description: 'Entendimento do objetivo, do público e do contexto antes de escolher uma solução.',
    technicalPoints: ['Objetivo do projeto', 'Público e contexto', 'Próxima ação'],
  },
  {
    id: 'landing',
    step: '02',
    title: 'Presença digital',
    shortLabel: 'Site e landing page',
    routeHint: '/sites-lps',
    metricLabel: 'Conteúdo organizado',
    description: 'Apresentação clara das soluções e dos canais de contato da empresa.',
    technicalPoints: ['Conteúdo e navegação', 'Metadados e SEO', 'Formulários de contato'],
  },
  {
    id: 'crm',
    step: '03',
    title: 'Relacionamento',
    shortLabel: 'CRM e atendimento',
    routeHint: '/sistemas-saas',
    metricLabel: 'Leads acompanhados',
    description: 'Organização dos contatos e do acompanhamento comercial em ferramentas adequadas.',
    technicalPoints: ['Registro de contatos', 'Etapas do atendimento', 'Acompanhamento de oportunidades'],
  },
  {
    id: 'delivery',
    step: '04',
    title: 'Operação',
    shortLabel: 'Entrega e suporte',
    routeHint: '/vps-cpanel',
    metricLabel: 'Ambiente preparado',
    description: 'Entrega e operação da solução conforme o escopo e o ambiente acordados.',
    technicalPoints: ['Configuração do ambiente', 'Documentação de operação', 'Suporte técnico'],
  },
];

export const ROADMAP_MVP2_ITEMS: RoadmapItem[] = [
  {
    phase: 'Fase 01 · Atendimento',
    title: 'Integração dos canais',
    description: 'Planejar a integração do atendimento via WhatsApp com os canais digitais da OZCONECTA.',
  },
  {
    phase: 'Fase 02 · Qualificação',
    title: 'Fluxos com n8n e IA',
    description: 'Estruturar fluxos para qualificação contextual de contatos, com possibilidade de encaminhamento humano.',
  },
  {
    phase: 'Fase 03 · CRM',
    title: 'Registro no OZGESTOR',
    description: 'Avaliar a sincronização dos dados de atendimento com o CRM OZGESTOR e sistemas integrados.',
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'planejamento-sistemas-b2b',
    category: 'Engenharia B2B',
    date: 'Guia técnico',
    readTime: '4 min',
    title: 'Como planejar um sistema web para sua operação',
    excerpt: 'Um projeto consistente começa pelo entendimento dos processos, dos usuários e dos resultados esperados.',
    points: [
      'Mapeie os processos e requisitos antes de escolher a tecnologia.',
      'Defina entregas e critérios de validação com clareza.',
      'Considere manutenção, segurança e operação desde o início.',
    ],
  },
  {
    id: 'publicacao-aplicacoes-web',
    category: 'Infraestrutura',
    date: 'Guia técnico',
    readTime: '5 min',
    title: 'O que considerar ao publicar uma aplicação web',
    excerpt: 'A publicação envolve mais do que gerar um build: é preciso planejar rede, configuração, dados e atualização.',
    points: [
      'Mantenha segredos fora do repositório.',
      'Use armazenamento persistente para dados que precisam sobreviver a atualizações.',
      'Valide o domínio, o certificado e os caminhos de atualização.',
    ],
  },
];

const WHATSAPP_PHONE = '5548991984678';

export const WHATSAPP_DISPLAY = '(48) 99198-4678';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

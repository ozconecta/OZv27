# OZCONECTA — Engenharia SaaS, Sistemas Sob Medida, VPS cPanel & SEO/GEO

Plataforma web B2B full-stack da **OZCONECTA**, projetada para unir apresentação comercial de alta conversão, páginas dedicadas otimizadas para **SEO tradicional** e **GEO (Generative Engine Optimization)**, captura de leads integrada e um **CMS Backend com editor estilo Yoast** para gerenciamento completo de metadados, Schema.org e rotas `/l/*`.

---

## Sumário

1. [Visão Geral e Pilares (MVP 1)](#1-visão-geral-e-pilares-mvp-1)
2. [Stack Tecnológica](#2-stack-tecnológica)
3. [Estrutura do Projeto](#3-estrutura-do-projeto)
4. [Rotas Públicas & Arquitetura SEO/GEO](#4-rotas-públicas--arquitetura-seogeo)
5. [Painel SEO & GEO Estilo Yoast (`/admin-seo`)](#5-painel-seo--geo-estilo-yoast-admin-seo)
6. [Endpoints da API Backend](#6-endpoints-da-api-backend)
7. [Configuração e Execução Local](#7-configuração-e-execução-local)
8. [Roadmap MVP 2 — OZCONECTA (Automação n8n, IA & Limpeza de Legado)](#8-roadmap-mvp-2--ozconecta-automação-n8n-ia--limpeza-de-legado)

---

## 1. Visão Geral e Pilares (MVP 1)

A aplicação segue uma estética técnica minimalista com alternância de faixas **Dark (`#09090B` / `#111827`)** e **Light (`#FFFFFF` / `#F8FAFC`)**, acentos em **Laranja Vibrante (`#F97316`)** e **Vermelho Técnico (`#DC2626`)**, e foco nos pilares centrais da **MVP 1**:

- **Pilar 01 — Plataformas SaaS & Sistemas Sob Medida:**
  - Produtos SaaS por assinatura: **GestorPlus**, **OZGESTOR** (CRM & Funil), **Broox** e **OzMart**.
  - Engenharia B2B exclusiva sob medida em **React, TypeScript, Node/Express e Docker**.
- **Pilar 02 — Hospedagem VPS cPanel Gerenciada:**
  - Planos **VPS cPanel Start** e **VPS cPanel Pro / Dedicada** com discos NVMe RAID-10, AutoSSL, backups diários e SLA de `99.98%`.
- **Aquisição Orgânica (SEO + GEO + Google Meu Negócio + LPs `/l/*`):**
  - Páginas dedicadas com marcação estruturada Schema.org (`JSON-LD`), resumo factual para motores generativos (**ChatGPT, Gemini, Perplexity**) e integração de leads para o funil do **OZGESTOR**.
- **Consultor Virtual (MVP 1):**
  - Widget flutuante com fluxo guiado em 4 etapas (*Objetivo → Escopo → Contato → Resumo Estratégico*), envio direto para o WhatsApp `(48) 99198-4678` e gravação de leads em `/api/leads`.

---

## 2. Stack Tecnológica

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Tipografia:** `Plus Jakarta Sans` (títulos), `DM Sans` (corpo), `JetBrains Mono` (dados técnicos e tabulares)
- **Backend:** Node.js + Express (`server.ts`) com Vite em modo middleware no desenvolvimento
- **Persistência (CMS & Leads):** Armazenamento JSON atômico em `data/oz-cms.json` (gitignored)
- **Segurança:** Hash de senha com `crypto.scryptSync` + `crypto.timingSafeEqual`, tokens de sessão assinados com `HMAC-SHA256` em memória (`Authorization: Bearer`), validação de URLs e escape de atributos HTML / `JSON-LD`.

---

## 3. Estrutura do Projeto

```text
/
├── index.html                        # Entry HTML com fontes e metadados base
├── metadata.json                     # Metadados e capacidades do applet
├── package.json                      # Scripts dev (tsx server.ts), build, start e lint
├── server.ts                         # Servidor Express, SSR de meta tags, sitemap.xml, robots.txt e API
├── vite.config.ts                    # Configuração Vite + Tailwind CSS v4
├── shared/
│   └── seoTypes.ts                   # Contratos TypeScript compartilhados e seeds das páginas SEO/GEO
├── server/
│   └── cmsStore.ts                   # Persistência JSON, autenticação scrypt/HMAC e validação de slugs/URLs
├── data/
│   └── oz-cms.json                   # Base persistida em runtime (criada automaticamente no boot)
└── src/
    ├── App.tsx                       # Roteamento multi-página (History API), estado global e modais
    ├── index.css                     # Configuração Tailwind CSS e tokens tipográficos
    ├── main.tsx                      # Bootstrap React
    ├── data/
    │   └── ozData.ts                 # Catálogo 4x2, slides do Hero, etapas do processo, artigos e métricas
    ├── utils/
    │   └── seoClient.ts              # Sincronização dinâmica do <head> e analisador estilo Yoast SEO & GEO
    └── components/
        ├── Navbar.tsx                # Header fixo com logo geométrica OZCONECTA e links por página
        ├── HeroCarousel.tsx          # Carrossel interativo dos 3 pilares com previews visuais
        ├── DiagnosticBarAndMetrics.tsx # Barra flutuante de diagnóstico e coluna vertical de métricas
        ├── EcosystemCatalog.tsx      # Catálogo 4x2 com filtros por aba e mini-previews
        ├── AcquisitionAndProcess.tsx # Diagrama interativo SEO/GEO -> LP -> OZGESTOR -> SaaS/VPS + 4 etapas
        ├── ConversionAndFooter.tsx   # Banner duplo de conversão + rodapé técnico de 4 colunas
        ├── PageViews.tsx             # Páginas dedicadas por rota e template para LPs dinâmicas (/l/*)
        ├── DiagnosticModal.tsx       # Simulador de escopo com validação e gravação em /api/leads
        ├── SecondaryModals.tsx       # Modais de detalhe de produto, roadmap MVP 2 e notas do blog
        ├── SeoAdminPanel.tsx         # Painel administrativo estilo Yoast SEO & GEO + visualizador de leads
        └── VirtualConsultantWidget.tsx # Consultor Virtual flutuante em 4 etapas
```

---

## 4. Rotas Públicas & Arquitetura SEO/GEO

Cada link de navegação principal aponta para uma URL própria indexável, com conteúdo semântico e injeção server-side no `server.ts` antes da entrega do HTML:

| Rota | Página | Tipo Schema.org Padrão | Finalidade |
| :--- | :--- | :--- | :--- |
| `/` | Início | `Organization` | Visão geral completa com alternância Dark/Light |
| `/sistemas-saas` | Sistemas & SaaS | `SoftwareApplication` | Detalhamento de GestorPlus, OZGESTOR, Broox, OzMart e Sob Medida |
| `/vps-cpanel` | VPS cPanel | `Service` | Planos VPS Start/Pro, NVMe RAID-10, WHM, AutoSSL e SLA 99.98% |
| `/sites-lps` | Sites & LPs | `Service` | Landing Pages `/l/*` em React ou WordPress VPS integradas ao CRM |
| `/seo-geo` | SEO & GEO | `Service` | Motor de aquisição orgânica, Maps, GEO para LLMs e inspetor JSON-LD |
| `/projetos` | Projetos | `CollectionPage` | Catálogo interativo completo das 8 soluções em produção |
| `/processo` | Processo | `WebPage` | Fluxo de entrega em 4 etapas e preview do Roadmap MVP 2 |
| `/blog` | Blog | `Blog` | Notas técnicas filtráveis sobre GEO, VPS NVMe e arquitetura B2B |
| `/l/*` | Landing Pages Dinâmicas | `WebPage` / `Service` | Rotas de campanha criadas diretamente via `/admin-seo` |
| `/sitemap.xml` | Sitemap XML | — | Gerado dinamicamente com todas as rotas configuradas como `index` |
| `/robots.txt` | Diretivas de Crawlers | — | Liberação explícita para `Googlebot`, `GPTBot`, `OAI-SearchBot`, `Google-Extended` e `PerplexityBot` |

---

## 5. Painel SEO & GEO Estilo Yoast (`/admin-seo`)

Acessível pelo link **Painel SEO & GEO (Yoast)** no rodapé ou diretamente pela rota `/admin-seo`.

### Acesso e Segurança
- Caso `ADMIN_PASSCODE` esteja definido nas variáveis de ambiente do servidor, o painel valida a senha contra essa variável.
- Caso `ADMIN_PASSCODE` esteja vazio e ainda não exista administrador salvo em `data/oz-cms.json`, a rota `/admin-seo` exibe automaticamente o formulário de **configuração inicial (primeiro acesso)** para definir a senha administrativa com hash `scrypt`.
- A sessão autenticada utiliza `Authorization: Bearer <token>` mantido exclusivamente na memória da sessão React.

### Recursos do Editor Estilo Yoast
- **Pré-visualização Google SERP:** Alternância entre visualização **Desktop** e **Mobile** com URL, Título SEO e Meta Description em tempo real.
- **Aba SEO Tradicional:** Palavra-chave foco, palavras-chave secundárias, Título SEO com barra de progresso (faixa ideal `35–65` caracteres), Meta Description com medidor (`120–165` caracteres), H1, subtítulo e slug.
- **Aba GEO (IAs) & Schema.org:** Seletor de entidade Schema.org, região atendida, resumo factual para Gemini/ChatGPT/Perplexity, lista de fatos verificáveis (`knowsAbout`) e editor de **FAQ Schema (`FAQPage`)**.
- **Aba Social, Robots & Canônica:** Configuração de `og:title`, `og:description`, diretiva `robots` (`index, follow` / `noindex`) e URL canônica.
- **Análise em Tempo Real:** Checklist automático estilo Yoast (verde/laranja/vermelho) avaliando presença da palavra-chave foco, comprimentos ideais e completude GEO/Schema.
- **Criação de Novas LPs `/l/*` & Leads:** Criação imediata de novas rotas de campanha e tabela com todos os leads enviados pelo site.

---

## 6. Endpoints da API Backend

### Públicos
- `GET /api/health` — Status do serviço backend.
- `GET /api/pages` — Lista todas as páginas e configurações SEO/GEO cadastradas.
- `GET /api/pages/by-slug?slug=/vps-cpanel` — Retorna a configuração de uma rota específica.
- `POST /api/leads` — Registra leads originados do Diagnóstico, Lista de Espera MVP 2 ou Consultor Virtual.

### Autenticação & Administrativos (`Authorization: Bearer`)
- `GET /api/admin/status` — Informa se o painel requer configuração inicial (`needsBootstrap`) ou usa `ADMIN_PASSCODE`.
- `POST /api/admin/bootstrap` — Define a senha inicial do painel quando ainda não configurada.
- `POST /api/admin/login` — Autentica e retorna o token Bearer.
- `PUT /api/admin/pages` — Atualiza os dados de SEO/GEO, texto principal, fatos e FAQs de uma página.
- `POST /api/admin/pages` — Cria uma nova página ou rota de campanha `/l/*`.
- `DELETE /api/admin/pages?slug=/l/...` — Remove páginas customizadas (rotas principais são protegidas).
- `GET /api/admin/leads` — Lista os leads persistidos no backend.

---

## 7. Configuração e Execução Local

### Variáveis de Ambiente (`.env`)
Consulte o arquivo `.env.example`:

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
ADMIN_PASSCODE=""
```

- `ADMIN_PASSCODE` *(opcional)*: Define uma senha fixa para o painel `/admin-seo`. Se permanecer vazio, o painel permite cadastrar a senha no primeiro acesso pela interface.
- `SESSION_SECRET` *(opcional)*: Segredo para assinatura HMAC dos tokens de sessão administrativa. Caso não definido, um segredo aleatório seguro é gerado em memória a cada inicialização.

### Comandos

```bash
# Instalar dependências
npm install

# Executar servidor Express + Vite em modo desenvolvimento (porta 3000)
npm run dev

# Verificar tipagem TypeScript
npm run lint

# Gerar build de produção em dist/
npm run build

# Executar em modo produção
NODE_ENV=production bun run server.ts
```

### Publicação com Docker / Portainer

O projeto inclui um `Dockerfile` que instala as dependências pelo `bun.lock`, gera o build do Vite e inicia o Express na porta `3000`. No Portainer, publique essa porta somente em `127.0.0.1:3000` e monte um volume persistente em `/app/data`.

Defina `NODE_ENV=production`, `APP_URL=https://www.oz.com.br`, `ADMIN_PASSCODE` e um `SESSION_SECRET` estável com pelo menos 16 caracteres. Não coloque segredos no repositório. O app não precisa de PostgreSQL: os dados do CMS e leads do backend ficam em `data/oz-cms.json`; autenticação e dados do CMS do navegador usam o projeto Firebase configurado em `firebase-applet-config.json`. Inclua `www.oz.com.br` nos domínios autorizados do Firebase Authentication.

---

## 8. Roadmap MVP 2 — OZCONECTA (Automação n8n, IA & Limpeza de Legado)

Para a **MVP 2 da OZCONECTA**, ficaram planejadas as frentes ligadas à ativação comercial da automação, inteligência artificial e limpeza final do legado:

### 8.1 Evolução do Consultor Virtual para Agente de IA no n8n
- Substituir o fluxo estruturado de 4 etapas (usado na MVP 1 via `/api/consultor/chat` e no componente `VirtualConsultantWidget`) por um **agente conversacional completo com IA** dentro do workflow `oz-consultor-workflow.json`.
- Automatizar o atendimento, a qualificação e o encaminhamento em tempo real tanto no chat do site quanto integrado ao **WhatsApp** e ao **CRM (OZGESTOR)**.

### 8.2 Lançamento Comercial do Pilar 3 (Automação n8n & Atendimento IA)
- Ativar oficialmente a venda de instalação de atendimento por IA e fluxos sob demanda no **n8n** (integrações entre WhatsApp, CRM e sistemas) como oferta principal de serviço.
- Estruturar os planos comerciais no **ProposalsManager** e no simulador de orçamento (incluindo setup de fluxos e/ou instâncias dedicadas de n8n hospedadas na VPS da OZCONECTA com recorrência mensal).

### 8.3 Criação de Landing Pages Específicas para IA e Automação
- Desenvolver novas LPs de captura (`/l/*`) focadas exclusivamente em **Agentes de Atendimento IA** e **Automação de Processos com n8n** para alimentar o funil comercial.

### 8.4 Atualização de Navegação e Vitrine no Portal
- Promover o card de **Automação n8n & IA** (que na MVP 1 entra como roadmap/lista de espera) para **serviço ativo** no menu principal (`Header.tsx` / `Navbar.tsx`), na página inicial (`Home.tsx` / `/`) e em `/servicos` (bem como na vitrine de catálogo/projetos).

### 8.5 Limpeza Definitiva das Rotas Legadas
- Remover de vez ou migrar para um arquivo de portfólio histórico as rotas antigas (`/servicos/streaming`, `/servicos/midia`, `/servicos/seo` e `/360-graus`), que na MVP 1 ficam apenas ocultas da navegação principal ou redirecionadas para `/servicos`.

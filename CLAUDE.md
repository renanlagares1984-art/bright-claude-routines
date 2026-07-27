# CLAUDE.md — Central de Licitacoes

Contexto de projeto para sessoes futuras do Claude Code neste repositorio.

## O que este projeto e

Aplicacao Next.js (App Router + TypeScript + Tailwind) que implementa a
**Central de Licitacoes**: um dashboard de consulta a editais publicos
monitorados, com filtros inteligentes e um modulo de alertas automaticos
multi-canal (WhatsApp, Telegram, e-mail, webhook, Slack, Discord) para
quando uma nova licitacao compativel com os interesses do usuario e
publicada. Ver `README.md` para detalhes de arquitetura e como rodar.

Este e um produto interno do Grupo Eneias / Bright Telecom para monitorar
licitacoes de interesse (telecom, alimentacao, informatica, saude,
construcao civil, etc.) e notificar automaticamente por WhatsApp.

## Modulo original (especificacao de referencia)

O bloco abaixo e a especificacao original que deu origem a este projeto
("MODULO – CENTRAL DE CONSULTA E ALERTAS INTELIGENTES"). Mantenha-a como
referencia de escopo ao estender o projeto; varios itens (dashboard,
campos exibidos, sistema de tags, filtro inteligente, alerta automatico,
regras de envio, painel de configuracao) ja estao implementados — ver
mapeamento em `README.md`. Itens ainda pendentes (integracao real de
scraping dos portais, credenciais reais de WhatsApp/Telegram/SMTP, banco
de dados real, fila persistente) estao listados em "O que falta para
producao" no README.

- **Dashboard de consulta**: pesquisa global, filtros avancados, cards e
  tabela, visualizacao detalhada, download de documentos, historico de
  alteracoes, linha do tempo, status em tempo real.
- **Campos por edital**: numero da licitacao/processo, orgao, cidade,
  estado, modalidade, situacao, datas de publicacao/abertura/
  encerramento, valor estimado/homologado, objeto, descricao completa,
  responsavel/contato/telefone/e-mail, portal de origem, link oficial,
  documentos/edital/anexos, historico.
- **Sistema de tags**: multiplas tags por edital, extensivel sem alterar
  codigo (telefonia, internet, telecom, PABX, VoIP, SIP, fibra, Wi-Fi,
  cabeamento, equipamentos de rede, seguranca eletronica/CFTV,
  alimentacao/restaurante/marmitex/padaria/lanchonete/pizzaria/acougue/
  hortifruti, papelaria, material de escritorio, informatica/impressoras/
  toners, moveis, veiculos, combustiveis, uniformes, construcao civil/
  engenharia, saude/medicamentos/laboratorio, educacao, limpeza).
- **Filtro inteligente**: tag, estado, cidade, orgao, modalidade, valor
  min/max, data, situacao, palavra-chave, CNPJ do orgao, tipo de
  contratacao — combinaveis simultaneamente.
- **Alerta automatico**: nova licitacao -> classificacao automatica de
  tags -> comparacao com filtros configurados -> notificacao em caso de
  match -> registro no historico para evitar duplicidade.
- **Notificacoes**: destinatario inicial configurado via `ADMIN_PHONE`
  (variavel de ambiente, nunca fixo no codigo), arquitetura desacoplada
  preparada para WhatsApp/Telegram/E-mail/Webhook/Slack/Discord. Template
  de mensagem padrao em `lib/notifications/templates.ts`.
- **Regras de envio**: sem duplicidade, registro de data/hora, reenvio
  manual, registro de falhas, fila de processamento, retentativas
  automaticas.
- **Painel de configuracao** (`/admin`): tags monitoradas, filtros/
  destinatarios/canais, historico de mensagens enviadas, reprocessamento
  de falhas.

## Convencoes do projeto

- Codigo e comentarios em portugues (pt-BR), consistente com o dominio de
  negocio (licitacoes publicas brasileiras).
- `lib/data/store.ts` e a unica porta de entrada para persistencia —
  qualquer nova entidade deve passar por ali, nao acessar
  `data/runtime/db.json` diretamente de outros modulos.
- Canais de notificacao com adapter proprio (`lib/notifications/channels/*.ts`
  — webhook, slack, discord) seguem todos a mesma assinatura
  `(destinatario, mensagem) => Promise<ResultadoEnvio>` e caem em modo
  simulado (log, sem chamada de rede) quando as credenciais do canal nao
  estao configuradas — preserve esse comportamento ao adicionar canais
  novos. WhatsApp e um caso especial: nao tem adapter, fica com status
  `pendente` e e enviado externamente por um workflow n8n (Helena.app) que
  consome `GET /api/notifications/pending` e reporta em `POST
  /api/notifications/callback` — ver README.
- Licitacoes reais entram via `POST /api/ingest` (hoje alimentado por um
  workflow n8n que coleta o PNCP); `id`/`fonteId` deve ser estavel entre
  execucoes para o upsert funcionar como deduplicacao natural.
- Nunca fixar numeros de telefone, tokens ou URLs de webhook no
  codigo-fonte — sempre via variavel de ambiente (`.env.example` documenta
  todas as variaveis suportadas). Os 3 endpoints de integracao com o n8n
  (`/api/ingest`, `/api/notifications/pending`, `/api/notifications/callback`)
  usam o mesmo segredo `N8N_SHARED_SECRET`.

# Central de Licitacoes

Dashboard de consulta a editais publicos monitorados, com filtros
inteligentes e alertas automaticos multi-canal (WhatsApp, Telegram, e-mail,
webhook, Slack, Discord) quando uma nova licitacao compativel e publicada.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Persistencia simples em arquivo JSON (`data/runtime/db.json`, gerado em
  tempo de execucao a partir dos seeds em `lib/data/`) — pensada para rodar
  sem infraestrutura externa. Trocar por um banco real (Postgres, etc.) e
  uma questao de substituir as funcoes de `lib/data/store.ts`.

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # preencha os canais que forem usar
npm run dev
```

- `/licitacoes` — Central de Licitacoes: busca global, filtros avancados
  (tag, estado, cidade, orgao, modalidade, situacao, valor, data,
  palavra-chave), alternancia entre visualizacao em cards e em tabela.
- `/licitacoes/[id]` — visualizacao detalhada: todos os campos do edital,
  documentos/anexos para download, linha do tempo (historico de
  alteracoes).
- `/admin` — painel de configuracao: tags monitoradas (adicionar/ativar/
  desativar/remover, sem precisar mexer em codigo), filtros de alerta
  (tags + canais + destinatarios), status dos canais configurados e
  historico de notificacoes com opcao de reenvio manual.

## Arquitetura de tags

As tags ficam em `lib/data/tags.seed.json` (seed inicial) e depois em
`data/runtime/db.json`. Cada tag tem uma lista de `keywords`; a
classificacao automatica (`lib/tagging.ts`) compara essas palavras-chave
contra o objeto/descricao de cada licitacao. Novas tags podem ser
adicionadas via painel admin ou API (`POST /api/tags`), sem alterar
codigo.

## Fluxo de alerta automatico

1. Uma nova licitacao chega via `POST /api/ingest` (pensado para ser
   chamado por um robo/scraper de portais como ComprasNet, BEC-SP, Portal
   de Compras Publicas, etc. — autenticado com `INGEST_API_TOKEN`).
2. `lib/tagging.ts` classifica a licitacao automaticamente por tags.
3. `lib/notifications/dispatcher.ts` compara a licitacao contra todos os
   filtros salvos e ativos (`lib/matching.ts`).
4. Para cada filtro que bate, dispara uma notificacao em cada canal
   configurado (`lib/notifications/queue.ts`), com deduplicacao por
   `licitacao+filtro+canal` (uma mesma licitacao nunca notifica o mesmo
   destinatario/canal duas vezes) e registro de todo envio no historico.
5. Falhas de envio ficam com status `falhou`/`reprocessando` e podem ser
   reenviadas manualmente pelo painel admin (`POST
   /api/notifications/[id]/resend`).

## Canais de notificacao

Cada canal (`lib/notifications/channels/*.ts`) implementa a mesma
assinatura `(destinatario, mensagem) => Promise<{ok, erro?}>`. Quando as
credenciais do canal nao estao configuradas no ambiente, o adaptador cai
em **modo simulado**: registra a mensagem no log do servidor e marca como
enviada, para permitir testar todo o fluxo (tagging -> match -> fila ->
historico) sem uma integracao real. Assim que as variaveis de ambiente
forem preenchidas (`.env.local`), o envio passa a ser real.

O numero de WhatsApp padrao (destinatario de fallback quando um filtro de
canal WhatsApp nao define destinatarios especificos) fica em `ADMIN_PHONE`
no `.env` — **nunca fixo no codigo-fonte**.

## O que falta para producao

- Trocar a persistencia em arquivo por um banco de dados real.
- Implementar um scraper/integrador real para os portais de licitacao
  (o `POST /api/ingest` ja fornece o contrato de entrada).
- Configurar credenciais reais dos canais desejados no `.env.local`
  (WhatsApp Cloud API, Telegram Bot, SMTP, webhooks do Slack/Discord).
- Trocar a fila em memoria de `lib/notifications/queue.ts` por uma fila
  persistente (ex: BullMQ + Redis) se o volume de notificacoes crescer.

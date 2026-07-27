# Central de Licitacoes

Dashboard de consulta a editais publicos monitorados, com filtros
inteligentes e alertas automaticos (WhatsApp via n8n + Helena.app,
webhook, Slack, Discord) quando uma nova licitacao compativel e
publicada. As licitacoes reais vem do **PNCP** (Portal Nacional de
Contratacoes Publicas), coletadas por um workflow n8n externo.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Persistencia simples em arquivo JSON (`data/runtime/db.json`, gerado em
  tempo de execucao a partir dos seeds em `lib/data/`) — pensada para rodar
  sem infraestrutura externa. Trocar por um banco real (Postgres, etc.) e
  uma questao de substituir as funcoes de `lib/data/store.ts`.
- n8n (externo a este repositorio) faz a coleta de dados no PNCP e o envio
  de WhatsApp via Helena.app — ver "Integracao com n8n" abaixo.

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

## Deploy (Docker / Portainer + Traefik)

Este repositorio ja vem com `Dockerfile` e `docker-compose.yml` prontos
para o mesmo padrao de VPS usado pelos outros servicos da Bright Telecom
(Docker + Traefik + Portainer):

1. No Portainer, abra **Stacks -> Add stack**.
2. Cole o conteudo de `docker-compose.yml` deste repositorio (ou aponte o
   Portainer para o repositorio Git direto, se preferir - "Repository"
   como metodo de build).
3. Ajuste 2 valores no compose antes de dar deploy:
   - `Host(\`licitacoes.SEU-DOMINIO.com.br\`)` -> o (sub)dominio real (crie
     o registro DNS apontando pro VPS, igual foi feito para o n8n).
   - o nome da rede em `networks:` -> o mesmo nome de rede externa que o
     Traefik dos outros servicos usa (copie do compose do n8n se for
     diferente de `traefik`).
4. Preencha as variaveis de ambiente da stack (`ADMIN_PHONE`,
   `N8N_SHARED_SECRET` e, se forem usados, os webhooks de Slack/Discord).
5. Deploy the stack. O volume `central-licitacoes-data` mantem o banco em
   arquivo JSON entre redeploys.

Depois do primeiro deploy, pegue a URL publica (`https://licitacoes.SEU-DOMINIO.com.br`)
e preencha nos 3 nodes HTTP do workflow n8n (ver secao seguinte).

## Arquitetura de tags

As tags ficam em `lib/data/tags.seed.json` (seed inicial) e depois em
`data/runtime/db.json`. Cada tag tem uma lista de `keywords`; a
classificacao automatica (`lib/tagging.ts`) compara essas palavras-chave
contra o objeto/descricao de cada licitacao. Novas tags podem ser
adicionadas via painel admin ou API (`POST /api/tags`), sem alterar
codigo.

## Integracao com n8n (coleta PNCP + envio WhatsApp)

A coleta de licitacoes reais e o envio de WhatsApp **nao acontecem dentro
desta aplicacao** — sao feitos por um workflow n8n chamado "Central de
Licitacoes — Coleta PNCP e Alertas WhatsApp", que se comunica com esta
aplicacao por 3 endpoints, todos autenticados com o header
`Authorization: Bearer <N8N_SHARED_SECRET>` (mesmo valor no `.env` da
aplicacao e na credencial do n8n):

1. **`POST /api/ingest`** — o n8n roda a cada 1 hora e busca no PNCP
   (`https://pncp.gov.br/api/consulta/v1/contratacoes/publicacao`) em
   **dois ramos, ambos de escopo nacional**, enviando cada lote encontrado
   como `{ "licitacoes": [...] }`:
   - Pregao Eletronico (`codigoModalidadeContratacao=6`) — volume baixo
     (~30-50/dia), 1 pagina basta.
   - Dispensa (`codigoModalidadeContratacao=8`) — volume alto, com
     paginacao automatica (ate 60 paginas por execucao). O filtro `uf` do
     PNCP nao funciona para essa modalidade (testado e confirmado — e uma
     limitacao da propria API do governo), por isso a busca e nacional em
     vez de restrita a um estado.

   O PNCP nao suporta busca por palavra-chave no objeto nem filtro
   confiavel por UF+Dispensa, entao toda relevancia (assunto e geografia)
   e decidida depois, aqui na aplicacao: cada item passa pela
   classificacao automatica de tags (STFC, SMP, SCM, telefonia, PABX,
   VoIP, WhatsApp, contact center, generos alimenticios, merenda escolar
   etc. — ver `lib/data/tags.seed.json`) e pelo motor de filtros — que
   combina tag + UF por filtro salvo (ex: filtro "Alimentacao" com
   `estado=GO` para o Grupo Eneias, filtro "Telecom" sem restricao de
   estado para a Bright Telecom); em caso de match, uma notificacao e
   enfileirada.
2. **`GET /api/notifications/pending`** — o n8n consulta a cada 5 minutos
   para buscar notificacoes de WhatsApp pendentes de envio (`{ id,
   destinatario, mensagem }`), envia cada uma via Helena.app (node nativo
   "WTS Chat") e reporta o resultado de volta.
3. **`POST /api/notifications/callback`** — o n8n chama apos cada
   tentativa de envio, com `{ id, status: "enviado" }` ou `{ id, status:
   "falhou", erro }`, atualizando o historico e evitando reenvio
   duplicado.

Webhook, Slack e Discord continuam sendo enviados diretamente por esta
aplicacao (ver "Canais de notificacao" abaixo) — apenas o WhatsApp passa
pelo n8n, porque o envio real usa a conta Helena.app ja configurada la.

**Para ativar**: depois do deploy desta aplicacao, abra o workflow no n8n,
preencha a URL publica nos 3 nodes HTTP que hoje apontam para
`<PREENCHER: URL...>`, confirme a credencial "Central de Licitacoes -
Shared Secret" (HTTP Header Auth) e selecione o canal WhatsApp
(`channelId`) correto da Bright Telecom no node "Enviar via Helena.app".

## Fluxo de alerta automatico

1. Uma nova licitacao chega via `POST /api/ingest` (hoje: o workflow n8n
   de coleta do PNCP; qualquer outra integracao pode usar o mesmo
   contrato).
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

- **WhatsApp**: nao tem adapter proprio nesta aplicacao — a notificacao
  fica com status `pendente` e e buscada/enviada pelo workflow n8n (ver
  acima).
- **Webhook / Slack / Discord** (`lib/notifications/channels/*.ts`):
  implementam a mesma assinatura `(destinatario, mensagem) =>
  Promise<{ok, erro?}>` e sao enviados direto por esta aplicacao. Quando a
  URL do canal nao esta configurada, caem em **modo simulado** (log no
  servidor, sem chamada de rede), para permitir testar o fluxo completo
  sem integracao real.

O numero de WhatsApp padrao (destinatario de fallback quando um filtro de
canal WhatsApp nao define destinatarios especificos) fica em `ADMIN_PHONE`
no `.env` — **nunca fixo no codigo-fonte**.

## O que falta para producao

- Fazer o deploy desta aplicacao (Vercel ou similar) e preencher as 3 URLs
  no workflow n8n.
- Trocar a persistencia em arquivo por um banco de dados real.
- No node "Buscar Editais no PNCP" do n8n, considerar cobrir mais
  modalidades alem de Pregao Eletronico (ex: Dispensa=8,
  Concorrencia Eletronica=4) se fizer sentido para o negocio.
- Configurar as URLs de Webhook/Slack/Discord no `.env.local`, se forem
  usados.

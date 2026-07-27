export type Situacao =
  | "aberta"
  | "em_analise"
  | "homologada"
  | "revogada"
  | "suspensa"
  | "encerrada";

// Nome livre da modalidade, conforme retornado pelas fontes reais (PNCP usa
// nomes com acentuacao variavel, ex: "Pregao Eletronico", "Dispensa de Licitacao").
export type Modalidade = string;

export interface HistoricoEvento {
  data: string; // ISO timestamp
  titulo: string;
  descricao?: string;
}

export interface Documento {
  nome: string;
  url: string;
  tipo: "edital" | "anexo" | "outro";
}

export interface Licitacao {
  id: string;
  numeroLicitacao: string;
  numeroProcesso: string;
  orgao: string;
  cnpjOrgao?: string;
  cidade: string;
  estado: string;
  modalidade: Modalidade;
  situacao: Situacao;
  dataPublicacao: string; // ISO date
  dataAbertura: string; // ISO date
  dataEncerramento?: string; // ISO date
  valorEstimado?: number;
  valorHomologado?: number;
  objeto: string;
  descricaoCompleta: string;
  responsavel?: string;
  contato?: string;
  telefone?: string;
  email?: string;
  portalOrigem: string;
  linkOficial: string;
  documentos: Documento[];
  tags: string[];
  historico: HistoricoEvento[];
  criadoEm: string;
  atualizadoEm: string;
}

export interface TagDefinicao {
  id: string;
  label: string;
  categoria?: string;
  keywords: string[];
  ativa: boolean;
}

export type Canal = "whatsapp" | "webhook" | "slack" | "discord";

export interface FiltroSalvo {
  id: string;
  nome: string;
  tags?: string[];
  estado?: string;
  cidade?: string;
  orgao?: string;
  modalidade?: Modalidade;
  valorMinimo?: number;
  valorMaximo?: number;
  dataInicio?: string;
  dataFim?: string;
  situacao?: Situacao;
  palavraChave?: string;
  cnpjOrgao?: string;
  tipoContratacao?: string;
  canais: Canal[];
  destinatarios: Partial<Record<Canal, string[]>>;
  ativo: boolean;
  horarioNotificacao?: { inicio: string; fim: string };
  criadoEm: string;
}

export type StatusNotificacao = "pendente" | "enviado" | "falhou" | "reprocessando";

export interface NotificacaoRegistro {
  id: string;
  licitacaoId: string;
  filtroId: string;
  canal: Canal;
  destinatario: string;
  status: StatusNotificacao;
  tentativas: number;
  ultimoErro?: string;
  criadoEm: string;
  enviadoEm?: string;
  // Guardada apenas para canais processados externamente (ex: whatsapp via
  // n8n + Helena.app), que buscam a notificacao pendente e enviam por fora.
  mensagem?: string;
}

export interface ConfigGeral {
  adminPhoneConfigured: boolean;
  canaisAtivos: Canal[];
}

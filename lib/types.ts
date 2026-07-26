export type Situacao =
  | "aberta"
  | "em_analise"
  | "homologada"
  | "revogada"
  | "suspensa"
  | "encerrada";

export type Modalidade =
  | "Pregao Eletronico"
  | "Concorrencia"
  | "Tomada de Precos"
  | "Convite"
  | "Dispensa"
  | "Inexigibilidade"
  | "Leilao"
  | "RDC";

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

export type Canal =
  | "whatsapp"
  | "telegram"
  | "email"
  | "webhook"
  | "slack"
  | "discord";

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
}

export interface ConfigGeral {
  adminPhoneConfigured: boolean;
  canaisAtivos: Canal[];
}

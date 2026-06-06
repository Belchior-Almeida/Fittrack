export interface Atleta {
  id: number;
  nome: string;
  email?: string;
  equipe_id?: number;
  equipe_nome?: string;
  fc_max?: number;
  data_nascimento?: string;
  tipo_treino?: string;
}

export interface ArquivoS3 {
  key: string;
  tamanho: number;
  modificado: string;
  url: string;
}

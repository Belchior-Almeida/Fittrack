export type ZonaFc = 'repouso' | 'leve' | 'aerobico' | 'limiar' | 'maximo';

export interface TreinoAgregado {
  treino_id: number;
  fcMedia: number;
  fcPico: number;
  velocidadeMedia: number;
  passosTotais: number;
  duracao: string;
  inicio: string;
  fim: string;
  totalLeituras: number;
}

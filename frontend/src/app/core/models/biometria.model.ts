export interface LeituraBiometria {
  id: number;
  atleta_id?: number;
  treino_id: number;
  ts: string;
  freq_cardiaca: number;
  temperatura_corporal: number;
  saturacao_oxigenio?: number;
  variabilidade_fc?: number;
  frequencia_respiratoria?: number;
  calorias?: number;
}

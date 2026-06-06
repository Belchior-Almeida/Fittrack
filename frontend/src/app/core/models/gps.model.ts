export interface LeituraGps {
  id: number;
  atleta_id?: number;
  treino_id: number;
  ts: string;
  latitude: number;
  longitude: number;
  velocidade: number;
  passos: number;
  altitude?: number;
  distancia?: number;
  cadencia?: number;
  precisao_gps?: number;
}

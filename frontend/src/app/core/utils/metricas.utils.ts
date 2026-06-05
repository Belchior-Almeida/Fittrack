import { ZonaFc } from '../models/zona-fc.model';
import { LeituraBiometria } from '../models/biometria.model';
import { LeituraGps } from '../models/gps.model';

const LIMITE_FADIGA = 180;
const FC_MAX_PADRAO = 190;

export function isFadiga(bpm: number, limite = LIMITE_FADIGA): boolean {
  return bpm >= limite;
}

export function calcularZonaFc(bpm: number, fcMax = FC_MAX_PADRAO): ZonaFc {
  const pct = bpm / fcMax;
  if (pct < 0.5)  return 'repouso';
  if (pct < 0.6)  return 'leve';
  if (pct < 0.7)  return 'aerobico';
  if (pct < 0.85) return 'limiar';
  return 'maximo';
}

export function paceFromKmh(velocidade: number): string {
  if (velocidade <= 0) return '--';
  const minutesPer1Km = 60 / velocidade;
  const mins = Math.floor(minutesPer1Km);
  const secs = Math.round((minutesPer1Km - mins) * 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function distanciaHaversine(
  p1: { latitude: number; longitude: number },
  p2: { latitude: number; longitude: number }
): number {
  const R = 6371000;
  const dLat = toRad(p2.latitude  - p1.latitude);
  const dLon = toRad(p2.longitude - p1.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(p1.latitude)) *
    Math.cos(toRad(p2.latitude)) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function fcMedia(leituras: LeituraBiometria[]): number {
  if (!leituras.length) return 0;
  return Math.round(leituras.reduce((s, l) => s + l.freq_cardiaca, 0) / leituras.length);
}

export function fcPico(leituras: LeituraBiometria[]): number {
  return leituras.length ? Math.max(...leituras.map(l => l.freq_cardiaca)) : 0;
}

export function velocidadeMedia(leituras: LeituraGps[]): number {
  if (!leituras.length) return 0;
  return parseFloat((leituras.reduce((s, l) => s + l.velocidade, 0) / leituras.length).toFixed(1));
}

export function passosTotais(leituras: LeituraGps[]): number {
  return leituras.length ? Math.max(...leituras.map(l => l.passos)) : 0;
}

export function duracaoTreino(inicio: string, fim: string): string {
  const diff = new Date(fim).getTime() - new Date(inicio).getTime();
  if (isNaN(diff) || diff < 0) return '--';
  const totalSecs = Math.floor(diff / 1000);
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s}s`;
}

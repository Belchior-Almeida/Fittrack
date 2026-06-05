import { Pipe, PipeTransform } from '@angular/core';
import { ZonaFc } from '../../core/models/zona-fc.model';
import { calcularZonaFc } from '../../core/utils/metricas.utils';

const LABELS: Record<ZonaFc, string> = {
  repouso:  'Repouso',
  leve:     'Leve',
  aerobico: 'Aeróbico',
  limiar:   'Limiar',
  maximo:   'Máximo'
};

@Pipe({ name: 'zonaFc', standalone: true })
export class ZonaFcPipe implements PipeTransform {
  transform(bpm: number | null | undefined): string {
    if (bpm == null) return '--';
    return LABELS[calcularZonaFc(bpm)];
  }
}

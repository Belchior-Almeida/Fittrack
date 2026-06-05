import { Pipe, PipeTransform } from '@angular/core';
import { paceFromKmh } from '../../core/utils/metricas.utils';

@Pipe({ name: 'paceFromKmh', standalone: true })
export class PaceFromKmhPipe implements PipeTransform {
  transform(velocidade: number | null | undefined): string {
    if (velocidade == null) return '--';
    return paceFromKmh(velocidade);
  }
}

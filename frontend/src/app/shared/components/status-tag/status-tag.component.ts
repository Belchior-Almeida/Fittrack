import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ZonaFc } from '../../../core/models/zona-fc.model';
import { calcularZonaFc } from '../../../core/utils/metricas.utils';

const LABELS: Record<ZonaFc, string> = {
  repouso:  'Repouso',
  leve:     'Leve',
  aerobico: 'Aeróbico',
  limiar:   'Limiar',
  maximo:   'Máximo'
};

@Component({
  selector: 'app-status-tag',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="'zona-tag zona-' + zona()">{{ label() }}</span>
  `
})
export class StatusTagComponent {
  bpm = input.required<number>();

  readonly zona  = computed<ZonaFc>(() => calcularZonaFc(this.bpm()));
  readonly label = computed<string>(() => LABELS[this.zona()]);
}

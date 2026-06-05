import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgClass],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss'
})
export class KpiCardComponent {
  titulo    = input.required<string>();
  valor     = input<string | number>('--');
  unidade   = input<string>('');
  icone     = input<string>('');
  variacao  = input<'up' | 'down' | null>(null);
  alerta    = input<boolean>(false);
}

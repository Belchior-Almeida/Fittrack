import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';

import { MonitoringService } from '../../../core/services/monitoring.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { PaceFromKmhPipe } from '../../../shared/pipes/pace-from-kmh.pipe';
import { DateTimeBrPipe } from '../../../shared/pipes/datetime-br.pipe';

@Component({
  selector: 'app-movimento-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableModule, Message, Select, FormsModule, ButtonDirective, DecimalPipe,
    PageHeaderComponent, EmptyStateComponent, LoadingSkeletonComponent,
    PaceFromKmhPipe, DateTimeBrPipe
  ],
  templateUrl: './movimento.page.html',
  styleUrl: './movimento.page.scss'
})
export class MovimentoPage {
  private readonly monitoring = inject(MonitoringService);

  readonly carregando = this.monitoring.carregando;
  readonly erro       = this.monitoring.erro;
  readonly gps        = this.monitoring.gps;

  readonly filtroTreino = signal<number | null>(null);

  readonly treinosDisponiveis = computed(() => {
    const ids = [...new Set(this.gps().map(l => l.treino_id))].sort((a, b) => a - b);
    return [
      { label: 'Todos os treinos', value: null },
      ...ids.map(id => ({ label: `Treino ${id}`, value: id }))
    ];
  });

  readonly gpsFiltrado = computed(() => {
    const ft = this.filtroTreino();
    return ft === null ? this.gps() : this.gps().filter(g => g.treino_id === ft);
  });

  readonly velMax = computed(() => {
    const dados = this.gpsFiltrado();
    if (!dados.length) return 0;
    return Math.max(...dados.map(g => g.velocidade));
  });

  readonly velMedia = computed(() => {
    const dados = this.gpsFiltrado();
    if (!dados.length) return 0;
    return dados.reduce((acc, g) => acc + g.velocidade, 0) / dados.length;
  });

  readonly passosTotal = computed(() =>
    this.gpsFiltrado().reduce((acc, g) => acc + g.passos, 0)
  );

  readonly totalLeituras = computed(() => this.gpsFiltrado().length);

  limparFiltro(): void {
    this.filtroTreino.set(null);
  }
}

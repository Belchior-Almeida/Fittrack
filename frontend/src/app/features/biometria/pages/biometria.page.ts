import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  ViewChild
} from '@angular/core';
import { Table, TableModule } from 'primeng/table';
import { Message } from 'primeng/message';
import { InputText } from 'primeng/inputtext';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { Select } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { Tooltip } from 'primeng/tooltip';

import { MonitoringService } from '../../../core/services/monitoring.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { DateTimeBrPipe } from '../../../shared/pipes/datetime-br.pipe';
import { calcularZonaFc } from '../../../core/utils/metricas.utils';
import { ZonaFc } from '../../../core/models/zona-fc.model';

@Component({
  selector: 'app-biometria-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableModule, Message, InputText, IconField, InputIcon,
    Select, FormsModule, ButtonDirective, Tooltip,
    PageHeaderComponent, EmptyStateComponent, LoadingSkeletonComponent,
    DateTimeBrPipe
  ],
  templateUrl: './biometria.page.html',
  styleUrl: './biometria.page.scss'
})
export class BiometriaPage {
  @ViewChild('tabela') tabela!: Table;

  private readonly monitoring = inject(MonitoringService);

  readonly carregando = this.monitoring.carregando;
  readonly erro       = this.monitoring.erro;
  readonly biometria  = this.monitoring.biometria;

  filtroGlobal = '';
  filtroTreino: number | null = null;

  readonly treinosDisponiveis = computed(() => {
    const ids = [...new Set(this.biometria().map(l => l.treino_id))].sort((a,b) => a-b);
    return [{ label: 'Todos os treinos', value: null }, ...ids.map(id => ({ label: `Treino ${id}`, value: id }))];
  });

  readonly totalLeituras = computed(() => this.biometria().length);

  zonaFcClass(bpm: number): string { return calcularZonaFc(bpm); }

  zonaLabel(bpm: number): string {
    const labels: Record<ZonaFc, string> = {
      repouso: 'Repouso', leve: 'Leve', aerobico: 'Aeróbico',
      limiar: 'Limiar', maximo: 'Máximo'
    };
    return labels[calcularZonaFc(bpm)];
  }

  tempAlerta(temp: number): boolean { return temp > 38; }

  exportar(): void { this.tabela.exportCSV(); }

  filtrarPorTreino(event: { value: number | null }): void {
    this.tabela.filter(event.value, 'treino_id', 'equals');
  }

  aplicarFiltroGlobal(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.tabela.filterGlobal(valor, 'contains');
  }
}

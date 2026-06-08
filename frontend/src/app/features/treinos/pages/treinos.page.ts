import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { Message } from 'primeng/message';
import { ButtonDirective } from 'primeng/button';

import { MonitoringService } from '../../../core/services/monitoring.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { DateTimeBrPipe } from '../../../shared/pipes/datetime-br.pipe';
import { LeituraBiometria } from '../../../core/models/biometria.model';
import { LeituraGps } from '../../../core/models/gps.model';
import { calcularZonaFc } from '../../../core/utils/metricas.utils';
import { ZonaFc } from '../../../core/models/zona-fc.model';

@Component({
  selector: 'app-treinos-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableModule, Message, ButtonDirective, DecimalPipe,
    PageHeaderComponent, EmptyStateComponent, LoadingSkeletonComponent,
    DateTimeBrPipe
  ],
  templateUrl: './treinos.page.html',
  styleUrl: './treinos.page.scss'
})
export class TreinosPage {
  private readonly monitoring = inject(MonitoringService);

  readonly carregando = this.monitoring.carregando;
  readonly erro       = this.monitoring.erro;
  readonly treinos    = this.monitoring.treinosAgregados;
  readonly biometria  = this.monitoring.biometria;
  readonly gps        = this.monitoring.gps;

  expandedRows: Record<string, boolean> = {};

  getBioDoTreino(treinoId: number): LeituraBiometria[] {
    return this.biometria().filter(b => b.treino_id === treinoId);
  }

  getGpsDoTreino(treinoId: number): LeituraGps[] {
    return this.gps().filter(g => g.treino_id === treinoId);
  }

  zonaFcKey(bpm: number): ZonaFc {
    return calcularZonaFc(bpm);
  }
}

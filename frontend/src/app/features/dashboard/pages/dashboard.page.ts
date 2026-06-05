import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit
} from '@angular/core';
import { TableModule } from 'primeng/table';
import { Message } from 'primeng/message';
import { UIChart } from 'primeng/chart';

import { MonitoringService } from '../../../core/services/monitoring.service';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { DateTimeBrPipe } from '../../../shared/pipes/datetime-br.pipe';
import { PaceFromKmhPipe } from '../../../shared/pipes/pace-from-kmh.pipe';
import { calcularZonaFc } from '../../../core/utils/metricas.utils';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableModule, Message, UIChart,
    KpiCardComponent, PageHeaderComponent, EmptyStateComponent,
    LoadingSkeletonComponent,
    DateTimeBrPipe, PaceFromKmhPipe
  ],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss'
})
export class DashboardPage implements OnInit {
  private readonly monitoring = inject(MonitoringService);

  readonly carregando  = this.monitoring.carregando;
  readonly erro        = this.monitoring.erro;
  readonly emFadiga    = this.monitoring.emFadiga;
  readonly leituraBio  = this.monitoring.leituraAtualBio;
  readonly leituraGps  = this.monitoring.leituraAtualGps;
  readonly biometria   = this.monitoring.biometria;
  readonly gps         = this.monitoring.gps;
  readonly fcAnterior  = this.monitoring.fcAnterior;
  readonly velAnterior = this.monitoring.velAnterior;

  readonly miniBio = computed(() => this.biometria().slice(0, 5));
  readonly miniGps = computed(() => this.gps().slice(0, 5));

  readonly variacaoFc = computed<'up' | 'down' | null>(() => {
    const atual = this.leituraBio()?.freq_cardiaca;
    const ant   = this.fcAnterior();
    if (atual == null || ant == null) return null;
    return atual > ant ? 'up' : atual < ant ? 'down' : null;
  });

  readonly variacaoVel = computed<'up' | 'down' | null>(() => {
    const atual = this.leituraGps()?.velocidade;
    const ant   = this.velAnterior();
    if (atual == null || ant == null) return null;
    return atual > ant ? 'up' : atual < ant ? 'down' : null;
  });

  readonly graficoFcDados = computed(() => {
    const leituras = [...this.biometria()].reverse().slice(-20);
    return {
      labels: leituras.map(l => new Date(l.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })),
      datasets: [{
        label: 'FC (bpm)',
        data:  leituras.map(l => l.freq_cardiaca),
        borderColor:     '#3e9384',
        backgroundColor: 'rgba(62,147,132,0.08)',
        tension: 0.4,
        fill: true,
        pointRadius: 3
      }]
    };
  });

  readonly graficoVelDados = computed(() => {
    const leituras = [...this.gps()].reverse().slice(-20);
    return {
      labels: leituras.map(l => new Date(l.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })),
      datasets: [{
        label: 'Velocidade (km/h)',
        data:  leituras.map(l => l.velocidade),
        borderColor:     '#5dab9a',
        backgroundColor: 'rgba(93,171,154,0.08)',
        tension: 0.4,
        fill: true,
        pointRadius: 3
      }]
    };
  });

  readonly graficoOpcoes = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { color: '#9aa8a3', maxTicksLimit: 6 } },
      y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { color: '#9aa8a3' } }
    }
  };

  readonly zonaFcAtual = computed(() => {
    const fc = this.leituraBio()?.freq_cardiaca;
    return fc != null ? calcularZonaFc(fc) : null;
  });

  ngOnInit(): void {}
}

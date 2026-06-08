import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';
import { TableModule } from 'primeng/table';
import { Message } from 'primeng/message';
import { ButtonDirective } from 'primeng/button';
import { Tag } from 'primeng/tag';

import { ApiService } from '../../../core/services/api.service';
import { MonitoringService } from '../../../core/services/monitoring.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { Atleta } from '../../../core/models/atleta.model';
import { DecimalPipe } from '@angular/common';
import { fcMedia, fcPico, velocidadeMedia, passosTotais, calcularZonaFc } from '../../../core/utils/metricas.utils';

@Component({
  selector: 'app-equipe-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableModule, Message, ButtonDirective, Tag, DecimalPipe,
    PageHeaderComponent, EmptyStateComponent, LoadingSkeletonComponent
  ],
  templateUrl: './equipe.page.html',
  styleUrl: './equipe.page.scss'
})
export class EquipePage {
  private readonly api        = inject(ApiService);
  private readonly monitoring = inject(MonitoringService);

  readonly atletas    = signal<Atleta[]>([]);
  readonly carregando = signal(true);
  readonly erro       = signal<string | null>(null);

  private readonly biometria = this.monitoring.biometria;
  private readonly gps       = this.monitoring.gps;

  readonly comparacao = computed(() =>
    this.atletas().map(atleta => {
      const bio  = this.biometria().filter(b => b.atleta_id === atleta.id);
      const gpss = this.gps().filter(g => g.atleta_id === atleta.id);

      const pico    = fcPico(bio);
      const media   = fcMedia(bio);
      const velMedia = velocidadeMedia(gpss);
      const passos  = passosTotais(gpss);
      const emFadiga = pico >= 180;
      const zona    = bio.length > 0 ? calcularZonaFc(bio[0].freq_cardiaca) : null;

      return { atleta, fcMedia: media, fcPico: pico, velMedia, passos, emFadiga, zona, totalLeituras: bio.length + gpss.length };
    })
  );

  readonly melhorFc  = computed(() => {
    const rows = this.comparacao().filter(r => r.fcMedia > 0);
    if (!rows.length) return null;
    return rows.reduce((best, r) => r.fcMedia < best.fcMedia ? r : best).atleta.nome;
  });

  readonly maiorVel = computed(() => {
    const rows = this.comparacao().filter(r => r.velMedia > 0);
    if (!rows.length) return null;
    return rows.reduce((best, r) => r.velMedia > best.velMedia ? r : best).atleta.nome;
  });

  constructor() {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.api.getAtletas().subscribe({
      next:  data  => { this.atletas.set(data); this.carregando.set(false); },
      error: err   => { this.erro.set(err.message); this.carregando.set(false); }
    });
  }

  zonaLabel(zona: string | null): string {
    const labels: Record<string, string> = {
      repouso: 'Repouso', leve: 'Leve', aerobico: 'Aeróbico',
      limiar: 'Limiar', maximo: 'Máximo'
    };
    return zona ? (labels[zona] ?? zona) : '—';
  }

  statusSeverity(row: { emFadiga: boolean; totalLeituras: number }): 'danger' | 'success' | 'secondary' {
    if (row.emFadiga) return 'danger';
    if (row.totalLeituras > 0) return 'success';
    return 'secondary';
  }

  statusLabel(row: { emFadiga: boolean; totalLeituras: number }): string {
    if (row.emFadiga) return 'Fadiga';
    if (row.totalLeituras > 0) return 'Ativo';
    return 'Sem dados';
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { Message } from 'primeng/message';
import { UIChart } from 'primeng/chart';
import { Select } from 'primeng/select';
import { ButtonDirective } from 'primeng/button';
import { Tag } from 'primeng/tag';

import { MonitoringService } from '../../../core/services/monitoring.service';
import { ApiService } from '../../../core/services/api.service';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { DateTimeBrPipe } from '../../../shared/pipes/datetime-br.pipe';
import { PaceFromKmhPipe } from '../../../shared/pipes/pace-from-kmh.pipe';
import { calcularZonaFc } from '../../../core/utils/metricas.utils';
import { Atleta } from '../../../core/models/atleta.model';

interface OpcaoNum  { label: string; value: number | null; }
interface OpcaoStr  { label: string; value: string | null; }

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule, TableModule, Message, UIChart, Select, ButtonDirective, Tag,
    KpiCardComponent, PageHeaderComponent, EmptyStateComponent,
    LoadingSkeletonComponent, DateTimeBrPipe, PaceFromKmhPipe
  ],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss'
})
export class DashboardPage implements OnInit {
  private readonly monitoring = inject(MonitoringService);
  private readonly api        = inject(ApiService);

  readonly carregando = this.monitoring.carregando;
  readonly erro       = this.monitoring.erro;

  // ── Filtros ──────────────────────────────────────────────────────────────────
  readonly atletas          = signal<Atleta[]>([]);
  readonly filtroEquipe     = signal<number | null>(null);
  readonly filtroTipoTreino = signal<string | null>(null);
  readonly filtroAtleta     = signal<number | null>(null);

  readonly equipesOpcoes = computed<OpcaoNum[]>(() => {
    const vistas = new Map<number, string>();
    for (const a of this.atletas()) {
      if (a.equipe_id != null && !vistas.has(a.equipe_id)) {
        vistas.set(a.equipe_id, a.equipe_nome ?? `Equipe ${a.equipe_id}`);
      }
    }
    return [
      { label: 'Todas as equipes', value: null },
      ...[...vistas.entries()].map(([id, nome]) => ({ label: nome, value: id }))
    ];
  });

  readonly tiposOpcoes: OpcaoStr[] = [
    { label: 'Todos os tipos', value: null },
    { label: 'Intenso',        value: 'intenso'  },
    { label: 'Moderado',       value: 'moderado' },
    { label: 'Fofo',           value: 'fofo'     },
  ];

  // Atletas disponíveis após filtro de equipe + tipo
  readonly atletasFiltrados = computed(() => {
    let lista = this.atletas();
    const eq   = this.filtroEquipe();
    const tipo = this.filtroTipoTreino();
    if (eq   !== null) lista = lista.filter(a => a.equipe_id   === eq);
    if (tipo !== null) lista = lista.filter(a => a.tipo_treino === tipo);
    return lista;
  });

  readonly atletasOpcoes = computed<OpcaoNum[]>(() => [
    { label: 'Todos', value: null },
    ...this.atletasFiltrados().map(a => ({ label: a.nome, value: a.id }))
  ]);

  readonly temFiltro = computed(() =>
    this.filtroEquipe() !== null ||
    this.filtroTipoTreino() !== null ||
    this.filtroAtleta() !== null
  );

  readonly atletaSelecionado = computed(() =>
    this.atletas().find(a => a.id === this.filtroAtleta()) ?? null
  );

  readonly equipeSelecionadaNome = computed(() =>
    this.equipesOpcoes().find(e => e.value === this.filtroEquipe())?.label ?? null
  );

  // ── Dados filtrados ───────────────────────────────────────────────────────────
  private readonly _atletaIds = computed(() => {
    const fa = this.filtroAtleta();
    if (fa !== null) return new Set([fa]);
    return new Set(this.atletasFiltrados().map(a => a.id));
  });

  readonly biometriaFiltrada = computed(() => {
    const ids = this._atletaIds();
    // Se nenhum filtro ativo, retorna todos
    if (!this.temFiltro()) return this.monitoring.biometria();
    return this.monitoring.biometria().filter(b => ids.has(b.atleta_id ?? -1));
  });

  readonly gpsFiltrado = computed(() => {
    const ids = this._atletaIds();
    if (!this.temFiltro()) return this.monitoring.gps();
    return this.monitoring.gps().filter(g => ids.has(g.atleta_id ?? -1));
  });

  // ── KPIs ─────────────────────────────────────────────────────────────────────
  readonly leituraBio = computed(() => this.biometriaFiltrada()[0] ?? null);
  readonly leituraGps = computed(() => this.gpsFiltrado()[0] ?? null);

  readonly emFadiga = computed(() => {
    const fc = this.leituraBio()?.freq_cardiaca;
    return fc != null && fc >= 180;
  });

  readonly variacaoFc = computed<'up' | 'down' | null>(() => {
    const atual = this.leituraBio()?.freq_cardiaca;
    const ant   = this.biometriaFiltrada()[1]?.freq_cardiaca ?? null;
    if (atual == null || ant == null) return null;
    return atual > ant ? 'up' : atual < ant ? 'down' : null;
  });

  readonly variacaoVel = computed<'up' | 'down' | null>(() => {
    const atual = this.leituraGps()?.velocidade;
    const ant   = this.gpsFiltrado()[1]?.velocidade ?? null;
    if (atual == null || ant == null) return null;
    return atual > ant ? 'up' : atual < ant ? 'down' : null;
  });

  readonly miniBio = computed(() => this.biometriaFiltrada().slice(0, 5));
  readonly miniGps = computed(() => this.gpsFiltrado().slice(0, 5));

  readonly zonaFcAtual = computed(() => {
    const fc = this.leituraBio()?.freq_cardiaca;
    return fc != null ? calcularZonaFc(fc) : null;
  });

  // ── Gráficos ─────────────────────────────────────────────────────────────────
  readonly graficoFcDados = computed(() => {
    const leituras = [...this.biometriaFiltrada()].reverse().slice(-20);
    return {
      labels: leituras.map(l => new Date(l.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })),
      datasets: [{
        label: 'FC (bpm)',
        data:  leituras.map(l => l.freq_cardiaca),
        borderColor:     '#3e9384',
        backgroundColor: 'rgba(62,147,132,0.08)',
        tension: 0.4, fill: true, pointRadius: 3
      }]
    };
  });

  readonly graficoVelDados = computed(() => {
    const leituras = [...this.gpsFiltrado()].reverse().slice(-20);
    return {
      labels: leituras.map(l => new Date(l.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })),
      datasets: [{
        label: 'Velocidade (km/h)',
        data:  leituras.map(l => l.velocidade),
        borderColor:     '#5dab9a',
        backgroundColor: 'rgba(93,171,154,0.08)',
        tension: 0.4, fill: true, pointRadius: 3
      }]
    };
  });

  readonly graficoOpcoes = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { color: '#9aa8a3', maxTicksLimit: 6 } },
      y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { color: '#9aa8a3' } }
    }
  };

  ngOnInit(): void {
    this.api.getAtletas().subscribe({
      next: data => this.atletas.set(data),
      error: _   => {}
    });
  }

  onFiltroEquipeChange(val: number | null): void {
    this.filtroEquipe.set(val);
    this.filtroAtleta.set(null);
  }

  onFiltroTipoChange(val: string | null): void {
    this.filtroTipoTreino.set(val);
    this.filtroAtleta.set(null);
  }

  limparFiltros(): void {
    this.filtroEquipe.set(null);
    this.filtroTipoTreino.set(null);
    this.filtroAtleta.set(null);
  }

  tipoLabel(tipo: string | undefined): string {
    const map: Record<string, string> = { intenso: 'Intenso', moderado: 'Moderado', fofo: 'Fofo' };
    return tipo ? (map[tipo] ?? tipo) : '—';
  }

  tipoSeverity(tipo: string | undefined): 'danger' | 'warn' | 'success' {
    if (tipo === 'intenso')  return 'danger';
    if (tipo === 'moderado') return 'warn';
    return 'success';
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { Message } from 'primeng/message';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';

import { ApiService } from '../../../core/services/api.service';
import { MonitoringService } from '../../../core/services/monitoring.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { ArquivoS3, Atleta } from '../../../core/models/atleta.model';

interface OpcaoNum { label: string; value: number | null; }
interface OpcaoStr { label: string; value: string | null; }

@Component({
  selector: 'app-arquivos-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe, FormsModule, TableModule, Message, ButtonDirective, Select, Tag,
    PageHeaderComponent, EmptyStateComponent, LoadingSkeletonComponent
  ],
  templateUrl: './arquivos.page.html',
  styleUrl: './arquivos.page.scss'
})
export class ArquivosPage {
  private readonly api        = inject(ApiService);
  private readonly monitoring = inject(MonitoringService);

  readonly arquivos      = signal<ArquivoS3[]>([]);
  readonly atletas       = signal<Atleta[]>([]);
  readonly carregando    = signal(false);
  readonly uploadando    = signal(false);
  readonly erro          = signal<string | null>(null);
  readonly uploadStatus  = signal<{ tipo: 'sucesso' | 'erro'; msg: string } | null>(null);

  readonly treinos = this.monitoring.treinosAgregados;

  // Treinos enriquecidos com dados do atleta (equipe, tipo)
  readonly treinosComAtleta = computed(() =>
    this.treinos().map(t => {
      const bio    = this.monitoring.biometria().find(b => b.treino_id === t.treino_id);
      const atleta = bio?.atleta_id ? this.atletas().find(a => a.id === bio.atleta_id) : null;
      return {
        ...t,
        atletaNome : atleta?.nome      ?? `Treino ${t.treino_id}`,
        equipe_id  : atleta?.equipe_id  ?? null,
        equipe_nome: atleta?.equipe_nome ?? null,
        tipo_treino: atleta?.tipo_treino ?? null,
      };
    })
  );

  // ── Opções de equipe e tipo (derivadas dos atletas) ───────────────────────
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

  // ── Filtros do bloco GPX por Treino ──────────────────────────────────────
  readonly gpxTreinoEquipe = signal<number | null>(null);
  readonly gpxTreinoTipo   = signal<string | null>(null);
  readonly gpxTreinoId     = signal<number | null>(null);

  readonly treinosFiltradosGpx = computed(() =>
    this.treinosComAtleta().filter(t => {
      const eq   = this.gpxTreinoEquipe();
      const tipo = this.gpxTreinoTipo();
      if (eq   !== null && t.equipe_id   !== eq)   return false;
      if (tipo !== null && t.tipo_treino !== tipo)  return false;
      return true;
    })
  );

  readonly treinosGpxOpcoes = computed<OpcaoNum[]>(() => [
    { label: 'Selecione o treino…', value: null },
    ...this.treinosFiltradosGpx().map(t => ({
      label: `${t.atletaNome} — Treino ${t.treino_id} (${t.duracao})`,
      value: t.treino_id
    }))
  ]);

  // ── Filtros do bloco GPX por Atleta ──────────────────────────────────────
  readonly gpxAtletaEquipe = signal<number | null>(null);
  readonly gpxAtletaId     = signal<number | null>(null);

  readonly atletasFiltradosGpx = computed(() => {
    const eq = this.gpxAtletaEquipe();
    return eq === null ? this.atletas() : this.atletas().filter(a => a.equipe_id === eq);
  });

  readonly atletasGpxOpcoes = computed<OpcaoNum[]>(() => [
    { label: 'Selecione o atleta…', value: null },
    ...this.atletasFiltradosGpx().map(a => ({
      label: `${a.nome}${a.tipo_treino ? ' · ' + this._tipoLabel(a.tipo_treino) : ''}`,
      value: a.id
    }))
  ]);

  // ── Upload ────────────────────────────────────────────────────────────────
  videoFile: File | null    = null;
  planilhaFile: File | null = null;
  treinoIdVideo             = signal<number | null>(null);

  constructor() {
    this.carregarArquivos();
    this.api.getAtletas().subscribe({
      next: data => this.atletas.set(data),
      error: _   => {}
    });
  }

  carregarArquivos(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.api.getArquivosS3().subscribe({
      next:  data => { this.arquivos.set(data); this.carregando.set(false); },
      error: err  => { this.erro.set(err.message); this.carregando.set(false); }
    });
  }

  onVideoSelected(event: Event): void {
    this.videoFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  onPlanilhaSelected(event: Event): void {
    this.planilhaFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  uploadVideo(): void {
    if (!this.videoFile) return;
    const fd = new FormData();
    fd.append('video', this.videoFile);
    fd.append('treino_id', String(this.treinoIdVideo() ?? 1));
    this.uploadando.set(true);
    this.uploadStatus.set(null);
    this.api.uploadVideo(fd).subscribe({
      next: () => {
        this.uploadando.set(false);
        this.uploadStatus.set({ tipo: 'sucesso', msg: 'Vídeo enviado com sucesso para o S3!' });
        this.videoFile = null;
        this.carregarArquivos();
      },
      error: err => {
        this.uploadando.set(false);
        this.uploadStatus.set({ tipo: 'erro', msg: 'Erro ao enviar vídeo: ' + err.message });
      }
    });
  }

  uploadPlanilha(): void {
    if (!this.planilhaFile) return;
    const fd = new FormData();
    fd.append('planilha', this.planilhaFile);
    this.uploadando.set(true);
    this.uploadStatus.set(null);
    this.api.uploadPlanilha(fd).subscribe({
      next: () => {
        this.uploadando.set(false);
        this.uploadStatus.set({ tipo: 'sucesso', msg: 'Planilha enviada com sucesso para o S3!' });
        this.planilhaFile = null;
        this.carregarArquivos();
      },
      error: err => {
        this.uploadando.set(false);
        this.uploadStatus.set({ tipo: 'erro', msg: 'Erro ao enviar planilha: ' + err.message });
      }
    });
  }

  // ── GPX export ───────────────────────────────────────────────────────────
  onGpxTreinoEquipeChange(val: number | null): void {
    this.gpxTreinoEquipe.set(val);
    this.gpxTreinoId.set(null);
  }

  onGpxTreinoTipoChange(val: string | null): void {
    this.gpxTreinoTipo.set(val);
    this.gpxTreinoId.set(null);
  }

  onGpxAtletaEquipeChange(val: number | null): void {
    this.gpxAtletaEquipe.set(val);
    this.gpxAtletaId.set(null);
  }

  exportarGpxTreinoSelecionado(): void {
    const id = this.gpxTreinoId();
    if (id !== null) window.open(this.api.getGpxUrl(id), '_blank');
  }

  exportarGpxAtletaSelecionado(): void {
    const id = this.gpxAtletaId();
    if (id !== null) window.open(this.api.getGpxAtletaUrl(id), '_blank');
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  private _tipoLabel(tipo: string): string {
    const m: Record<string, string> = { intenso: 'Intenso', moderado: 'Moderado', fofo: 'Fofo' };
    return m[tipo] ?? tipo;
  }

  tipoLabel(tipo: string | null | undefined): string {
    return tipo ? this._tipoLabel(tipo) : '—';
  }

  tipoSeverity(tipo: string | null | undefined): 'danger' | 'warn' | 'success' {
    if (tipo === 'intenso')  return 'danger';
    if (tipo === 'moderado') return 'warn';
    return 'success';
  }

  tipoArquivo(key: string): string {
    if (key.startsWith('videos/'))    return 'Vídeo';
    if (key.startsWith('planilhas/')) return 'Planilha';
    if (key.startsWith('gpx/'))       return 'GPX';
    return 'Arquivo';
  }

  tipoSeverityS3(key: string): 'info' | 'success' | 'warn' | 'secondary' {
    if (key.startsWith('videos/'))    return 'info';
    if (key.startsWith('planilhas/')) return 'success';
    if (key.startsWith('gpx/'))       return 'warn';
    return 'secondary';
  }

  formatarBytes(bytes: number): string {
    if (bytes < 1024)        return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  nomeArquivo(key: string): string {
    return key.split('/').pop() ?? key;
  }
}

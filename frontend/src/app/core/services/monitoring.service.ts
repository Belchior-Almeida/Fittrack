import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  PLATFORM_ID,
  signal
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { interval, switchMap, catchError, of, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ApiService } from './api.service';
import { POLLING_MS } from '../tokens/app.tokens';
import { LeituraBiometria } from '../models/biometria.model';
import { LeituraGps } from '../models/gps.model';
import { TreinoAgregado } from '../models/zona-fc.model';
import {
  isFadiga,
  fcMedia,
  fcPico,
  velocidadeMedia,
  passosTotais,
  duracaoTreino
} from '../utils/metricas.utils';

@Injectable({ providedIn: 'root' })
export class MonitoringService {
  private readonly api        = inject(ApiService);
  private readonly pollingMs  = inject(POLLING_MS);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly biometria  = signal<LeituraBiometria[]>([]);
  readonly gps        = signal<LeituraGps[]>([]);
  readonly carregando = signal(false);
  readonly erro       = signal<string | null>(null);
  readonly ativo      = signal(false);

  private _ultimaFadiga = false;
  private readonly _fadigaHandlers: Array<() => void> = [];

  readonly leituraAtualBio = computed<LeituraBiometria | null>(() => this.biometria()[0] ?? null);
  readonly leituraAtualGps = computed<LeituraGps | null>(() => this.gps()[0] ?? null);
  readonly fcAnterior      = computed(() => this.biometria()[1]?.freq_cardiaca ?? null);
  readonly velAnterior     = computed(() => this.gps()[1]?.velocidade ?? null);

  readonly emFadiga = computed(() => {
    const fc = this.leituraAtualBio()?.freq_cardiaca;
    return fc != null && isFadiga(fc);
  });

  readonly treinosAgregados = computed<TreinoAgregado[]>(() => {
    const bioMap = new Map<number, LeituraBiometria[]>();
    const gpsMap = new Map<number, LeituraGps[]>();

    for (const l of this.biometria()) {
      const arr = bioMap.get(l.treino_id) ?? [];
      arr.push(l);
      bioMap.set(l.treino_id, arr);
    }
    for (const g of this.gps()) {
      const arr = gpsMap.get(g.treino_id) ?? [];
      arr.push(g);
      gpsMap.set(g.treino_id, arr);
    }

    const ids = [...new Set([...bioMap.keys(), ...gpsMap.keys()])];

    return ids.map(id => {
      const bios = bioMap.get(id) ?? [];
      const gpss = gpsMap.get(id) ?? [];
      const timestamps = [...bios.map(b => b.ts), ...gpss.map(g => g.ts)].sort();
      const inicio = timestamps[0] ?? '';
      const fim    = timestamps[timestamps.length - 1] ?? '';

      return {
        treino_id:       id,
        fcMedia:         fcMedia(bios),
        fcPico:          fcPico(bios),
        velocidadeMedia: velocidadeMedia(gpss),
        passosTotais:    passosTotais(gpss),
        duracao:         duracaoTreino(inicio, fim),
        inicio,
        fim,
        totalLeituras: bios.length + gpss.length
      };
    }).sort((a, b) => b.treino_id - a.treino_id);
  });

  onNovaFadiga(handler: () => void): void {
    this._fadigaHandlers.push(handler);
  }

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    this._iniciarPolling();
  }

  private _iniciarPolling(): void {
    interval(this.pollingMs)
      .pipe(
        startWith(0),
        switchMap(() => {
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
            return of(null);
          }
          this.carregando.set(true);
          return this.api.getBiometria().pipe(
            switchMap(bio => {
              this.biometria.set(bio);
              this._verificarFadiga();
              return this.api.getGps();
            }),
            catchError(err => {
              this.erro.set((err as Error).message);
              this.ativo.set(false);
              this.carregando.set(false);
              return of(null);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(gps => {
        if (gps !== null) {
          this.gps.set(gps as LeituraGps[]);
          this.erro.set(null);
          this.ativo.set(true);
        }
        this.carregando.set(false);
      });
  }

  private _verificarFadiga(): void {
    const atual = this.emFadiga();
    if (atual && !this._ultimaFadiga) {
      this._fadigaHandlers.forEach(h => h());
    }
    this._ultimaFadiga = atual;
  }
}

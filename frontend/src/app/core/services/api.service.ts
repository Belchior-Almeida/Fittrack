import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../tokens/app.tokens';
import { LeituraBiometria } from '../models/biometria.model';
import { LeituraGps } from '../models/gps.model';
import { Atleta, ArquivoS3 } from '../models/atleta.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http    = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getBiometria(): Observable<LeituraBiometria[]> {
    return this.http.get<LeituraBiometria[]>(`${this.baseUrl}/api/biometria`);
  }

  getGps(): Observable<LeituraGps[]> {
    return this.http.get<LeituraGps[]>(`${this.baseUrl}/api/gps`);
  }

  getAtletas(): Observable<Atleta[]> {
    return this.http.get<Atleta[]>(`${this.baseUrl}/api/atletas`);
  }

  getArquivosS3(): Observable<ArquivoS3[]> {
    return this.http.get<ArquivoS3[]>(`${this.baseUrl}/api/s3/arquivos`);
  }

  uploadVideo(formData: FormData): Observable<{ ok: boolean; url: string; key: string }> {
    return this.http.post<{ ok: boolean; url: string; key: string }>(
      `${this.baseUrl}/api/s3/video`,
      formData
    );
  }

  uploadPlanilha(formData: FormData): Observable<{ ok: boolean; url: string; key: string }> {
    return this.http.post<{ ok: boolean; url: string; key: string }>(
      `${this.baseUrl}/api/s3/planilha`,
      formData
    );
  }

  getGpxUrl(treinoId: number): string {
    return `${this.baseUrl}/api/s3/gpx/${treinoId}`;
  }

  getGpxAtletaUrl(atletaId: number): string {
    return `${this.baseUrl}/api/s3/gpx/atleta/${atletaId}`;
  }
}

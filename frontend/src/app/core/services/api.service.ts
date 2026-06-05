import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../tokens/app.tokens';
import { LeituraBiometria } from '../models/biometria.model';
import { LeituraGps } from '../models/gps.model';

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
}

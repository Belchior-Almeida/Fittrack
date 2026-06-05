import { InjectionToken } from '@angular/core';

export const POLLING_MS = new InjectionToken<number>('POLLING_MS', {
  providedIn: 'root',
  factory: () => 3000
});

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:3001'
});

export const FADIGA_LIMITE_BPM = new InjectionToken<number>('FADIGA_LIMITE_BPM', {
  providedIn: 'root',
  factory: () => 180
});

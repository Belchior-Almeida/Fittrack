import { Routes } from '@angular/router';

export const BIOMETRIA_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/biometria.page').then(m => m.BiometriaPage)
  }
];

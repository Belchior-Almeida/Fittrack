import { Routes } from '@angular/router';

export const ARQUIVOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/arquivos.page').then(m => m.ArquivosPage)
  }
];

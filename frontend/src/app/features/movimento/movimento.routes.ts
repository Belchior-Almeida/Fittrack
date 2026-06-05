import { Routes } from '@angular/router';

export const MOVIMENTO_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/movimento.page').then(m => m.MovimentoPage)
  }
];

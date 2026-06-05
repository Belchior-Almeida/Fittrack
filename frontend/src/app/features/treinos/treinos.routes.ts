import { Routes } from '@angular/router';

export const TREINOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/treinos.page').then(m => m.TreinosPage)
  }
];

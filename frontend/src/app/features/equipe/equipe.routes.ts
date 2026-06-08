import { Routes } from '@angular/router';

export const EQUIPE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/equipe.page').then(m => m.EquipePage)
  }
];

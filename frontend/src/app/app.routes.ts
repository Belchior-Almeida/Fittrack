import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES)
      },
      {
        path: 'biometria',
        loadChildren: () =>
          import('./features/biometria/biometria.routes').then(m => m.BIOMETRIA_ROUTES)
      },
      {
        path: 'movimento',
        loadChildren: () =>
          import('./features/movimento/movimento.routes').then(m => m.MOVIMENTO_ROUTES)
      },
      {
        path: 'treinos',
        loadChildren: () =>
          import('./features/treinos/treinos.routes').then(m => m.TREINOS_ROUTES)
      },
      {
        path: 'equipe',
        loadChildren: () =>
          import('./features/equipe/equipe.routes').then(m => m.EQUIPE_ROUTES)
      },
      {
        path: 'arquivos',
        loadChildren: () =>
          import('./features/arquivos/arquivos.routes').then(m => m.ARQUIVOS_ROUTES)
      }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];

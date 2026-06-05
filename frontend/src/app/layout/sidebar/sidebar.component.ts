import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuItem } from 'primeng/api';

import { MonitoringService } from '../../core/services/monitoring.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  temaEscuro  = input<boolean>(false);
  temaAlterado = output<void>();

  private readonly monitoring = inject(MonitoringService);
  readonly emFadiga = this.monitoring.emFadiga;
  readonly ativo    = this.monitoring.ativo;

  readonly navItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon:  'pi pi-chart-line',
      routerLink: '/dashboard'
    },
    {
      label: 'Biometria',
      icon:  'pi pi-heart',
      routerLink: '/biometria'
    },
    {
      label: 'Movimento / GPS',
      icon:  'pi pi-map-marker',
      routerLink: '/movimento'
    },
    {
      label: 'Treinos',
      icon:  'pi pi-stopwatch',
      routerLink: '/treinos'
    }
  ];
}

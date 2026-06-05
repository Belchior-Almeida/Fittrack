import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { Drawer } from 'primeng/drawer';

import { MonitoringService } from '../../core/services/monitoring.service';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-topbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Drawer, SidebarComponent],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss'
})
export class TopbarComponent {
  tituloPagina  = input<string>('Dashboard');
  temaEscuro    = input<boolean>(false);
  temaAlterado  = output<void>();

  readonly drawerVisivel = signal(false);

  private readonly monitoring = inject(MonitoringService);
  readonly ativo = this.monitoring.ativo;

  abrirDrawer(): void  { this.drawerVisivel.set(true);  }
  fecharDrawer(): void { this.drawerVisivel.set(false); }
}

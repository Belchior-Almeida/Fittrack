import {
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  inject,
  signal
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent }  from '../topbar/topbar.component';
import { MonitoringService } from '../../core/services/monitoring.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, Toast],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  private readonly monitoring = inject(MonitoringService);
  private readonly toast      = inject(MessageService);

  readonly temaEscuro = signal(false);

  @HostBinding('class.fittrack-dark')
  get modoEscuro(): boolean { return this.temaEscuro(); }

  constructor() {
    this.monitoring.onNovaFadiga(() => {
      this.toast.add({
        severity: 'warn',
        summary:  'Alerta de Fadiga',
        detail:   'Frequência cardíaca elevada detectada!',
        life:     8000
      });
    });
  }

  alternarTema(): void {
    this.temaEscuro.update(v => !v);
    document.documentElement.classList.toggle('fittrack-dark', this.temaEscuro());
  }
}

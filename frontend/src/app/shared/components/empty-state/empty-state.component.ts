import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty-state" role="status">
      <i [class]="'pi ' + icone() + ' empty-state__icone'"></i>
      <h3 class="empty-state__titulo">{{ titulo() }}</h3>
      @if (mensagem()) {
        <p class="empty-state__mensagem">{{ mensagem() }}</p>
      }
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 24px;
      text-align: center;
      color: var(--app-text-muted);

      &__icone {
        font-size: 2.5rem;
        margin-bottom: 16px;
        opacity: 0.5;
      }

      &__titulo {
        margin: 0 0 8px;
        font-size: 1.1rem;
        font-weight: 600;
      }

      &__mensagem {
        margin: 0;
        font-size: 0.875rem;
        max-width: 320px;
        line-height: 1.6;
      }
    }
  `]
})
export class EmptyStateComponent {
  titulo   = input.required<string>();
  mensagem = input<string>('');
  icone    = input<string>('pi-database');
}

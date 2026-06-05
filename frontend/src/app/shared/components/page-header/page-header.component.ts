import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      @if (icone()) {
        <i [class]="'pi ' + icone() + ' page-header__icone'"></i>
      }
      <div>
        <h1 class="page-header__titulo">{{ titulo() }}</h1>
        @if (subtitulo()) {
          <p class="page-header__subtitulo">{{ subtitulo() }}</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 28px;

      &__icone {
        font-size: 1.5rem;
        color: var(--p-primary-500, #3e9384);
      }

      &__titulo {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--app-text);
      }

      &__subtitulo {
        margin: 4px 0 0;
        font-size: 0.875rem;
        color: var(--app-text-muted);
      }
    }
  `]
})
export class PageHeaderComponent {
  titulo    = input.required<string>();
  subtitulo = input<string>('');
  icone     = input<string>('');
}

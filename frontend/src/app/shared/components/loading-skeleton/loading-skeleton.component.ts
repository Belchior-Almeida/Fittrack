import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Skeleton } from 'primeng/skeleton';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Skeleton],
  template: `
    <div class="skeleton-grid" [attr.aria-label]="'Carregando ' + label()">
      @for (i of linhas(); track i) {
        <p-skeleton height="60px" styleClass="mb-2" borderRadius="var(--app-radius)" />
      }
    </div>
  `,
  styles: [`.skeleton-grid { display: flex; flex-direction: column; gap: 10px; }`]
})
export class LoadingSkeletonComponent {
  label  = input<string>('dados');
  linhas = input<number[]>([1, 2, 3, 4]);
}

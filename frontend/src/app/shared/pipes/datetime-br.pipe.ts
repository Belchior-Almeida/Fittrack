import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'dateTimeBr', standalone: true })
export class DateTimeBrPipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '--';
    try {
      return new Date(value).toLocaleString('pt-BR');
    } catch {
      return String(value);
    }
  }
}

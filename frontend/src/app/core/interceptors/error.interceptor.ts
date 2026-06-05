import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let mensagem = 'Erro desconhecido ao conectar com a API.';
      if (error.status === 0) {
        mensagem = 'Sem conexão com o backend. Verifique se o servidor local está rodando na porta 3001.';
      } else if (error.status >= 500) {
        mensagem = `Erro no servidor (${error.status}): ${error.error?.erro ?? error.message}`;
      } else if (error.status >= 400) {
        mensagem = `Requisição inválida (${error.status}): ${error.message}`;
      }
      return throwError(() => new Error(mensagem));
    })
  );
};

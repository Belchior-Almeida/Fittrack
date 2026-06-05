import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { providePrimeNG } from 'primeng/config';
import { MessageService } from 'primeng/api';

import { routes } from './app.routes';
import { FitTrackPreset } from './theme/fittrack-preset';
import { errorInterceptor } from './core/interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([errorInterceptor])),
    provideAnimations(),
    providePrimeNG({
      theme: {
        preset: FitTrackPreset,
        options: {
          darkModeSelector: '.fittrack-dark',
          cssLayer: { name: 'primeng', order: 'theme, base, primeng, app' }
        }
      },
      ripple: true
    }),
    MessageService
  ]
};

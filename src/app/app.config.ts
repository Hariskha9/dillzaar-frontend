import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideStabilityDebugging } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth/auth-interceptor';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
        provideStabilityDebugging(),
    provideRouter(routes,
      withInMemoryScrolling({
    scrollPositionRestoration: 'top',
    anchorScrolling: 'disabled'
  })
    ),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor])),
    provideClientHydration(withEventReplay()),
  ],
};

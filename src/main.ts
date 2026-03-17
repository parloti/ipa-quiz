import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app';
// eslint-disable-next-line import-x/no-internal-modules -- app bootstrap config
import { appConfig } from './app/app.config';

try {
  await bootstrapApplication(AppComponent, appConfig);
} catch (error: unknown) {
  // eslint-disable-next-line no-console -- log bootstrap errors
  console.error(error);
}

import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app';
import { appConfig } from './app/app.config';

void bootstrapApplication(AppComponent, appConfig).catch((err: unknown) => {
  // eslint-disable-next-line no-console -- log bootstrap errors
  console.error(err);
});

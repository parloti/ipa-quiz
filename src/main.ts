import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent, appConfig } from './app';

void bootstrapApplication(AppComponent, appConfig).catch((err: unknown) => {
  // eslint-disable-next-line no-console -- log bootstrap errors
  console.error(err);
});

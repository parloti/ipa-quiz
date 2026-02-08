import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ChartComponent } from '@app/root';

import {
  QuizControlsComponent,
  QuizOptionsComponent,
  QuizPromptComponent,
} from './components';

export const quizImports = [
  QuizPromptComponent,
  QuizOptionsComponent,
  QuizControlsComponent,
  ChartComponent,
  MatTooltipModule,
  MatDividerModule,
] as const;

import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ChartComponent } from '../chart';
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
];

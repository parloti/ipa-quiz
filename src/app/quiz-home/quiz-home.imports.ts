import { PercentPipe } from '@angular/common';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ChartComponent } from '@app/root';
import { StatBadgesComponent } from '@app/shared';
import { NgIcon } from '@ng-icons/core';

export const quizHomeImports = [
  MatBadgeModule,
  MatTooltipModule,
  MatButtonModule,
  PercentPipe,
  MatCardModule,
  NgIcon,
  StatBadgesComponent,
  MatDividerModule,
  ChartComponent,
] as const;

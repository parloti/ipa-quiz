import { Component as component, input } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { logSignals } from '@app/utils';

@component({
  imports: [MatBadgeModule, MatTooltipModule],
  selector: 'app-stat-badges',
  styleUrl: './stat-badges.component.scss',
  templateUrl: './stat-badges.component.html',
})
@logSignals()
export class StatBadgesComponent {
  public readonly correct = input.required<number>();

  public readonly current = input.required<number>();

  public readonly longest = input.required<number>();

  public readonly wrong = input.required<number>();
}

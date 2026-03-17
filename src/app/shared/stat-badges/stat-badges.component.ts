import { Component, input } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  imports: [MatBadgeModule, MatTooltipModule],
  selector: 'app-stat-badges',
  styleUrl: './stat-badges.component.scss',
  templateUrl: './stat-badges.component.html',
})
export class StatBadgesComponent {
  public readonly correct = input.required<number>();

  public readonly current = input.required<number>();

  public readonly longest = input.required<number>();

  public readonly wrong = input.required<number>();
}

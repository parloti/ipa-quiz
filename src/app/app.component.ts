import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterOutlet } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';

@Component({
  imports: [RouterOutlet, MatButtonModule, MatIconModule, RouterLink],
  selector: 'app-root',

  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
  viewProviders: [provideIcons({ lucideChevronLeft })],
})
export class AppComponent {
  private readonly location = inject(Location);

  public goBack(): void {
    this.location.back();
  }
}

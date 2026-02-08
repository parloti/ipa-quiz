import type { PhonemeSound } from '@app/models';

import { Component as component, computed, input, output } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatRipple } from '@angular/material/core';
import { logSignals } from '@app/utils';
import { NgIconComponent } from '@ng-icons/core';

@component({
  imports: [MatIconButton, MatRipple, NgIconComponent],
  selector: 'app-sound-player',
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
    }
  `,
  templateUrl: './sound-player.component.html',
})
@logSignals()
export class SoundPlayerComponent {
  public readonly abbreviateAuthor = input<boolean>(false);

  public readonly next = output();

  public readonly sound = input.required<PhonemeSound>();

  protected readonly authorName = computed(this.computeAuthorName.bind(this));

  protected onNext(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.next.emit();
  }

  private computeAuthorName(): string {
    const { author } = this.sound();
    if (author === void 0 || author.length === 0) {
      return '';
    }
    if (this.abbreviateAuthor()) {
      return author
        .split(' ')
        .map(word => word[0] ?? '')
        .join('');
    }
    return author;
  }
}

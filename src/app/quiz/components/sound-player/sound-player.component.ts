import { Component, computed, input, output } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatRipple } from '@angular/material/core';
import { NgIconComponent } from '@ng-icons/core';
import { LogSignals } from 'src/app/utils/log-signals';

import type { PhonemeSound } from '../../../models/phoneme-sound';

@Component({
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
@LogSignals()
export class SoundPlayerComponent {
  public readonly abbreviateAuthor = input<boolean>(false);

  public readonly next = output();

  public readonly sound = input.required<PhonemeSound>();

  protected readonly authorName = computed(() => {
    const s = this.sound();
    if (!s.author) {
      return '';
    }
    if (this.abbreviateAuthor()) {
      return s.author
        .split(' ')
        .map(word => word[0] ?? '')
        .join('');
    }
    return s.author;
  });

  protected onNext(evt: Event): void {
    evt.preventDefault();
    evt.stopPropagation();
    this.next.emit();
  }
}

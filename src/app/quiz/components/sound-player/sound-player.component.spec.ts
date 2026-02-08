import type { ComponentFixture } from '@angular/core/testing';
import type { PhonemeSound } from '@app/models';

import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SoundPlayerComponent } from './sound-player.component';

describe(SoundPlayerComponent, () => {
  it('renders the sound player', async () => {
    await TestBed.configureTestingModule({
      imports: [SoundPlayerComponent],
    }).compileComponents();

    const fixture: ComponentFixture<SoundPlayerComponent> =
      TestBed.createComponent(SoundPlayerComponent);

    const sound: PhonemeSound = {
      sourceId: 'ipa',
      url: 'sounds/ipa/jill_house/0069.mp3',
      voiceId: 'jill_house',
    };

    fixture.componentRef.setInput('sound', sound);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeDefined();
  });
});

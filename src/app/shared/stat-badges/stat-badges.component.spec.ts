import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { StatBadgesComponent } from './stat-badges.component';

describe(StatBadgesComponent, () => {
  it('creates', () => {
    TestBed.configureTestingModule({ imports: [StatBadgesComponent] });
    const fixture = TestBed.createComponent(StatBadgesComponent);
    fixture.componentRef.setInput('correct', 1);
    fixture.componentRef.setInput('current', 1);
    fixture.componentRef.setInput('longest', 1);
    fixture.componentRef.setInput('wrong', 0);
    fixture.detectChanges();

    expect(Boolean(fixture.componentInstance)).toBe(true);
  });
});

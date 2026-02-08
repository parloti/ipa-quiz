import { Component as component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { logSignals } from './log-signals';

const createConsoleSpies = (): {
  groupCollapsed: ReturnType<typeof vi.spyOn>;
  groupEnd: ReturnType<typeof vi.spyOn>;
  log: ReturnType<typeof vi.spyOn>;
  restore: () => void;
} => {
  const groupCollapsed = vi
    .spyOn(console, 'groupCollapsed')
    .mockImplementation(() => void 0);
  const log = vi.spyOn(console, 'log').mockImplementation(() => void 0);
  const groupEnd = vi
    .spyOn(console, 'groupEnd')
    .mockImplementation(() => void 0);

  return {
    groupCollapsed,
    groupEnd,
    log,
    restore: (): void => {
      groupCollapsed.mockRestore();
      log.mockRestore();
      groupEnd.mockRestore();
    },
  };
};

@component({ selector: 'app-log-signals-test', standalone: true, template: '' })
@logSignals()
class LogSignalsTestComponent {
  public readonly count$ = signal(0);
}

describe('logSignals decorator', () => {
  it('logs signal changes when enabled', () => {
    const spies = createConsoleSpies();

    TestBed.configureTestingModule({ imports: [LogSignalsTestComponent] });
    const fixture = TestBed.createComponent(LogSignalsTestComponent);
    fixture.detectChanges();

    expect(spies.groupCollapsed).toHaveBeenCalledWith(
      expect.stringContaining('SIGNAL'),
      expect.any(String),
      expect.any(String),
    );
    expect(spies.log).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(String),
      expect.any(String),
      expect.anything(),
    );
    expect(spies.groupEnd).toHaveBeenCalledWith();

    spies.restore();
  });
});

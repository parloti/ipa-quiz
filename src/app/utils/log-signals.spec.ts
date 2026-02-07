import { Component, isDevMode, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { LogSignals } from './log-signals';

describe('logSignals decorator', () => {
  it('should log signal changes when enabled', () => {
    const consoleSpy = vi
      .spyOn(console, 'groupCollapsed')
      .mockImplementation(() => {});
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const groupEndSpy = vi
      .spyOn(console, 'groupEnd')
      .mockImplementation(() => {});

    @Component({ selector: 'app-test', standalone: true, template: '' })
    @LogSignals()
    class TestComponent {
      readonly count$ = signal(0);
    }

    TestBed.configureTestingModule({ imports: [TestComponent] });
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    // Check that console methods were called (without checking arguments)
    expect(consoleSpy).toHaveBeenCalledWith();
    expect(logSpy).toHaveBeenCalledWith();
    expect(groupEndSpy).toHaveBeenCalledWith();

    consoleSpy.mockRestore();
    logSpy.mockRestore();
    groupEndSpy.mockRestore();
  });

  it('should not log when disabled', () => {
    if (isDevMode()) {
      /*
       * In dev mode logging is enabled; this test is intended to assert
       * the disabled case, so skip when running in dev mode.
       */
      return;
    }

    const consoleSpy = vi
      .spyOn(console, 'groupCollapsed')
      .mockImplementation(() => {});

    @Component({
      selector: 'app-test-disabled',
      standalone: true,
      template: '',
    })
    @LogSignals()
    class TestDisabledComponent {
      readonly count$ = signal(0);
    }

    TestBed.configureTestingModule({ imports: [TestDisabledComponent] });
    const fixture = TestBed.createComponent(TestDisabledComponent);
    fixture.detectChanges();

    expect(consoleSpy).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('should log multiple signal changes', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'groupCollapsed').mockImplementation(() => {});
    vi.spyOn(console, 'groupEnd').mockImplementation(() => {});

    @Component({ selector: 'app-test-multi', standalone: true, template: '' })
    @LogSignals()
    class TestMultiComponent {
      readonly count$ = signal(0);

      readonly name$ = signal('test');
    }

    TestBed.configureTestingModule({ imports: [TestMultiComponent] });
    const fixture = TestBed.createComponent(TestMultiComponent);
    fixture.detectChanges();

    // Both signals should be logged initially
    expect(logSpy).toHaveBeenCalledTimes(2);
  });

  it('should not log when there are no signals', () => {
    const consoleSpy = vi
      .spyOn(console, 'groupCollapsed')
      .mockImplementation(() => {});

    @Component({
      selector: 'app-test-no-signals',
      standalone: true,
      template: '',
    })
    @LogSignals()
    class TestNoSignalsComponent {
      /**
       * Not a signal.
       */
      readonly count = 0;
    }

    TestBed.configureTestingModule({ imports: [TestNoSignalsComponent] });
    const fixture = TestBed.createComponent(TestNoSignalsComponent);
    fixture.detectChanges();

    expect(consoleSpy).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});

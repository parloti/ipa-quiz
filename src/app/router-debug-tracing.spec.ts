import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { describe, expect, it } from 'vitest';

import { routerDebugTracing } from './router-debug-tracing';

describe(routerDebugTracing, () => {
  it('subscribes to router events in an injection context', () => {
    const events = new Subject();

    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { events } }],
    });

    expect(() => {
      TestBed.runInInjectionContext(() => {
        routerDebugTracing();
      });
    }).not.toThrowError();
  });
});

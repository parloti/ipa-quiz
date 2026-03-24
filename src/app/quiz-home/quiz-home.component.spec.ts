import type { ComponentFixture } from '@angular/core/testing';
import type {
  IMovingAverage,
  IStatistics,
  Question,
  QuizId,
} from '@app/models';
import type { User } from 'firebase/auth';

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { QuizService } from '@app/root';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FirebaseAuthService } from '../services';
import { QuizHomeComponent } from './quiz-home.component';

const emptyStats: IStatistics = {
  answered: 0,
  correct: 0,
  currentStreak: 0,
  itens: 0,
  longestStreak: 0,
  seen: new Set(),
  seenLength: 0,
  unSeen: 0,
  wrong: 0,
};

interface AnsweredQuestionSummary {
  answeredDate: Question['answeredDate'];
  chosen: Question['options'][keyof Question['options']];
  correct: Question['vowel'];
  type: Question['type'];
}

interface QuizHomeTestContext {
  authReady$: BehaviorSubject<boolean>;
  authUser$: BehaviorSubject<undefined | User>;
  component: QuizHomeComponent;
  fixture: ComponentFixture<QuizHomeComponent>;
  quizServiceMock: QuizServiceMock;
  routerMock: RouterMock;
}

interface QuizServiceMock {
  allAnsweredQuestions: ReturnType<typeof signal<AnsweredQuestionSummary[]>>;
  movingAverages: ReturnType<typeof signal<IMovingAverage[]>>;
  practiceOpened: ReturnType<typeof vi.fn>;
  statsBySession: ReturnType<typeof signal<IStatistics[]>>;
  totalStats: ReturnType<typeof signal<IStatistics | undefined>>;
}

interface RouterMock {
  navigate: ReturnType<typeof vi.fn>;
  url: string;
}

const buildUser = (overrides: Partial<User> = {}): User =>
  ({
    emailVerified: false,
    isAnonymous: true,
    uid: 'anon-1',
    ...overrides,
  }) as User;

const getRequiredElement = (host: ParentNode, selector: string): Element => {
  const element = host.querySelector(selector);

  if (element === null) {
    throw new Error(`Missing element for selector: ${selector}`);
  }

  return element;
};

const buildAuthState = (): {
  authReady$: BehaviorSubject<boolean>;
  authUser$: BehaviorSubject<undefined | User>;
} => ({
  authReady$: new BehaviorSubject(false),
  authUser$: new BehaviorSubject<undefined | User>(void 0),
});

const buildQuizServiceMock = (): {
  allAnsweredQuestions: ReturnType<typeof signal<AnsweredQuestionSummary[]>>;
  movingAverages: ReturnType<typeof signal<IMovingAverage[]>>;
  practiceOpened: ReturnType<typeof vi.fn>;
  statsBySession: ReturnType<typeof signal<IStatistics[]>>;
  totalStats: ReturnType<typeof signal<IStatistics | undefined>>;
} => ({
  allAnsweredQuestions: signal<AnsweredQuestionSummary[]>([]),
  movingAverages: signal<IMovingAverage[]>([]),
  practiceOpened: vi.fn(),
  statsBySession: signal<IStatistics[]>([]),
  totalStats: signal<IStatistics | undefined>(emptyStats),
});

const buildRouterMock = (): RouterMock => ({
  navigate: vi.fn(),
  url: '/quiz-home/quiz-1',
});

const createComponent = async ({
  authReady$,
  authUser$,
  quizServiceMock,
  routerMock,
}: {
  authReady$: BehaviorSubject<boolean>;
  authUser$: BehaviorSubject<undefined | User>;
  quizServiceMock: QuizServiceMock;
  routerMock: RouterMock;
}): Promise<{
  component: QuizHomeComponent;
  fixture: ComponentFixture<QuizHomeComponent>;
}> => {
  await TestBed.configureTestingModule({
    imports: [QuizHomeComponent],
    providers: [
      {
        provide: FirebaseAuthService,
        useValue: { authStateReady$: authReady$, user$: authUser$ },
      },
      { provide: QuizService, useValue: quizServiceMock },
      { provide: Router, useValue: routerMock },
    ],
  }).compileComponents();

  const fixture = TestBed.createComponent(QuizHomeComponent);
  const component = fixture.componentInstance;
  fixture.detectChanges();

  return { component, fixture };
};

const settleFixture = async (
  fixture: ComponentFixture<QuizHomeComponent>,
): Promise<HTMLElement> => {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();

  return fixture.nativeElement as HTMLElement;
};

const resolveAuthState = async (
  context: QuizHomeTestContext,
  user: undefined | User,
): Promise<HTMLElement> => {
  context.authReady$.next(true);
  context.authUser$.next(user);

  return settleFixture(context.fixture);
};

const openSyncPrompt = async (
  context: QuizHomeTestContext,
  user: undefined | User,
): Promise<HTMLElement> => {
  const host = await resolveAuthState(context, user);
  const syncEntry = getRequiredElement(
    host,
    '[data-testid="sync-progress-entry"]',
  ) as HTMLButtonElement;

  syncEntry.click();

  return settleFixture(context.fixture);
};

describe(QuizHomeComponent, () => {
  let context: QuizHomeTestContext;

  beforeEach(async () => {
    const { authReady$, authUser$ } = buildAuthState();
    const quizServiceMock = buildQuizServiceMock();
    const routerMock = buildRouterMock();
    const { component, fixture } = await createComponent({
      authReady$,
      authUser$,
      quizServiceMock,
      routerMock,
    });

    context = {
      authReady$,
      authUser$,
      component,
      fixture,
      quizServiceMock,
      routerMock,
    };
  });

  it('creates the component', () => {
    expect(context.component).toBeDefined();
  });

  describe('practice', () => {
    it('opens practice when quiz id is set', () => {
      context.component.id = 'quiz-1' as QuizId;

      context.component.practice();

      expect(context.quizServiceMock.practiceOpened).toHaveBeenCalledWith(
        'quiz-1',
      );
      expect(context.routerMock.navigate).toHaveBeenCalledWith(['quiz/quiz-1']);
    });

    it('does nothing when quiz id is missing', () => {
      context.component.practice();

      expect(context.quizServiceMock.practiceOpened).not.toHaveBeenCalled();
      expect(context.routerMock.navigate).not.toHaveBeenCalled();
    });
  });

  describe('progress sync prompt', () => {
    it('does not render the progress sync prompt before auth resolves', () => {
      const host = context.fixture.nativeElement as HTMLElement;

      expect(
        host.querySelector('[data-testid="sync-progress-entry"]'),
      ).toBeNull();
    });

    it('renders the progress sync prompt for signed-out visitors', async () => {
      const host = await openSyncPrompt(context, void 0);

      expect(
        host.querySelector('[data-testid="sync-progress-auth-prompt"]'),
      ).not.toBeNull();
      expect(host.textContent).toContain('Sign in or register');
    });

    it('renders verification guidance for unverified registered users', async () => {
      const host = await openSyncPrompt(
        context,
        buildUser({ emailVerified: false, isAnonymous: false, uid: 'user-1' }),
      );

      expect(host.textContent).toContain('Verify your email');
      expect(
        host.querySelector('[data-testid="sync-progress-auth-prompt"]'),
      ).not.toBeNull();
    });

    it('dismisses the progress sync prompt', async () => {
      await resolveAuthState(
        context,
        buildUser({ isAnonymous: true, uid: 'anon-2' }),
      );

      context.component.openSyncPrompt();
      await settleFixture(context.fixture);
      context.component.dismissSyncPrompt();

      const host = await settleFixture(context.fixture);

      expect(
        host.querySelector('[data-testid="sync-progress-auth-prompt"]'),
      ).toBeNull();
    });

    it('navigates to the account page from the sync prompt', () => {
      context.component.openAccount();

      expect(context.routerMock.navigate).toHaveBeenCalledWith(['/login'], {
        queryParams: { returnUrl: '/quiz-home/quiz-1' },
      });
    });
  });
});

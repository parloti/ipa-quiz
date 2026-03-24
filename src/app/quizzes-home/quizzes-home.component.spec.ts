import type { ComponentFixture } from '@angular/core/testing';
import type { ISODate, Quiz, QuizId } from '@app/models';
import type { User } from 'firebase/auth';

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { QuizService } from '@app/root';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FirebaseAuthService } from '../services';
import { QuizzesHomeComponent } from './quizzes-home.component';

const buildQuiz = (overrides: Partial<Quiz> = {}): Quiz => ({
  creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
  description: 'Test Description',
  id: 'quiz-1' as QuizId,
  name: 'Test Quiz',
  vowels: [],
  ...overrides,
});

const buildUser = (overrides: Partial<User> = {}): User =>
  ({
    emailVerified: false,
    isAnonymous: true,
    uid: 'anon-1',
    ...overrides,
  }) as User;

interface TestContext {
  authReady$: BehaviorSubject<boolean>;
  authUser$: BehaviorSubject<undefined | User>;
  component: QuizzesHomeComponent;
  fixture: ComponentFixture<QuizzesHomeComponent>;
  quizServiceMock: {
    openQuiz: ReturnType<typeof vi.fn>;
    quizzes: ReturnType<typeof signal<Quiz[]>>;
  };
  quizzesSignal: ReturnType<typeof signal<Quiz[]>>;
  routerMock: { navigate: ReturnType<typeof vi.fn>; url: string };
}

const getRequiredElement = (host: ParentNode, selector: string): Element => {
  const element = host.querySelector(selector);

  if (element === null) {
    throw new Error(`Missing element for selector: ${selector}`);
  }

  return element;
};

const getRequiredListItem = (host: ParentNode): HTMLLIElement => {
  const listItem = host.querySelector('li');

  if (listItem === null) {
    throw new Error('Expected quiz list item to exist');
  }

  return listItem;
};

const renderWithQuiz = async (
  fixture: ComponentFixture<QuizzesHomeComponent>,
  quizzesSignal: ReturnType<typeof signal<Quiz[]>>,
  quiz: Quiz,
): Promise<void> => {
  quizzesSignal.set([quiz]);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
};

const settleFixture = async (
  fixture: ComponentFixture<QuizzesHomeComponent>,
): Promise<void> => {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
};

const resolveAuthState = async (
  context: TestContext,
  user: undefined | User,
): Promise<HTMLElement> => {
  context.authReady$.next(true);
  context.authUser$.next(user);
  await settleFixture(context.fixture);

  return context.fixture.nativeElement as HTMLElement;
};

const openSyncPrompt = async (
  context: TestContext,
  user: undefined | User,
): Promise<HTMLElement> => {
  const host = await resolveAuthState(context, user);
  const syncEntry = getRequiredElement(
    host,
    '[data-testid="sync-progress-entry"]',
  ) as HTMLButtonElement;

  syncEntry.click();
  context.fixture.detectChanges();
  return host;
};

describe(QuizzesHomeComponent, () => {
  let context: TestContext;

  beforeEach(async () => {
    const authReady$ = new BehaviorSubject(false);
    const authUser$ = new BehaviorSubject<undefined | User>(void 0);
    const quizzesSignal = signal<Quiz[]>([]);
    const quizServiceMock = { openQuiz: vi.fn(), quizzes: quizzesSignal };
    const routerMock = {
      navigate: vi.fn().mockResolvedValue(true),
      url: '/quiz-home/quiz-1',
    };

    await TestBed.configureTestingModule({
      imports: [QuizzesHomeComponent],
      providers: [
        {
          provide: FirebaseAuthService,
          useValue: { authStateReady$: authReady$, user$: authUser$ },
        },
        { provide: QuizService, useValue: quizServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(QuizzesHomeComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    context = {
      authReady$,
      authUser$,
      component,
      fixture,
      quizServiceMock,
      quizzesSignal,
      routerMock,
    };
  });

  it('creates the component', () => {
    expect(context.component).toBeDefined();
  });

  describe('selectQuiz', () => {
    it('calls quizService.openQuiz when a quiz is selected', () => {
      const quiz = buildQuiz({ description: 'Test' });

      context.component.selectQuiz(quiz);

      expect(context.quizServiceMock.openQuiz).toHaveBeenCalledWith('quiz-1');
    });

    it('calls selectQuiz when list item is clicked', async () => {
      const quiz = buildQuiz({ name: 'Quiz 1' });

      await renderWithQuiz(context.fixture, context.quizzesSignal, quiz);

      const host = context.fixture.nativeElement as HTMLElement;
      const listItem = getRequiredListItem(host);

      listItem.click();

      expect(context.quizServiceMock.openQuiz).toHaveBeenCalledWith('quiz-1');
    });
  });

  it('renders the progress sync prompt for anonymous users', async () => {
    const host = await openSyncPrompt(
      context,
      buildUser({ emailVerified: false, isAnonymous: true, uid: 'anon-2' }),
    );

    expect(
      host.querySelector('[data-testid="sync-progress-auth-prompt"]'),
    ).not.toBeNull();
  });

  it('renders verification guidance for unverified registered users', async () => {
    const host = await openSyncPrompt(
      context,
      buildUser({
        emailVerified: false,
        isAnonymous: false,
        uid: 'user-2',
      }),
    );

    expect(host.textContent).toContain('Verify your email');
    expect(
      host.querySelector('[data-testid="sync-progress-auth-prompt"]'),
    ).not.toBeNull();
  });

  it('renders the progress sync prompt for signed-out visitors after auth resolves', async () => {
    const host = await openSyncPrompt(context, void 0);

    expect(
      host.querySelector('[data-testid="sync-progress-auth-prompt"]'),
    ).not.toBeNull();
    expect(host.textContent).toContain('Sign in or register');
  });

  it('does not render the progress sync prompt before auth resolves', () => {
    const host = context.fixture.nativeElement as HTMLElement;

    expect(
      host.querySelector('[data-testid="sync-progress-entry"]'),
    ).toBeNull();
  });

  it('dismisses the progress sync prompt', async () => {
    await resolveAuthState(
      context,
      buildUser({ emailVerified: false, isAnonymous: true, uid: 'anon-3' }),
    );

    context.component.openSyncPrompt();
    context.fixture.detectChanges();
    context.component.dismissSyncPrompt();
    context.fixture.detectChanges();

    const host = context.fixture.nativeElement as HTMLElement;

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

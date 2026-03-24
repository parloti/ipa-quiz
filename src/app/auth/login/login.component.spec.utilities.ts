import type { ComponentFixture } from '@angular/core/testing';
import type { Params } from '@angular/router';
import type { User } from 'firebase/auth';
import type { MockInstance } from 'vitest';

import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { expect, vi } from 'vitest';

import { FirebaseAuthService } from '../../services';
import { LoginComponent } from './login.component';

interface AuthMock {
  confirmPasswordReset: ReturnType<typeof vi.fn>;
  getCurrentUser: ReturnType<typeof vi.fn>;
  sendCurrentUserVerificationEmail: ReturnType<typeof vi.fn>;
  sendPasswordResetEmail: ReturnType<typeof vi.fn>;
  signInAnonymously: ReturnType<typeof vi.fn>;
  signInWithEmail: ReturnType<typeof vi.fn>;
  signInWithGoogle: ReturnType<typeof vi.fn>;
  signOut: ReturnType<typeof vi.fn>;
  signUpWithEmail: ReturnType<typeof vi.fn>;
  user$: BehaviorSubject<undefined | User>;
  verifyPasswordResetCode: ReturnType<typeof vi.fn>;
}

interface LoginComponentTestContext {
  authMock: AuthMock;
  fixtureReference: {
    current: ComponentFixture<LoginComponent> | undefined;
  };
  routeMock: {
    snapshot: { queryParamMap: ReturnType<typeof convertToParamMap> };
  };
  routerMock: {
    navigate: ReturnType<typeof vi.fn>;
    navigateByUrl: ReturnType<typeof vi.fn>;
  };
}

const createAuthMock = (): AuthMock => ({
  confirmPasswordReset: vi.fn().mockResolvedValue(void 0),
  getCurrentUser: vi.fn(),
  sendCurrentUserVerificationEmail: vi.fn().mockResolvedValue(void 0),
  sendPasswordResetEmail: vi.fn().mockResolvedValue(void 0),
  signInAnonymously: vi.fn().mockResolvedValue(void 0),
  signInWithEmail: vi.fn().mockResolvedValue(void 0),
  signInWithGoogle: vi.fn().mockResolvedValue(void 0),
  signOut: vi.fn().mockResolvedValue(void 0),
  signUpWithEmail: vi.fn().mockResolvedValue(void 0),
  user$: new BehaviorSubject<undefined | User>(void 0),
  verifyPasswordResetCode: vi.fn().mockResolvedValue(void 0),
});

const createComponent = async (fixtureReference: {
  current: ComponentFixture<LoginComponent> | undefined;
}): Promise<ComponentFixture<LoginComponent>> => {
  fixtureReference.current = TestBed.createComponent(LoginComponent);
  fixtureReference.current.detectChanges();
  await fixtureReference.current.whenStable();
  fixtureReference.current.detectChanges();

  return fixtureReference.current;
};

const configureTestingModule = async (
  authMock: AuthMock,
  routeMock: {
    snapshot: { queryParamMap: ReturnType<typeof convertToParamMap> };
  },
  routerMock: {
    navigate: ReturnType<typeof vi.fn>;
    navigateByUrl: ReturnType<typeof vi.fn>;
  },
): Promise<void> => {
  await TestBed.configureTestingModule({
    imports: [LoginComponent],
    providers: [
      { provide: ActivatedRoute, useValue: routeMock },
      { provide: FirebaseAuthService, useValue: authMock },
      { provide: Router, useValue: routerMock },
    ],
  }).compileComponents();
};

const createTestContext = async (): Promise<LoginComponentTestContext> => {
  const authMock = createAuthMock();
  authMock.getCurrentUser.mockImplementation(() => authMock.user$.value);

  const context = {
    authMock,
    fixtureReference: { current: void 0 },
    routeMock: {
      snapshot: { queryParamMap: convertToParamMap({}) },
    },
    routerMock: {
      navigate: vi.fn().mockResolvedValue(true),
      navigateByUrl: vi.fn().mockResolvedValue(true),
    },
  };

  await configureTestingModule(
    context.authMock,
    context.routeMock,
    context.routerMock,
  );

  return context;
};

const getRequiredElement = (host: ParentNode, selector: string): Element => {
  const element = host.querySelector(selector);

  if (element === null) {
    throw new Error(`Missing element for selector: ${selector}`);
  }

  return element;
};

const setQueryParameters = (
  routeMock: {
    snapshot: { queryParamMap: ReturnType<typeof convertToParamMap> };
  },
  parameters: Params,
): void => {
  routeMock.snapshot.queryParamMap = convertToParamMap(parameters);
};

const buildUser = (overrides: Partial<User> = {}): User =>
  ({
    email: 'learner@example.com',
    emailVerified: true,
    isAnonymous: false,
    uid: 'user-1',
    ...overrides,
  }) as User;

const renderComponent = async (fixtureReference: {
  current: ComponentFixture<LoginComponent> | undefined;
}): Promise<{
  component: LoginComponent;
  fixture: ComponentFixture<LoginComponent>;
  host: HTMLElement;
}> => {
  const fixture = await createComponent(fixtureReference);

  return {
    component: fixture.componentInstance,
    fixture,
    host: fixture.nativeElement as HTMLElement,
  };
};

const settleFixture = async (
  fixture: ComponentFixture<LoginComponent>,
): Promise<void> => {
  await fixture.whenStable();
  fixture.detectChanges();
};

const submitForm = async (
  fixture: ComponentFixture<LoginComponent>,
  selector: string,
): Promise<void> => {
  const form = getRequiredElement(
    fixture.nativeElement as HTMLElement,
    selector,
  ) as HTMLFormElement;

  form.dispatchEvent(new Event('submit'));
  await settleFixture(fixture);
};

const mockSuccessfulRegistration = (authMock: AuthMock): void => {
  authMock.signUpWithEmail.mockImplementation(() => {
    authMock.user$.next(
      buildUser({
        email: 'new-user@example.com',
        emailVerified: false,
        isAnonymous: false,
        uid: 'user-4',
      }),
    );
  });
};

const authUnavailableMessage =
  'Authentication is currently unavailable. Please try again later.';

const expectAuthUnavailableSnackBar = (snackBarOpen: MockInstance): void => {
  expect(snackBarOpen).toHaveBeenCalledWith(authUnavailableMessage, 'Close', {
    duration: 3000,
  });
};

const spyOnSnackBarOpen = (): MockInstance =>
  vi.spyOn(MatSnackBar.prototype, 'open');

export {
  authUnavailableMessage,
  buildUser,
  createTestContext,
  expectAuthUnavailableSnackBar,
  getRequiredElement,
  mockSuccessfulRegistration,
  renderComponent,
  setQueryParameters,
  settleFixture,
  spyOnSnackBarOpen,
  submitForm,
};

export type { LoginComponentTestContext };

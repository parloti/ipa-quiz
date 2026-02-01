import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';

import type { ISODate } from '../../../models/iso-date';
import type { Quiz } from '../../../models/quiz';
import type { SessionId } from '../../../models/session';

import { PhonemeSoundsService } from '../../../services/phoneme-sounds.service';
import { createQuestionsWithSounds } from '../../create-questions';
import { QuestionsStore } from '../questions';
import { QuizzesStore } from '../quizzes';
import { SessionsStore } from '../sessions';

/**
 * Service for session-related async operations.
 * Replaces the effects from app.effects.ts related to session creation.
 */
@Injectable({ providedIn: 'root' })
export class SessionMethods {
  private readonly phonemeSoundsService = inject(PhonemeSoundsService);

  private readonly questionsStore = inject(QuestionsStore);

  private readonly quizzesStore = inject(QuizzesStore);

  private readonly sessionsStore = inject(SessionsStore);

  /**
   * Create a new session for a quiz.
   * Replaces the createQuizSession$ effect.
   */
  readonly createSession = rxMethod<Quiz>(
    pipe(
      switchMap(async quiz => {
        const date = new Date();
        const sessionId = `session-${crypto.randomUUID()}` as SessionId;
        const creationDate = date.toISOString() as ISODate;
        const questions = await createQuestionsWithSounds(
          sessionId,
          this.phonemeSoundsService,
        );
        return { creationDate, questions, quiz, sessionId };
      }),
      tap(({ creationDate, questions, quiz, sessionId }) => {
        // Add session
        this.sessionsStore.addSession({
          creationDate,
          currentQuestionIndex: 0,
          id: sessionId,
          quizId: quiz.id,
        });

        // Add questions
        this.questionsStore.addQuestions(questions);

        // Open session on quiz
        this.quizzesStore.openSession(quiz.id, sessionId);
      }),
    ),
  );

  private readonly router = inject(Router);

  /**
   * Go to a new session (creates a new session for the current quiz).
   * Replaces the goToNewSession$ effect.
   */
  readonly goToNewSession = rxMethod<void>(
    pipe(
      switchMap(async () => {
        const quiz = this.quizzesStore.currentQuiz();
        if (!quiz) {
          throw new Error('No current quiz');
        }

        const date = new Date();
        const sessionId = `session-${crypto.randomUUID()}` as SessionId;
        const creationDate = date.toISOString() as ISODate;
        const questions = await createQuestionsWithSounds(
          sessionId,
          this.phonemeSoundsService,
        );
        return { creationDate, questions, quiz, sessionId };
      }),
      tap(({ creationDate, questions, quiz, sessionId }) => {
        // Add session
        this.sessionsStore.addSession({
          creationDate,
          currentQuestionIndex: 0,
          id: sessionId,
          quizId: quiz.id,
        });

        // Add questions
        this.questionsStore.addQuestions(questions);

        // Open session on quiz
        this.quizzesStore.openSession(quiz.id, sessionId);

        // Navigate to quiz
        void this.router.navigate(['/quiz', quiz.id]);
      }),
    ),
  );

  /**
   * Handle practice opened - either resume an unfinished session or create a new one.
   * @param quiz
   * @example
   * ```typescript
   * ```
   */
  practiceOpened(quiz: Quiz): void {
    // Find an unfinished session for this quiz
    const sessions = this.sessionsStore
      .entities()
      .filter(s => s.quizId === quiz.id);

    const unfinishedSession = sessions.find(session => {
      const sessionQuestions = this.questionsStore
        .entities()
        .filter(q => q.sessionId === session.id);
      return sessionQuestions.some(q => !q.answered);
    });

    if (unfinishedSession) {
      // Resume the unfinished session
      this.quizzesStore.openSession(quiz.id, unfinishedSession.id);
    } else {
      // Create a new session
      this.createSession(quiz);
    }
  }
}

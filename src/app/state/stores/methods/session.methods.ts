import type { ISODate, Quiz, SessionId } from '@app/models';

import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';

// eslint-disable-next-line import-x/no-internal-modules -- avoid cycle through services barrel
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
  private readonly phonemeSoundsService: PhonemeSoundsService =
    inject(PhonemeSoundsService);

  private readonly questionsStore = inject(QuestionsStore);

  private readonly quizzesStore = inject(QuizzesStore);

  private readonly sessionsStore = inject(SessionsStore);

  public readonly createSession = rxMethod<Quiz>(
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

  public readonly goToNewSession = rxMethod<undefined>(
    pipe(
      switchMap(async () => {
        const quiz = this.quizzesStore.currentQuiz();
        if (quiz === void 0) {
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

  public practiceOpened(quiz: Quiz): void {
    // Find an unfinished session for this quiz
    const sessions = this.sessionsStore
      .entities()
      .filter(session => session.quizId === quiz.id);

    const unfinishedSession = sessions.find(session => {
      const sessionQuestions = this.questionsStore
        .entities()
        .filter(question => question.sessionId === session.id);
      const answeredQuestions = sessionQuestions.filter(
        question => question.answered,
      );
      const hasUnansweredQuestions =
        answeredQuestions.length !== sessionQuestions.length;
      return hasUnansweredQuestions;
    });

    if (unfinishedSession === void 0) {
      // Create a new session
      this.createSession(quiz);
    } else {
      // Resume the unfinished session
      this.quizzesStore.openSession(quiz.id, unfinishedSession.id);
    }
  }
}

import type { Signal } from '@angular/core';

import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import type { Quiz } from '../models/quiz';

import { QuizService } from '../services/quiz.service';
import { LogSignals } from '../utils/log-signals';

@Component({
  selector: 'app-quizzes-home',
  styleUrl: './quizzes-home.component.scss',
  templateUrl: './quizzes-home.component.html',
})
@LogSignals()
export class QuizzesHomeComponent {
  public get quizzes$(): Signal<Quiz[] | undefined> {
    return this._quizzes$;
  }

  private readonly _quizzes$: Signal<Quiz[] | undefined> = toSignal(
    inject(QuizService).quizzes$,
  );

  private readonly quizService = inject(QuizService);

  selectQuiz(quiz: Quiz): void {
    this.quizService.openQuiz(quiz.id);
  }
}

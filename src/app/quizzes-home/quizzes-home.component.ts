import { Component, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Quiz } from '../models/quiz';
import { QuizService } from '../services/quiz.service';
import { LogSignals } from '../utils/log-signals';

@LogSignals()
@Component({
  selector: 'app-quizzes-home',
  templateUrl: './quizzes-home.component.html',
  styleUrl: './quizzes-home.component.scss',
})
export class QuizzesHomeComponent {
  private readonly _quizzes$: Signal<Quiz[] | undefined> = toSignal(
    inject(QuizService).quizzes$,
  );
  public get quizzes$(): Signal<Quiz[] | undefined> {
    return this._quizzes$;
  }

  private readonly quizService = inject(QuizService);

  selectQuiz(quiz: Quiz): void {
    this.quizService.openQuiz(quiz.id);
  }
}

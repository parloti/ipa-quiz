import type { Quiz } from '@app/models';

import { Component as component, inject } from '@angular/core';

import { QuizService } from '@app/root';
import { logSignals } from '@app/utils';

@component({
  selector: 'app-quizzes-home',
  styleUrl: './quizzes-home.component.scss',
  templateUrl: './quizzes-home.component.html',
})
@logSignals()
export class QuizzesHomeComponent {
  private readonly quizService = inject(QuizService);

  public readonly quizzes = this.quizService.quizzes;

  public selectQuiz(quiz: Quiz): void {
    this.quizService.openQuiz(quiz.id);
  }
}

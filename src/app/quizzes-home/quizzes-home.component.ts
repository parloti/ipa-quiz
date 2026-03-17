import type { Quiz } from '@app/models';

import { Component, inject } from '@angular/core';
import { QuizService } from '@app/root';

@Component({
  selector: 'app-quizzes-home',
  styleUrl: './quizzes-home.component.scss',
  templateUrl: './quizzes-home.component.html',
})
export class QuizzesHomeComponent {
  private readonly quizService = inject(QuizService);

  public readonly quizzes = this.quizService.quizzes;

  public selectQuiz(quiz: Quiz): void {
    this.quizService.openQuiz(quiz.id);
  }
}

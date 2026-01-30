import type { Routes } from '@angular/router';

import { LoginComponent } from './auth/login/login.component';
import { QuizHomeComponent } from './quiz-home/quiz-home.component';
import { QuizComponent } from './quiz/quiz.component';
import { QuizzesHomeComponent } from './quizzes-home/quizzes-home.component';

export const routes: Routes = [
  {
    component: QuizzesHomeComponent,
    path: '',
    pathMatch: 'full',
  },
  {
    component: LoginComponent,
    path: 'login',
  },
  {
    component: QuizComponent,
    path: 'quiz/:id',
  },
  {
    component: QuizHomeComponent,
    path: 'quiz-home/:id',
  },
];

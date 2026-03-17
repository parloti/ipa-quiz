import type { Routes } from '@angular/router';

import { LoginComponent } from './auth';
import { QuizComponent } from './quiz';
import { QuizHomeComponent } from './quiz-home';
import { QuizzesHomeComponent } from './quizzes-home';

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

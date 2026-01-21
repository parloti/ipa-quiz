import { createAction, props } from '@ngrx/store';
import { Quiz, QuizId } from '../models/quiz';
import { Session, SessionId } from '../models/session';
import { State } from '../models/state';
import { VowelId } from '../models/vowel';

export const actions = {
  /* Create a new quiz */
  addQuiz: createAction(
    '[Quiz] Add Quiz',
    props<{
      /** The quiz to add */
      quiz: Quiz;
    }>(),
  ),
  /* Add a new session to a quiz */
  addSession: createAction(
    '[Quiz] Add Session',
    props<{
      /** The session to add */
      session: Session;
    }>(),
  ),
  previousQuestion: createAction('[Quiz] Previous Question'),
  nextQuestion: createAction('[Quiz] Next Question'),
  answerCurrent: createAction(
    '[Quiz] Answer Current',
    props<{ date: string }>(),
  ),
  openQuiz: createAction('[Quiz] Open Quiz', props<{ quizId: QuizId }>()),
  createQuizSession: createAction(
    '[Quiz] Create Session',
    props<{ quiz: Quiz }>(),
  ),
  goToNewSession: createAction('[Quiz] Go To New Session'),
  goBack: createAction('[Quiz] Go back'),
  openSession: createAction(
    '[Quiz] Open Session',
    props<{ quizId: QuizId; sessionId: SessionId }>(),
  ),
  selectAnswer: createAction(
    '[Quiz] Select Answer',
    props<{ selectedAnswer: VowelId }>(),
  ),
  updateQuestionSoundIndex: createAction(
    '[Quiz] Update Question Sound Played',
    props<{ soundIndex: number }>(),
  ),
  updateOptionSoundIndex: createAction(
    '[Quiz] Update Option Sound Played',
    props<{ optionId: VowelId; soundIndex: number }>(),
  ),
  restoreState: createAction(
    '[App] Restore State',
    props<{ restoring: State }>(),
  ),
  practiceOpened: createAction(
    '[Quiz] Practice Opened',
    props<{ quizId: QuizId }>(),
  ),
};

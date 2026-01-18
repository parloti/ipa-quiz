import { createReducer, on } from '@ngrx/store';
import { immerOn } from 'ngrx-immer/store';
import { defaultQuizzes } from '../default-quizzes';
import { IQuizID } from '../models/iquiz';
import { IState } from '../models/istate';
import { actions } from './actions';
import { APP_ROUTER_NAVIGATION } from './app-router-actions';
import { updateState } from './update.state';

const initialState: IState = Object.freeze<IState>({
  quizzes: { ...defaultQuizzes },
  currentQuizId: void 0,
  version: 1,
});

export const reducer = createReducer(
  initialState,
  on(actions.addQuiz, (state, { quiz }) =>
    updateState(state, { quizzes: { ...state.quizzes, [quiz.id]: quiz } }),
  ),
  immerOn(actions.addSession, (state, { session }) => {
    const quiz = state.quizzes[session.quizId];
    quiz.sessions[session.id] = session;
    return state;
  }),
  on(actions.openQuiz, (state, { quizId }) =>
    updateState(state, { currentQuizId: quizId }),
  ),
  immerOn(actions.openSession, (state, { quizId, sessionId }) => {
    const quiz = state.quizzes[quizId];
    if (quiz) {
      quiz.currentSessionId = sessionId;
    }
    return state;
  }),
  immerOn(actions.selectAnswer, (state, { selectedAnswer }) => {
    const id = state.currentQuizId;
    if (!id) {
      return state;
    }
    const quiz = state.quizzes[id];
    const sessionId = quiz?.currentSessionId;
    if (!sessionId) {
      return state;
    }
    const session = quiz.sessions[sessionId];
    const index = session?.currentQuestionIndex;
    const questions = session?.questions;
    if (index !== void 0 && questions[index] !== void 0) {
      questions[index].selectedAnswer = selectedAnswer;
    }
    return state;
  }),
  immerOn(actions.updateQuestionSoundIndex, (state, { soundIndex }) => {
    const id = state.currentQuizId;
    if (!id) {
      return state;
    }
    const quiz = state.quizzes[id];
    const sessionId = quiz?.currentSessionId;
    if (!sessionId) {
      return state;
    }
    const session = quiz.sessions[sessionId];
    const index = session?.currentQuestionIndex;
    const questions = session?.questions;
    if (index !== void 0 && questions[index] !== void 0) {
      questions[index].vowel.soundIndex = soundIndex;
    }
    return state;
  }),
  immerOn(actions.updateOptionSoundIndex, (state, { optionId, soundIndex }) => {
    const id = state.currentQuizId;
    if (!id) {
      return state;
    }
    const quiz = state.quizzes[id];
    const sessionId = quiz?.currentSessionId;
    if (!sessionId) {
      return state;
    }
    const session = quiz.sessions?.[sessionId];
    const index = session?.currentQuestionIndex;
    const questions = session?.questions;
    if (index !== void 0 && questions[index] !== void 0) {
      questions[index].options[optionId].soundIndex = soundIndex;
    }
    return state;
  }),
  on(actions.restoreState, (state, { restoring }) =>
    updateState(state, restoring),
  ),
  immerOn(actions.answerCurrent, (state, { date }) => {
    const id = state.currentQuizId;
    if (!id) {
      return state;
    }
    const quiz = state.quizzes[id];
    const sessionId = quiz?.currentSessionId;
    if (!sessionId) {
      return state;
    }
    const session = quiz.sessions?.[sessionId];
    const index = session?.currentQuestionIndex;
    const questions = session?.questions;
    if (index !== void 0 && questions[index] !== void 0) {
      questions[index].answered = true;
      questions[index].answeredDate = date;
    }
    return state;
  }),
  immerOn(actions.nextQuestion, state => {
    const id = state.currentQuizId;
    if (!id) {
      return state;
    }
    const quiz = state.quizzes[id];
    const sessionId = quiz?.currentSessionId;
    if (!sessionId) {
      return state;
    }
    const session = quiz.sessions[sessionId];
    const questionsLen = session ? Object.keys(session.questions).length : 0;
    if (session && session.currentQuestionIndex < questionsLen - 1) {
      session.currentQuestionIndex++;
    }
    return state;
  }),
  immerOn(actions.previousQuestion, state => {
    const id = state.currentQuizId;
    if (!id) {
      return state;
    }
    const quiz = state.quizzes[id];
    const sessionId = quiz?.currentSessionId;
    if (!sessionId) {
      return state;
    }
    const session = quiz.sessions?.[sessionId];
    if (session && session.currentQuestionIndex > 0) {
      session.currentQuestionIndex--;
    }
    return state;
  }),
  on(APP_ROUTER_NAVIGATION, (state, { payload }) => {
    const {
      routerState: { url },
    } = payload;
    const id = url?.match(/quiz-\d+/)?.at(0) as IQuizID | undefined;
    return updateState(state, {
      currentQuizId: id ?? state.currentQuizId,
    });
  }),
);

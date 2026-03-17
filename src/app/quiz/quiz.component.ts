import type { Option, VowelEntity, VowelId, VowelModel } from '@app/models';

import { Component, computed, inject } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  lucideAlertTriangle,
  lucideCirclePlay,
  lucideSkipForward,
} from '@ng-icons/lucide';

import { QuizService } from '../services';
import { transcriptions } from '../transcriptions';
import { quizImports } from './quiz.imports';

interface ExamplesByLanguage {
  cc: string;
  code: string;
  examples: TranscriptionEntry['examples'];
  title: string;
}

type TranscriptionEntry = TranscriptionRepo[number];

type TranscriptionRepo = (typeof transcriptions)[keyof typeof transcriptions];

const shuffleComparator = (): number => Math.random() - 0.5;

const formatExampleEntry = (
  entry: TranscriptionEntry['examples'][number],
): string => `${entry.word} ${entry.transcription}`;

const formatExampleTitle = (examples: TranscriptionEntry['examples']): string =>
  examples.map(example => formatExampleEntry(example)).join('\n');

const buildExamplesByLanguage = (
  code: string,
  repo: TranscriptionRepo,
  symbol: string | undefined,
): ExamplesByLanguage | undefined => {
  if (symbol === void 0) {
    return void 0;
  }

  const entryCandidate = repo.find(entryItem => entryItem.symbol === symbol);
  if (entryCandidate === void 0) {
    return void 0;
  }

  const examples = entryCandidate.examples.toSorted(shuffleComparator);
  if (examples.length === 0) {
    return void 0;
  }

  const countryCode = code.split('-').pop() ?? code;
  return {
    cc: countryCode.toLowerCase(),
    code,
    examples,
    title: formatExampleTitle(examples),
  };
};

const buildExamplesByLangs = (
  symbol: string | undefined,
): ExamplesByLanguage[] => {
  if (symbol === void 0) {
    return [];
  }

  const entries: ExamplesByLanguage[] = [];
  for (const [code, repo] of Object.entries(transcriptions)) {
    const entry = buildExamplesByLanguage(code, repo, symbol);
    if (entry !== void 0) {
      entries.push(entry);
    }
  }

  return entries;
};

@Component({
  imports: quizImports,
  selector: 'app-quiz',
  styleUrl: './quiz.component.scss',
  templateUrl: './quiz.component.html',
  viewProviders: [
    provideIcons({ lucideAlertTriangle, lucideCirclePlay, lucideSkipForward }),
  ],
})
export class QuizComponent {
  protected readonly answered$ = computed(this.computeAnswered.bind(this));

  protected readonly examplesByLangs$ = computed(
    this.computeExamplesByLangs.bind(this),
  );

  protected readonly finished$ = computed(this.computeFinished.bind(this));

  private readonly quizService = inject(QuizService);

  protected readonly index$ = this.quizService.currentQuestionIndex;

  protected readonly openedQuiz$ = this.quizService.openedQuiz;

  protected readonly question$ = this.quizService.question;

  protected readonly questionsLength$ = this.quizService.questionsLength;

  protected readonly selectedAnswer$ = this.quizService.selectedAnswer;

  protected nextOptionSound(option: Option): void {
    this.quizService.nextOptionSound(option);
  }

  protected nextQuestionSound(vowel: VowelEntity | VowelModel): void {
    this.quizService.nextQuestionSound(vowel);
  }

  protected onNewSession(): void {
    this.quizService.goToNewSession();
  }

  protected onNext(): void {
    this.quizService.next();
  }

  protected onPrevious(): void {
    this.quizService.previousQuestion();
  }

  protected onVerify(): void {
    this.quizService.answerCurrent();
  }

  protected selectAnswer(selectedAnswer: VowelId): void {
    this.quizService.selectAnswer(selectedAnswer);
  }

  private computeAnswered(): boolean {
    return this.quizService.answered() ?? false;
  }

  private computeExamplesByLangs(): ExamplesByLanguage[] {
    const symbol = this.quizService.question()?.vowel.letter;

    return buildExamplesByLangs(symbol);
  }

  private computeFinished(): boolean {
    return this.quizService.finished() ?? false;
  }
}

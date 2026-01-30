# Copilot Instructions for ipa-quiz

## Project Overview

IPA Quiz is an Angular 21 PWA for learning International Phonetic Alphabet (IPA) vowel symbols. It uses NgRx for state management, Vitest for testing, and Firebase for cloud sync/auth.

**Key Domain Concepts:**

- **Vowels**: IPA phonetic symbols with articulatory properties (constriction, placement, shape) - defined in `src/app/vowels.ts`
- **Quizzes**: Named collections of vowels to practice - see `src/app/models/quiz.ts`
- **Sessions**: Individual practice runs with questions and scoring - see `src/app/models/session.ts`
- **Questions**: Single quiz items with correct answer and options - see `src/app/models/question.ts`

### Routes

Routes are defined in `src/app/app.routes.ts`:

- `/` - Quiz list (QuizzesHomeComponent)
- `/quiz/:id` - Active quiz practice
- `/quiz-home/:id` - Quiz home/statistics
- `/login` - Firebase authentication

## Developer Workflow

### Essential Commands

```bash
npm run validate        # Full CI check: lint + typecheck + test + build
npm test                # Run Vitest tests (coverage enabled)
npm run tdd             # Watch mode for test-driven development
npm run lint:fix        # Auto-fix all linting issues
npm run generate:sound-manifests  # Regenerate audio manifests
```

### Running Specific Tests

```bash
npm test -- --include="**/quiz.service.spec.ts"
npm test -- --include="**/state/**/*.spec.ts"
```

## Services vs Facades

- **Facades** (`*Facade`): Thin wrappers around NgRx store - expose selectors as observables and dispatch actions
- **Services** (`*Service`): Orchestration layer - may use multiple facades, handle side effects, business logic
- Example: `QuizService` uses `Store` directly for complex cross-cutting operations; prefer facades for simple state access

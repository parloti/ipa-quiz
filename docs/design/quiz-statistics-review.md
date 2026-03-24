As a learner, I want to review my quiz performance before starting another round so I can understand where I am improving and where I still struggle.

The quiz-home page currently combines cumulative totals, session history, moving averages, and chart-based feedback into a single review screen.


### Acceptance Criteria

1. When I open a quiz-home page, I can see total statistics for correct answers, wrong answers, current streak, and longest streak.
1. I can review prior session statistics in a dedicated Sessions section.
1. If the most recent session is unfinished, the session list marks it as Incomplete.
1. When enough completed sessions exist, the session list marks moving-average checkpoints for 10, 25, 50, and 100 sessions.
1. I can see a chart that summarizes heatmap and confusion information for the quiz content.
1. I can see a Moving Averages section that shows percentage-based trends.
1. I can start another practice run directly from the same page.

Current implementation constraints:

1. Statistics are reviewed from the quiz-home page only; there is no separate analytics dashboard.
1. Moving averages are displayed for the configured checkpoints already present in the page logic.
1. This story documents the review surface, not the internal statistics calculation details.


### Resources:

* Mockups: None in repo;
* Testing URL: `/quiz-home/:id`;
* Staging URL: Not specified in repo;


### Notes

Supporting implementation evidence:

* `src/app/quiz-home/quiz-home.component.html`
* `src/app/quiz-home/quiz-home.component.ts`
* `src/app/chart/chart.component.ts`
* `src/app/models/istatistics.ts`
* `src/app/models/imoving-average.ts`
* `e2e/support.ts`
# LearnSphere MongoDB Schema Documentation

- **Existing Core Models:** `User`, `Course`, `Enrollment`, `LessonProgress` (extended with `watchedIntervals`, `lastWatchedAt`, `version`), `Note`, `QuizAttempt`, `ProjectSubmission`, `Certificate`, `Transaction`, `Notification`, `Review`, `Activity`, `Discussion`, `Inquiry`, `LiveSession`, `Message`.
- **New Feature Models:**
  - `AIModels.js`: `AIConversation`, `AIMessage`
  - `PlaygroundModels.js`: `SavedProgram`, `CodeExecution`
  - `LectureSummary.js`: `LectureSummary` (unique index on `lessonId + transcriptVersion + language + summaryType`)
  - `SQLModels.js`: `SavedSQLQuery`, `SQLSubmission`
  - `ChallengeModels.js`: `CodingChallenge`, `CodingSubmission`, `DailyChallenge`
  - `FlashcardModels.js`: `FlashcardDeck`, `Flashcard`, `FlashcardReview`
  - `RoadmapModels.js`: `UserRoadmap` (embedded `milestones`)
  - `ActivityModels.js`: `LearningActivityEvent` (unique `idempotencyKey`), `DailyLearningActivity` (unique `user + dateKey`)

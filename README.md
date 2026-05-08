# ExamFlow AI

> Smart AI-based examination & evaluation system for colleges and educational institutions.

---

## Architecture

```
examflow/
├── client/src/
│   ├── pages/              LAYER 1 — Route screens (zero business logic)
│   │   ├── auth/           Login, Register
│   │   ├── student/        Dashboard, Exams, ExamTaking, Results, ResultCard, Analytics
│   │   ├── teacher/        Dashboard, Exams, CreateExam, EditExam, Review, Analytics
│   │   └── admin/          Dashboard
│   ├── layouts/            AuthLayout, DashboardLayout (shell only)
│   ├── components/
│   │   ├── ui/             Button, Input, Card, Badge, Modal, Select, Textarea, Toggle
│   │   │                   ConfirmDialog, MiniBarChart, SparkLine, DonutChart
│   │   ├── forms/          ExamBuilderForm, MCQQuestionEditor, SubjectiveQuestionEditor
│   │   └── shared/         RoleSelector, ExamCard, StatsBar, EmptyState, PageHeader
│   │                       ExamTimer, QuestionNav, MCQQuestion, SubjectiveQuestion
│   │                       AIScoreBadge, SubjectiveReviewCard
│   ├── hooks/
│   │   ├── feature/        LAYER 2 — useAuth, useExam, useSubmission, useAIEval,
│   │   │                             useReview, useAnalytics
│   │   └── ui/             useForm, useExamTimer, useAutoSave
│   ├── store/              auth.store.js, examSession.store.js (Zustand + persist)
│   ├── validators/         auth.validator.js, exam.validator.js (Zod)
│   ├── services/           LAYER 3 — auth, exam, submission, ai, review, analytics
│   ├── api/                axios.js (interceptors), queryKeys.js
│   └── router/             AppRouter.jsx, Guards.jsx
│
└── server/src/
    ├── routes/             auth, exam, submission, ai, review, analytics, user
    ├── controllers/        auth, exam, submission, ai (thin req/res layer)
    ├── services/           auth, exam, submission, ai, review, analytics, user
    ├── models/             User, Exam, Submission
    ├── middleware/         auth, validate, errorHandler
    ├── validators/         auth, exam, submission (express-validator)
    └── utils/              jwt, grading, ai (Anthropic API wrapper)
```

### Golden Rules
- No layer skipping — components → hooks → services → API
- Services never import components
- Controllers never call models directly
- Models have no business logic

---

## Getting Started

```bash
# 1. Install
cd server && npm install
cd ../client && npm install

# 2. Configure
cd server && cp .env.example .env
# Set MONGO_URI, JWT_SECRET, ANTHROPIC_API_KEY

# 3. Run
# Terminal 1
cd server && npm run dev      # http://localhost:5001

# Terminal 2
cd client && npm run dev      # http://localhost:5173
```

---

## Complete Feature Map

| Phase | Feature                        | Status      |
|-------|-------------------------------|-------------|
| 1     | Auth + roles + dashboards      | ✅ Complete |
| 2     | Exam creation panel (MCQ+Subj) | ✅ Complete |
| 3     | Student exam interface + timer | ✅ Complete |
| 4     | MCQ auto-grading               | ✅ Complete |
| 5     | AI subjective evaluator        | ✅ Complete |
| 6     | Teacher review dashboard       | ✅ Complete |
| 7     | Result cards + report view     | ✅ Complete |
| 8     | Analytics dashboards           | ✅ Complete |

---

## Tech Stack

| Layer      | Technology                                  |
|------------|---------------------------------------------|
| Frontend   | React 18, React Router 6, Tailwind CSS      |
| State      | Zustand (persist), TanStack React Query 5   |
| Validation | Zod (client), express-validator (server)    |
| Backend    | Node.js 18, Express 4, Mongoose 8           |
| Database   | MongoDB                                     |
| Auth       | JWT (7d expiry)                             |
| AI         | Anthropic Claude API (claude-sonnet-4)      |

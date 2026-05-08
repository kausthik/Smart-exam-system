import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from './Guards';

// Auth
import { LoginPage }    from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';

// Student
import { StudentDashboard }    from '@/pages/student/StudentDashboard';
import { StudentExamsPage }    from '@/pages/student/StudentExamsPage';
import { StudentResultsPage }  from '@/pages/student/StudentResultsPage';
import { ResultCardPage }      from '@/pages/student/ResultCardPage';
import { ExamTakingPage }      from '@/pages/student/ExamTakingPage';
import { StudentAnalyticsPage} from '@/pages/student/StudentAnalyticsPage';

// Teacher
import { TeacherDashboard }     from '@/pages/teacher/TeacherDashboard';
import { TeacherExamsPage }     from '@/pages/teacher/TeacherExamsPage';
import { CreateExamPage }       from '@/pages/teacher/CreateExamPage';
import { EditExamPage }         from '@/pages/teacher/EditExamPage';
import { TeacherReviewPage }    from '@/pages/teacher/TeacherReviewPage';
import { ExamSubmissionsPage }  from '@/pages/teacher/ExamSubmissionsPage';
import { SubmissionReviewPage } from '@/pages/teacher/SubmissionReviewPage';
import { TeacherAnalyticsPage } from '@/pages/teacher/TeacherAnalyticsPage';

// Admin
import { AdminDashboard } from '@/pages/admin/AdminDashboard';

// Layouts
import { AuthLayout }      from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* ── Auth ── */}
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
        </Route>

        {/* ── Student ── */}
        <Route element={<ProtectedRoute roles={['student']} />}>
          {/* Fullscreen — no sidebar */}
          <Route path="/student/exam" element={<ExamTakingPage />} />
          <Route element={<DashboardLayout />}>
            <Route path="/student"                   element={<StudentDashboard />} />
            <Route path="/student/exams"             element={<StudentExamsPage />} />
            <Route path="/student/results"           element={<StudentResultsPage />} />
            <Route path="/student/results/:submissionId" element={<ResultCardPage />} />
            <Route path="/student/analytics"         element={<StudentAnalyticsPage />} />
          </Route>
        </Route>

        {/* ── Teacher ── */}
        <Route element={<ProtectedRoute roles={['teacher']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/teacher"                                element={<TeacherDashboard />} />
            <Route path="/teacher/exams"                          element={<TeacherExamsPage />} />
            <Route path="/teacher/exams/new"                      element={<CreateExamPage />} />
            <Route path="/teacher/exams/:id/edit"                 element={<EditExamPage />} />
            <Route path="/teacher/review"                         element={<TeacherReviewPage />} />
            <Route path="/teacher/review/:examId"                 element={<ExamSubmissionsPage />} />
            <Route path="/teacher/review/submission/:submissionId" element={<SubmissionReviewPage />} />
            <Route path="/teacher/analytics"                      element={<TeacherAnalyticsPage />} />
          </Route>
        </Route>

        {/* ── Admin ── */}
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/admin"       element={<AdminDashboard />} />
            <Route path="/admin/users" element={<div className="p-6 text-[var(--text-2)] text-sm">User management — coming soon</div>} />
            <Route path="/admin/exams" element={<div className="p-6 text-[var(--text-2)] text-sm">All exams — coming soon</div>} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

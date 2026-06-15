import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { useUIStore } from '@/store/ui';
import Toast from '@/components/Toast';
import Login from '@/pages/Login';

import StudentHome from '@/pages/student/HomePage';
import StudentChapters from '@/pages/student/ChaptersPage';
import StudentPractice from '@/pages/student/PracticePage';
import StudentWrongBook from '@/pages/student/WrongBookPage';
import StudentExam from '@/pages/student/ExamPage';
import StudentExamResult from '@/pages/student/ExamResultPage';
import StudentProfile from '@/pages/student/ProfilePage';

import CoachHome from '@/pages/coach/HomePage';
import CoachStudents from '@/pages/coach/StudentsPage';
import CoachStudentDetail from '@/pages/coach/StudentDetailPage';
import CoachQuestions from '@/pages/coach/QuestionsPage';
import CoachQuestionForm from '@/pages/coach/QuestionForm';

function RequireAuth({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: Array<'student' | 'coach'> }) {
  const { isLoggedIn, user, checkAuth } = useAuthStore();
  const location = useLocation();
  const { setLoading } = useUIStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user && !allowedRoles.includes(user.role)) {
    if (user.role === 'student') {
      return <Navigate to="/student/home" replace />;
    }
    if (user.role === 'coach') {
      return <Navigate to="/coach/home" replace />;
    }
  }

  return <>{children}</>;
}

function RedirectIfAuthenticated() {
  const { isLoggedIn, user, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoggedIn && user) {
    if (user.role === 'student') {
      return <Navigate to="/student/home" replace />;
    }
    if (user.role === 'coach') {
      return <Navigate to="/coach/home" replace />;
    }
  }

  return <Login />;
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<RedirectIfAuthenticated />} />

          <Route
            path="/student/home"
            element={
              <RequireAuth allowedRoles={['student']}>
                <StudentHome />
              </RequireAuth>
            }
          />
          <Route
            path="/student/chapters"
            element={
              <RequireAuth allowedRoles={['student']}>
                <StudentChapters />
              </RequireAuth>
            }
          />
          <Route
            path="/student/practice"
            element={
              <RequireAuth allowedRoles={['student']}>
                <StudentPractice />
              </RequireAuth>
            }
          />
          <Route
            path="/student/wrong"
            element={
              <RequireAuth allowedRoles={['student']}>
                <StudentWrongBook />
              </RequireAuth>
            }
          />
          <Route
            path="/student/exam"
            element={
              <RequireAuth allowedRoles={['student']}>
                <StudentExam />
              </RequireAuth>
            }
          />
          <Route
            path="/student/exam/result"
            element={
              <RequireAuth allowedRoles={['student']}>
                <StudentExamResult />
              </RequireAuth>
            }
          />
          <Route
            path="/student/profile"
            element={
              <RequireAuth allowedRoles={['student']}>
                <StudentProfile />
              </RequireAuth>
            }
          />

          <Route
            path="/coach/home"
            element={
              <RequireAuth allowedRoles={['coach']}>
                <CoachHome />
              </RequireAuth>
            }
          />
          <Route
            path="/coach/students"
            element={
              <RequireAuth allowedRoles={['coach']}>
                <CoachStudents />
              </RequireAuth>
            }
          />
          <Route
            path="/coach/students/:id"
            element={
              <RequireAuth allowedRoles={['coach']}>
                <CoachStudentDetail />
              </RequireAuth>
            }
          />
          <Route
            path="/coach/questions"
            element={
              <RequireAuth allowedRoles={['coach']}>
                <CoachQuestions />
              </RequireAuth>
            }
          />
          <Route
            path="/coach/questions/new"
            element={
              <RequireAuth allowedRoles={['coach']}>
                <CoachQuestionForm />
              </RequireAuth>
            }
          />
          <Route
            path="/coach/questions/:id/edit"
            element={
              <RequireAuth allowedRoles={['coach']}>
                <CoachQuestionForm />
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toast />
      </div>
    </Router>
  );
}

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './styles/teacher.css'

// Student Pages
import { LandingPage } from './pages/LandingPage'
import { LoginEntryPage } from './pages/LoginEntryPage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { VerifyEmailPage } from './pages/VerifyEmailPage'
import { DashboardPage } from './pages/DashboardPage'
import { ProblemsPage } from './pages/ProblemsPage'
import { ProblemDetailPage } from './pages/ProblemDetailPage'
import { SubmissionsPage } from './pages/SubmissionsPage'
import { ContestsPage } from './pages/ContestsPage'
import { ContestDetailPage } from './pages/ContestDetailPage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { StudentProtectedRoute } from './components/StudentProtectedRoute'

// Teacher Pages
import { TeacherSignup } from './pages/teacher/TeacherSignup'
import { TeacherLogin } from './pages/teacher/TeacherLogin'
import { TeacherDashboard } from './pages/teacher/TeacherDashboard'
import { TeacherStudents } from './pages/teacher/TeacherStudents'
import { TeacherProblems } from './pages/teacher/TeacherProblems'
import { CreateProblem } from './pages/teacher/CreateProblem'
import { TeacherTestCases } from './pages/teacher/TeacherTestCases'
import { TeacherContests } from './pages/teacher/TeacherContests'
import { CreateContest } from './pages/teacher/CreateContest'
import { TeacherSubmissions } from './pages/teacher/TeacherSubmissions'
import { TeacherAnalytics } from './pages/teacher/TeacherAnalytics'
import { TeacherProfile } from './pages/teacher/TeacherProfile'
import { TeacherSettings } from './pages/teacher/TeacherSettings'
import { TeacherProtectedRoute } from './components/teacher/TeacherProtectedRoute'
import { AuthProvider } from './context/AuthContext'

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
        {/* Public & Student Auth Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login-portal" element={<LoginEntryPage />} />
        <Route path="/portal" element={<LoginEntryPage />} />
        <Route path="/auth" element={<LoginEntryPage />} />
        <Route path="/login-entry" element={<LoginEntryPage />} />
        <Route path="/login/select" element={<LoginEntryPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Core Student Application Routes */}
        <Route
          path="/dashboard"
          element={<StudentProtectedRoute><DashboardPage /></StudentProtectedRoute>}
        />
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/:id" element={<ProblemDetailPage />} />
        <Route path="/submissions" element={<SubmissionsPage />} />
        <Route path="/contests" element={<ContestsPage />} />
        <Route path="/contests/:id" element={<ContestDetailPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />

        {/* Teacher Authentication Routes (Public) */}
        <Route path="/teacher/signup" element={<TeacherSignup />} />
        <Route path="/teacher/login" element={<TeacherLogin />} />

        {/* Teacher Panel Management Routes (Protected) */}
        <Route
          path="/teacher/dashboard"
          element={<TeacherProtectedRoute><TeacherDashboard /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/students"
          element={<TeacherProtectedRoute><TeacherStudents /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/problems"
          element={<TeacherProtectedRoute><TeacherProblems /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/problems/create"
          element={<TeacherProtectedRoute><CreateProblem /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/test-cases"
          element={<TeacherProtectedRoute><TeacherTestCases /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/contests"
          element={<TeacherProtectedRoute><TeacherContests /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/contests/create"
          element={<TeacherProtectedRoute><CreateContest /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/submissions"
          element={<TeacherProtectedRoute><TeacherSubmissions /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/analytics"
          element={<TeacherProtectedRoute><TeacherAnalytics /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/profile"
          element={<TeacherProtectedRoute><TeacherProfile /></TeacherProtectedRoute>}
        />
        <Route
          path="/teacher/settings"
          element={<TeacherProtectedRoute><TeacherSettings /></TeacherProtectedRoute>}
        />
      </Routes>
      </AuthProvider>
    </Router>
  )
}

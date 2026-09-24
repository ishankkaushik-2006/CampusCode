import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './styles/teacher.css'

// Student Pages
import { LandingPage } from './pages/LandingPage'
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

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public & Student Auth Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Core Student Application Routes */}
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/:id" element={<ProblemDetailPage />} />
        <Route path="/submissions" element={<SubmissionsPage />} />
        <Route path="/contests" element={<ContestsPage />} />
        <Route path="/contests/:id" element={<ContestDetailPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />

        {/* Teacher Authentication Routes */}
        <Route path="/teacher/signup" element={<TeacherSignup />} />
        <Route path="/teacher/login" element={<TeacherLogin />} />

        {/* Teacher Panel Management Routes */}
        <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
        <Route path="/teacher/students" element={<TeacherStudents />} />
        <Route path="/teacher/problems" element={<TeacherProblems />} />
        <Route path="/teacher/problems/create" element={<CreateProblem />} />
        <Route path="/teacher/test-cases" element={<TeacherTestCases />} />
        <Route path="/teacher/contests" element={<TeacherContests />} />
        <Route path="/teacher/contests/create" element={<CreateContest />} />
        <Route path="/teacher/submissions" element={<TeacherSubmissions />} />
        <Route path="/teacher/analytics" element={<TeacherAnalytics />} />
        <Route path="/teacher/profile" element={<TeacherProfile />} />
        <Route path="/teacher/settings" element={<TeacherSettings />} />
      </Routes>
    </Router>
  )
}

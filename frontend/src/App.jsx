import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Sidebar from './components/Sidebar'
import NotificationPanel from './components/NotificationPanel'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/AdminDashboard'
import Students from './pages/admin/Students'
import Companies from './pages/admin/Companies'
import Shortlist from './pages/admin/Shortlist'
import Applications from './pages/admin/Applications'
import Analytics from './pages/admin/Analytics'
import StudentDashboard from './pages/student/StudentDashboard'
import Profile from './pages/student/Profile'
import MyApplications from './pages/student/MyApplications'
import Navbar from './components/Navbar'

const Layout = ({ children }) => (
  <div className="flex min-h-screen bg-gray-50">
    <Sidebar />
    <div className="flex-1 flex flex-col">
      <Navbar />
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  </div>
)

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" />} />

          {/* Admin routes */}
          <Route path="/admin" element={<ProtectedRoute role="admin"><Layout><AdminDashboard /></Layout></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute role="admin"><Layout><Students /></Layout></ProtectedRoute>} />
          <Route path="/admin/companies" element={<ProtectedRoute role="admin"><Layout><Companies /></Layout></ProtectedRoute>} />
          <Route path="/admin/shortlist" element={<ProtectedRoute role="admin"><Layout><Shortlist /></Layout></ProtectedRoute>} />
          <Route path="/admin/applications" element={<ProtectedRoute role="admin"><Layout><Applications /></Layout></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute role="admin"><Layout><Analytics /></Layout></ProtectedRoute>} />

          {/* Student routes */}
          <Route path="/student" element={<ProtectedRoute role="student"><Layout><StudentDashboard /></Layout></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute role="student"><Layout><Profile /></Layout></ProtectedRoute>} />
          <Route path="/student/applications" element={<ProtectedRoute role="student"><Layout><MyApplications /></Layout></ProtectedRoute>} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
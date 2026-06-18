import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from '../pages/Home'
import Login from '../pages/Login'
import Register from '../pages/Register'
import VerifyRegisterOtp from '../pages/VerifyRegisterOtp'
import VerifyLoginOtp from '../pages/VerifyLoginOtp'
import Dashboard from '../pages/Dashboard'
import InterviewSessions from '../pages/InterviewSessions'
import PracticeInterview from '../pages/PracticeInterview'
import CompletedSessions from '../pages/CompletedSessions'
import NotFound from '../pages/NotFound'
import ProtectedRoute from './ProtectedRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-register-otp" element={<VerifyRegisterOtp />} />
      <Route path="/verify-login-otp" element={<VerifyLoginOtp />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sessions"
        element={
          <ProtectedRoute>
            <InterviewSessions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sessions/completed"
        element={
          <ProtectedRoute>
            <CompletedSessions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/practice/:id"
        element={
          <ProtectedRoute>
            <PracticeInterview />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

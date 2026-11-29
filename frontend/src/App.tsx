import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './layouts/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { SyllabusPage } from './pages/SyllabusPage';
import { ExamIntelligencePage } from './pages/ExamIntelligencePage';
import { AssessmentPage } from './pages/AssessmentPage';
import { GapReportPage } from './pages/GapReportPage';
import { RevisionPlannerPage } from './pages/RevisionPlannerPage';
import { TutorPage } from './pages/TutorPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { KnowledgeDNAPage } from './pages/KnowledgeDNAPage';
import { RAGInspectorPage } from './pages/RAGInspectorPage';
import { SettingsPage } from './pages/SettingsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0B1120]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/landing" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Application Routes */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/materials" element={<MaterialsPage />} />
            <Route path="/syllabus" element={<SyllabusPage />} />
            <Route path="/exams" element={<ExamIntelligencePage />} />
            <Route path="/assessment" element={<AssessmentPage />} />
            <Route path="/gaps" element={<GapReportPage />} />
            <Route path="/revision" element={<RevisionPlannerPage />} />
            <Route path="/tutor" element={<TutorPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/dna" element={<KnowledgeDNAPage />} />
            <Route path="/rag-inspector" element={<RAGInspectorPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

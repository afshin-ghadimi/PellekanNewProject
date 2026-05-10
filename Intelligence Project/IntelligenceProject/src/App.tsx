import { useState } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import ExamPage from "./pages/ExamPage";
import ExamReportPage from "./pages/ExamReportPage";
import IntelligenceNotebookPage from "./pages/IntelligenceNotebookPage";
import SubjectQuestionListPage from "./pages/SubjectQuestionListPage";
import TopicAssessmentPage from "./pages/TopicAssessmentPage";
import ExamHistoryPage from "./pages/ExamHistoryPage";
import { isTokenExpired } from "./utils/token";

type RequireAuthProps = {
  isLoggedIn: boolean;
};

function RequireAuth({ isLoggedIn }: RequireAuthProps) {
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      return false;
    }
    return !isTokenExpired(token);
  });

  return (
    <Routes>
      <Route path="/" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
      <Route
        path="/login"
        element={
          isLoggedIn ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage onLogin={() => setIsLoggedIn(true)} />
          )
        }
      />
      <Route
        path="/register"
        element={
          isLoggedIn ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <RegisterPage onLogin={() => setIsLoggedIn(true)} />
          )
        }
      />

      <Route element={<RequireAuth isLoggedIn={isLoggedIn} />}>
        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />
        <Route
          path="/exam"
          element={<ExamPage />}
        />
        <Route
          path="/exam-report"
          element={<ExamReportPage />}
        />
        <Route
          path="/intelligence-notebook"
          element={<IntelligenceNotebookPage />}
        />
        <Route
          path="/intelligence-notebook/questions"
          element={<SubjectQuestionListPage />}
        />
        <Route
          path="/topic-assessment"
          element={<TopicAssessmentPage />}
        />
        <Route
          path="/weekly-exams-history"
          element={<ExamHistoryPage mode="weekly" />}
        />
        <Route
          path="/monthly-exams-history"
          element={<ExamHistoryPage mode="monthly" />}
        />
        <Route
          path="/profile"
          element={<ProfilePage onLogout={() => setIsLoggedIn(false)} />}
        />
      </Route>

      <Route path="*" element={<Navigate to={isLoggedIn ? "/dashboard" : "/"} replace />} />
    </Routes>
  );
}

export default App;

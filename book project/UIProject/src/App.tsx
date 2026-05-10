import { useMemo, useState } from "react";
import { Box, Button, CssBaseline, Typography } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Navigate, Route, Routes, Outlet, Link } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HomePage from "./pages/HomePage";
import ExamPage from "./pages/ExamPage";
import ExamReportPage from "./pages/ExamReportPage";
import ExamListPage from "./pages/ExamListPage";
import VideoPage from "./pages/VideoPage";
import VideoWatchPage from "./pages/VideoWatchPage";
import BookPage from "./pages/BookPage";
import SelectedPage from "./pages/SelectedPage";
import ProfilePage from "./pages/ProfilePage";
import SubjectBoardPage from "./pages/SubjectBoardPage";
import LandingPage from "./pages/LandingPage";
import PersonalNotebookPage from "./pages/PersonalNotebookPage";
import PersonalAnswerSheetPage from "./pages/PersonalAnswerSheetPage";
import DashboardLayout from "./layouts/DashboardLayout";
import BookSummaryPage from "./pages/BookSummaryPage";
import ArticleManagementPage from "./pages/ArticleManagementPage";
import CategoryManagementPage from "./pages/CategoryManagementPage";
import TagManagementPage from "./pages/TagManagementPage";
import ArticleListPage from "./pages/ArticleListPage";
import ArticleDetailPage from "./pages/ArticleDetailPage";
import { isTokenExpired } from "./utils/token";
import "./App.css";

type RequireAuthProps = {
  isLoggedIn: boolean;
};

function RequireAuth({ isLoggedIn }: RequireAuthProps) {
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function PublicArticleLayout() {
  return (
    <Box className="public-article-layout" dir="rtl">
      <Box className="public-article-header">
        <Typography className="public-article-brand" component={Link} to="/">
          <span className="public-article-brand-logo">پلکان</span>
          <span className="public-article-brand-title">نوروزی</span>
        </Typography>
        <Box className="public-article-auth-actions">
          <Button
            component={Link}
            to="/register"
            className="public-article-register-btn"
          >
            ثبت نام
          </Button>
          <Button
            component={Link}
            to="/login"
            className="public-article-login-btn"
          >
            ورود
          </Button>
        </Box>
      </Box>
      <Box className="public-article-content">
        <Outlet />
      </Box>
    </Box>
  );
}

function ArticleRouteLayout({ isLoggedIn }: RequireAuthProps) {
  if (!isLoggedIn) {
    return <PublicArticleLayout />;
  }

  return <DashboardLayout />;
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        return false;
      }
      return !isTokenExpired(token);
    },
  );

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: "dark",
          primary: { main: "#FFFFFF" },
          secondary: { main: "#E5C7FF" },
          background: { default: "#2D0B4A" },
          text: { primary: "#FFFFFF", secondary: "rgba(255,255,255,0.72)" },
        },
        typography: {
          fontFamily: '"Vazirmatn", "Space Grotesk", "Segoe UI", sans-serif',
        },
        shape: { borderRadius: 22 },
      }),
    [],
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route
          path="/"
          element={isLoggedIn ? <Navigate to="/home" replace /> : <LandingPage />}
        />
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/home" replace />
            ) : (
              <LoginPage onLogin={() => setIsLoggedIn(true)} />
            )
          }
        />
        <Route
          path="/register"
          element={
            isLoggedIn ? (
              <Navigate to="/home" replace />
            ) : (
              <RegisterPage onLogin={() => setIsLoggedIn(true)} />
            )
          }
        />
        <Route element={<ArticleRouteLayout isLoggedIn={isLoggedIn} />}>
          <Route path="articles" element={<ArticleListPage />} />
          <Route path="article/:articleId" element={<ArticleDetailPage />} />
        </Route>
        <Route element={<RequireAuth isLoggedIn={isLoggedIn} />}>
          <Route element={<DashboardLayout />}>
            <Route path="home" element={<HomePage />} />
            <Route path="exam-list" element={<ExamListPage />} />
            <Route path="exam" element={<ExamPage />} />
            <Route path="exam-report" element={<ExamReportPage />} />
            <Route path="book" element={<BookPage />} />
            <Route path="selected" element={<SelectedPage />} />
            <Route path="book-summary" element={<BookSummaryPage />} />
            <Route path="article-management" element={<ArticleManagementPage />} />
            <Route path="article-categories" element={<CategoryManagementPage />} />
            <Route path="article-tags" element={<TagManagementPage />} />
            <Route path="subject/:subjectId" element={<SubjectBoardPage />} />
            <Route path="video" element={<VideoPage />} />
            <Route path="video/:videoId" element={<VideoWatchPage />} />
            <Route path="personal-notebook" element={<PersonalNotebookPage />} />
            <Route path="personalNotebook" element={<PersonalNotebookPage />} />
            <Route path="PersonalNotebook" element={<PersonalNotebookPage />} />
            <Route path="PersonalNotebookPage" element={<PersonalNotebookPage />} />
            <Route path="personal-answer-sheet" element={<PersonalAnswerSheetPage />} />
            <Route path="profile" element={<ProfilePage onLogout={() => setIsLoggedIn(false)} />} />
          </Route>
        </Route>
        <Route
          path="*"
          element={
            <Navigate to={isLoggedIn ? "/home" : "/"} replace />
          }
        />
      </Routes>
    </ThemeProvider>
  );
}

export default App;

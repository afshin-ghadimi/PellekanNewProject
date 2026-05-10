import { type KeyboardEvent, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { useNavigate } from "react-router-dom";
import {
  getPersonalReportCourseList,
  type GetPersonalReportCourseListItem,
} from "../api/exam";
import { safeMessage } from "../utils/message";
import "../styles/dashboard.css";
import "../styles/intelligence-notebook.css";

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const toFaText = (value: string) =>
  value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const resolveNumber = (
  item: GetPersonalReportCourseListItem,
  camel: keyof GetPersonalReportCourseListItem,
  pascal: keyof GetPersonalReportCourseListItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveString = (
  item: GetPersonalReportCourseListItem,
  camel: keyof GetPersonalReportCourseListItem,
  pascal: keyof GetPersonalReportCourseListItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : "";
};

function IntelligenceNotebookPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<GetPersonalReportCourseListItem[]>([]);

  const openAnswerSheet = (
    courseId: number,
    subjectId: number,
    subjectTitle: string,
    type: number,
    count: number,
  ) => {
    if (courseId <= 0 || subjectId <= 0 || type <= 0 || count <= 0) {
      return;
    }

    const params = new URLSearchParams({
      courseId: String(courseId),
      subjectId: String(subjectId),
      type: String(type),
      title: subjectTitle,
    });

    navigate(
      `/intelligence-notebook/questions?${params.toString()}`,
    );
  };

  const loadData = async () => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
    if (!Number.isFinite(gradeId) || gradeId <= 0) {
      setError(null);
      setItems([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const payload = await getPersonalReportCourseList(gradeId);
      const status = payload?.status ?? payload?.Status ?? 200;
      if (status >= 400) {
        setError(
          safeMessage(
            payload?.message ?? payload?.Message,
            "دریافت اطلاعات با خطا مواجه شد.",
          ),
        );
        setItems([]);
        return;
      }

      setItems(payload?.data ?? payload?.Data ?? []);
    } catch (err) {
      console.error("خطا در دریافت گنجینه هوش", err);
      setError("ارتباط با سرور برقرار نشد.");
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const total = useMemo<{
    correct: number;
    wrong: number;
    noAnswer: number;
  }>(
    () =>
      items.reduce<{
        correct: number;
        wrong: number;
        noAnswer: number;
      }>(
        (acc, item) => ({
          correct: acc.correct + resolveNumber(item, "correct", "Correct"),
          wrong: acc.wrong + resolveNumber(item, "wrong", "Wrong"),
          noAnswer: acc.noAnswer + resolveNumber(item, "noAnswer", "NoAnswer"),
        }),
        { correct: 0, wrong: 0, noAnswer: 0 },
      ),
    [items],
  );

  return (
    <main className="intelligence-notebook-page" dir="rtl">
      <Box className="personal-notebook-root">
        <header className="dashboard-topbar">
          <button
            type="button"
            className="dashboard-brand-link"
            onClick={() => navigate("/dashboard")}
          >
            <HomeRoundedIcon fontSize="small" />
            <span>هوش روزانه</span>
          </button>
          <div className="dashboard-top-actions">
            <button
              type="button"
              className="dashboard-notebook-btn"
              onClick={() => navigate("/intelligence-notebook")}
            >
              <MenuBookRoundedIcon fontSize="small" />
              گنجینه هوش
            </button>
            <button
              type="button"
              className="dashboard-notebook-btn"
              onClick={() => navigate("/topic-assessment")}
            >
              ارزیابی مبحثی
            </button>
            <button
              type="button"
              className="dashboard-profile-btn"
              aria-label="پروفایل"
              title="پروفایل"
              onClick={() => navigate("/profile")}
            >
              <PersonRoundedIcon fontSize="small" />
            </button>
          </div>
        </header>

        <Paper className="personal-notebook-header" elevation={0}>
          <Box className="personal-notebook-title-row">
            <Button
              className="personal-notebook-back"
              startIcon={<ArrowForwardRoundedIcon />}
              onClick={() => navigate(-1)}
            >
              بازگشت
            </Button>
            <Typography className="personal-notebook-title">گنجینه هوش</Typography>
          </Box>
          <Typography className="personal-notebook-subtitle">
            گزارش مهارت‌های هوش بر اساس غلط‌ها و سوال‌های بدون پاسخ
          </Typography>
        </Paper>

        {isLoading ? (
          <Box className="personal-notebook-loading">
            <CircularProgress size={32} />
            <Typography>در حال دریافت اطلاعات...</Typography>
          </Box>
        ) : null}

        {!isLoading && error ? (
          <Paper className="personal-notebook-error" elevation={0}>
            <Typography>{error}</Typography>
            <Button onClick={() => void loadData()}>تلاش مجدد</Button>
          </Paper>
        ) : null}

        {!isLoading && !error ? (
          <>
            {items.length > 0 ? (
              <Paper className="personal-notebook-total" elevation={0}>
                <Stack
                  direction="row"
                  spacing={1.2}
                  className="personal-notebook-total-grid"
                >
                  <Box className="personal-notebook-total-item">
                    <Typography className="value">
                      {toFaDigits(total.correct)}
                    </Typography>
                    <Typography className="label">درست</Typography>
                  </Box>
                  <Box className="personal-notebook-total-item">
                    <Typography className="value">
                      {toFaDigits(total.wrong)}
                    </Typography>
                    <Typography className="label">غلط</Typography>
                  </Box>
                  <Box className="personal-notebook-total-item">
                    <Typography className="value">
                      {toFaDigits(total.noAnswer)}
                    </Typography>
                    <Typography className="label">نزده</Typography>
                  </Box>
                </Stack>
              </Paper>
            ) : null}

            <Stack spacing={1.2} className="personal-notebook-list">
              {items.length === 0 ? (
                <Paper className="personal-notebook-empty" elevation={0}>
                  <Box className="personal-notebook-empty-illustration" aria-hidden="true">
                    <Box className="personal-notebook-empty-book">
                      <span className="personal-notebook-empty-book-line" />
                      <span className="personal-notebook-empty-book-line" />
                      <span className="personal-notebook-empty-book-line" />
                    </Box>
                    <Box className="personal-notebook-empty-pencil" />
                  </Box>
                  <Typography className="personal-notebook-empty-title">
                    گنجینه هوش هنوز خالی است
                  </Typography>
                  <Typography className="personal-notebook-empty-text">
                    با پاسخ به آزمون‌های هوش، سوال‌های نیازمند مرور اینجا جمع می‌شوند.
                  </Typography>
                </Paper>
              ) : (
                items.map((item, index) => {
                  const courseId = resolveNumber(item, "courseId", "CourseId");
                  const subjectId = resolveNumber(item, "subjectId", "SubjectId");
                  const subjectTitle =
                    resolveString(item, "subjectTitle", "SubjectTitle") ||
                    resolveString(item, "courseTitle", "CourseTitle") ||
                    `مهارت ${index + 1}`;
                  const subjectTitleText = toFaText(subjectTitle);
                  const correct = resolveNumber(item, "correct", "Correct");
                  const wrong = resolveNumber(item, "wrong", "Wrong");
                  const noAnswer = resolveNumber(item, "noAnswer", "NoAnswer");
                  const handleStatKeyDown = (
                    event: KeyboardEvent<HTMLElement>,
                    statType: number,
                    count: number,
                  ) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openAnswerSheet(
                        courseId,
                        subjectId,
                        subjectTitle,
                        statType,
                        count,
                      );
                    }
                  };

                  return (
                    <Paper
                      key={`${courseId}-${index}`}
                      className="personal-notebook-card"
                      elevation={0}
                    >
                      <Typography className="course-title">
                        {subjectTitleText}
                      </Typography>
                      <Box className="course-stats">
                        <Typography
                          className={`course-stat-action${correct <= 0 ? " is-disabled" : ""}`}
                          role="button"
                          tabIndex={correct > 0 ? 0 : -1}
                          aria-disabled={correct <= 0}
                          onClick={() =>
                            openAnswerSheet(courseId, subjectId, subjectTitle, 1, correct)
                          }
                          onKeyDown={(event) => handleStatKeyDown(event, 1, correct)}
                        >
                          درست: <strong>{toFaDigits(correct)}</strong>
                        </Typography>
                        <Typography
                          className={`course-stat-action${wrong <= 0 ? " is-disabled" : ""}`}
                          role="button"
                          tabIndex={wrong > 0 ? 0 : -1}
                          aria-disabled={wrong <= 0}
                          onClick={() =>
                            openAnswerSheet(courseId, subjectId, subjectTitle, 2, wrong)
                          }
                          onKeyDown={(event) => handleStatKeyDown(event, 2, wrong)}
                        >
                          غلط: <strong>{toFaDigits(wrong)}</strong>
                        </Typography>
                        <Typography
                          className={`course-stat-action${noAnswer <= 0 ? " is-disabled" : ""}`}
                          role="button"
                          tabIndex={noAnswer > 0 ? 0 : -1}
                          aria-disabled={noAnswer <= 0}
                          onClick={() =>
                            openAnswerSheet(courseId, subjectId, subjectTitle, 3, noAnswer)
                          }
                          onKeyDown={(event) => handleStatKeyDown(event, 3, noAnswer)}
                        >
                          نزده: <strong>{toFaDigits(noAnswer)}</strong>
                        </Typography>
                      </Box>
                    </Paper>
                  );
                })
              )}
            </Stack>
          </>
        ) : null}
      </Box>
    </main>
  );
}

export default IntelligenceNotebookPage;

import { useEffect, useState } from "react";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  getMonthlyExamsHistory,
  getWeeklyExamsHistory,
  type BoardExamListItem,
} from "../api/board";
import "../styles/dashboard.css";
import "../styles/exam-history.css";

type HistoryExam = {
  day: string;
  date: string;
  examId: number;
  title: string;
  questionCount: number;
  correctCount: number;
  wrongCount: number;
  noAnswerCount: number;
  level: number | null;
  rank: number | null;
  isParticipated: boolean;
};

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const readGradeId = () => {
  const gradeIdRaw = localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
  const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
  return Number.isFinite(gradeId) && gradeId > 0 ? gradeId : null;
};

const resolveNumber = (
  item: BoardExamListItem,
  camel: keyof BoardExamListItem,
  pascal: keyof BoardExamListItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveNullableNumber = (
  item: BoardExamListItem,
  camel: keyof BoardExamListItem,
  pascal: keyof BoardExamListItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : null;
};

const resolveString = (
  item: BoardExamListItem,
  camel: keyof BoardExamListItem,
  pascal: keyof BoardExamListItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : "";
};

const resolveBoolean = (
  item: BoardExamListItem,
  camel: keyof BoardExamListItem,
  pascal: keyof BoardExamListItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "boolean" ? value : Boolean(value);
};

type ExamHistoryPageProps = {
  mode: "weekly" | "monthly";
};

function ExamHistoryPage({ mode }: ExamHistoryPageProps) {
  const navigate = useNavigate();
  const [items, setItems] = useState<HistoryExam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMonthly = mode === "monthly";
  const historyTitle = isMonthly
    ? "تاریخچه آزمون‌های ماهانه"
    : "تاریخچه آزمون‌های هفتگی";
  const historyDescription = isMonthly
    ? "نتیجه، رتبه و وضعیت شرکت در آزمون‌های ماهانه"
    : "نتیجه، رتبه و وضعیت شرکت در آزمون‌های هفتگی";
  const fallbackExamTitle = isMonthly ? "آزمون ماهانه" : "آزمون هفتگی";
  const errorMessage = isMonthly
    ? "دریافت تاریخچه آزمون‌های ماهانه با خطا مواجه شد."
    : "دریافت تاریخچه آزمون‌های هفتگی با خطا مواجه شد.";

  const loadHistory = async () => {
    const gradeId = readGradeId();
    if (!gradeId) {
      setItems([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload = isMonthly
        ? await getMonthlyExamsHistory(gradeId)
        : await getWeeklyExamsHistory(gradeId);
      const data = payload.data ?? payload.Data ?? [];
      const mapped = data.map((item) => ({
        day: resolveString(item, "jWeekDay", "JWeekDay"),
        date: resolveString(item, "jalaliDate", "JalaliDate"),
        examId: resolveNumber(item, "examId", "ExamId"),
        title: resolveString(item, "examTitle", "ExamTitle") || fallbackExamTitle,
        questionCount: resolveNumber(item, "questionCount", "QuestionCount"),
        correctCount: resolveNumber(item, "correctCount", "CorrectCount"),
        wrongCount: resolveNumber(item, "wrongCount", "WrongCount"),
        noAnswerCount: resolveNumber(item, "noAnswerCount", "NoAnswerCount"),
        level: resolveNullableNumber(item, "level", "Level"),
        rank: resolveNullableNumber(item, "rank", "Rank"),
        isParticipated: resolveBoolean(item, "isParticipated", "IsParticipated"),
      }));

      setItems(mapped);
    } catch (incomingError) {
      console.error(errorMessage, incomingError);
      setError(errorMessage);
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadHistory();
  }, [mode]);

  const openExam = (item: HistoryExam) => {
    localStorage.setItem("selected_pellekan_exam_id", String(item.examId));
    localStorage.setItem(
      "selected_intelligence_exam",
      JSON.stringify({
        examId: item.examId,
        title: item.title,
        focus: item.title,
        questionCount: item.questionCount,
      }),
    );

    navigate(item.isParticipated ? "/exam-report" : "/exam");
  };

  return (
    <main className="exam-history-page" dir="rtl">
      <section className="exam-history-shell">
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

        <header className="exam-history-header">
          <Button
            className="exam-history-back"
            startIcon={<ArrowForwardRoundedIcon />}
            onClick={() => navigate(-1)}
          >
            بازگشت
          </Button>
          <div>
            <h1>{historyTitle}</h1>
            <p>{historyDescription}</p>
          </div>
        </header>

        <section className="exam-history-list">
          {isLoading ? <p className="exam-history-status">در حال دریافت تاریخچه...</p> : null}
          {!isLoading && error ? (
            <p className="exam-history-status is-error">{error}</p>
          ) : null}
          {!isLoading && !error && items.length === 0 ? (
            <p className="exam-history-status">تاریخچه‌ای برای نمایش وجود ندارد.</p>
          ) : null}

          {!isLoading && !error
            ? items.map((item) => (
                <article className="exam-history-card" key={item.examId}>
                  <div className="exam-history-main">
                    <span className="exam-history-date">
                      {item.day ? `${item.day}، ` : ""}
                      {toFaDigits(item.date)}
                    </span>
                    <h2>{item.title}</h2>
                    <p>{toFaDigits(item.questionCount)} سوال</p>
                  </div>

                  <div className="exam-history-stats">
                    <span>درست: <strong>{toFaDigits(item.correctCount)}</strong></span>
                    <span>غلط: <strong>{toFaDigits(item.wrongCount)}</strong></span>
                    <span>نزده: <strong>{toFaDigits(item.noAnswerCount)}</strong></span>
                    <span>رتبه: <strong>{item.rank ? toFaDigits(item.rank) : "-"}</strong></span>
                  </div>

                  <button
                    type="button"
                    className="start-exam-btn exam-history-action"
                    onClick={() => openExam(item)}
                  >
                    {item.isParticipated ? "مشاهده کارنامه" : "شروع آزمون"}
                  </button>
                </article>
              ))
            : null}
        </section>
      </section>
    </main>
  );
}

export default ExamHistoryPage;

import { useEffect, useMemo, useState } from "react";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  getSubjectReport,
  type SubjectReportItem,
} from "../api/board";
import "../styles/dashboard.css";
import "../styles/topic-assessment.css";

type TopicAssessmentItem = {
  title: string;
  correct: number;
  wrong: number;
  noAnswer: number;
  width: number;
};

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const resolveNumber = (
  item: SubjectReportItem,
  camel: keyof SubjectReportItem,
  pascal: keyof SubjectReportItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveString = (
  item: SubjectReportItem,
  camel: keyof SubjectReportItem,
  pascal: keyof SubjectReportItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : "";
};

const readGradeId = () => {
  const gradeIdRaw = localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
  const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
  return Number.isFinite(gradeId) && gradeId > 0 ? gradeId : null;
};

function TopicAssessmentPage() {
  const navigate = useNavigate();
  const gradeId = useMemo(readGradeId, []);
  const [topics, setTopics] = useState<TopicAssessmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gradeId) {
      setIsLoading(false);
      setTopics([]);
      return;
    }

    const loadSubjectReport = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const payload = await getSubjectReport(gradeId);
        const items = payload.data ?? payload.Data ?? [];
        const mapped = items.map((item, index) => {
          const correct = resolveNumber(item, "correctCount", "CorrectCount");
          const wrong = resolveNumber(item, "wrongCount", "WrongCount");
          const noAnswer = resolveNumber(item, "noAnswerCount", "NoAnswerCount");
          const total = correct + wrong + noAnswer;
          const subjectTitle = resolveString(item, "subjectTitle", "SubjectTitle");
          const courseTitle = resolveString(item, "courseTitle", "CourseTitle");

          return {
            title: subjectTitle || courseTitle || `مبحث ${index + 1}`,
            correct,
            wrong,
            noAnswer,
            width: Math.max(12, Math.min(100, total * 4)),
          };
        });

        setTopics(mapped);
      } catch (incomingError) {
        console.error("خطا در دریافت گزارش مبحثی", incomingError);
        setError("دریافت گزارش مبحثی با خطا مواجه شد.");
        setTopics([]);
      } finally {
        setIsLoading(false);
      }
    };

    void loadSubjectReport();
  }, [gradeId]);

  const totals = topics.reduce(
    (acc, topic) => ({
      correct: acc.correct + topic.correct,
      wrong: acc.wrong + topic.wrong,
      noAnswer: acc.noAnswer + topic.noAnswer,
    }),
    { correct: 0, wrong: 0, noAnswer: 0 },
  );
  const totalAnswers = totals.correct + totals.wrong + totals.noAnswer;
  const accuracy =
    totals.correct + totals.wrong > 0
      ? Math.round((totals.correct / (totals.correct + totals.wrong)) * 100)
      : 0;

  return (
    <main className="topic-assessment-page" dir="rtl">
      <section className="topic-assessment-shell">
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

        <header className="topic-assessment-header">
          <Button
            className="topic-assessment-back"
            startIcon={<ArrowForwardRoundedIcon />}
            onClick={() => navigate(-1)}
          >
            بازگشت
          </Button>
          <div>
            <h1>ارزیابی مبحثی</h1>
            <p>نمای مقایسه‌ای وضعیت پاسخ‌ها در هر مبحث هوش</p>
          </div>
        </header>

        <section className="topic-assessment-summary" aria-label="خلاصه ارزیابی">
          <article>
            <span>کل پاسخ‌ها</span>
            <strong>{toFaDigits(totalAnswers)}</strong>
          </article>
          <article>
            <span>درست</span>
            <strong>{toFaDigits(totals.correct)}</strong>
          </article>
          <article>
            <span>غلط</span>
            <strong>{toFaDigits(totals.wrong)}</strong>
          </article>
          <article>
            <span>درصد دقت</span>
            <strong>{toFaDigits(accuracy)}٪</strong>
          </article>
        </section>

        <div className="topic-assessment-legend" aria-label="راهنمای رنگ‌ها">
          <span><i className="is-correct" /> درست</span>
          <span><i className="is-wrong" /> غلط</span>
          <span><i className="is-no-answer" /> نزده</span>
        </div>

        <section className="topic-assessment-list" aria-label="ارزیابی مبحثی">
          {isLoading ? (
            <p className="topic-assessment-status">در حال دریافت گزارش مبحثی...</p>
          ) : null}

          {!isLoading && error ? (
            <p className="topic-assessment-status is-error">{error}</p>
          ) : null}

          {!isLoading && !error && topics.length === 0 ? (
            <p className="topic-assessment-status">گزارشی برای نمایش وجود ندارد.</p>
          ) : null}

          {!isLoading && !error ? topics.map((topic) => {
            const total = topic.correct + topic.wrong + topic.noAnswer;
            const correctPercent = total > 0 ? (topic.correct / total) * 100 : 0;
            const wrongPercent = total > 0 ? (topic.wrong / total) * 100 : 0;
            const noAnswerPercent = Math.max(0, 100 - correctPercent - wrongPercent);

            return (
              <article className="topic-assessment-row" key={topic.title}>
                <div className="topic-assessment-row-head">
                  <h2>{topic.title}</h2>
                  <span>{toFaDigits(total)} پاسخ</span>
                </div>
                <div
                  className="topic-assessment-bar"
                  style={{ "--bar-width": `${topic.width}%` } as React.CSSProperties}
                >
                  <div
                    className="topic-assessment-segment is-correct"
                    style={{ flexBasis: `${correctPercent}%` }}
                  >
                    {topic.correct > 0 ? toFaDigits(topic.correct) : null}
                  </div>
                  <div
                    className="topic-assessment-segment is-wrong"
                    style={{ flexBasis: `${wrongPercent}%` }}
                  >
                    {topic.wrong > 0 ? toFaDigits(topic.wrong) : null}
                  </div>
                  <div
                    className="topic-assessment-segment is-no-answer"
                    style={{ flexBasis: `${noAnswerPercent}%` }}
                  >
                    {topic.noAnswer > 0 ? toFaDigits(topic.noAnswer) : null}
                  </div>
                </div>
              </article>
            );
          }) : null}
        </section>
      </section>
    </main>
  );
}

export default TopicAssessmentPage;

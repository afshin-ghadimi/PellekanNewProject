import { useEffect, useMemo, useState } from "react";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import ContentPasteSearchRoundedIcon from "@mui/icons-material/ContentPasteSearchRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import RemoveRedEyeRoundedIcon from "@mui/icons-material/RemoveRedEyeRounded";
import { useNavigate } from "react-router-dom";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getBoardExamList,
  getCorrectCount,
  getMonthlyExamsReport,
  getWeeklyExamsReport,
  type BoardExamListItem,
  type CorrectCountSummary,
  type ExamsReport,
} from "../api/board";
import bookSubjectIcon from "../assets/book.png";
import calcSubjectIcon from "../assets/calc.png";
import dailyBrainIcon from "../assets/daily-brain.png";
import fridayStarIcon from "../assets/friday-star.png";
import performanceCupIcon from "../assets/performance-cup.png";
import targetSubjectIcon from "../assets/sibl.png";
import spaceSubjectIcon from "../assets/space.png";
import weekCalendarIcon from "../assets/week-calendar.png";
import "../styles/dashboard.css";

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const formatJalaliDate = (value: string) => {
  const digits = String(value).replace(/\D/g, "");
  if (digits.length === 8) {
    return toFaDigits(`${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6, 8)}`);
  }

  return toFaDigits(value);
};

const getAttendedCountText = (count: number, examTitle: string) =>
  count > 0
    ? `${toFaDigits(count)} آزمون ${examTitle} شرکت کرده اید`
    : `هنوز در هیچ آزمون ${examTitle} شرکت نکرده اید`;

const dayThemes = [
  "violet",
  "pink",
  "orange",
  "cyan",
  "purple",
  "amber",
  "green",
] as const;

const getDailyTheme = (index: number, day: string) => {
  if (day === "جمعه") {
    return "orange";
  }

  return dayThemes[index % dayThemes.length];
};

const normalizeFaText = (value: string) =>
  value
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ");

const getFocusIcon = (focus: string, index: number) => {
  const normalizedFocus = normalizeFaText(focus);

  if (normalizedFocus.includes("سرعت") || normalizedFocus.includes("دقت")) {
    return <img src={targetSubjectIcon} alt="" />;
  }

  if (
    normalizedFocus.includes("ادبی") ||
    normalizedFocus.includes("زبانی") ||
    normalizedFocus.includes("کلامی")
  ) {
    return <img src={bookSubjectIcon} alt="" />;
  }

  if (
    normalizedFocus.includes("ریاضی") ||
    normalizedFocus.includes("منطقی") ||
    normalizedFocus.includes("عدد")
  ) {
    return <img src={calcSubjectIcon} alt="" />;
  }

  if (normalizedFocus.includes("تصویری") || normalizedFocus.includes("فضایی")) {
    return <img src={spaceSubjectIcon} alt="" />;
  }

  return <img src={index % 2 === 0 ? targetSubjectIcon : bookSubjectIcon} alt="" />;
};

type DashboardChartPoint = {
  label: string;
  value: number;
};

const createExamProgressChartData = (passedExams: number): DashboardChartPoint[] => {
  const normalized = Math.max(0, passedExams);
  return [
    { label: "شروع", value: 0 },
    { label: "گام ۱", value: Math.max(0, normalized - 2) },
    { label: "گام ۲", value: Math.max(0, normalized - 1) },
    { label: "اکنون", value: normalized },
  ];
};

const ExamProgressChart = ({
  data,
  color,
}: {
  data: DashboardChartPoint[];
  color: string;
}) => (
  <div className="weekly-line-chart dashboard-recharts-wrap">
    <ResponsiveContainer width="100%" height={92}>
      <LineChart data={data} margin={{ top: 12, right: 10, bottom: 8, left: 10 }}>
        <CartesianGrid vertical={false} stroke="#dbe6f3" strokeDasharray="3 5" />
        <XAxis dataKey="label" hide />
        <YAxis hide domain={[0, "dataMax + 2"]} />
        <Tooltip
          cursor={{ stroke: color, strokeWidth: 1 }}
          formatter={(value) => [`${toFaDigits(Number(value))} آزمون`, "تعداد"]}
          labelFormatter={(label) => String(label)}
          contentStyle={{
            direction: "rtl",
            borderRadius: 10,
            border: "1px solid #dbe6f3",
            boxShadow: "0 10px 24px rgba(15, 23, 42, 0.12)",
            fontFamily: "inherit",
            fontWeight: 800,
          }}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={4}
          dot={{ r: 3, strokeWidth: 2, fill: "#ffffff" }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

const ExamChartPlaceholder = ({ examTitle }: { examTitle: string }) => (
  <div className="weekly-line-chart dashboard-chart-placeholder">
    <svg
      className="dashboard-chart-placeholder-line"
      viewBox="0 0 240 72"
      aria-hidden="true"
      role="presentation"
    >
      <path
        className="dashboard-chart-placeholder-grid"
        d="M18 18H222M18 36H222M18 54H222"
      />
      <path
        className="dashboard-chart-placeholder-stroke"
        d="M18 50C42 46 52 36 74 38C97 40 100 22 124 24C148 26 153 48 176 42C196 37 204 28 222 25"
      />
    </svg>
    <p>نمودار {examTitle} بعد از شرکت در آزمون نمایش داده می‌شود</p>
  </div>
);

type DashboardExam = {
  day: string;
  date: string;
  examId: number;
  title: string;
  focus: string;
  difficultyEmoji: string;
  questionCount: number;
  correctCount: number;
  wrongCount: number;
  noAnswerCount: number;
  isParticipated: boolean;
};

const resolveNumber = (
  item: BoardExamListItem,
  camel: keyof BoardExamListItem,
  pascal: keyof BoardExamListItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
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

const resolveCorrectCountNumber = (
  item: CorrectCountSummary | null,
  camel: keyof CorrectCountSummary,
  pascal: keyof CorrectCountSummary,
) => {
  if (!item) {
    return 0;
  }

  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveReportNumber = (
  item: ExamsReport | null,
  camel: keyof ExamsReport,
  pascal: keyof ExamsReport,
) => {
  if (!item) {
    return 0;
  }

  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveReportString = (
  item: ExamsReport | null,
  camel: keyof ExamsReport,
  pascal: keyof ExamsReport,
) => {
  if (!item) {
    return "";
  }

  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : "";
};

const readGradeId = () => {
  const gradeIdRaw =
    localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
  const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
  return Number.isFinite(gradeId) && gradeId > 0 ? gradeId : null;
};

function DashboardPage() {
  const navigate = useNavigate();
  const fallbackDailyExams: DashboardExam[] = [
    {
      day: "شنبه",
      examId: 1,
      title: "آزمون روزانه ۱",
      focus: "هوش منطقی",
      difficultyEmoji: "😄",
      questionCount: 10,
    },
    {
      day: "یکشنبه",
      examId: 2,
      title: "آزمون روزانه ۲",
      focus: "هوش عددی",
      difficultyEmoji: "🙂",
      questionCount: 10,
    },
    {
      day: "دوشنبه",
      examId: 3,
      title: "آزمون روزانه ۳",
      focus: "هوش کلامی",
      difficultyEmoji: "🙂",
      questionCount: 10,
    },
    {
      day: "سه‌شنبه",
      examId: 4,
      title: "آزمون روزانه ۴",
      focus: "هوش تصویری و فضایی",
      difficultyEmoji: "😐",
      questionCount: 10,
    },
    {
      day: "چهارشنبه",
      examId: 5,
      title: "آزمون روزانه ۵",
      focus: "هوش تحلیلی",
      difficultyEmoji: "😕",
      questionCount: 10,
    },
    {
      day: "پنجشنبه",
      examId: 6,
      title: "آزمون روزانه ۶",
      focus: "سرعت و دقت",
      difficultyEmoji: "😟",
      questionCount: 20,
    },
    {
      day: "جمعه",
      examId: 7,
      title: "آزمون روزانه ۷",
      focus: "مرور و جمع‌بندی هفتگی",
      difficultyEmoji: "😣",
      questionCount: 60,
    },
  ].map((exam) => ({
    ...exam,
    date: "",
    correctCount: 0,
    wrongCount: 0,
    noAnswerCount: exam.questionCount,
    isParticipated: false,
  }));

  const [isExamsLoading, setIsExamsLoading] = useState(true);
  const [examsError, setExamsError] = useState<string | null>(null);
  const [apiDailyExams, setApiDailyExams] = useState<DashboardExam[]>([]);
  const [correctCountSummary, setCorrectCountSummary] =
    useState<CorrectCountSummary | null>(null);
  const [weeklyExamsReport, setWeeklyExamsReport] =
    useState<ExamsReport | null>(null);
  const [monthlyExamsReport, setMonthlyExamsReport] =
    useState<ExamsReport | null>(null);
  const gradeId = useMemo(readGradeId, []);

  useEffect(() => {
    if (!gradeId) {
      setIsExamsLoading(false);
      return;
    }

    const loadBoardExams = async () => {
      setIsExamsLoading(true);
      setExamsError(null);

      try {
        const payload = await getBoardExamList(gradeId);
        const items = payload.data ?? payload.Data ?? [];
        const mapped = items
          .map((item) => {
            const examId = resolveNumber(item, "examId", "ExamId");
            const questionCount = resolveNumber(
              item,
              "questionCount",
              "QuestionCount",
            );
            const description = resolveString(
              item,
              "description",
              "Description",
            );
            const title = resolveString(item, "examTitle", "ExamTitle");

            return {
              day: resolveString(item, "jWeekDay", "JWeekDay"),
              date: resolveString(item, "jalaliDate", "JalaliDate"),
              examId,
              title,
              focus: description || title || "آزمون هوش",
              difficultyEmoji: "🙂",
              questionCount,
              correctCount: resolveNumber(item, "correctCount", "CorrectCount"),
              wrongCount: resolveNumber(item, "wrongCount", "WrongCount"),
              noAnswerCount: resolveNumber(
                item,
                "noAnswerCount",
                "NoAnswerCount",
              ),
              isParticipated: resolveBoolean(
                item,
                "isParticipated",
                "IsParticipated",
              ),
            };
          })
          .filter((item) => item.examId > 0);

        setApiDailyExams(mapped);
      } catch (error) {
        console.error("خطا در دریافت لیست آزمون‌های داشبورد", error);
        setExamsError("دریافت لیست آزمون‌ها با خطا مواجه شد.");
        setApiDailyExams([]);
      } finally {
        setIsExamsLoading(false);
      }
    };

    void loadBoardExams();
  }, [gradeId]);

  useEffect(() => {
    if (!gradeId) {
      return;
    }

    const loadCorrectCount = async () => {
      try {
        const payload = await getCorrectCount(gradeId);
        setCorrectCountSummary(payload.data ?? payload.Data ?? null);
      } catch (error) {
        console.error("خطا در دریافت تعداد پاسخ‌های درست", error);
        setCorrectCountSummary(null);
      }
    };

    void loadCorrectCount();
  }, [gradeId]);

  useEffect(() => {
    if (!gradeId) {
      return;
    }

    const loadWeeklyExamsReport = async () => {
      try {
        const payload = await getWeeklyExamsReport(gradeId);
        setWeeklyExamsReport(payload.data ?? payload.Data ?? null);
      } catch (error) {
        console.error("خطا در دریافت گزارش آزمون هفتگی", error);
        setWeeklyExamsReport(null);
      }
    };

    void loadWeeklyExamsReport();
  }, [gradeId]);

  useEffect(() => {
    if (!gradeId) {
      return;
    }

    const loadMonthlyExamsReport = async () => {
      try {
        const payload = await getMonthlyExamsReport(gradeId);
        setMonthlyExamsReport(payload.data ?? payload.Data ?? null);
      } catch (error) {
        console.error("خطا در دریافت گزارش آزمون ماهانه", error);
        setMonthlyExamsReport(null);
      }
    };

    void loadMonthlyExamsReport();
  }, [gradeId]);

  const dailyExams = gradeId ? apiDailyExams : fallbackDailyExams;
  const lastWeekCorrectCount = resolveCorrectCountNumber(
    correctCountSummary,
    "lastWeekCorrectCount",
    "LastWeekCorrectCount",
  );
  const totalCorrectCount = resolveCorrectCountNumber(
    correctCountSummary,
    "totalCorrectCount",
    "TotalCorrectCount",
  );
  const activeDaysCount = resolveCorrectCountNumber(
    correctCountSummary,
    "activeDaysCount",
    "ActiveDaysCount",
  );
  const currentWeekCorrectCount = resolveCorrectCountNumber(
    correctCountSummary,
    "currentWeekCorrectCount",
    "CurrentWeekCorrectCount",
  );
  const weeklyNextExamDate = resolveReportString(
    weeklyExamsReport,
    "dateTitle",
    "DateTitle",
  );
  const weeklyPassedExams = resolveReportNumber(
    weeklyExamsReport,
    "passedExams",
    "PassedExams",
  );
  const weeklyChartData = useMemo(
    () => createExamProgressChartData(weeklyPassedExams),
    [weeklyPassedExams],
  );
  const monthlyNextExamDate = resolveReportString(
    monthlyExamsReport,
    "dateTitle",
    "DateTitle",
  );
  const monthlyPassedExams = resolveReportNumber(
    monthlyExamsReport,
    "passedExams",
    "PassedExams",
  );
  const monthlyChartData = useMemo(
    () => createExamProgressChartData(monthlyPassedExams),
    [monthlyPassedExams],
  );

  const handleStartExam = (exam: DashboardExam) => {
    localStorage.setItem("selected_pellekan_exam_id", String(exam.examId));
    localStorage.setItem(
      "selected_intelligence_exam",
      JSON.stringify({
        examId: exam.examId,
        title: exam.title,
        focus: exam.focus,
        questionCount: exam.questionCount,
      }),
    );
    navigate(exam.isParticipated ? "/exam-report" : "/exam");
  };

  return (
    <main className="dashboard-root" dir="rtl">
      <section className="dashboard-shell">
        <header className="dashboard-topbar">
          <div className="dashboard-title-lockup">
            <img
              className="dashboard-brain"
              src={dailyBrainIcon}
              alt=""
              aria-hidden="true"
            />
            <h2>هوش روزانه</h2>
          </div>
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
              <AssessmentRoundedIcon fontSize="small" />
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

        <section className="dashboard-grid">
          <div className="dashboard-main-column">
            <article className="dashboard-card dashboard-main-card">
              <section className="dashboard-week-hero">
                <div className="dashboard-week-title">
                  <span className="dashboard-student-name">
                    <PersonRoundedIcon />
                    رادین جعفری
                  </span>
                  <h1>برنامه هفته جاری</h1>
                  <p>
                    <strong>{toFaDigits(currentWeekCorrectCount)}</strong>
                    پاسخ صحیح در هفته جاری
                  </p>
                </div>
                <div className="dashboard-calendar-illustration" aria-hidden="true">
                  <img src={weekCalendarIcon} alt="" />
                </div>
                <div className="dashboard-student-prev-week">
                  <strong>{toFaDigits(lastWeekCorrectCount)}</strong>
                  <span>پاسخ صحیح در هفته قبل</span>
                  <CalendarMonthRoundedIcon />
                </div>
              </section>

              <ul className="daily-list">
                {isExamsLoading ? (
                  <li className="daily-row-message">
                    <span>در حال دریافت برنامه آزمون‌ها...</span>
                  </li>
                ) : null}

                {!isExamsLoading && examsError ? (
                  <li className="daily-row-message daily-row-error">
                    <span>{examsError}</span>
                  </li>
                ) : null}

                {!isExamsLoading && !examsError && dailyExams.length === 0 ? (
                  <li className="daily-row-message">
                    <span>آزمونی برای این هفته ثبت نشده است.</span>
                  </li>
                ) : null}

                {!isExamsLoading && !examsError
                  ? dailyExams.map((exam, index) => {
                      const theme = getDailyTheme(index, exam.day);
                      return (
                      <li
                        key={`${exam.examId}-${exam.day}`}
                        className={`daily-row-${theme}${
                          exam.day === "جمعه" ? " daily-row-friday" : ""
                        }`}
                      >
                        {exam.day === "جمعه" ? (
                          <img
                            className="daily-friday-star"
                            src={fridayStarIcon}
                            alt=""
                            aria-hidden="true"
                          />
                        ) : null}
                        <div className="daily-day">
                          <span>{exam.day || "آزمون"}</span>
                          {exam.date ? (
                            <small>{formatJalaliDate(exam.date)}</small>
                          ) : (
                            <small>{toFaDigits(`1405/02/${19 + index}`)}</small>
                          )}
                          <CalendarMonthRoundedIcon />
                        </div>
                        <div className="daily-main">
                          <span className="daily-subject-icon" aria-hidden="true">
                            {getFocusIcon(exam.focus, index)}
                          </span>
                          <strong>
                            <span className="daily-difficulty-emoji">
                              {exam.difficultyEmoji}
                            </span>{" "}
                            {exam.focus}
                          </strong>
                          <span>
                            {toFaDigits(exam.questionCount)} سوال
                            {exam.isParticipated
                              ? ` | درست: ${toFaDigits(exam.correctCount)} | غلط: ${toFaDigits(exam.wrongCount)}`
                              : ""}
                          </span>
                        </div>
                        <button
                          type="button"
                          className={`start-exam-btn ${
                            exam.isParticipated ? "is-report" : ""
                          }`}
                          onClick={() => handleStartExam(exam)}
                        >
                          {exam.isParticipated ? (
                            <RemoveRedEyeRoundedIcon />
                          ) : (
                            <PlayArrowRoundedIcon />
                          )}
                          {exam.isParticipated
                            ? "مشاهده کارنامه"
                            : "شروع آزمون"}
                        </button>
                      </li>
                    );
                    })
                  : null}
              </ul>
            </article>
          </div>

          <aside className="dashboard-side">
            <article className="dashboard-card dashboard-today-correct-box">
              <div className="dashboard-performance-main">
                <div className="dashboard-trophy" aria-hidden="true">
                  <img src={performanceCupIcon} alt="" />
                </div>
                <div className="dashboard-performance-summary">
                  <div className="dashboard-total-correct-head">
                    <span className="dashboard-side-icon">
                      <AssessmentRoundedIcon />
                    </span>
                    <span>عملکرد کلی</span>
                  </div>
                  <div className="dashboard-total-correct-body">
                    <strong className="dashboard-today-correct-value">
                      {toFaDigits(totalCorrectCount)}
                    </strong>
                    <span className="dashboard-total-correct-unit">پاسخ صحیح</span>
                  </div>
                </div>
              </div>
              <div className="dashboard-total-correct-meta">
                <span>{toFaDigits(activeDaysCount)}</span>
                <p>روز فعال از زمان ثبت نام</p>
              </div>
              <button
                type="button"
                className="start-exam-btn dashboard-history-btn"
              >
                <AccessTimeRoundedIcon />
                تاریخچه آزمون‌های روزانه
              </button>
            </article>

            <article className="dashboard-card dashboard-weekly-tests-box">
              <h3>
                <BarChartRoundedIcon />
                آزمون‌های هفتگی
              </h3>
              {weeklyPassedExams > 0 ? (
                <ExamProgressChart
                  data={weeklyChartData}
                  color="#3b82f6"
                />
              ) : (
                <ExamChartPlaceholder examTitle="هفتگی" />
              )}
              <p className="weekly-next-exam">
                <span>آزمون پیش رو :</span>{" "}
                {weeklyNextExamDate ? toFaDigits(weeklyNextExamDate) : "ثبت نشده"}
              </p>
              <p className="weekly-attended-count">
                {getAttendedCountText(weeklyPassedExams, "هفتگی")}
              </p>
              {weeklyPassedExams > 0 ? (
                <button
                  type="button"
                  className="start-exam-btn weekly-history-btn"
                  onClick={() => navigate("/weekly-exams-history")}
                >
                  <ContentPasteSearchRoundedIcon />
                  تاریخچه
                </button>
              ) : null}
            </article>

            <article className="dashboard-card dashboard-weekly-tests-box">
              <h3>
                <BarChartRoundedIcon />
                آزمون‌های ماهانه
              </h3>
              {monthlyPassedExams > 0 ? (
                <ExamProgressChart
                  data={monthlyChartData}
                  color="#10b981"
                />
              ) : (
                <ExamChartPlaceholder examTitle="ماهانه" />
              )}
              <p className="weekly-next-exam">
                <span>آزمون پیش رو :</span>{" "}
                {monthlyNextExamDate ? toFaDigits(monthlyNextExamDate) : "ثبت نشده"}
              </p>
              <p className="weekly-attended-count">
                {getAttendedCountText(monthlyPassedExams, "ماهانه")}
              </p>
              {monthlyPassedExams > 0 ? (
                <button
                  type="button"
                  className="start-exam-btn weekly-history-btn"
                  onClick={() => navigate("/monthly-exams-history")}
                >
                  <ContentPasteSearchRoundedIcon />
                  تاریخچه
                </button>
              ) : null}
            </article>

            <p className="dashboard-bottom-note">
              🎉 هر روز بهتر از دیروز، هر آزمون یک قدم به موفقیت نزدیک‌تر! 🎉
            </p>
          </aside>
        </section>
      </section>
      <nav className="dashboard-mobile-nav" aria-label="منوی موبایل">
        <button type="button" className="is-active" onClick={() => navigate("/dashboard")}>
          <HomeRoundedIcon />
          <span>خانه</span>
        </button>
        <button type="button" onClick={() => navigate("/intelligence-notebook")}>
          <MenuBookRoundedIcon />
          <span>گنجینه هوش</span>
        </button>
        <button type="button" onClick={() => navigate("/topic-assessment")}>
          <AssessmentRoundedIcon />
          <span>ارزیابی مبحثی</span>
        </button>
        <button type="button" onClick={() => navigate("/profile")}>
          <PersonRoundedIcon />
          <span>پروفایل</span>
        </button>
      </nav>
    </main>
  );
}

export default DashboardPage;

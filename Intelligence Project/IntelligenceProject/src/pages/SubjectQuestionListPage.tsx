import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  getSubjectQuestionList,
  type BoardQuestionItem,
} from "../api/board";
import { safeMessage } from "../utils/message";
import { decodeApiHtml, normalizeApiMathHtml, transformHtmlTextNodes } from "../utils/text";
import "../styles/dashboard.css";
import "../styles/subject-question-list.css";

const digitMap = "۰۱۲۳۴۵۶۷۸۹";

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => digitMap[Number(digit)]);

const toFaText = (value?: string | null) =>
  typeof value === "string"
    ? value.replace(/\d/g, (digit) => digitMap[Number(digit)])
    : "";

const resolveString = (
  item: BoardQuestionItem,
  camel: keyof BoardQuestionItem,
  pascal: keyof BoardQuestionItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : "";
};

const resolveNumber = (
  item: BoardQuestionItem,
  camel: keyof BoardQuestionItem,
  pascal: keyof BoardQuestionItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const readPositiveInt = (value: string | null) => {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const getTypeTitle = (type: number) => {
  if (type === 1) {
    return "درست";
  }
  if (type === 2) {
    return "غلط";
  }
  return "نزده";
};

const toQuestionHtml = (value: string) =>
  transformHtmlTextNodes(normalizeApiMathHtml(value), toFaText);

const toMediaHtml = (value: string) =>
  transformHtmlTextNodes(decodeApiHtml(value), toFaText);

function SubjectQuestionListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<BoardQuestionItem[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [transitionDirection, setTransitionDirection] = useState<"next" | "prev">("next");
  const mathContainerRef = useRef<HTMLDivElement | null>(null);

  const courseId = readPositiveInt(searchParams.get("courseId"));
  const subjectId = readPositiveInt(searchParams.get("subjectId"));
  const type = readPositiveInt(searchParams.get("type"));
  const title = toFaText(searchParams.get("title")) || "مبحث";
  const typeTitle = getTypeTitle(type);
  const activeQuestion = items[questionIndex];
  const progressPercent =
    items.length > 0 ? ((questionIndex + 1) / items.length) * 100 : 0;

  const gradeId = useMemo(() => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    return readPositiveInt(gradeIdRaw);
  }, []);

  const loadData = async () => {
    if (!gradeId || !courseId || !subjectId || !type) {
      setItems([]);
      setError("اطلاعات لازم برای دریافت سوال‌ها کامل نیست.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const payload = await getSubjectQuestionList({
        gradeId,
        courseId,
        subjectId,
        type,
        isReviewed: 0,
      });
      const status = payload.status ?? payload.Status ?? 200;
      if (status >= 400) {
        setError(
          safeMessage(
            payload.message ?? payload.Message,
            "دریافت سوال‌های مبحث با خطا مواجه شد.",
          ),
        );
        setItems([]);
        return;
      }

      setItems(payload.data ?? payload.Data ?? []);
      setQuestionIndex(0);
    } catch (err) {
      console.error("خطا در دریافت سوال‌های مبحث", err);
      setError("ارتباط با سرور برقرار نشد.");
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [courseId, gradeId, subjectId, type]);

  useEffect(() => {
    if (questionIndex >= items.length && items.length > 0) {
      setQuestionIndex(items.length - 1);
    }
  }, [items.length, questionIndex]);

  useEffect(() => {
    const mathContainer = mathContainerRef.current;
    const mathJax = window.MathJax;
    if (!mathContainer || !mathJax?.Hub?.Queue) {
      return;
    }
    mathJax.Hub.Queue(["Typeset", mathJax.Hub, mathContainer]);
  }, [questionIndex, items]);

  const goToQuestion = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= items.length) {
      return;
    }

    setTransitionDirection(nextIndex > questionIndex ? "next" : "prev");
    setQuestionIndex(nextIndex);
  };

  return (
    <main className="subject-question-list-page" dir="rtl">
      <Box className="subject-question-list-root">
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

        <Paper className="subject-question-list-header" elevation={0}>
          <Box className="subject-question-list-title-row">
            <Button
              className="subject-question-list-back"
              startIcon={<ArrowForwardRoundedIcon />}
              onClick={() => navigate(-1)}
            >
              بازگشت
            </Button>
            <Box>
              <Typography className="subject-question-list-title">
                {title}
              </Typography>
              <Typography className="subject-question-list-subtitle">
                سوال‌های {typeTitle} این مبحث
              </Typography>
            </Box>
          </Box>
          <Box className="subject-question-list-badge">
            {toFaDigits(items.length)} سوال
          </Box>
        </Paper>

        {isLoading ? (
          <Box className="subject-question-list-loading">
            <CircularProgress size={32} />
            <Typography>در حال دریافت سوال‌ها...</Typography>
          </Box>
        ) : null}

        {!isLoading && error ? (
          <Paper className="subject-question-list-error" elevation={0}>
            <Typography>{error}</Typography>
            <Button onClick={() => void loadData()}>تلاش مجدد</Button>
          </Paper>
        ) : null}

        {!isLoading && !error ? (
          <>
            {items.length === 0 ? (
              <Paper className="subject-question-list-empty" elevation={0}>
                <Typography className="subject-question-list-empty-title">
                  سوالی برای این وضعیت وجود ندارد
                </Typography>
                <Typography className="subject-question-list-empty-text">
                  بعد از ثبت پاسخ آزمون‌ها، سوال‌های مرتبط با این مبحث اینجا نمایش داده می‌شوند.
                </Typography>
              </Paper>
            ) : activeQuestion ? (
              (() => {
                const item = activeQuestion;
                const index = questionIndex;
                const questionId =
                  resolveNumber(item, "questionId", "QuestionId") ||
                  resolveNumber(item, "id", "Id") ||
                  index + 1;
                const questionBody = toQuestionHtml(
                  resolveString(item, "questionBody", "QuestionBody"),
                );
                const questionPic = toMediaHtml(
                  resolveString(item, "questionpic", "Questionpic"),
                );
                const answerBody = toQuestionHtml(
                  resolveString(item, "answerBody", "AnswerBody"),
                );
                const answerPic = toMediaHtml(
                  resolveString(item, "answerPic", "AnswerPic"),
                );
                const choices = [
                  resolveString(item, "choice1", "Choice1"),
                  resolveString(item, "choice2", "Choice2"),
                  resolveString(item, "choice3", "Choice3"),
                  resolveString(item, "choice4", "Choice4"),
                ]
                  .map(toQuestionHtml)
                  .filter(Boolean);

                return (
                  <>
                    <Paper className="subject-question-runner-card" elevation={0}>
                      <Box className="subject-question-progress-wrap">
                        <Box className="subject-question-progress-track">
                          <Box
                            className="subject-question-progress-fill"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </Box>
                        <Typography className="subject-question-progress-counter">
                          {toFaDigits(index + 1)} از {toFaDigits(items.length)}
                        </Typography>
                      </Box>

                      <Box
                        ref={mathContainerRef}
                        key={`${questionId}-${index}`}
                        className={`subject-question-transition subject-question-transition-${transitionDirection}`}
                      >
                        <Box className="subject-question-card-top">
                          <Typography className="subject-question-index">
                            سوال {toFaDigits(index + 1)}
                          </Typography>
                        </Box>

                        <Box className="subject-question-body-wrap">
                          {questionBody ? (
                            <Box
                              className="subject-question-body"
                              dangerouslySetInnerHTML={{ __html: questionBody }}
                            />
                          ) : null}

                          {questionPic ? (
                            <Box
                              className="subject-question-media"
                              dangerouslySetInnerHTML={{ __html: questionPic }}
                            />
                          ) : null}
                        </Box>

                        {choices.length > 0 ? (
                          <Box className="subject-question-choices">
                            {choices.map((choice, choiceIndex) => (
                              <Box
                                key={`${questionId}-choice-${choiceIndex}`}
                                className="subject-question-choice"
                              >
                                <span>{toFaDigits(choiceIndex + 1)}</span>
                                <div dangerouslySetInnerHTML={{ __html: choice }} />
                              </Box>
                            ))}
                          </Box>
                        ) : null}

                        <Box className="subject-question-answer">
                          <Typography className="subject-question-answer-title">
                            پاسخ تشریحی
                          </Typography>
                          {answerBody ? (
                            <Box
                              className="subject-question-answer-body"
                              dangerouslySetInnerHTML={{ __html: answerBody }}
                            />
                          ) : null}
                          {answerPic ? (
                            <Box
                              className="subject-question-media"
                              dangerouslySetInnerHTML={{ __html: answerPic }}
                            />
                          ) : null}
                          {!answerBody && !answerPic ? (
                            <Typography className="subject-question-answer-empty">
                              پاسخ تشریحی برای این سوال ثبت نشده است.
                            </Typography>
                          ) : null}
                        </Box>
                      </Box>
                    </Paper>

                    <Box className="subject-question-nav-buttons">
                      <Button
                        className="subject-question-nav-button"
                        disabled={questionIndex === 0}
                        onClick={() => goToQuestion(questionIndex - 1)}
                      >
                        قبلی
                      </Button>
                      <Button
                        className="subject-question-nav-button subject-question-nav-counter"
                        disabled
                      >
                        {toFaDigits(questionIndex + 1)} / {toFaDigits(items.length)}
                      </Button>
                      <Button
                        className="subject-question-nav-button subject-question-nav-primary"
                        disabled={questionIndex >= items.length - 1}
                        onClick={() => goToQuestion(questionIndex + 1)}
                      >
                        بعدی
                      </Button>
                    </Box>
                  </>
                );
              })()
            ) : null}
          </>
        ) : null}
      </Box>
    </main>
  );
}

export default SubjectQuestionListPage;

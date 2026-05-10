import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Drawer,
  IconButton,
  Paper,
  Rating,
  TextField,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckBoxRoundedIcon from "@mui/icons-material/CheckBoxRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import RemoveCircleOutlineRoundedIcon from "@mui/icons-material/RemoveCircleOutlineRounded";
import { useNavigate } from "react-router-dom";
import {
  clearTestAnswerSheet,
  getOnlinExamsTranscript,
  getStudentTestQuestions,
  type GetOnlinExamsTranscriptItem,
  type GetStudentTestQuestionItem,
} from "../api/exam";
import { submitComment } from "../api/comment";
import {
  decodeApiHtml,
  normalizeApiMathHtml,
  normalizeApiText,
  transformHtmlTextNodes,
} from "../utils/text";
import { safeMessage } from "../utils/message";
import { getUserIdFromToken } from "../utils/token";
import "../styles/exam-report.css";

type AnswerRow = {
  no: number;
  key: number;
  yours: number;
  status: "wrong" | "correct" | "no-answer";
  percent: string;
  questionBody: string;
  questionBodyHtml: string;
  answerBody: string;
  answerBodyHtml: string;
  choice1: string;
  choice2: string;
  choice3: string;
  choice4: string;
};

type StoredExamMeta = {
  title?: string;
  focus?: string;
};

type StoredReportQuestion = {
  questionId: number;
  key: number;
  orderInExam: number;
  questionBody: string;
  questionBodyHtml: string;
  choice1: string;
  choice2: string;
  choice3: string;
  choice4: string;
  answer?: number;
};

type StoredReport = {
  submittedAt?: string;
  questions?: StoredReportQuestion[];
};

const digitMap = "۰۱۲۳۴۵۶۷۸۹";

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => digitMap[Number(digit)]);

const toFaDigitsText = (value?: string | null) =>
  typeof value === "string"
    ? value.replace(/\d/g, (digit) => digitMap[Number(digit)])
    : (value ?? "");

const localizeHtml = (value?: string | null) =>
  typeof value === "string" ? transformHtmlTextNodes(value, toFaDigitsText) : "";

const resolveNumber = <T extends object>(
  item: T,
  camel: keyof T,
  pascal: keyof T,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveString = <T extends object>(
  item: T,
  camel: keyof T,
  pascal: keyof T,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : "";
};

const readJson = <T,>(key: string): T | null => {
  const raw = localStorage.getItem(key);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const mapQuestionToRow = (item: GetStudentTestQuestionItem): AnswerRow => {
  const key = resolveNumber(item, "key", "Key");
  const answer = resolveNumber(item, "answer", "Answer");
  const orderInExam = resolveNumber(item, "orderInExam", "OrderInExam");
  const rawQuestionBody = resolveString(item, "questionBody", "QuestionBody");
  const rawAnswerBody = resolveString(item, "answerBody", "AnswerBody");
  const rawQuestionPic = resolveString(item, "questionPic", "QuestionPic");
  const questionBodyNormalized = normalizeApiMathHtml(rawQuestionBody);
  const questionBodyHtmlParts = [
    questionBodyNormalized,
    decodeApiHtml(rawQuestionPic),
  ].filter(Boolean);
  const status: AnswerRow["status"] =
    answer < 1 || answer > 4 ? "no-answer" : answer === key ? "correct" : "wrong";

  return {
    no: orderInExam,
    key,
    yours: answer,
    status,
    percent: "-",
    questionBody: localizeHtml(questionBodyNormalized),
    questionBodyHtml: localizeHtml(questionBodyHtmlParts.join("<br/>")),
    answerBody: localizeHtml(normalizeApiMathHtml(rawAnswerBody)),
    answerBodyHtml: localizeHtml(normalizeApiMathHtml(rawAnswerBody)),
    choice1: localizeHtml(normalizeApiMathHtml(resolveString(item, "choice1", "Choice1"))),
    choice2: localizeHtml(normalizeApiMathHtml(resolveString(item, "choice2", "Choice2"))),
    choice3: localizeHtml(normalizeApiMathHtml(resolveString(item, "choice3", "Choice3"))),
    choice4: localizeHtml(normalizeApiMathHtml(resolveString(item, "choice4", "Choice4"))),
  };
};

const mapStoredQuestionToRow = (item: StoredReportQuestion): AnswerRow => {
  const answer = item.answer ?? 0;
  const status: AnswerRow["status"] =
    answer < 1 || answer > 4 ? "no-answer" : answer === item.key ? "correct" : "wrong";

  return {
    no: item.orderInExam,
    key: item.key,
    yours: answer,
    status,
    percent: "-",
    questionBody: item.questionBody,
    questionBodyHtml: item.questionBodyHtml || item.questionBody,
    answerBody: "",
    answerBodyHtml: "",
    choice1: item.choice1,
    choice2: item.choice2,
    choice3: item.choice3,
    choice4: item.choice4,
  };
};

function ExamReportPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<GetOnlinExamsTranscriptItem | null>(null);
  const [answerRows, setAnswerRows] = useState<AnswerRow[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<AnswerRow | null>(null);
  const [isLocalReport, setIsLocalReport] = useState(false);
  const [localSubmittedAt, setLocalSubmittedAt] = useState<string | null>(null);
  const [commentRating, setCommentRating] = useState<number | null>(0);
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSuccess, setCommentSuccess] = useState(false);
  const [isClearingRetry, setIsClearingRetry] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);
  const userId = useMemo(() => getUserIdFromToken() ?? "", []);
  const selectedExamMeta = useMemo(
    () => readJson<StoredExamMeta>("selected_intelligence_exam") ?? {},
    [],
  );
  const questionMathRef = useRef<HTMLDivElement | null>(null);

  const queueMathTypeset = () => {
    const mathContainer = questionMathRef.current;
    const mathJax = window.MathJax;
    if (!mathContainer || !mathJax?.Hub?.Queue) {
      return false;
    }

    mathJax.Hub.Queue(["Typeset", mathJax.Hub, mathContainer]);
    return true;
  };

  useEffect(() => {
    const selectedExamIdRaw = localStorage.getItem("selected_pellekan_exam_id");
    const examId = Number.parseInt(String(selectedExamIdRaw ?? ""), 10);
    const storedReport = readJson<StoredReport>("selected_intelligence_exam_report");

    const useStoredReport = () => {
      const rows = (storedReport?.questions ?? [])
        .map(mapStoredQuestionToRow)
        .filter((item) => item.no > 0)
        .sort((a, b) => a.no - b.no);

      if (rows.length === 0) {
        return false;
      }

      setAnswerRows(rows);
      setTranscript(null);
      setLocalSubmittedAt(storedReport?.submittedAt ?? null);
      setIsLocalReport(true);
      return true;
    };

    if (!Number.isFinite(examId) || examId <= 0) {
      if (!useStoredReport()) {
        setLoadError("شناسه آزمون نامعتبر است.");
      }
      setIsLoading(false);
      return;
    }

    const loadReport = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const [transcriptPayload, questionsPayload] = await Promise.all([
          getOnlinExamsTranscript(examId),
          getStudentTestQuestions(examId),
        ]);

        const transcriptItems = transcriptPayload?.data ?? transcriptPayload?.Data ?? [];
        const questions = questionsPayload?.data ?? questionsPayload?.Data ?? [];
        const mappedRows = questions
          .map(mapQuestionToRow)
          .filter((item) => item.no > 0)
          .sort((a, b) => a.no - b.no);

        if (mappedRows.length === 0 && useStoredReport()) {
          return;
        }

        setTranscript(transcriptItems.length > 0 ? transcriptItems[0] : null);
        setAnswerRows(mappedRows);
        setIsLocalReport(false);
      } catch (error) {
        console.error("خطا در دریافت کارنامه آزمون", error);
        if (!useStoredReport()) {
          setLoadError("دریافت کارنامه آزمون با خطا مواجه شد.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    void loadReport();
  }, []);

  useEffect(() => {
    if (!selectedQuestion) {
      return undefined;
    }

    let retries = 0;
    let retryTimer: number | undefined;

    const tryTypeset = () => {
      const queued = queueMathTypeset();
      if (queued) {
        return;
      }

      retries += 1;
      if (retries < 8) {
        retryTimer = window.setTimeout(tryTypeset, 220);
      }
    };

    retryTimer = window.setTimeout(tryTypeset, 40);
    return () => {
      if (retryTimer !== undefined) {
        window.clearTimeout(retryTimer);
      }
    };
  }, [selectedQuestion]);

  useEffect(() => {
    if (!selectedQuestion) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      queueMathTypeset();
    }, 260);

    return () => window.clearTimeout(timer);
  }, [selectedQuestion]);

  const totalCount = useMemo(() => {
    if (transcript) {
      return resolveNumber(transcript, "totalCount", "TotalCount");
    }
    return answerRows.length;
  }, [answerRows.length, transcript]);

  const correctCount = useMemo(() => {
    if (transcript) {
      return resolveNumber(transcript, "correctCount", "CorrectCount");
    }
    return answerRows.filter((item) => item.status === "correct").length;
  }, [answerRows, transcript]);

  const wrongCount = useMemo(() => {
    if (transcript) {
      return resolveNumber(transcript, "wrongCount", "WrongCount");
    }
    return answerRows.filter((item) => item.status === "wrong").length;
  }, [answerRows, transcript]);

  const noAnswerCount = useMemo(() => {
    if (transcript) {
      return resolveNumber(transcript, "noAnswerCount", "NoAnswerCount");
    }
    return answerRows.filter((item) => item.status === "no-answer").length;
  }, [answerRows, transcript]);

  const level = transcript ? resolveNumber(transcript, "level", "Level") : -1;
  const examTitle = transcript
    ? toFaDigitsText(normalizeApiText(resolveString(transcript, "examTitle", "ExamTitle")))
    : selectedExamMeta.focus || selectedExamMeta.title || "آزمون هوش";
  const strategicPlans = transcript
    ? toFaDigitsText(
        normalizeApiText(resolveString(transcript, "strategicPlans", "StrategicPlans")),
      )
    : "تحلیل هوش روزانه";
  const reportPercent =
    totalCount > 0
      ? Math.round(((correctCount - wrongCount / 3) / totalCount) * 100)
      : 0;
  const scoreFromTen =
    totalCount > 0
      ? Math.max(
          0,
          Math.min(10, Math.round(((correctCount - wrongCount / 3) / totalCount) * 10)),
        )
      : 0;

  const transcriptTimeText = useMemo(() => {
    const raw = transcript
      ? resolveString(transcript, "transcriptTime", "TranscriptTime")
      : localSubmittedAt;
    if (!raw) {
      return "-";
    }

    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleString("fa-IR");
  }, [localSubmittedAt, transcript]);

  const selectedQuestionHtml = selectedQuestion
    ? localizeHtml(selectedQuestion.questionBodyHtml || selectedQuestion.questionBody)
    : "";
  const selectedAnswerHtml = selectedQuestion
    ? localizeHtml(selectedQuestion.answerBodyHtml || selectedQuestion.answerBody)
    : "";

  const handleRetryExam = async () => {
    const selectedExamIdRaw = localStorage.getItem("selected_pellekan_exam_id");
    const examId = Number.parseInt(String(selectedExamIdRaw ?? ""), 10);

    if (isLocalReport) {
      localStorage.removeItem("selected_intelligence_exam_report");
      navigate("/exam");
      return;
    }

    if (!Number.isFinite(examId) || examId <= 0) {
      setRetryError("شناسه آزمون معتبر نیست.");
      return;
    }

    setIsClearingRetry(true);
    setRetryError(null);
    try {
      const payload = await clearTestAnswerSheet({ testId: examId });
      const status = payload?.status ?? payload?.Status ?? 0;
      if (status !== 200) {
        throw new Error(
          safeMessage(payload?.message ?? payload?.Message, "حذف پاسخ‌های آزمون انجام نشد."),
        );
      }

      navigate("/exam");
    } catch (error) {
      setRetryError(
        safeMessage(
          error instanceof Error ? error.message : undefined,
          "حذف پاسخ‌های آزمون با خطا مواجه شد.",
        ),
      );
    } finally {
      setIsClearingRetry(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!userId) {
      setCommentError("لطفاً وارد شوید تا بتوانید نظر ثبت کنید.");
      return;
    }

    if (!commentRating || commentRating < 1) {
      setCommentError("لطفاً یک امتیاز انتخاب کنید.");
      return;
    }

    if (!commentText.trim()) {
      setCommentError("لطفاً متن نظر را بنویسید.");
      return;
    }

    setCommentError(null);
    setCommentSubmitting(true);
    try {
      await submitComment({
        userID: userId,
        rate: commentRating,
        description: commentText.trim(),
        statuse: 1,
      });
      setCommentSuccess(true);
      setCommentText("");
      setCommentRating(0);
    } catch (error) {
      console.error("خطا در ثبت نظر:", error);
      setCommentError("ثبت نظر با مشکل مواجه شد. دوباره تلاش کنید.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Box className="exam-report-page" dir="rtl">
        <Box className="exam-report-root">
          <Paper className="exam-report-card" elevation={0}>
            <Typography className="exam-report-section-title">در حال دریافت کارنامه...</Typography>
          </Paper>
        </Box>
      </Box>
    );
  }

  if (loadError) {
    return (
      <Box className="exam-report-page" dir="rtl">
        <Box className="exam-report-root">
          <Paper className="exam-report-card" elevation={0}>
            <Typography className="exam-report-section-title">{loadError}</Typography>
            <Button className="exam-report-retry" onClick={() => navigate("/dashboard")}>
              بازگشت به داشبورد
            </Button>
          </Paper>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="exam-report-page" dir="rtl">
      <Box className="exam-report-root">
        <Paper className="exam-report-card exam-report-head" elevation={0}>
          <Box className="exam-report-head-top">
            <Button
              className="exam-report-head-arrow"
              aria-label="بازگشت"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowForwardRoundedIcon />
            </Button>
            <Typography className="exam-report-head-question">
              {toFaDigits(totalCount)} سوال
            </Typography>
          </Box>

          <Box className="exam-report-subject">
            <Typography className="exam-report-subject-title">
              {examTitle || "آزمون هوش"}
            </Typography>
            <Typography className="exam-report-subject-meta">
              {strategicPlans || "-"}
            </Typography>
          </Box>

          <Box className="exam-report-divider" />
          <Typography className="exam-report-name">کارنامه آزمون</Typography>
          <Typography className="exam-report-time">{transcriptTimeText}</Typography>
        </Paper>

        <Paper className="exam-report-card" elevation={0}>
          <Typography className="exam-report-section-title">تحلیل عملکرد</Typography>
          <Box className="exam-report-metrics stacked-metrics">
            <Box className="exam-report-metric highlight-metric">
              <Box className="exam-report-pill exam-report-pill-traz">
                <Typography className="pill-value">
                  {toFaDigits(level >= 0 ? level : scoreFromTen * 100)}
                </Typography>
                <Typography className="pill-caption">تراز</Typography>
              </Box>
            </Box>
            <Box className="exam-report-metric stats-row">
              <Box className="exam-report-pill soft-pill">
                <Typography className="pill-value">{toFaDigits(reportPercent)}٪</Typography>
                <Typography className="pill-caption">درصد شما</Typography>
              </Box>
              <Box className="exam-report-pill soft-pill">
                <Typography className="pill-value">{toFaDigits(scoreFromTen)}</Typography>
                <Typography className="pill-caption">چند از ۱۰</Typography>
              </Box>
            </Box>
          </Box>
        </Paper>

        <Paper className="mb-20" elevation={0}>
          {!commentSuccess ? (
            <Box className="book-comment-panel">
              <Typography className="book-comment-title">
                تجربه‌تان را برای دیگران بنویسید
              </Typography>
              <Typography className="book-comment-subtitle">
                یک امتیاز بدهید و نظر خود را ثبت کنید تا دیگران هم از بازخورد شما استفاده کنند.
              </Typography>
              <Box className="book-comment-rating-row">
                <Typography className="book-comment-rating-label">امتیاز آزمون</Typography>
                <Rating
                  value={commentRating}
                  onChange={(_, value) => setCommentRating(value ?? 0)}
                  precision={1}
                  size="large"
                  sx={{
                    color: "#facc15",
                    "& .MuiRating-iconEmpty": { color: "#cbd5e1" },
                  }}
                />
              </Box>
              <Paper elevation={0} className="book-comment-input-panel">
                <TextField
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder="نظر خود را بنویسید..."
                  multiline
                  rows={4}
                  fullWidth
                  variant="standard"
                  className="book-comment-input"
                  slotProps={{ input: { disableUnderline: true } }}
                />
              </Paper>
              {commentError ? (
                <Typography className="book-comment-error">{commentError}</Typography>
              ) : null}
              <Box className="book-comment-actions">
                <Box className="book-comment-hint">
                  نظر شما پس از بررسی در کارنامه نمایش داده می‌شود.
                </Box>
                <Button
                  type="button"
                  className="book-comment-submit"
                  onClick={() => void handleSubmitComment()}
                  disabled={commentSubmitting}
                >
                  {commentSubmitting ? "در حال ارسال..." : "ثبت نظر و امتیاز"}
                </Button>
              </Box>
            </Box>
          ) : (
            <Box className="book-comment-success">
              <Typography className="book-comment-success-text">
                نظر شما با موفقیت ثبت شد، ممنون از بازخوردتان.
              </Typography>
            </Box>
          )}
        </Paper>

        <Paper className="exam-report-card" elevation={0}>
          <Typography className="exam-report-section-title">تحلیل پاسخ‌ها</Typography>

          <Box className="exam-report-answer-summary">
            <Box className="exam-report-answer-item">
              <Box className="exam-report-answer-pill green">{toFaDigits(correctCount)}</Box>
              <Typography>درست</Typography>
            </Box>
            <Box className="exam-report-answer-item">
              <Box className="exam-report-answer-pill red">{toFaDigits(wrongCount)}</Box>
              <Typography>غلط</Typography>
            </Box>
            <Box className="exam-report-answer-item">
              <Box className="exam-report-answer-pill gray">{toFaDigits(noAnswerCount)}</Box>
              <Typography>بدون پاسخ</Typography>
            </Box>
          </Box>

          <Typography className="exam-report-answer-hint">
            برای مشاهده پاسخ تشریحی سوالات روی شماره سوال کلیک کنید
          </Typography>

          <Box className="exam-report-table">
            <Box className="exam-report-table-head exam-report-table-row">
              <Typography>شماره سوال</Typography>
              <Typography>کلید</Typography>
              <Typography>پاسخ شما</Typography>
              <Typography>وضعیت</Typography>
              <Typography>درصد پاسخگویی</Typography>
            </Box>

            {answerRows.map((row) => (
              <Box
                key={row.no}
                className={`exam-report-table-row ${
                  row.status === "correct"
                    ? "is-correct"
                    : row.status === "wrong"
                      ? "is-wrong"
                      : "is-empty"
                }`}
                onClick={() => setSelectedQuestion(row)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedQuestion(row);
                  }
                }}
              >
                <Box className="exam-report-table-qno">{toFaDigits(row.no)}</Box>
                <Typography>{toFaDigits(row.key)}</Typography>
                <Typography>
                  {row.yours >= 1 && row.yours <= 4 ? toFaDigits(row.yours) : "-"}
                </Typography>
                <Box className="exam-report-table-status">
                  {row.status === "correct" ? (
                    <CheckBoxRoundedIcon className="ok" />
                  ) : row.status === "wrong" ? (
                    <CloseRoundedIcon className="bad" />
                  ) : (
                    <Typography className="exam-report-meta-muted">-</Typography>
                  )}
                </Box>
                <Typography className="exam-report-table-percent">
                  {toFaDigits(row.percent || "-")}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>

        <Drawer
          anchor="bottom"
          open={selectedQuestion !== null}
          onClose={() => setSelectedQuestion(null)}
          slotProps={{ paper: { className: "exam-report-question-sheet" } }}
        >
          {selectedQuestion ? (
            <Box className="exam-report-question-shell" ref={questionMathRef}>
              <Box className="exam-report-question-head">
                <Typography className="exam-report-question-title">
                  سوال شماره {toFaDigits(selectedQuestion.no)}
                </Typography>
                <IconButton
                  aria-label="بستن"
                  onClick={() => setSelectedQuestion(null)}
                  size="small"
                >
                  <CloseRoundedIcon />
                </IconButton>
              </Box>

              <Box className="exam-report-question-content">
                {selectedQuestion.questionBody ? (
                  <Typography
                    className="exam-report-question-html"
                    component="div"
                    dangerouslySetInnerHTML={{ __html: selectedQuestionHtml }}
                  />
                ) : (
                  <Typography className="exam-report-question-empty">
                    متن سوال در دسترس نیست.
                  </Typography>
                )}

                <Box component="ol" className="exam-report-question-options">
                  {[
                    selectedQuestion.choice1,
                    selectedQuestion.choice2,
                    selectedQuestion.choice3,
                    selectedQuestion.choice4,
                  ].map((choice, index) => (
                    <Box
                      component="li"
                      key={index}
                      className="exam-report-question-option-item"
                    >
                      <Box className="exam-report-question-option-index">
                        {toFaDigits(index + 1)}
                      </Box>
                      <Typography
                        className="exam-report-question-html"
                        component="div"
                        dangerouslySetInnerHTML={{ __html: choice || "-" }}
                      />
                    </Box>
                  ))}
                </Box>

                <Box className="exam-report-question-meta">
                  <Box className="exam-report-question-answers-row">
                    <Box
                      className={`exam-report-question-status exam-report-question-status-${selectedQuestion.status}`}
                    >
                      {selectedQuestion.status === "correct" ? (
                        <CheckBoxRoundedIcon />
                      ) : selectedQuestion.status === "wrong" ? (
                        <CloseRoundedIcon />
                      ) : (
                        <RemoveCircleOutlineRoundedIcon />
                      )}
                      <Typography>
                        وضعیت پاسخ:{" "}
                        <strong>
                          {selectedQuestion.status === "correct"
                            ? "صحیح"
                            : selectedQuestion.status === "wrong"
                              ? "غلط"
                              : "نزده"}
                        </strong>
                      </Typography>
                    </Box>
                    <Typography>
                      پاسخ صحیح: <strong>{toFaDigits(selectedQuestion.key)}</strong>
                    </Typography>
                  </Box>

                  {selectedQuestion.answerBody ? (
                    <Box className="exam-report-answer-body">
                      <Typography className="exam-report-answer-body-title">
                        پاسخ تشریحی
                      </Typography>
                      <Typography
                        className="exam-report-question-html"
                        component="div"
                        dangerouslySetInnerHTML={{ __html: selectedAnswerHtml }}
                      />
                    </Box>
                  ) : null}
                </Box>
              </Box>
            </Box>
          ) : null}
        </Drawer>

        <Button
          className="exam-report-retry"
          fullWidth
          onClick={() => void handleRetryExam()}
          disabled={isClearingRetry}
        >
          {isClearingRetry ? "در حال آماده‌سازی..." : "تلاش مجدد"}
        </Button>
        {retryError ? (
          <Typography sx={{ mt: 1, color: "#b3261e", fontWeight: 700, textAlign: "center" }}>
            {retryError}
          </Typography>
        ) : null}
      </Box>
    </Box>
  );
}

export default ExamReportPage;

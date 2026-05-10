import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import { useNavigate } from "react-router-dom";
import {
  getStudentTestQuestions,
  submitTestAnswerSheet,
  type GetStudentTestQuestionItem,
} from "../api/exam";
import { decodeApiHtml, normalizeApiMathHtml, transformHtmlTextNodes } from "../utils/text";
import { safeMessage } from "../utils/message";
import "../styles/exam.css";

type ExamQuestion = {
  questionId: number;
  key: number;
  orderInExam: number;
  questionBody: string;
  questionBodyHtml: string;
  choice1: string;
  choice2: string;
  choice3: string;
  choice4: string;
};

type StoredExamMeta = {
  examId?: number;
  title?: string;
  focus?: string;
  questionCount?: number;
};

const localQuestionSets: Record<number, ExamQuestion[]> = {
  1: [
    {
      questionId: 1001,
      key: 2,
      orderInExam: 1,
      questionBody: "اگر همه کتاب‌ها وسیله یادگیری باشند و بعضی وسیله‌های یادگیری دیجیتال باشند، کدام نتیجه درست‌تر است؟",
      questionBodyHtml: "اگر همه کتاب‌ها وسیله یادگیری باشند و بعضی وسیله‌های یادگیری دیجیتال باشند، کدام نتیجه درست‌تر است؟",
      choice1: "همه کتاب‌ها دیجیتال هستند",
      choice2: "ممکن است بعضی کتاب‌ها دیجیتال باشند",
      choice3: "هیچ کتابی وسیله یادگیری نیست",
      choice4: "همه وسیله‌های دیجیتال کتاب هستند",
    },
    {
      questionId: 1002,
      key: 4,
      orderInExam: 2,
      questionBody: "در الگوی زیر عدد بعدی چیست؟ ۲، ۶، ۱۲، ۲۰، ۳۰، ؟",
      questionBodyHtml: "در الگوی زیر عدد بعدی چیست؟ ۲، ۶، ۱۲، ۲۰، ۳۰، ؟",
      choice1: "۳۶",
      choice2: "۳۸",
      choice3: "۴۰",
      choice4: "۴۲",
    },
    {
      questionId: 1003,
      key: 1,
      orderInExam: 3,
      questionBody: "کدام گزینه رابطه «مداد به نوشتن» را برای «قیچی» کامل می‌کند؟",
      questionBodyHtml: "کدام گزینه رابطه «مداد به نوشتن» را برای «قیچی» کامل می‌کند؟",
      choice1: "بریدن",
      choice2: "دوختن",
      choice3: "خواندن",
      choice4: "اندازه‌گیری",
    },
  ],
  2: [
    {
      questionId: 2001,
      key: 3,
      orderInExam: 1,
      questionBody: "عدد گمشده را پیدا کن: ۴، ۹، ۱۹، ۳۹، ؟",
      questionBodyHtml: "عدد گمشده را پیدا کن: ۴، ۹، ۱۹، ۳۹، ؟",
      choice1: "۶۹",
      choice2: "۷۴",
      choice3: "۷۹",
      choice4: "۸۹",
    },
    {
      questionId: 2002,
      key: 2,
      orderInExam: 2,
      questionBody: "اگر A=3 و B=6 و C=9 باشد، مقدار A+B+C چند است؟",
      questionBodyHtml: "اگر A=3 و B=6 و C=9 باشد، مقدار A+B+C چند است؟",
      choice1: "۱۲",
      choice2: "۱۸",
      choice3: "۲۱",
      choice4: "۲۴",
    },
  ],
};

const resolveNumber = (
  item: GetStudentTestQuestionItem,
  camel: keyof GetStudentTestQuestionItem,
  pascal: keyof GetStudentTestQuestionItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveString = (
  item: GetStudentTestQuestionItem,
  camel: keyof GetStudentTestQuestionItem,
  pascal: keyof GetStudentTestQuestionItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : "";
};

const toPersianDigits = (value: string) =>
  value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const localizeHtmlDigits = (value: string) =>
  transformHtmlTextNodes(value, toPersianDigits);

const readSelectedExamMeta = (): StoredExamMeta => {
  const raw = localStorage.getItem("selected_intelligence_exam");
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw) as StoredExamMeta;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const persistLocalExamReport = (
  examQuestions: ExamQuestion[],
  selectedAnswers: Record<number, number>,
  elapsedSeconds: number,
) => {
  localStorage.setItem(
    "selected_intelligence_exam_report",
    JSON.stringify({
      elapsedSeconds,
      submittedAt: new Date().toISOString(),
      questions: examQuestions.map((question) => ({
        ...question,
        answer: selectedAnswers[question.questionId] ?? 0,
      })),
    }),
  );
};

function ExamPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resolvedTestId, setResolvedTestId] = useState<number | null>(null);
  const [examQuestions, setExamQuestions] = useState<ExamQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [transitionDirection, setTransitionDirection] = useState<"next" | "prev">("next");
  const [isFinishConfirmOpen, setIsFinishConfirmOpen] = useState(false);
  const [confirmElapsedSeconds, setConfirmElapsedSeconds] = useState(0);
  const [confirmAnsweredCount, setConfirmAnsweredCount] = useState(0);
  const [isFinishSubmitting, setIsFinishSubmitting] = useState(false);
  const [finishSubmitError, setFinishSubmitError] = useState<string | null>(null);
  const [isAnswerSheetOpen, setIsAnswerSheetOpen] = useState(false);
  const [usesLocalQuestions, setUsesLocalQuestions] = useState(false);
  const autoNextTimeoutRef = useRef<number | null>(null);
  const mathContainerRef = useRef<HTMLDivElement | null>(null);
  const selectedExamMeta = useMemo(readSelectedExamMeta, []);

  const activeQuestion = examQuestions[questionIndex];
  const progressPercent =
    examQuestions.length > 0 ? ((questionIndex + 1) / examQuestions.length) * 100 : 0;

  useEffect(() => {
    const selectedExamIdRaw =
      localStorage.getItem("selected_pellekan_exam_id") ?? selectedExamMeta.examId;
    const examId = Number.parseInt(String(selectedExamIdRaw ?? ""), 10);
    const fallbackQuestions = localQuestionSets[examId] ?? localQuestionSets[1];

    const loadQuestions = async () => {
      setIsLoading(true);
      setLoadError(null);

      if (!Number.isFinite(examId) || examId <= 0) {
        setExamQuestions(fallbackQuestions);
        setResolvedTestId(null);
        setUsesLocalQuestions(true);
        setIsLoading(false);
        return;
      }

      try {
        const payload = await getStudentTestQuestions(examId);
        const items = payload?.data ?? payload?.Data ?? [];
        const mapped = items
          .map((item) => {
            const questionId = resolveNumber(item, "questionId", "QuestionId");
            const orderInExam = resolveNumber(item, "orderInExam", "OrderInExam");
            const rawQuestionBody = resolveString(item, "questionBody", "QuestionBody");
            const rawQuestionPic = resolveString(item, "questionPic", "QuestionPic");
            const questionBodyHtmlParts = [
              localizeHtmlDigits(normalizeApiMathHtml(rawQuestionBody)),
              localizeHtmlDigits(decodeApiHtml(rawQuestionPic)),
            ].filter(Boolean);

            return {
              questionId,
              key: resolveNumber(item, "key", "Key"),
              orderInExam,
              questionBody: localizeHtmlDigits(normalizeApiMathHtml(rawQuestionBody)),
              questionBodyHtml: questionBodyHtmlParts.join("<br/>"),
              choice1: localizeHtmlDigits(normalizeApiMathHtml(resolveString(item, "choice1", "Choice1"))),
              choice2: localizeHtmlDigits(normalizeApiMathHtml(resolveString(item, "choice2", "Choice2"))),
              choice3: localizeHtmlDigits(normalizeApiMathHtml(resolveString(item, "choice3", "Choice3"))),
              choice4: localizeHtmlDigits(normalizeApiMathHtml(resolveString(item, "choice4", "Choice4"))),
              initialAnswer: resolveNumber(item, "answer", "Answer"),
              examId: resolveNumber(item, "examId", "ExamId"),
            };
          })
          .filter((item) => item.questionId > 0)
          .sort((a, b) => (a.orderInExam || 0) - (b.orderInExam || 0));

        if (mapped.length === 0) {
          setExamQuestions(fallbackQuestions);
          setResolvedTestId(null);
          setUsesLocalQuestions(true);
          return;
        }

        const initialAnswers: Record<number, number> = {};
        mapped.forEach((item) => {
          if (item.initialAnswer >= 1 && item.initialAnswer <= 4) {
            initialAnswers[item.questionId] = item.initialAnswer;
          }
        });

        setExamQuestions(mapped.map(({ initialAnswer: _initialAnswer, examId: _examId, ...question }) => question));
        setSelectedAnswers(initialAnswers);
        setResolvedTestId(mapped.find((item) => item.examId > 0)?.examId ?? examId);
        setUsesLocalQuestions(false);
      } catch (error) {
        console.error("خطا در دریافت سوالات آزمون", error);
        setExamQuestions(fallbackQuestions);
        setResolvedTestId(null);
        setUsesLocalQuestions(true);
      } finally {
        setQuestionIndex(0);
        setElapsedSeconds(0);
        setIsLoading(false);
      }
    };

    void loadQuestions();
  }, [selectedExamMeta.examId]);

  useEffect(() => {
    if (questionIndex >= examQuestions.length || examQuestions.length === 0) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [questionIndex, examQuestions.length]);

  useEffect(() => {
    return () => {
      if (autoNextTimeoutRef.current !== null) {
        window.clearTimeout(autoNextTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const mathContainer = mathContainerRef.current;
    const mathJax = window.MathJax;
    if (!mathContainer || !mathJax?.Hub?.Queue) {
      return;
    }
    mathJax.Hub.Queue(["Typeset", mathJax.Hub, mathContainer]);
  }, [questionIndex, examQuestions]);

  const timerMinutes = Math.floor(elapsedSeconds / 60);
  const timerSeconds = elapsedSeconds % 60;
  const timerValue = toPersianDigits(
    `${String(timerMinutes).padStart(2, "0")}:${String(timerSeconds).padStart(2, "0")}`,
  );
  const confirmMinutes = Math.floor(confirmElapsedSeconds / 60);
  const confirmSeconds = confirmElapsedSeconds % 60;
  const confirmTimerValue = toPersianDigits(
    `${String(confirmMinutes).padStart(2, "0")}:${String(confirmSeconds).padStart(2, "0")}`,
  );
  const confirmAnsweredSummary = `${toPersianDigits(String(confirmAnsweredCount))} از ${toPersianDigits(String(examQuestions.length))}`;

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  const handleStartAgain = () => {
    setQuestionIndex(0);
    setSelectedAnswers({});
    setElapsedSeconds(0);
  };

  const openFinishConfirm = (answersSnapshot: Record<number, number>) => {
    setConfirmElapsedSeconds(elapsedSeconds);
    setConfirmAnsweredCount(Object.keys(answersSnapshot).length);
    setFinishSubmitError(null);
    setIsFinishConfirmOpen(true);
  };

  const handleSelectChoice = (choiceIndex: number) => {
    if (!activeQuestion) {
      return;
    }

    const currentSelectedChoice = selectedAnswers[activeQuestion.questionId];
    if (currentSelectedChoice === choiceIndex) {
      const { [activeQuestion.questionId]: _removed, ...rest } = selectedAnswers;
      setSelectedAnswers(rest);
      return;
    }

    const updatedAnswers = {
      ...selectedAnswers,
      [activeQuestion.questionId]: choiceIndex,
    };
    setSelectedAnswers(updatedAnswers);

    if (questionIndex === examQuestions.length - 1) {
      openFinishConfirm(updatedAnswers);
      return;
    }

    if (autoNextTimeoutRef.current !== null) {
      window.clearTimeout(autoNextTimeoutRef.current);
    }

    autoNextTimeoutRef.current = window.setTimeout(() => {
      setTransitionDirection("next");
      setQuestionIndex((current) =>
        current + 1 < examQuestions.length ? current + 1 : examQuestions.length,
      );
      autoNextTimeoutRef.current = null;
    }, 220);
  };

  const handlePreviousQuestion = () => {
    setTransitionDirection("prev");
    setQuestionIndex((current) => (current > 0 ? current - 1 : current));
  };

  const handleNextQuestion = () => {
    setTransitionDirection("next");
    setQuestionIndex((current) =>
      current + 1 < examQuestions.length ? current + 1 : examQuestions.length,
    );
  };

  const handleCloseFinishConfirm = () => {
    if (!isFinishSubmitting) {
      setIsFinishConfirmOpen(false);
    }
  };

  const handleConfirmFinish = async () => {
    if (isFinishSubmitting) {
      return;
    }

    if (usesLocalQuestions) {
      persistLocalExamReport(examQuestions, selectedAnswers, elapsedSeconds);
      setIsFinishConfirmOpen(false);
      navigate("/exam-report", { replace: true });
      return;
    }

    const testId = resolvedTestId ?? 0;
    if (!Number.isFinite(testId) || testId <= 0) {
      setFinishSubmitError("شناسه آزمون برای ثبت نتیجه معتبر نیست.");
      return;
    }

    const gradeIdRaw = localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const parsedGradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
    const gradeId = Number.isFinite(parsedGradeId) && parsedGradeId > 0 ? parsedGradeId : undefined;

    setIsFinishSubmitting(true);
    setFinishSubmitError(null);
    try {
      const payload = await submitTestAnswerSheet({
        testId,
        gradeId,
        answers: examQuestions.map((question) => ({
          questionId: question.questionId,
          answer: selectedAnswers[question.questionId] ?? 0,
        })),
      });

      const status = payload?.status ?? payload?.Status ?? 0;
      if (status !== 200) {
        throw new Error(
          safeMessage(payload?.message ?? payload?.Message, "ثبت پاسخ‌های آزمون انجام نشد."),
        );
      }

      setIsFinishConfirmOpen(false);
      navigate("/exam-report", { replace: true });
    } catch (error) {
      console.error("خطا در ثبت پاسخ‌های آزمون", error);
      setFinishSubmitError(
        safeMessage(
          error instanceof Error ? error.message : undefined,
          "ثبت پاسخ‌های آزمون با خطا مواجه شد.",
        ),
      );
    } finally {
      setIsFinishSubmitting(false);
    }
  };

  const handleJumpToQuestion = (targetIndex: number) => {
    setTransitionDirection(targetIndex > questionIndex ? "next" : "prev");
    setQuestionIndex(targetIndex);
    setIsAnswerSheetOpen(false);
  };

  const result = useMemo(() => {
    const correctCount = examQuestions.reduce((sum, question) => {
      const selected = selectedAnswers[question.questionId];
      return sum + (selected === question.key ? 1 : 0);
    }, 0);

    return {
      correctCount,
      wrongCount: examQuestions.length - correctCount,
    };
  }, [examQuestions, selectedAnswers]);

  if (isLoading) {
    return (
      <main className="intelligence-exam-root" dir="rtl">
        <Paper className="intelligence-exam-card exam-runner-card" elevation={0}>
          <Typography>در حال آماده‌سازی آزمون...</Typography>
        </Paper>
      </main>
    );
  }

  if (loadError || examQuestions.length === 0) {
    return (
      <main className="intelligence-exam-root" dir="rtl">
        <Paper className="intelligence-exam-card exam-runner-card" elevation={0}>
          <Typography>{loadError ?? "سوالی برای این آزمون موجود نیست."}</Typography>
          <Box sx={{ mt: 2 }}>
            <Button className="exam-back-button" onClick={handleBackToDashboard}>
              بازگشت به داشبورد
            </Button>
          </Box>
        </Paper>
      </main>
    );
  }

  if (questionIndex >= examQuestions.length) {
    return (
      <main className="intelligence-exam-root" dir="rtl">
        <Paper className="intelligence-exam-card exam-runner-result" elevation={0}>
          <Typography className="exam-result-title">آزمون تمام شد</Typography>
          <Typography className="exam-result-score">
            {toPersianDigits(String(result.correctCount))} / {toPersianDigits(String(examQuestions.length))}
          </Typography>
          <Typography className="exam-result-meta">
            پاسخ صحیح: {toPersianDigits(String(result.correctCount))} | پاسخ نادرست: {toPersianDigits(String(result.wrongCount))}
          </Typography>
          <Stack direction="row" spacing={1.5} sx={{ justifyContent: "center" }}>
            <Button className="exam-nav-button exam-nav-button-primary" onClick={handleStartAgain}>
              شروع دوباره
            </Button>
            <Button className="exam-back-button" onClick={handleBackToDashboard}>
              بازگشت به داشبورد
            </Button>
          </Stack>
        </Paper>
      </main>
    );
  }

  return (
    <main className="intelligence-exam-root" dir="rtl">
      <Paper className="intelligence-exam-card exam-runner-card" elevation={0}>
        <Box className="exam-runner-top">
          <Button className="exam-back-button" onClick={() => openFinishConfirm(selectedAnswers)}>
            پایان آزمون
          </Button>
          <Box className="exam-status-stack">
            <Typography className="intelligence-exam-title">
              {selectedExamMeta.focus ?? selectedExamMeta.title ?? "آزمون هوش"}
            </Typography>
            <Box className="answer-sheet-timer exam-runner-timer">
              <Typography className="answer-sheet-timer-label">زمان پاسخ‌گویی</Typography>
              <Typography className="answer-sheet-timer-value">{timerValue}</Typography>
            </Box>
          </Box>
        </Box>

        <Box className="exam-progress-wrap">
          <Box className="exam-progress-track">
            <Box className="exam-progress-fill" style={{ width: `${progressPercent}%` }} />
          </Box>
          <Typography className="exam-progress-counter">
            {toPersianDigits(String(questionIndex + 1))} از {toPersianDigits(String(examQuestions.length))}
          </Typography>
        </Box>

        <Box
          key={activeQuestion.questionId}
          ref={mathContainerRef}
          className={`exam-question-transition exam-question-transition-${transitionDirection}`}
        >
          <QuestionBody html={activeQuestion.questionBodyHtml || activeQuestion.questionBody} />

          <Stack spacing={1.25} className="exam-choices">
            {[1, 2, 3, 4].map((choiceIndex) => (
              <Button
                key={choiceIndex}
                className={`exam-choice-button exam-choice-animated ${
                  selectedAnswers[activeQuestion.questionId] === choiceIndex ? "is-selected" : ""
                }`}
                onClick={() => handleSelectChoice(choiceIndex)}
                style={{ animationDelay: `${70 + choiceIndex * 55}ms` }}
              >
                <Box className="exam-choice-index">{toPersianDigits(String(choiceIndex))}</Box>
                <Box className="exam-choice-text">
                  <ChoiceText
                    html={
                      activeQuestion[
                        `choice${choiceIndex}` as keyof Pick<
                          ExamQuestion,
                          "choice1" | "choice2" | "choice3" | "choice4"
                        >
                      ]
                    }
                  />
                </Box>
              </Button>
            ))}
          </Stack>
        </Box>

        <Box className="exam-nav-buttons">
          {questionIndex > 0 ? (
            <Button className="exam-nav-button" onClick={handlePreviousQuestion}>
              سوال قبل
            </Button>
          ) : (
            <Box />
          )}
          <Button
            className="exam-nav-button exam-nav-icon-button"
            onClick={() => setIsAnswerSheetOpen(true)}
            aria-label="پاسخ برگ"
          >
            <FactCheckRoundedIcon />
          </Button>
          {questionIndex < examQuestions.length - 1 ? (
            <Button className="exam-nav-button exam-nav-button-primary" onClick={handleNextQuestion}>
              سوال بعد
            </Button>
          ) : (
            <Box />
          )}
        </Box>
      </Paper>

      <Drawer
        anchor="bottom"
        open={isAnswerSheetOpen}
        onClose={() => setIsAnswerSheetOpen(false)}
        classes={{ paper: "exam-sheet-drawer-paper" }}
      >
        <Box className="exam-sheet-drawer" dir="rtl">
          <Box className="exam-sheet-drawer-inner">
            <Box className="exam-sheet-drawer-handle" />
            <Typography className="exam-sheet-drawer-title">پاسخ‌برگ آزمون</Typography>
            <Typography className="exam-sheet-drawer-subtitle">
              با انتخاب هر سوال، به همان سوال می‌روی
            </Typography>

            <Box className="exam-sheet-list">
              {examQuestions.map((question, index) => {
                const selectedChoice = selectedAnswers[question.questionId];
                const isActive = questionIndex === index;

                return (
                  <button
                    key={question.questionId}
                    type="button"
                    className={`exam-sheet-row ${isActive ? "is-active" : ""}`}
                    onClick={() => handleJumpToQuestion(index)}
                  >
                    <span className="exam-sheet-row-number">{toPersianDigits(String(index + 1))}</span>
                    <span className="exam-sheet-row-options">
                      {[1, 2, 3, 4].map((choice) => (
                        <span
                          key={choice}
                          className={`exam-sheet-row-option ${selectedChoice === choice ? "is-selected" : ""}`}
                        >
                          {toPersianDigits(String(choice))}
                        </span>
                      ))}
                    </span>
                  </button>
                );
              })}
            </Box>
          </Box>
        </Box>
      </Drawer>

      <Dialog
        open={isFinishConfirmOpen}
        onClose={handleCloseFinishConfirm}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "answer-sheet-dialog" }}
      >
        <DialogTitle className="answer-sheet-dialog-title">پایان آزمون</DialogTitle>
        <DialogContent className="answer-sheet-dialog-content">
          <Typography className="answer-sheet-dialog-text">
            آیا از ثبت پاسخ‌ها و اتمام آزمون مطمئن هستی؟
          </Typography>
          <Box className="answer-sheet-dialog-stats">
            <Box className="answer-sheet-dialog-stat">
              <Typography className="answer-sheet-dialog-stat-label">تعداد پاسخ‌ها</Typography>
              <Typography className="answer-sheet-dialog-stat-value">{confirmAnsweredSummary}</Typography>
            </Box>
            <Box className="answer-sheet-dialog-stat">
              <Typography className="answer-sheet-dialog-stat-label">زمان پاسخ‌گویی</Typography>
              <Typography className="answer-sheet-dialog-stat-value">{confirmTimerValue}</Typography>
            </Box>
          </Box>
          {finishSubmitError ? (
            <Typography className="answer-sheet-dialog-text" sx={{ color: "#b3261e", mt: 1 }}>
              {finishSubmitError}
            </Typography>
          ) : null}
        </DialogContent>
        <DialogActions className="answer-sheet-dialog-actions">
          <Button
            className="answer-sheet-dialog-cancel"
            onClick={handleCloseFinishConfirm}
            disabled={isFinishSubmitting}
          >
            انصراف
          </Button>
          <Button
            className="answer-sheet-dialog-confirm"
            onClick={() => void handleConfirmFinish()}
            disabled={isFinishSubmitting}
          >
            {isFinishSubmitting ? "در حال ثبت..." : "تایید اتمام"}
          </Button>
        </DialogActions>
      </Dialog>
    </main>
  );
}

const QuestionBody = memo(function QuestionBody({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mathContainer = containerRef.current;
    const mathJax = window.MathJax;
    if (!mathContainer || !mathJax?.Hub?.Queue) {
      return;
    }
    mathJax.Hub.Queue(["Typeset", mathJax.Hub, mathContainer]);
  }, [html]);

  return (
    <Box className="exam-question-body" ref={containerRef}>
      <Typography
        className="exam-question-html"
        component="div"
        sx={{ fontWeight: 700 }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </Box>
  );
});

const ChoiceText = memo(function ChoiceText({ html }: { html: string }) {
  return (
    <Typography
      component="div"
      className="exam-choice-text-html"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

export default ExamPage;

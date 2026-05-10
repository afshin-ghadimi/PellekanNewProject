import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Rating,
  TextField,
  Typography,
} from "@mui/material";
import EastRoundedIcon from "@mui/icons-material/EastRounded";
import {
  getNorouzAnswerSheet405V2,
  type GetNorouzAnswerSheet405Item,
  submitKanoonBookAnswerSheet,
} from "../api/exam";
import { submitComment } from "../api/comment";
import { isJamBandGrade } from "../utils/program-labels";
import { getUserIdFromToken } from "../utils/token";

type AnswerSheetParams = {
  gradeId: number;
  bookInfoId: number;
  courseId: number;
  orderId: number;
  levelId: number;
  title?: string;
  examNo?: number;
  mode?: "default" | "report" | "retry-wrong-noanswer" | "restart";
};

type QuestionItem = {
  questionNo: number;
  answer: number;
  key: number;
};

const options = ["1", "2", "3", "4"];

const YEAR_DIALOG_TITLE =
  "\u0627\u0646\u062a\u062e\u0627\u0628 \u0633\u0627\u0644 \u0686\u0627\u067e \u06a9\u062a\u0627\u0628";
const YEAR_DIALOG_QUESTION =
  "\u06a9\u062a\u0627\u0628 \u0634\u0645\u0627 \u0686\u0627\u067e \u0686\u0647 \u0633\u0627\u0644\u06cc \u0627\u0633\u062a\u061f";
const YEAR_DIALOG_INVALID_PARAMS_ERROR =
  "\u0627\u0637\u0644\u0627\u0639\u0627\u062a \u0622\u0632\u0645\u0648\u0646 \u0646\u0627\u0645\u0639\u062a\u0628\u0631 \u0627\u0633\u062a. \u0644\u0637\u0641\u0627 \u0628\u0647 \u0635\u0641\u062d\u0647 \u062f\u0631\u0633 \u0628\u0631\u06af\u0631\u062f\u06cc\u062f \u0648 \u062f\u0648\u0628\u0627\u0631\u0647 \u0648\u0627\u0631\u062f \u0634\u0648\u06cc\u062f.";
const BOOK_PAGE_DEFAULT_TITLE =
  "\u067e\u0627\u0633\u062e \u0628\u0631\u06af \u06a9\u062a\u0627\u0628";
const BOOK_PAGE_TITLE_PREFIX = "\u067e\u0627\u0633\u062e \u0628\u0631\u06af";
const BOOK_PAGE_EXAM_LABEL = "\u0622\u0632\u0645\u0648\u0646";
const BOOK_PAGE_ANSWERED_SUFFIX =
  "\u067e\u0627\u0633\u062e \u062f\u0627\u062f\u0647 \u0634\u062f\u0647";
const MODE_HINT_RETRY =
  "\u0633\u0648\u0627\u0644\u0627\u062a \u062f\u0631\u0633\u062a \u0642\u0641\u0644 \u0647\u0633\u062a\u0646\u062f \u0648 \u0641\u0642\u0637 \u063a\u0644\u0637/\u0646\u0632\u062f\u0647 \u0642\u0627\u0628\u0644 \u062a\u063a\u06cc\u06cc\u0631 \u0627\u0633\u062a";
const MODE_HINT_RESTART =
  "\u0634\u0631\u0648\u0639 \u062f\u0648\u0628\u0627\u0631\u0647 \u0622\u0632\u0645\u0648\u0646 \u0627\u0632 \u0627\u0648\u0644";
const CONFIRM_DIALOG_TITLE =
  "\u062a\u0627\u06cc\u06cc\u062f \u0627\u062a\u0645\u0627\u0645 \u067e\u0627\u0633\u062e\u200c\u0646\u0627\u0645\u0647";
const CONFIRM_DIALOG_TEXT =
  "\u0628\u0639\u062f \u0627\u0632 \u0627\u0631\u0633\u0627\u0644\u060c \u0627\u0645\u06a9\u0627\u0646 \u062a\u063a\u06cc\u06cc\u0631 \u067e\u0627\u0633\u062e\u200c\u0647\u0627 \u0648\u062c\u0648\u062f \u0646\u062f\u0627\u0631\u062f. \u0645\u0637\u0645\u0626\u0646 \u0647\u0633\u062a\u06cc\u062f\u061f";

const YEAR_DIALOG_EXCLUDED_GRADES = new Set([1, 3, 5, 35, 43, 45, 46]);
const DEFAULT_PRINT_YEAR: 1404 | 1405 = 1405;

const resolveNumber = (
  item: GetNorouzAnswerSheet405Item,
  camel: keyof GetNorouzAnswerSheet405Item,
  pascal: keyof GetNorouzAnswerSheet405Item,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

function BookPage() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isYearDialogOpen, setIsYearDialogOpen] = useState(false);
  const [pendingParams, setPendingParams] = useState<AnswerSheetParams | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isResultVisible, setIsResultVisible] = useState(false);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [lockedQuestionNos, setLockedQuestionNos] = useState<Set<number>>(
    new Set(),
  );
  const [modeHint, setModeHint] = useState<string | null>(null);
  const [sheetMeta, setSheetMeta] = useState<{
    title: string;
    examNo: number | null;
    gradeId: number;
    bookInfoId: number;
    orderId: number;
    goal: number | null;
    levelId: number;
  }>({
    title: BOOK_PAGE_DEFAULT_TITLE,
    examNo: null,
    gradeId: 0,
    bookInfoId: 0,
    orderId: 0,
    goal: null,
    levelId: 0,
  });
  const answeredCount = Object.keys(answers).length;
  const questionCount = questions.length;
  const bookResultTitle = useMemo(
    () =>
      isJamBandGrade(sheetMeta.gradeId)
        ? "کارنامه کتاب زرد"
        : "کارنامه کتاب نوروز",
    [sheetMeta.gradeId],
  );
  const [commentRating, setCommentRating] = useState<number | null>(null);
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSuccess, setCommentSuccess] = useState(false);
  const userId = useMemo(() => getUserIdFromToken() ?? "", []);

  const loadAnswerSheet = async (
    params: AnswerSheetParams,
    printYear: 1404 | 1405,
  ) => {
    const { gradeId, bookInfoId, courseId, orderId, levelId } = params;

    setIsLoading(true);
    setLoadError(null);
    setCommentSuccess(false);
    setCommentError(null);
    setCommentRating(null);
    setCommentText("");
    try {
      const payload = await getNorouzAnswerSheet405V2(
        gradeId,
        courseId,
        orderId,
        levelId,
        printYear,
      );
      const items = payload?.data ?? payload?.Data ?? [];
      const mappedRaw = items
        .map((item) => ({
          questionNo: resolveNumber(item, "questionNo", "QuestionNo"),
          answer: resolveNumber(item, "answer", "Answer"),
          key: resolveNumber(item, "key", "Key"),
          goal: resolveNumber(item, "goal", "Goal"),
        }))
        .filter((item) => item.questionNo > 0)
        .sort((a, b) => a.questionNo - b.questionNo);
      const mapped = Array.from(
        mappedRaw
          .reduce((acc, item) => {
            acc.set(item.questionNo, item);
            return acc;
          }, new Map<number, QuestionItem>())
          .values(),
      );

      const initialAnswers: Record<number, number> = {};
      for (const item of mapped) {
        if (item.answer >= 1 && item.answer <= 4) {
          initialAnswers[item.questionNo] = item.answer;
        }
      }

      const mode = params?.mode ?? "default";
      if (mode === "report") {
        setQuestions(mapped);
        setAnswers(initialAnswers);
        setLockedQuestionNos(new Set());
        setIsResultVisible(true);
        setModeHint(null);
      } else if (mode === "retry-wrong-noanswer") {
        const locked = new Set<number>();
        const retryInitialAnswers: Record<number, number> = {};
        for (const question of mapped) {
          const selectedAnswer = initialAnswers[question.questionNo] ?? 0;
          if (
            selectedAnswer >= 1 &&
            selectedAnswer <= 4 &&
            selectedAnswer === question.key
          ) {
            locked.add(question.questionNo);
            retryInitialAnswers[question.questionNo] = selectedAnswer;
          }
        }

        setQuestions(mapped);
        setAnswers(retryInitialAnswers);
        setLockedQuestionNos(locked);
        setIsResultVisible(false);
        setModeHint(MODE_HINT_RETRY);
      } else if (mode === "restart") {
        setQuestions(mapped);
        setAnswers({});
        setLockedQuestionNos(new Set());
        setIsResultVisible(false);
        setModeHint(MODE_HINT_RESTART);
      } else {
        setQuestions(mapped);
        setAnswers(initialAnswers);
        setLockedQuestionNos(new Set());
        setIsResultVisible(false);
        setModeHint(null);
      }

      const firstGoal =
        mappedRaw.find((m) => typeof m.goal === "number" && m.goal >= 0)
          ?.goal ?? null;

      setSheetMeta({
        title: params?.title?.trim()
          ? `${BOOK_PAGE_TITLE_PREFIX} ${params.title}`
          : BOOK_PAGE_DEFAULT_TITLE,
        examNo:
          typeof params?.examNo === "number" && params.examNo > 0
            ? params.examNo
            : null,
        gradeId,
        bookInfoId,
        orderId,
        goal: firstGoal,
        levelId,
      });
    } catch (error) {
      console.error(
        "Ø®Ø·Ø§ Ø¯Ø± Ø¯Ø±ÛŒØ§ÙØª Ù¾Ø§Ø³Ø®â€ŒØ¨Ø±Ú¯ Ø¯Ø± ØµÙØ­Ù‡ Ù¾Ø§Ø³Ø®â€ŒØ¨Ø±Ú¯",
        error,
      );
      setLoadError(YEAR_DIALOG_INVALID_PARAMS_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const raw = localStorage.getItem("selected_answer_sheet_params");
    if (!raw) {
      setLoadError(YEAR_DIALOG_INVALID_PARAMS_ERROR);
      setIsLoading(false);
      return;
    }

    let params: AnswerSheetParams | null = null;
    try {
      params = JSON.parse(raw) as AnswerSheetParams;
    } catch {
      setLoadError(YEAR_DIALOG_INVALID_PARAMS_ERROR);
      setIsLoading(false);
      return;
    }

    const { gradeId, bookInfoId, courseId, orderId, levelId } = params;
    if (
      !Number.isFinite(gradeId) ||
      !Number.isFinite(bookInfoId) ||
      !Number.isFinite(courseId) ||
      !Number.isFinite(orderId) ||
      !Number.isFinite(levelId) ||
      gradeId <= 0 ||
      bookInfoId <= 0 ||
      courseId <= 0 ||
      orderId <= 0 ||
      levelId <= 0
    ) {
      setLoadError(YEAR_DIALOG_INVALID_PARAMS_ERROR);
      setIsLoading(false);
      return;
    }

    setPendingParams(params);
    if (YEAR_DIALOG_EXCLUDED_GRADES.has(params.gradeId)) {
      void loadAnswerSheet(params, DEFAULT_PRINT_YEAR);
      return;
    }

    setIsYearDialogOpen(true);
    setIsLoading(false);
  }, []);

  const toPersianDigits = (value: string) =>
    value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
  const formatTrailingMinus = (value: number) => {
    if (value < 0) {
      return `${toPersianDigits(String(Math.abs(value)))}-`;
    }
    return toPersianDigits(String(value));
  };
  const answeredSummary = `${toPersianDigits(String(answeredCount))} از ${toPersianDigits(String(questionCount))}`;
  const editableQuestionCount = questions.filter(
    (question) => !lockedQuestionNos.has(question.questionNo),
  ).length;

  const examMetaText = useMemo(() => {
    if (!sheetMeta.examNo) {
      return `${answeredCount} / ${questionCount} ${BOOK_PAGE_ANSWERED_SUFFIX}`;
    }
    return `${BOOK_PAGE_EXAM_LABEL} ${toPersianDigits(String(sheetMeta.examNo))} • ${answeredCount} / ${questionCount}`;
  }, [answeredCount, questionCount, sheetMeta.examNo]);

  const resultSummary = useMemo(() => {
    if (!isResultVisible) {
      return null;
    }

    let correctCount = 0;
    let wrongCount = 0;
    let noAnswerCount = 0;

    for (const question of questions) {
      const selectedAnswer = answers[question.questionNo] ?? 0;
      if (selectedAnswer < 1 || selectedAnswer > 4) {
        noAnswerCount += 1;
        continue;
      }

      if (selectedAnswer === question.key) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
    }

    const reportPercent =
      questionCount > 0
        ? Math.round(((correctCount - wrongCount / 3) / questionCount) * 100)
        : 0;
    const scoreFromTen =
      questionCount > 0
        ? Math.max(
            0,
            Math.min(
              10,
              Math.round(
                ((correctCount - wrongCount / 3) / questionCount) * 10,
              ),
            ),
          )
        : 0;

    return {
      correctCount,
      wrongCount,
      noAnswerCount,
      reportPercent,
      scoreFromTen,
      stringPercent:
        reportPercent === 0 ? "۰" : formatTrailingMinus(reportPercent),
    };
  }, [isResultVisible, questionCount, questions, answers]);

  const donutPercent = Math.max(
    0,
    Math.min(100, resultSummary?.reportPercent ?? 0),
  );
  const donutColor =
    donutPercent < 25
      ? "#ef4444"
      : donutPercent < 50
        ? "#facc15"
        : donutPercent < 75
          ? "#22c55e"
          : "#14b8a6";

  const handleSelectAnswer = (question: number, option: number) => {
    if (isResultVisible) {
      return;
    }
    if (lockedQuestionNos.has(question)) {
      return;
    }

    setAnswers((prev) => {
      if (prev[question] === option) {
        const { [question]: _removed, ...rest } = prev;
        return rest;
      }

      return {
        ...prev,
        [question]: option,
      };
    });
  };

  const handleOpenConfirm = () => {
    setSubmitError(null);
    setIsConfirmOpen(true);
  };

  const handleCloseConfirm = () => {
    setIsConfirmOpen(false);
  };

  const handleConfirmSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await submitKanoonBookAnswerSheet({
        gradeId: sheetMeta.gradeId,
        bookInfoId: sheetMeta.bookInfoId,
        orderId: sheetMeta.orderId,
        answers: questions
          .filter((question) => !lockedQuestionNos.has(question.questionNo))
          .map((question) => ({
            questionNo: question.questionNo,
            answer: answers[question.questionNo] ?? 0,
          })),
      });

      setIsResultVisible(true);
      setIsConfirmOpen(false);
    } catch (error) {
      console.error("خطا در ثبت پاسخ‌برگ در صفحه پاسخ‌برگ", error);
      setSubmitError("ثبت پاسخ‌برگ ناموفق بود. لطفا دوباره تلاش کنید.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitComment = async () => {
    setCommentError(null);
    if (!userId) {
      setCommentError("کاربر شناسایی نشد. لطفاً دوباره وارد شوید.");
      return;
    }

    if (!commentRating || commentRating < 1) {
      setCommentError("لطفاً یک امتیاز برای کتاب انتخاب کنید.");
      return;
    }

    if (!commentText.trim()) {
      setCommentError("لطفاً متن نظر خود را بنویسید.");
      return;
    }

    setCommentSubmitting(true);
    try {
      await submitComment({
        userID: userId,
        rate: commentRating,
        description: commentText.trim(),
        bookInfoId: sheetMeta.bookInfoId > 0 ? sheetMeta.bookInfoId : undefined,
        order: sheetMeta.orderId > 0 ? sheetMeta.orderId : undefined,
        level: sheetMeta.levelId > 0 ? sheetMeta.levelId : undefined,
      });

      setCommentSuccess(true);
      setCommentRating(null);
      setCommentText("");
    } catch (error) {
      console.error("خطا در ثبت نظر کتاب", error);
      setCommentError("ثبت نظر ناموفق بود. لطفاً دوباره تلاش کنید.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSelectPrintYear = (year: 1404 | 1405) => {
    if (!pendingParams) {
      setLoadError(YEAR_DIALOG_INVALID_PARAMS_ERROR);
      setIsYearDialogOpen(false);
      return;
    }

    setIsYearDialogOpen(false);
    void loadAnswerSheet(pendingParams, year);
  };

  const handleBackToSubject = () => {
    navigate(-1);
  };

  return (
    <Box className="book-page">
      <Paper className="answer-sheet-card" elevation={0}>
        <Box className="answer-sheet-header">
          <Box className="answer-sheet-header-content">
            <Box className="answer-sheet-title-row">
              <Button
                className="answer-sheet-back-btn"
                onClick={handleBackToSubject}
                aria-label="بازگشت"
                startIcon={<EastRoundedIcon />}
              >
                جزوه شخصی
              </Button>
              <Typography className="answer-sheet-title">
                {sheetMeta.title}
              </Typography>
            </Box>
            <Typography className="answer-sheet-meta">
              {examMetaText}
            </Typography>
            {modeHint ? (
              <Typography className="answer-sheet-meta">{modeHint}</Typography>
            ) : null}
          </Box>
        </Box>

        {isLoading ? (
          <Typography className="answer-sheet-meta">
            در حال دریافت پاسخ‌برگ...
          </Typography>
        ) : null}

        {!isLoading && loadError ? (
          <Typography className="answer-sheet-meta">{loadError}</Typography>
        ) : null}

        {/* Result section moved below for box layout */}

        {/* Comment section moved below for boxed layout */}

        {/* Answer review moved below as its own box */}

        {!isLoading && !loadError && !isResultVisible ? (
          <>
            <Box className="answer-sheet-grid">
              {questions.map((questionItem) => {
                const isLocked = lockedQuestionNos.has(questionItem.questionNo);
                return (
                  <Box key={questionItem.questionNo} className="answer-row">
                    <Typography className="answer-row-number">
                      {questionItem.questionNo}
                    </Typography>
                    <Box className="answer-options">
                      {options.map((optionLabel, optionIndex) => {
                        const option = optionIndex + 1;
                        const isSelected =
                          answers[questionItem.questionNo] === option;
                        const extraClass =
                          isLocked && isSelected
                            ? "is-locked-correct"
                            : isSelected
                              ? "is-selected"
                              : "";

                        return (
                          <button
                            key={`${questionItem.questionNo}-${option}`}
                            type="button"
                            className={`answer-option ${extraClass}`.trim()}
                            onClick={() =>
                              handleSelectAnswer(
                                questionItem.questionNo,
                                option,
                              )
                            }
                            aria-label={`سوال ${questionItem.questionNo} گزینه ${optionLabel}`}
                            disabled={isLocked}
                          >
                            {optionLabel}
                          </button>
                        );
                      })}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </>
        ) : null}

        {!isResultVisible ? (
          <Box className="answer-sheet-submit-wrap">
            <Button
              type="button"
              className="answer-sheet-submit-button"
              onClick={handleOpenConfirm}
              disabled={
                isLoading || Boolean(loadError) || editableQuestionCount === 0
              }
            >
              ثبت پاسخ‌نامه
            </Button>
          </Box>
        ) : null}

        {!isLoading && !loadError && isResultVisible && resultSummary ? (
          <Box className="">
            <Typography className="book-result-title">
              {bookResultTitle}
            </Typography>
            <Box className="book-result-top">
              <Box className="book-result-chart">
                <CircularProgress
                  variant="determinate"
                  value={100}
                  size="100%"
                  thickness={5}
                  className="book-result-track"
                />
                <CircularProgress
                  variant="determinate"
                  value={donutPercent}
                  size="100%"
                  thickness={5}
                  className="book-result-progress"
                  sx={{ color: donutColor }}
                />
                <Box className="book-result-center">
                  <Typography className="book-result-value">
                    {resultSummary.stringPercent}
                  </Typography>
                  <Typography className="book-result-text">
                    درصد کارنامه
                  </Typography>
                </Box>
              </Box>
            </Box>
            <Box className="book-result-statuses">
              <Box className="book-result-status-card">
                <Box className="book-result-status-pill status-correct">
                  <Typography className="book-result-status-value">
                    {toPersianDigits(String(resultSummary.correctCount))}
                  </Typography>
                </Box>
                <Typography className="book-result-status-label">
                  درست
                </Typography>
              </Box>
              <Box className="book-result-status-card">
                <Box className="book-result-status-pill status-wrong">
                  <Typography className="book-result-status-value">
                    {toPersianDigits(String(resultSummary.wrongCount))}
                  </Typography>
                </Box>
                <Typography className="book-result-status-label">
                  غلط
                </Typography>
              </Box>
              <Box className="book-result-status-card">
                <Box className="book-result-status-pill status-no-answer">
                  <Typography className="book-result-status-value">
                    {toPersianDigits(String(resultSummary.noAnswerCount))}
                  </Typography>
                </Box>
                <Typography className="book-result-status-label">
                  بدون پاسخ
                </Typography>
              </Box>
            </Box>
            <Box className="book-result-inline-stats">
              <Box className="book-result-inline-item">
                <Typography className="book-result-item-label">
                  نمره از ۱۰
                </Typography>
                <Typography className="book-result-item-value">
                  {toPersianDigits(String(resultSummary.scoreFromTen))}
                </Typography>
              </Box>
              {sheetMeta.goal !== null ? (
                <Box className="book-result-inline-item">
                  <Typography className="book-result-item-label">
                    هدف
                  </Typography>
                  <Typography className="book-result-item-value">
                    {toPersianDigits(String(sheetMeta.goal))} از ۱۰
                  </Typography>
                </Box>
              ) : null}
            </Box>
          </Box>
        ) : null}
      </Paper>

      {!isLoading && !loadError && isResultVisible && !commentSuccess ? (
        <Box className="book-comment-panel">
          <Typography className="book-comment-title">
            تجربه‌تان از این کتاب را با دیگران به اشتراک بگذارید
          </Typography>
          <Typography className="book-comment-subtitle">
            یک امتیاز و نظر کوتاه بنویسید تا هم برای خودتان یادداشت شود و هم به
            بقیه دانش‌آموزان کمک کند.
          </Typography>
          <Box className="book-comment-rating-row">
            <Typography className="book-comment-rating-label">
              امتیاز کتاب
            </Typography>
            <Rating
              value={commentRating}
              onChange={(_, value) => setCommentRating(value)}
              precision={1}
              size="large"
              sx={{
                color: "#facc15",
                "& .MuiRating-iconEmpty": {
                  color: "#cbd5e1",
                },
              }}
              dir="ltr"
            />
          </Box>
          <Paper elevation={0} className="book-comment-input-panel">
            <TextField
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="متن نظر خود را بنویسید..."
              multiline
              rows={4}
              fullWidth
              variant="standard"
              className="book-comment-input"
              InputProps={{
                disableUnderline: true,
              }}
            />
          </Paper>
          {commentError ? (
            <Typography className="book-comment-error">
              {commentError}
            </Typography>
          ) : null}
          <Box className="book-comment-actions">
            <Box className="book-comment-hint">
              نظر شما بعد از بررسی اولیه نمایش داده می‌شود.
            </Box>
            <Button
              type="button"
              variant="contained"
              color="primary"
              onClick={handleSubmitComment}
              disabled={commentSubmitting}
            >
              {commentSubmitting ? "در حال ارسال..." : "ثبت نظر و امتیاز"}
            </Button>
          </Box>
        </Box>
      ) : null}

      {!isLoading && !loadError && isResultVisible && commentSuccess ? (
        <Box className="book-comment-success">
          <Typography className="book-comment-success-text">
            نظر شما با موفقیت ثبت شد. ممنون از بازخوردتان.
          </Typography>
        </Box>
      ) : null}

      {!isLoading && !loadError && isResultVisible && questions.length > 0 ? (
        <Box className="book-result-card">
          <Box className="answer-review-section">
            <Typography className="answer-review-title">
              مرور پاسخ‌برگ
            </Typography>
            <Box className="answer-review-list">
              {questions.map((questionItem) => {
                const selectedAnswer = answers[questionItem.questionNo] ?? 0;
                const status =
                  selectedAnswer === 0
                    ? "نزده"
                    : selectedAnswer === questionItem.key
                      ? "درست"
                      : "اشتباه";
                return (
                  <Box
                    key={questionItem.questionNo}
                    className="answer-review-row"
                  >
                    <Typography className="answer-review-number">
                      {toPersianDigits(String(questionItem.questionNo))}
                    </Typography>
                    <Typography className="answer-review-meta">
                      پاسخ شما:{" "}
                      {selectedAnswer > 0
                        ? toPersianDigits(String(selectedAnswer))
                        : "-"}
                    </Typography>
                    <Typography className="answer-review-meta">
                      پاسخ صحیح:{" "}
                      {toPersianDigits(String(questionItem.key)) || "-"}
                    </Typography>
                    <Typography
                      className={`answer-review-status status-${status}`}
                    >
                      {status}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>
      ) : null}

      <Dialog
        open={isYearDialogOpen}
        onClose={() => undefined}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "answer-sheet-dialog" }}
      >
        <DialogTitle className="answer-sheet-dialog-title">
          {YEAR_DIALOG_TITLE}
        </DialogTitle>
        <DialogContent className="answer-sheet-dialog-content">
          <Typography className="answer-sheet-dialog-text">
            {YEAR_DIALOG_QUESTION}
          </Typography>
        </DialogContent>
        <DialogActions className="answer-sheet-dialog-actions">
          <Button
            type="button"
            className="answer-sheet-dialog-cancel"
            onClick={() => handleSelectPrintYear(1404)}
          >
            1404
          </Button>
          <Button
            type="button"
            className="answer-sheet-dialog-confirm"
            onClick={() => handleSelectPrintYear(1405)}
          >
            1405
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isConfirmOpen}
        onClose={handleCloseConfirm}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "answer-sheet-dialog" }}
      >
        <DialogTitle className="answer-sheet-dialog-title">
          {CONFIRM_DIALOG_TITLE}
        </DialogTitle>
        <DialogContent className="answer-sheet-dialog-content">
          <Typography className="answer-sheet-dialog-text">
            {CONFIRM_DIALOG_TEXT}
          </Typography>
          {submitError ? (
            <Typography className="answer-sheet-dialog-text">
              {submitError}
            </Typography>
          ) : null}
          <Box className="answer-sheet-dialog-stats">
            <Box className="answer-sheet-dialog-stat">
              <Typography className="answer-sheet-dialog-stat-label">
                تعداد پاسخ‌ها
              </Typography>
              <Typography className="answer-sheet-dialog-stat-value">
                {answeredSummary}
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions className="answer-sheet-dialog-actions">
          <Button
            type="button"
            className="answer-sheet-dialog-cancel"
            onClick={handleCloseConfirm}
          >
            انصراف
          </Button>
          <Button
            type="button"
            className="answer-sheet-dialog-confirm"
            onClick={handleConfirmSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "در حال ثبت..." : "تایید اتمام"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default BookPage;

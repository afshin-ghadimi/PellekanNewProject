import { useEffect, useMemo, useState } from "react";
import { Box, Button, IconButton, Paper, Typography } from "@mui/material";
import EastRoundedIcon from "@mui/icons-material/EastRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import { useNavigate, useSearchParams } from "react-router-dom";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import {
  getPersonalReport,
  getPersonalReportHtml,
  type GetPersonalReportHtmlItem,
  type GetPersonalReportItem,
} from "../api/exam";
import { safeMessage } from "../utils/message";
import { decodeApiHtml, normalizeApiMathText } from "../utils/text";

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

const toFaDigitsText = (value?: string | null) =>
  typeof value === "string"
    ? value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)])
    : (value ?? "");

const resolveNumber = (
  item: GetPersonalReportItem,
  camel: keyof GetPersonalReportItem,
  pascal: keyof GetPersonalReportItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveHtmlString = (
  item: GetPersonalReportHtmlItem,
  camel: keyof GetPersonalReportHtmlItem,
  pascal: keyof GetPersonalReportHtmlItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? toFaDigitsText(decodeApiHtml(value)) : "";
};

const resolveHtmlNumber = (
  item: GetPersonalReportHtmlItem,
  camel: keyof GetPersonalReportHtmlItem,
  pascal: keyof GetPersonalReportHtmlItem,
) => {
  const rawItem = item as Record<string, unknown>;
  const value =
    item[camel] ??
    item[pascal] ??
    rawItem[String(camel).toLowerCase()] ??
    rawItem[String(pascal).toLowerCase()];
  const numberValue =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number.parseInt(value, 10)
        : 0;
  return Number.isFinite(numberValue) ? numberValue : 0;
};

const resolveMathHtmlString = (
  item: GetPersonalReportHtmlItem,
  camel: keyof GetPersonalReportHtmlItem,
  pascal: keyof GetPersonalReportHtmlItem,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? normalizeApiMathText(value) : "";
};

const escapeText = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const safeFilePart = (value: string) =>
  value
    .trim()
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, "-")
    .slice(0, 70);

const applyAntiCopyTexture = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  const { width, height } = canvas;
  context.save();

  context.globalAlpha = 0.08;
  context.strokeStyle = "#9ca3af";
  context.lineWidth = Math.max(1, Math.round(width / 1200));
  for (let x = -height; x < width + height; x += 44) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + height, height);
    context.stroke();
  }

  context.globalAlpha = 0.045;
  context.fillStyle = "#111827";
  const dotsCount = Math.floor((width * height) / 5200);
  for (let index = 0; index < dotsCount; index += 1) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    context.fillRect(x, y, 1, 1);
  }

  context.restore();
};

const configureMathJaxLikeExamPage = () => {
  const mathJax = window.MathJax;
  if (!mathJax?.Hub?.Config) {
    return;
  }

  mathJax.Hub.Config({
    MMLorHTML: { prefer: "HTML" },
    tex2jax: {
      inlineMath: [
        ["$", "$"],
        ["\\(", "\\)"],
      ],
      displayMath: [
        ["$$", "$$"],
        ["\\[", "\\]"],
      ],
      processEscapes: true,
      processEnvironments: true,
    },
    displayAlign: "center",
    "HTML-CSS": {
      styles: { ".MathJax_Display": { margin: 0 } },
      linebreaks: { automatic: true },
    },
  });
};

function getTypeTitle(type: number) {
  if (type === 1) return "یک‌بار غلط";
  if (type === 2) return "دو‌بار غلط";
  return "بدون پاسخ";
}

function PersonalAnswerSheetPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isPdfDownloading, setIsPdfDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [items, setItems] = useState<GetPersonalReportItem[]>([]);

  const courseId = Number.parseInt(searchParams.get("courseId") ?? "0", 10);
  const type = Number.parseInt(searchParams.get("type") ?? "0", 10);
  const courseTitle = searchParams.get("courseTitle") ?? "";

  const pageTitle = useMemo(() => getTypeTitle(type), [type]);
  const questionsCountText = useMemo(
    () => toFaDigits(String(items.length)),
    [items.length],
  );

  const loadData = async () => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);

    if (
      !Number.isFinite(gradeId) ||
      gradeId <= 0 ||
      courseId <= 0 ||
      type <= 0
    ) {
      setError("پارامترهای صفحه نامعتبر است.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const payload = await getPersonalReport(gradeId, courseId, type);
      const status = payload?.status ?? payload?.Status ?? 200;
      if (status >= 400) {
        setError(
          safeMessage(
            payload?.message ?? payload?.Message,
            "دریافت پاسخ‌برگ با خطا مواجه شد.",
          ),
        );
        setItems([]);
        return;
      }

      const rows = payload?.data ?? payload?.Data ?? [];
      rows.sort(
        (a, b) =>
          resolveNumber(a, "questionNo", "QuestionNo") -
          resolveNumber(b, "questionNo", "QuestionNo"),
      );
      setItems(rows);
    } catch (err) {
      console.error("خطا در دریافت پاسخ‌برگ شخصی", err);
      setError("ارتباط با سرور برقرار نشد.");
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [courseId, type]);

  const getGradeId = () => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    return Number.parseInt(String(gradeIdRaw ?? ""), 10);
  };

  const buildPdfMarkup = (questions: GetPersonalReportHtmlItem[]) => {
    const title = courseTitle
      ? `سوالات ${courseTitle}`
      : "سوالات پاسخ‌برگ شخصی";
    const subtitle = `${pageTitle} - ${toFaDigits(questions.length)} سوال`;
    const questionBlocks = questions
      .map((question, index) => {
        const questionNo =
          resolveHtmlNumber(question, "questionNo", "QuestionNo") || index + 1;
        const questionBody = resolveMathHtmlString(
          question,
          "questionBody",
          "QuestionBody",
        );
        const questionPic = resolveHtmlString(
          question,
          "questionpic",
          "Questionpic",
        );
        const choices = [
          resolveMathHtmlString(question, "choice1", "Choice1"),
          resolveMathHtmlString(question, "choice2", "Choice2"),
          resolveMathHtmlString(question, "choice3", "Choice3"),
          resolveMathHtmlString(question, "choice4", "Choice4"),
        ].filter((choice) => choice.trim().length > 0);

        const choicesMarkup = choices
          .map(
            (choice, choiceIndex) => `
              <div class="pdf-choice">
                <span class="pdf-choice-index">${toFaDigits(choiceIndex + 1)}</span>
                <div class="pdf-choice-body">${choice}</div>
              </div>
            `,
          )
          .join("");

        return `
          <section class="pdf-question">
            <div class="pdf-question-title">سوال ${toFaDigits(questionNo)}</div>
            <div class="pdf-question-body">${questionBody || "متن سوال ثبت نشده است."}</div>
            ${questionPic ? `<div class="pdf-question-image">${questionPic}</div>` : ""}
            ${choicesMarkup ? `<div class="pdf-choices">${choicesMarkup}</div>` : ""}
          </section>
        `;
      })
      .join("");

    return `
      <div class="personal-pdf-root">
        <style>
          .personal-pdf-root {
            width: 794px;
            box-sizing: border-box;
            padding: 28px;
            direction: rtl;
            background: #ffffff;
            color: #111827;
            font-family: Vazirmatn, Tahoma, Arial, sans-serif;
            line-height: 1.9;
          }
          .pdf-content {
            display: grid;
            gap: 14px;
          }
          .pdf-header {
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 14px;
            margin-bottom: 18px;
          }
          .pdf-title {
            font-size: 26px;
            font-weight: 900;
            margin-bottom: 6px;
          }
          .pdf-subtitle {
            font-size: 15px;
            font-weight: 700;
            color: #4b5563;
          }
          .pdf-question {
            break-inside: avoid;
            page-break-inside: avoid;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            padding: 14px 16px;
            background: #ffffff;
          }
          .pdf-question-title {
            display: inline-flex;
            align-items: center;
            border-radius: 999px;
            background: #3a145f;
            color: #ffffff;
            font-size: 14px;
            font-weight: 900;
            padding: 3px 12px;
            margin-bottom: 10px;
          }
          .pdf-question-body,
          .pdf-choice-body {
            font-size: 16px;
            font-weight: 650;
          }
          .pdf-question-body img,
          .pdf-question-image img,
          .pdf-choice-body img {
            max-width: 100%;
            height: auto;
          }
          .pdf-choices {
            display: grid;
            gap: 8px;
            margin-top: 12px;
          }
          .pdf-choice {
            display: grid;
            grid-template-columns: 28px minmax(0, 1fr);
            gap: 8px;
            align-items: start;
            border: 1px solid #edf0f4;
            border-radius: 8px;
            padding: 8px 10px;
            background: #f9fafb;
          }
          .pdf-choice-index {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: #e5e7eb;
            color: #111827;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            font-weight: 900;
          }
        </style>
        <header class="pdf-header">
          <div class="pdf-title">${escapeText(title)}</div>
          <div class="pdf-subtitle">${escapeText(subtitle)}</div>
        </header>
        <main class="pdf-content">${questionBlocks}</main>
      </div>
    `;
  };

  const typesetMathJax = (element: HTMLElement) =>
    new Promise<void>((resolve) => {
      const mathJax = window.MathJax;
      if (!mathJax?.Hub?.Queue) {
        resolve();
        return;
      }

      configureMathJaxLikeExamPage();
      const finish = () => window.requestAnimationFrame(() => resolve());
      if (mathJax.InputJax?.TeX) {
        mathJax.Hub.Queue(
          ["resetEquationNumbers", mathJax.InputJax.TeX],
          ["Typeset", mathJax.Hub, element],
          finish,
        );
        return;
      }

      mathJax.Hub.Queue(["Typeset", mathJax.Hub, element], finish);
    });

  const handleDownloadQuestionsPdf = async () => {
    const gradeId = getGradeId();
    if (
      !Number.isFinite(gradeId) ||
      gradeId <= 0 ||
      courseId <= 0 ||
      type <= 0
    ) {
      setPdfError("پارامترهای صفحه برای دانلود PDF نامعتبر است.");
      return;
    }

    setIsPdfDownloading(true);
    setPdfError(null);

    const pdfContainer = document.createElement("div");
    try {
      const payload = await getPersonalReportHtml(gradeId, courseId, type);
      const status = payload?.status ?? payload?.Status ?? 200;
      if (status >= 400) {
        setPdfError(
          safeMessage(
            payload?.message ?? payload?.Message,
            "دریافت سوالات برای PDF با خطا مواجه شد.",
          ),
        );
        return;
      }

      const questions = payload?.data ?? payload?.Data ?? [];
      if (questions.length === 0) {
        setPdfError("سوالی برای دانلود پیدا نشد.");
        return;
      }

      pdfContainer.style.position = "fixed";
      pdfContainer.style.top = "-10000px";
      pdfContainer.style.left = "-10000px";
      pdfContainer.style.background = "#ffffff";
      pdfContainer.innerHTML = buildPdfMarkup(questions);
      document.body.appendChild(pdfContainer);

      const pdfRoot = pdfContainer.querySelector(
        ".personal-pdf-root",
      ) as HTMLElement | null;
      if (!pdfRoot) {
        throw new Error("PDF root was not created.");
      }

      await typesetMathJax(pdfRoot);

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "a4",
        compress: true,
      });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      const contentHeight = pageHeight - margin * 2;

      const renderElementToPdf = async (
        element: HTMLElement,
        y: number,
        forceNewPage = false,
      ) => {
        const canvas = await html2canvas(element, {
          scale: 2,
          backgroundColor: "#ffffff",
          useCORS: true,
          logging: false,
        });
        applyAntiCopyTexture(canvas);
        const imageData = canvas.toDataURL("image/jpeg", 0.82);
        const naturalHeight = (canvas.height * contentWidth) / canvas.width;
        const imageHeight =
          naturalHeight > contentHeight ? contentHeight : naturalHeight;

        if (forceNewPage || y + imageHeight > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }

        doc.addImage(
          imageData,
          "JPEG",
          margin,
          y,
          contentWidth,
          imageHeight,
          undefined,
          "FAST",
        );
        return y + imageHeight + 10;
      };

      const header = pdfRoot.querySelector(".pdf-header") as HTMLElement | null;
      let currentY = margin;
      if (header) {
        currentY = await renderElementToPdf(header, currentY);
      }

      const questionElements = Array.from(
        pdfRoot.querySelectorAll(".pdf-question"),
      ) as HTMLElement[];

      for (const questionElement of questionElements) {
        currentY = await renderElementToPdf(questionElement, currentY);
      }

      const fileTitle = safeFilePart(courseTitle || "personal-questions");
      doc.save(`${fileTitle || "personal-questions"}.pdf`);
    } catch (err) {
      console.error("خطا در دانلود PDF سوالات", err);
      setPdfError("دانلود PDF سوالات ناموفق بود. دوباره تلاش کنید.");
    } finally {
      pdfContainer.remove();
      setIsPdfDownloading(false);
    }
  };

  return (
    <Box className="book-page">
      <Paper className="answer-sheet-card" elevation={0}>
        <Box className="answer-sheet-header">
          <Box className="answer-sheet-header-content">
            <Box className="answer-sheet-title-row">
              <IconButton
                className="answer-sheet-back-btn"
                onClick={() => navigate(-1)}
                aria-label="بازگشت"
              >
                <EastRoundedIcon />
              </IconButton>
              <Typography className="answer-sheet-title">
                {courseTitle ? `پاسخ برگ ${courseTitle}` : "پاسخ برگ شخصی"}
              </Typography>
            </Box>
            <Typography className="answer-sheet-meta">{pageTitle}</Typography>
          </Box>
          <Box className="personal-answer-header-actions">
            <Button
              type="button"
              className="personal-answer-pdf-button"
              startIcon={<DownloadRoundedIcon />}
              onClick={() => void handleDownloadQuestionsPdf()}
              disabled={isLoading || isPdfDownloading || items.length === 0}
            >
              {isPdfDownloading ? "در حال آماده‌سازی..." : "دانلود PDF سوالات"}
            </Button>
            <Box className="answer-sheet-timer">
              <Typography className="answer-sheet-timer-label">
                تعداد سوال
              </Typography>
              <Typography className="answer-sheet-timer-value">
                {questionsCountText}
              </Typography>
            </Box>
          </Box>
        </Box>

        {pdfError ? (
          <Typography className="answer-sheet-meta personal-answer-pdf-error">
            {pdfError}
          </Typography>
        ) : null}

        {isLoading ? (
          <Typography className="answer-sheet-meta">
            در حال دریافت سوالات...
          </Typography>
        ) : null}

        {!isLoading && error ? (
          <>
            <Typography className="answer-sheet-meta">{error}</Typography>
            <Box className="answer-sheet-submit-wrap">
              <Button
                type="button"
                className="answer-sheet-submit-button"
                onClick={() => void loadData()}
              >
                تلاش مجدد
              </Button>
            </Box>
          </>
        ) : null}

        {!isLoading && !error ? (
          <>
            {items.length === 0 ? (
              <Typography className="answer-sheet-meta">
                سوالی برای این دسته‌بندی پیدا نشد.
              </Typography>
            ) : (
              <>
                <Typography className="book-review-title">
                  مرور پاسخ‌برگ
                </Typography>
                <Box className="book-review-list">
                  {items.map((item, index) => (
                    <Box
                      key={`${resolveNumber(item, "questionNo", "QuestionNo")}-${index}`}
                      className="book-review-row"
                    >
                      <Typography className="book-review-cell">
                        سوال شماره
                      </Typography>
                      <Typography className="answer-row-number">
                        {toFaDigits(
                          resolveNumber(item, "questionNo", "QuestionNo"),
                        )}
                      </Typography>
                      <Typography className="book-review-cell">
                        {pageTitle}
                      </Typography>
                      <Typography className="book-review-state is-wrong">
                        نیاز به مرور
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </>
            )}
          </>
        ) : null}
      </Paper>
    </Box>
  );
}

export default PersonalAnswerSheetPage;

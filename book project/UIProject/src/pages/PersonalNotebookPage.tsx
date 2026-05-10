import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useNavigate } from "react-router-dom";
import {
  getPersonalReportCourseList,
  type GetPersonalReportCourseListItem,
} from "../api/exam";
import { safeMessage } from "../utils/message";
import {
  getProgramWord,
  getStoredGradeId,
} from "../utils/program-labels";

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

function PersonalNotebookPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<GetPersonalReportCourseListItem[]>([]);
  const gradeId = getStoredGradeId();
  const programWord = getProgramWord(gradeId);

  const openAnswerSheet = (
    courseId: number,
    courseTitle: string,
    type: number,
  ) => {
    if (courseId <= 0 || type <= 0) {
      return;
    }

    navigate(
      `/personal-answer-sheet?courseId=${courseId}&type=${type}&courseTitle=${encodeURIComponent(courseTitle)}`,
    );
  };

  const loadData = async () => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
    if (!Number.isFinite(gradeId) || gradeId <= 0) {
      setError("پایه تحصیلی نامعتبر است.");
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

      const rows = payload?.data ?? payload?.Data ?? [];
      setItems(rows);
    } catch (err) {
      console.error("خطا در دریافت جزوه شخصی", err);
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
    oneWrong: number;
    twoWrong: number;
    notAnswered: number;
  }>(
    () =>
      items.reduce<{ oneWrong: number; twoWrong: number; notAnswered: number }>(
        (acc, item) => ({
          oneWrong: acc.oneWrong + resolveNumber(item, "oneWrong", "OneWrong"),
          twoWrong: acc.twoWrong + resolveNumber(item, "twoWrong", "TwoWrong"),
          notAnswered:
            acc.notAnswered + resolveNumber(item, "notAnswered", "NotAnswered"),
        }),
        { oneWrong: 0, twoWrong: 0, notAnswered: 0 },
      ),
    [items],
  );

  return (
    <Box className="personal-notebook-root">
      <Paper className="personal-notebook-header" elevation={0}>
        <Box className="personal-notebook-title-row">
          <Button
            className="personal-notebook-back"
            startIcon={<ArrowForwardRoundedIcon />}
            onClick={() => navigate(-1)}
          >
            بازگشت
          </Button>
          <Typography className="personal-notebook-title">جزوه شخصی</Typography>
        </Box>
        <Typography className="personal-notebook-subtitle">
          گزارش درس‌ها بر اساس تعداد غلط و بدون پاسخ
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
                    {toFaDigits(total.oneWrong)}
                  </Typography>
                  <Typography className="label">یک‌بار غلط</Typography>
                </Box>
                <Box className="personal-notebook-total-item">
                  <Typography className="value">
                    {toFaDigits(total.twoWrong)}
                  </Typography>
                  <Typography className="label">دو‌بار غلط</Typography>
                </Box>
                <Box className="personal-notebook-total-item">
                  <Typography className="value">
                    {toFaDigits(total.notAnswered)}
                  </Typography>
                  <Typography className="label">بدون پاسخ</Typography>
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
                  جزوه شخصی هنوز خالی است
                </Typography>
                <Typography className="personal-notebook-empty-text">
                  با پاسخ به آزمون های کتاب {programWord}، جزوه شما تکمیل می‌شود.
                </Typography>
              </Paper>
            ) : (
              items.map((item, index) => (
                <Paper
                  key={`${resolveNumber(item, "courseId", "CourseId")}-${index}`}
                  className="personal-notebook-card"
                  elevation={0}
                >
                  {(() => {
                    const courseId = resolveNumber(
                      item,
                      "courseId",
                      "CourseId",
                    );
                    const courseTitle =
                      resolveString(item, "courseTitle", "CourseTitle") ||
                      `درس ${index + 1}`;
                    const courseTitleText = toFaText(courseTitle);
                    const oneWrong = resolveNumber(
                      item,
                      "oneWrong",
                      "OneWrong",
                    );
                    const twoWrong = resolveNumber(
                      item,
                      "twoWrong",
                      "TwoWrong",
                    );
                    const notAnswered = resolveNumber(
                      item,
                      "notAnswered",
                      "NotAnswered",
                    );

                    return (
                      <>
                        <Typography className="course-title">
                          {courseTitleText}
                        </Typography>
                        <Box className="course-stats">
                          <Typography
                            className="course-stat-action"
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              openAnswerSheet(courseId, courseTitle, 1)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                openAnswerSheet(courseId, courseTitle, 1);
                              }
                            }}
                          >
                            یک‌بار غلط: <strong>{toFaDigits(oneWrong)}</strong>
                          </Typography>
                          <Typography
                            className="course-stat-action"
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              openAnswerSheet(courseId, courseTitle, 2)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                openAnswerSheet(courseId, courseTitle, 2);
                              }
                            }}
                          >
                            دو‌بار غلط: <strong>{toFaDigits(twoWrong)}</strong>
                          </Typography>
                          <Typography
                            className="course-stat-action"
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              openAnswerSheet(courseId, courseTitle, 3)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                openAnswerSheet(courseId, courseTitle, 3);
                              }
                            }}
                          >
                            بدون پاسخ:{" "}
                            <strong>{toFaDigits(notAnswered)}</strong>
                          </Typography>
                        </Box>
                      </>
                    );
                  })()}
                </Paper>
              ))
            )}
          </Stack>
        </>
      ) : null}
    </Box>
  );
}

export default PersonalNotebookPage;

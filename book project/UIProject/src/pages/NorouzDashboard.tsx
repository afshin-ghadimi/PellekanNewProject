import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Box as MuiBox,
  Paper,
  Slider,
  Stack,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import ArrowBackIosRoundedIcon from "@mui/icons-material/ArrowBackIosRounded";
import { useLocation, useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import vazirmatnFontUrl from "../assets/fonts/Vazirmatn-Regular.ttf?url";
import {
  getCalendarBoard405,
  getBookHistoryCount,
  getBookHistoryCountTotal,
  getNorouzBoard405,
  getNorouzBoard405HistoryJamBandi,
  getNorouzBoard405HistoryTotal,
  getNorouzBoard405HistoryV2,
  getNorouzBoard405V2,
  getNorouzCourseExamList405,
  getCalendarBoard405History,
  submitNorouzGoal,
  type GetBookHistoryCountTotalItem,
  type GetCalendarBoard405Item,
  type GetCalendarBoard405HistoryItem,
  type GetNorouzBoard405HistoryTotalItem,
  type GetNorouzBoard405HistoryV2Item,
  type GetNorouzBoard405Item,
  type GetNorouzBoard405V2Item,
  type SubmitNorouzGoalRequest,
} from "../api/exam";
import { getStudentInfo } from "../api/profile";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { getProgramWord, getStoredGradeId } from "../utils/program-labels";

type NorouzDashboardProps = {
  bookSummaryMode?: boolean;
};

type SubjectCell = {
  correct: number | null;
  total: number | null;
};

type DayRow = {
  dayName: string;
  dayDate: string;
  morning: number | null;
  afternoon: number | null;
  weekTotalCorrect: number | null;
  weekTotalAll: number | null;
  subjects: SubjectCell[];
  active?: boolean;
};

type SubjectColumn = {
  title: string;
  levelId: number;
  courseId: number;
};

type HistoryRow = {
  label: string;
  value: unknown;
  key: string;
};

type NorouzGoalReference = Omit<SubmitNorouzGoalRequest, "goal">;

type NorouzGoalDialogItem = {
  key: string;
  courseId: number;
  courseTitle: string;
  orderId: number;
  goal: number;
  reference: NorouzGoalReference;
};

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const toFaText = (value: string) =>
  value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const toFaMaybeNumber = (value: string) =>
  value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const formatHistoryValue = (value: unknown) => {
  if (typeof value === "number") {
    return toFaDigits(value);
  }
  if (typeof value === "string") {
    return toFaText(value);
  }
  return String(value);
};

const formatPdfNumber = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  if (typeof value === "number") {
    return toFaDigits(value);
  }
  const numeric = Number(value);
  return Number.isFinite(numeric) ? toFaDigits(numeric) : String(value);
};

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString("fa-IR-u-ca-persian", {
    day: "numeric",
    month: "short",
  });
};

const resolveNumberField = (
  item: Record<string, unknown>,
  camel: string,
  pascal: string,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : 0;
};

const resolveStringField = (
  item: Record<string, unknown>,
  camel: string,
  pascal: string,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : null;
};

const resolveLegacyNorouzNumber = (
  item: Record<string, unknown>,
  camel: string,
  pascal: string,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : null;
};

const resolveLegacyNorouzString = (
  item: Record<string, unknown>,
  camel: string,
  pascal: string,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : null;
};

const buildNorouzSubjectColumns = (
  lessons: GetNorouzBoard405Item[],
): SubjectColumn[] => {
  const seen = new Map<number, SubjectColumn & { order: number }>();
  lessons.forEach((lesson) => {
    const courseId =
      resolveLegacyNorouzNumber(lesson, "courseId", "CourseId") ?? 0;
    if (courseId <= 0) {
      return;
    }
    const orderId =
      resolveLegacyNorouzNumber(lesson, "orderId", "OrderId") ??
      Number.MAX_SAFE_INTEGER;
    const levelId =
      resolveLegacyNorouzNumber(lesson, "levelId", "LevelId") ?? 0;
    const title =
      resolveLegacyNorouzString(lesson, "courseTitle", "CourseTitle") ??
      `درس ${courseId}`;
    const existing = seen.get(courseId);
    if (!existing || orderId < existing.order || levelId < existing.levelId) {
      seen.set(courseId, {
        title,
        levelId: levelId || existing?.levelId || courseId,
        courseId,
        order: orderId,
      });
    }
  });

  return Array.from(seen.values())
    .sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return a.levelId - b.levelId;
    })
    .map(({ order, ...column }) => column);
};

const loadVazirmatnFontBase64 = (() => {
  let cached: string | null = null;
  return async () => {
    if (cached) {
      return cached;
    }
    const response = await fetch(vazirmatnFontUrl);
    const buffer = await response.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    cached = btoa(binary);
    return cached;
  };
})();

const defaultDayRows: DayRow[] = [
  {
    dayName: "شنبه",
    dayDate: "۸ فروردین",
    morning: 28,
    afternoon: 31,
    weekTotalCorrect: 7,
    weekTotalAll: 8,
    subjects: [
      { correct: 7, total: 8 }, // زیست
      { correct: 7, total: 7 }, // فیزیک
      { correct: 7, total: 7 }, // شیمی
      { correct: 7, total: 9 }, // ریاضی
    ],
  },
  {
    dayName: "یک‌شنبه",
    dayDate: "۹ فروردین",
    morning: 25,
    afternoon: 44,
    weekTotalCorrect: 6,
    weekTotalAll: 6,
    subjects: [
      { correct: 6, total: 6 },
      { correct: 6, total: 10 },
      { correct: 7, total: 9 },
      { correct: 6, total: 9 },
    ],
  },
  {
    dayName: "دوشنبه",
    dayDate: "۱۰ فروردین",
    morning: 25,
    afternoon: 33,
    weekTotalCorrect: 5,
    weekTotalAll: 7,
    subjects: [
      { correct: 5, total: 7 },
      { correct: 6, total: 6 },
      { correct: 8, total: 10 },
      { correct: 6, total: 10 },
    ],
  },
  {
    dayName: "سه‌شنبه",
    dayDate: "۱۱ فروردین",
    morning: null,
    afternoon: null,
    weekTotalCorrect: null,
    weekTotalAll: null,
    subjects: Array.from({ length: 4 }, () => ({ correct: null, total: null })),
  },
  {
    dayName: "چهارشنبه",
    dayDate: "۱۲ فروردین",
    morning: null,
    afternoon: null,
    weekTotalCorrect: null,
    weekTotalAll: null,
    subjects: Array.from({ length: 4 }, () => ({ correct: null, total: null })),
  },
  {
    dayName: "پنج‌شنبه",
    dayDate: "۱۳ فروردین",
    morning: null,
    afternoon: null,
    weekTotalCorrect: null,
    weekTotalAll: null,
    subjects: Array.from({ length: 4 }, () => ({ correct: null, total: null })),
  },
  {
    dayName: "جمعه",
    dayDate: "۱۴ فروردین",
    morning: null,
    afternoon: null,
    weekTotalCorrect: null,
    weekTotalAll: null,
    subjects: Array.from({ length: 4 }, () => ({ correct: null, total: null })),
  },
];

const defaultSubjectColumns: SubjectColumn[] = [
  { title: "زیست ۳", levelId: 1, courseId: 1 },
  { title: "فیزیک ۳", levelId: 2, courseId: 2 },
  { title: "شیمی ۳", levelId: 3, courseId: 3 },
  { title: "ریاضی ۳", levelId: 4, courseId: 4 },
];

const getSubjectRoute = (title: string, courseId: number) => {
  if (title.includes("زیست")) return "/subject/biology-3";
  if (title.includes("فیزیک")) return "/subject/physics-3";
  if (title.includes("شیمی")) return "/subject/chemistry-3";
  if (title.includes("ریاضی")) return "/subject/math-3";
  return `/subject/course-${courseId}`;
};

const renderFraction = (correct: number | null, total: number | null) => {
  if (correct === null || total === null) {
    return <span className="norouz-table-dash">-</span>;
  }

  const sum = (correct ?? 0) + (total ?? 0);
  if (sum === 0) {
    return <span className="norouz-table-dash">-</span>;
  }

  return (
    <span className="norouz-fraction-like-mix">
      <span className="norouz-fraction-sum">{toFaDigits(sum)}</span>
      {total !== 0 ? (
        <span className="norouz-fraction-edit-row">
          <span className="norouz-fraction-edit-label">عصر</span>
          <span
            className="norouz-fraction-edit"
            dir="ltr"
          >{`+${toFaDigits(total)}`}</span>
        </span>
      ) : null}
    </span>
  );
};

export default function NorouzDashboard({
  bookSummaryMode = false,
}: NorouzDashboardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isBookSummary = Boolean(bookSummaryMode);
  const hideHistoryButton = isBookSummary;
  const tableScrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
  });
  const [dayRows, setDayRows] = useState<DayRow[]>(defaultDayRows);
  const [subjectColumns, setSubjectColumns] = useState<SubjectColumn[]>(
    defaultSubjectColumns,
  );
  const [correctCount, setCorrectCount] = useState(0);
  const [bookHistoryCorrectCount, setBookHistoryCorrectCount] = useState<
    number | null
  >(null);
  const [chartPercent, setChartPercent] = useState(0);
  const [, setBookSummaryBooks] = useState<GetBookHistoryCountTotalItem[]>([]);
  const [bookSummaryWeeks, setBookSummaryWeeks] = useState<
    GetNorouzBoard405HistoryTotalItem[]
  >([]);
  const summaryWeekData = useMemo(() => {
    const columnsMap = new Map<number, SubjectColumn>();
    type WeekRow = {
      id: number;
      title: string;
      startDate?: string | null;
      endDate?: string | null;
      subjectsMap: Map<number, { correct: number; total: number }>;
      correctSum: number;
      editSum: number;
      totalSum: number;
      active: boolean;
    };
    const weekMap = new Map<number, WeekRow>();

    bookSummaryWeeks.forEach((item, index) => {
      const weekIdValue =
        (item as Record<string, unknown>).id ??
        (item as Record<string, unknown>).Id ??
        index + 1;
      const weekId =
        typeof weekIdValue === "number" && weekIdValue > 0
          ? weekIdValue
          : index + 1;
      const title =
        resolveStringField(item, "title", "Title") ?? `هفته ${weekId}`;
      const startDate = resolveStringField(item, "startDate", "StartDate");
      const endDate = resolveStringField(item, "endDate", "EndDate");
      const courseId = resolveNumberField(item, "courseId", "CourseId");
      const courseTitle =
        resolveStringField(item, "courseTitle", "CourseTitle") ??
        (courseId > 0 ? `درس ${courseId}` : "بدون عنوان");
      if (courseId > 0 && !columnsMap.has(courseId)) {
        columnsMap.set(courseId, {
          title: courseTitle,
          levelId: courseId,
          courseId,
        });
      }
      const correctFirst = resolveNumberField(
        item,
        "norouzCorrectCountFirst",
        "NorouzCorrectCountFirst",
      );
      const editFirst = resolveNumberField(
        item,
        "norouzCorrectCountByEdit",
        "NorouzCorrectCountByEdit",
      );
      const totalQ = resolveNumberField(item, "norouzQCount", "NorouzQCount");
      const correctSum = correctFirst + editFirst;
      const active =
        Boolean(item.ActiveToday ?? item.activeToday) ||
        Boolean(item.ActiveToday ?? item.activeToday);

      const existing = weekMap.get(weekId) ?? {
        id: weekId,
        title,
        startDate,
        endDate,
        subjectsMap: new Map(),
        correctSum: 0,
        editSum: 0,
        totalSum: 0,
        active,
      };
      existing.title = existing.title || title;
      existing.startDate = existing.startDate || startDate;
      existing.endDate = existing.endDate || endDate;
      existing.correctSum += correctSum;
      existing.editSum += editFirst;
      existing.totalSum += totalQ;
      existing.active = existing.active || active;

      if (courseId > 0) {
        const prev = existing.subjectsMap.get(courseId);
        existing.subjectsMap.set(courseId, {
          correct: (prev?.correct ?? 0) + correctFirst,
          total: (prev?.total ?? 0) + editFirst,
        });
      }

      weekMap.set(weekId, existing);
    });

    const columns = Array.from(columnsMap.values());
    const rows = Array.from(weekMap.values())
      .sort((a, b) => a.id - b.id)
      .map((row) => ({
        dayName: row.title,
        dayDate:
          row.startDate && row.endDate
            ? `${formatDate(row.startDate)} — ${formatDate(row.endDate)}`
            : formatDate(row.startDate ?? row.endDate),
        morning: row.correctSum,
        afternoon: row.editSum,
        weekTotalCorrect: row.correctSum,
        weekTotalAll: row.totalSum,
        subjects: columns.map((column) => {
          const cell = row.subjectsMap.get(column.courseId);
          if (!cell) {
            return { correct: null, total: null };
          }
          return { correct: cell.correct, total: cell.total };
        }),
        active: row.active,
      }));

    return { columns, rows };
  }, [bookSummaryWeeks]);

  const bookSummaryWeekSum = useMemo(() => {
    if (!bookSummaryMode) {
      return 0;
    }
    return dayRows.reduce(
      (sum, row) => sum + (row.morning ?? 0) + (row.afternoon ?? 0),
      0,
    );
  }, [bookSummaryMode, dayRows]);

  const displayedCorrectCount = bookSummaryMode
    ? bookSummaryWeekSum
    : (bookHistoryCorrectCount ?? correctCount);
  const fallbackTodayLabel = new Date().toLocaleDateString(
    "fa-IR-u-ca-persian",
    {
      day: "numeric",
      month: "long",
    },
  );
  const [todayLabel, setTodayLabel] = useState<string>(fallbackTodayLabel);
  const [todayCorrectCount, setTodayCorrectCount] = useState<number | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isDraggingTable, setIsDraggingTable] = useState(false);
  const [, setNorouzBoardRows] = useState<GetNorouzBoard405Item[]>([]);
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
  const [isGoalDialogLoading] = useState(false);
  const [isSavingGoals, setIsSavingGoals] = useState(false);
  const [goalDialogError, setGoalDialogError] = useState<string | null>(null);
  const [goalDialogItems, setGoalDialogItems] = useState<
    NorouzGoalDialogItem[]
  >([]);
  const [isProjectReportDialogOpen, setIsProjectReportDialogOpen] =
    useState(false);
  const [isProjectReportDownloading, setIsProjectReportDownloading] =
    useState(false);
  const [projectReportDialogError, setProjectReportDialogError] = useState<
    string | null
  >(null);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyStats, setHistoryStats] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [studentName, setStudentName] = useState<string | null>(null);
  const [supportName, setSupportName] = useState<string | null>(null);
  const [branchName, setBranchName] = useState<string | null>(null);
  const storedGradeId = getStoredGradeId();
  const gradeId = storedGradeId ?? 0;
  const selectedBookReport = useMemo(() => {
    const value = new URLSearchParams(location.search).get("report");
    return value === "jam-bandi" ? "jam-bandi" : "norouz";
  }, [location.search]);
  const programWord = getProgramWord(gradeId);
  const programBookTitle = `کتاب ${programWord}`;
  const bannerTitle = bookSummaryMode
    ? selectedBookReport === "jam-bandi"
      ? "کتاب جمع بندی"
      : "کتاب نوروز"
    : [1, 3, 5].includes(gradeId)
      ? "کتاب زرد"
      : programBookTitle;
  const programGoalTitle = `هدف گذاری آزمون های ${programWord}`;
  const reportTitle = isBookSummary
    ? ""
    : [1, 3, 5].includes(gradeId)
      ? "آمادگی برای آزمون ۱۸ اردیبهشت کانون"
      : "آمادگی برای آزمون ۱۴ فروردین کانون";
  const dayColumnWidth = 118;
  const weekSumColumnWidth = 132;
  const subjectColumnWidth = 102;
  const rowGridStyle = {
    gridTemplateColumns: `${dayColumnWidth}px ${weekSumColumnWidth}px ${subjectColumns
      .map(() => `${subjectColumnWidth}px`)
      .join(" ")}`,
  };
  const tableMinWidth = `${
    dayColumnWidth +
    weekSumColumnWidth +
    subjectColumns.length * subjectColumnWidth
  }px`;

  useEffect(() => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
    if (!Number.isFinite(gradeId)) {
      setIsLoading(false);
      return;
    }

    const resolveNumber = (
      item: GetCalendarBoard405Item,
      camel: keyof GetCalendarBoard405Item,
      pascal: keyof GetCalendarBoard405Item,
    ) => {
      const value = item[camel] ?? item[pascal];
      return typeof value === "number" ? value : null;
    };

    const resolveString = (
      item: GetCalendarBoard405Item,
      camel: keyof GetCalendarBoard405Item,
      pascal: keyof GetCalendarBoard405Item,
    ) => {
      const value = item[camel] ?? item[pascal];
      return typeof value === "string" ? value : null;
    };

    const resolveBool = (
      item: GetCalendarBoard405Item,
      camel: keyof GetCalendarBoard405Item,
      pascal: keyof GetCalendarBoard405Item,
    ) => {
      const value = item[camel] ?? item[pascal];
      return typeof value === "boolean" ? value : false;
    };

    const resolveNorouzNumber = (
      item: GetNorouzBoard405V2Item,
      camel: keyof GetNorouzBoard405V2Item,
      pascal: keyof GetNorouzBoard405V2Item,
    ) => {
      const value = item[camel] ?? item[pascal];
      return typeof value === "number" ? value : null;
    };

    const resolveNorouzString = (
      item: GetNorouzBoard405V2Item,
      camel: keyof GetNorouzBoard405V2Item,
      pascal: keyof GetNorouzBoard405V2Item,
    ) => {
      const value = item[camel] ?? item[pascal];
      return typeof value === "string" ? value : null;
    };

    const loadCalendar = async () => {
      setIsLoading(true);
      try {
        const gradeIdRaw =
          localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
        const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
        if (!Number.isFinite(gradeId)) {
          setIsLoading(false);
          return;
        }

        const studentInfoPromise = getStudentInfo(gradeId);

        if (bookSummaryMode) {
          const historyTotalRequest =
            selectedBookReport === "jam-bandi"
              ? getNorouzBoard405HistoryJamBandi(gradeId)
              : getNorouzBoard405HistoryTotal(gradeId);
          const [bookHistoryPayload, weekHistoryPayload, studentInfo] =
            await Promise.all([
              getBookHistoryCountTotal(gradeId),
              historyTotalRequest,
              studentInfoPromise,
            ]);

          const bookHistoryRows = (bookHistoryPayload?.data ??
            bookHistoryPayload?.Data ??
            []) as GetBookHistoryCountTotalItem[];
          const weekHistoryRows = (weekHistoryPayload?.data ??
            weekHistoryPayload?.Data ??
            []) as GetNorouzBoard405HistoryTotalItem[];
          setBookSummaryBooks(bookHistoryRows);
          setBookSummaryWeeks(weekHistoryRows);

          const info = Array.isArray(studentInfo) ? studentInfo[0] : null;
          const resolvedFullName =
            info?.fullName ?? info?.FullName ?? info?.name ?? null;
          const resolvedInspName =
            info?.inspName ?? info?.InspName ?? info?.supportName ?? null;
          const resolvedBranch = info?.branchName ?? info?.BranchName ?? null;

          setStudentName(resolvedFullName);
          setSupportName(resolvedInspName);
          setBranchName(resolvedBranch);
          setBookHistoryCorrectCount(null);
          setNorouzBoardRows([]);
          setCorrectCount(0);
          setChartPercent(0);
          return;
        }

        const [
          primaryPayload,
          norouzPayload,
          norouzV2Payload,
          studentInfo,
          historyPayload,
        ] = await Promise.all([
          getCalendarBoard405(gradeId),
          getNorouzBoard405(gradeId),
          getNorouzBoard405V2(gradeId),
          studentInfoPromise,
          getBookHistoryCount(gradeId),
        ]);

        const historyRaw = historyPayload?.data ?? historyPayload?.Data ?? null;
        const historyItems = historyRaw
          ? ((Array.isArray(historyRaw) ? historyRaw : [historyRaw]) as Record<
              string,
              unknown
            >[])
          : [];
        const historyCorrectSum = historyItems.reduce((acc, entry) => {
          const value = resolveHistoryCorrectNumber(entry);
          return value === null ? acc : acc + value;
        }, 0);
        setBookHistoryCorrectCount(
          historyItems.length > 0 ? historyCorrectSum : null,
        );

        setBookSummaryBooks([]);
        setBookSummaryWeeks([]);

        const calendarPayload = primaryPayload;

        const norouzRows = norouzPayload?.data ?? norouzPayload?.Data ?? [];
        setNorouzBoardRows(norouzRows);
        const lessonColumns = buildNorouzSubjectColumns(norouzRows);
        const orderedColumns =
          lessonColumns.length > 0 ? lessonColumns : defaultSubjectColumns;
        setSubjectColumns(orderedColumns);
        const norouzV2Rows =
          norouzV2Payload?.data ?? norouzV2Payload?.Data ?? [];

        const totalCorrectCount = norouzV2Rows.reduce((sum, item) => {
          const byEdit =
            resolveNorouzNumber(
              item,
              "norouzCorrectCountByEdit",
              "NorouzCorrectCountByEdit",
            ) ?? 0;
          const first =
            resolveNorouzNumber(
              item,
              "norouzCorrectCountFirst",
              "NorouzCorrectCountFirst",
            ) ?? 0;
          return sum + byEdit + first;
        }, 0);
        setCorrectCount(totalCorrectCount);
        localStorage.setItem(
          "total_correct_answers",
          String(totalCorrectCount),
        );
        setChartPercent(Math.max(0, Math.min(100, totalCorrectCount)));

        const byAnswerDate = new Map<string, GetNorouzBoard405V2Item[]>();
        for (const item of norouzV2Rows) {
          const answerDate =
            resolveNorouzString(item, "answerDate", "AnswerDate")?.trim() ?? "";
          if (!answerDate) {
            continue;
          }
          if (!byAnswerDate.has(answerDate)) {
            byAnswerDate.set(answerDate, []);
          }
          byAnswerDate.get(answerDate)!.push(item);
        }

        if (!bookSummaryMode && calendarPayload) {
          const rawApiRows = (
            calendarPayload?.data ??
            calendarPayload?.Data ??
            []
          )
            .slice()
            .sort(
              (a, b) =>
                (resolveNumber(a, "jDayNum", "JDayNum") ?? 0) -
                (resolveNumber(b, "jDayNum", "JDayNum") ?? 0),
            );
          const pickBetterCalendarNumber = (
            current: number | null | undefined,
            next: number | null | undefined,
          ) => {
            if (next === null || next === undefined) {
              return current ?? undefined;
            }
            if (current === null || current === undefined) {
              return next;
            }
            return next > current ? next : current;
          };

          const apiRows = Array.from(
            rawApiRows
              .reduce((map, item) => {
                const jDayNum = resolveNumber(item, "jDayNum", "JDayNum");
                const jWeekDay =
                  resolveString(item, "jWeekDay", "JWeekDay")?.trim() ?? "";
                const packageValue =
                  resolveString(item, "package", "Package")?.trim() ?? "";
                const shamsiDate =
                  resolveString(item, "shamsiDate", "ShamsiDate")?.trim() ?? "";
                const correctCountFirst = resolveNumber(
                  item,
                  "correctCountFirst",
                  "CorrectCountFirst",
                );
                const correctCountByEdit = resolveNumber(
                  item,
                  "correctCountByEdit",
                  "CorrectCountByEdit",
                );
                const isToday = resolveBool(item, "isToday", "IsToday");
                const key =
                  jDayNum !== null && jDayNum !== undefined
                    ? String(jDayNum)
                    : [jWeekDay, packageValue].join("|");
                const existing = map.get(key);

                if (!existing) {
                  map.set(key, {
                    jDayNum: jDayNum ?? undefined,
                    jWeekDay: jWeekDay || undefined,
                    package: packageValue || undefined,
                    shamsiDate: shamsiDate || undefined,
                    correctCountFirst: correctCountFirst ?? undefined,
                    correctCountByEdit: correctCountByEdit ?? undefined,
                    isToday,
                  });
                  return map;
                }

                map.set(key, {
                  ...existing,
                  shamsiDate: existing.shamsiDate || shamsiDate || undefined,
                  correctCountFirst: pickBetterCalendarNumber(
                    resolveNumber(
                      existing,
                      "correctCountFirst",
                      "CorrectCountFirst",
                    ),
                    correctCountFirst,
                  ),
                  correctCountByEdit: pickBetterCalendarNumber(
                    resolveNumber(
                      existing,
                      "correctCountByEdit",
                      "CorrectCountByEdit",
                    ),
                    correctCountByEdit,
                  ),
                  isToday: existing.isToday || isToday,
                });
                return map;
              }, new Map<string, GetCalendarBoard405Item>())
              .values(),
          ).sort(
            (a, b) =>
              (resolveNumber(a, "jDayNum", "JDayNum") ?? 0) -
              (resolveNumber(b, "jDayNum", "JDayNum") ?? 0),
          );

          const lessonColumns = buildNorouzSubjectColumns(norouzRows);
          setSubjectColumns(
            lessonColumns.length > 0 ? lessonColumns : defaultSubjectColumns,
          );

          const toSubjectCell = (
            item?: GetNorouzBoard405V2Item,
          ): SubjectCell => {
            if (!item) {
              return { correct: null, total: null };
            }
            const byEdit = resolveNorouzNumber(
              item,
              "norouzCorrectCountByEdit",
              "NorouzCorrectCountByEdit",
            );
            const first = resolveNorouzNumber(
              item,
              "norouzCorrectCountFirst",
              "NorouzCorrectCountFirst",
            );
            const correct = first;
            const total = byEdit;
            return {
              correct,
              total,
            };
          };

          const mergeSubjectCells = (
            existing: SubjectCell | undefined,
            next: SubjectCell,
          ): SubjectCell => {
            return {
              correct: (existing?.correct ?? 0) + (next.correct ?? 0),
              total: (existing?.total ?? 0) + (next.total ?? 0),
            };
          };

          const todayIndex = apiRows.findIndex((item) =>
            resolveBool(item, "isToday", "IsToday"),
          );
          if (todayIndex >= 0) {
            const todayCalendarRow = apiRows[todayIndex];
            const todayCorrectByEdit =
              resolveNumber(
                todayCalendarRow,
                "correctCountByEdit",
                "CorrectCountByEdit",
              ) ?? 0;
            const todayCorrectFirst =
              resolveNumber(
                todayCalendarRow,
                "correctCountFirst",
                "CorrectCountFirst",
              ) ?? 0;
            const todayCorrect = todayCorrectByEdit + todayCorrectFirst;

            const dayName = resolveString(
              todayCalendarRow,
              "jWeekDay",
              "JWeekDay",
            );
            const dateLabel = resolveString(
              todayCalendarRow,
              "package",
              "Package",
            );
            const normalizedDayName = (dayName ?? "").trim();
            const normalizedDateLabel = (dateLabel ?? "").trim();
            const hasDayInDateLabel =
              normalizedDayName.length > 0 &&
              normalizedDateLabel.includes(normalizedDayName);
            const combinedLabel = hasDayInDateLabel
              ? normalizedDateLabel
              : [normalizedDayName, normalizedDateLabel]
                  .filter(Boolean)
                  .join(" ");
            if (combinedLabel) {
              setTodayLabel(toFaDigits(combinedLabel));
            } else if (normalizedDateLabel) {
              setTodayLabel(toFaDigits(normalizedDateLabel));
            }
            setTodayCorrectCount(todayCorrect);
          } else {
            setTodayLabel(fallbackTodayLabel);
            setTodayCorrectCount(null);
          }

          const apiRowsByDayNum = new Map<number, GetCalendarBoard405Item>();
          for (const item of apiRows) {
            const jDayNum = resolveNumber(item, "jDayNum", "JDayNum");
            if (jDayNum !== null && jDayNum !== undefined) {
              apiRowsByDayNum.set(jDayNum, item);
            }
          }

          setDayRows((prev) =>
            prev.map((row, index) => {
              const item = apiRowsByDayNum.get(index + 1);
              if (!item) {
                return row;
              }
              const shamsiDate =
                resolveString(item, "shamsiDate", "ShamsiDate")?.trim() ?? "";
              const dayLessons = byAnswerDate.get(shamsiDate) ?? [];
              const dayByCourse = new Map<number, SubjectCell>();
              for (const lesson of dayLessons) {
                const courseId =
                  resolveNorouzNumber(lesson, "courseId", "CourseId") ?? 0;
                if (courseId > 0) {
                  const cell = toSubjectCell(lesson);
                  dayByCourse.set(
                    courseId,
                    mergeSubjectCells(dayByCourse.get(courseId), cell),
                  );
                }
              }

              const jWeekDay = resolveString(item, "jWeekDay", "JWeekDay");
              const packageValue = resolveString(item, "package", "Package");
              const correctFirst = resolveNumber(
                item,
                "correctCountFirst",
                "CorrectCountFirst",
              );
              const correctByEdit = resolveNumber(
                item,
                "correctCountByEdit",
                "CorrectCountByEdit",
              );
              const norouzAfternoonSum = dayLessons.reduce((sum, lesson) => {
                const editValue = resolveNorouzNumber(
                  lesson,
                  "norouzCorrectCountByEdit",
                  "NorouzCorrectCountByEdit",
                );
                return sum + (editValue ?? 0);
              }, 0);
              const hasNorouzAfternoonValue = dayLessons.some(
                (lesson) =>
                  resolveNorouzNumber(
                    lesson,
                    "norouzCorrectCountByEdit",
                    "NorouzCorrectCountByEdit",
                  ) !== null,
              );
              const isToday = resolveBool(item, "isToday", "IsToday");

              return {
                ...row,
                dayName: jWeekDay ?? row.dayName,
                dayDate: packageValue ?? row.dayDate,
                morning: correctFirst,
                afternoon: hasNorouzAfternoonValue
                  ? norouzAfternoonSum
                  : correctByEdit,
                subjects: orderedColumns.map(
                  (column) =>
                    dayByCourse.get(column.courseId) ?? {
                      correct: null,
                      total: null,
                    },
                ),
                active: isToday,
              };
            }),
          );
        }

        const info = Array.isArray(studentInfo) ? studentInfo[0] : null;
        const resolvedFullName =
          info?.fullName ?? info?.FullName ?? info?.name ?? null;
        const resolvedInspName =
          info?.inspName ?? info?.InspName ?? info?.supportName ?? null;
        const resolvedBranch = info?.branchName ?? info?.BranchName ?? null;

        setStudentName(resolvedFullName);
        setSupportName(resolvedInspName);
        setBranchName(resolvedBranch);
      } catch (error) {
        console.error("خطا در دریافت اطلاعات تقویم در صفحه اصلی", error);
      } finally {
        setIsLoading(false);
      }
    };

    void loadCalendar();
  }, [bookSummaryMode, selectedBookReport]);

  useEffect(() => {
    if (bookSummaryMode) {
      setDayRows(summaryWeekData.rows);
    }
  }, [bookSummaryMode, summaryWeekData.rows]);

  useEffect(() => {
    if (bookSummaryMode) {
      setSubjectColumns(summaryWeekData.columns);
    } else {
    }
  }, [bookSummaryMode, summaryWeekData.columns]);

  useEffect(() => {
    if (bookSummaryMode) {
      setChartPercent(Math.max(0, Math.min(100, bookSummaryWeekSum)));
    }
  }, [bookSummaryMode, bookSummaryWeekSum]);

  useEffect(() => {
    return () => {
      document.body.classList.remove("no-select");
    };
  }, []);

  const handleTableMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }

    const element = tableScrollRef.current;
    if (!element) {
      return;
    }

    dragStateRef.current.isDown = true;
    dragStateRef.current.startX = event.pageX - element.offsetLeft;
    dragStateRef.current.scrollLeft = element.scrollLeft;
    setIsDraggingTable(true);
    document.body.classList.add("no-select");
  };

  const handleTableMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) {
      return;
    }

    const element = tableScrollRef.current;
    if (!element) {
      return;
    }

    event.preventDefault();
    const x = event.pageX - element.offsetLeft;
    const walk = x - dragStateRef.current.startX;
    element.scrollLeft = dragStateRef.current.scrollLeft - walk;
  };

  const handleTableMouseUpOrLeave = () => {
    dragStateRef.current.isDown = false;
    setIsDraggingTable(false);
    document.body.classList.remove("no-select");
  };

  const handleSubjectClick = async (column: SubjectColumn) => {
    const route = getSubjectRoute(column.title, column.courseId);
    localStorage.setItem("selected_subject_course_id", String(column.courseId));
    localStorage.setItem("selected_subject_title", column.title);
    localStorage.removeItem("selected_subject_exam_list");

    navigate(route);

    const gradeIdRaw = localStorage.getItem("grade_id");
    const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);

    if (Number.isFinite(gradeId) && column.courseId > 0) {
      void (async () => {
        try {
          const payload = await getNorouzCourseExamList405(
            gradeId,
            column.courseId,
          );
          const items = payload?.data ?? payload?.Data ?? [];
          localStorage.setItem(
            "selected_subject_exam_list",
            JSON.stringify(items),
          );
        } catch (error) {
          console.error(
            "خطا در دریافت لیست آزمون‌های درس پس از انتخاب درس",
            error,
          );
        }
      })();
    }
  };

  const closeGoalDialog = () => {
    if (isSavingGoals) return;
    setIsGoalDialogOpen(false);
    setGoalDialogError(null);
  };

  const closeProjectReportDialog = () => {
    if (isProjectReportDownloading) return;
    setIsProjectReportDialogOpen(false);
    setProjectReportDialogError(null);
  };

  const handleSelectProjectReport = async (report: "norouz" | "jam-bandi") => {
    setProjectReportDialogError(null);
    setIsProjectReportDownloading(true);
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-10000px";
    iframe.style.top = "-10000px";
    iframe.style.width = "1440px";
    iframe.style.height = "3200px";
    iframe.style.border = "0";
    iframe.setAttribute("aria-hidden", "true");
    iframe.src = `${window.location.origin}/book-summary?report=${report}`;
    document.body.appendChild(iframe);

    try {
      await new Promise<void>((resolve, reject) => {
        const timeoutId = window.setTimeout(() => {
          reject(new Error("timeout"));
        }, 30000);
        iframe.onload = () => {
          window.clearTimeout(timeoutId);
          resolve();
        };
        iframe.onerror = () => {
          window.clearTimeout(timeoutId);
          reject(new Error("iframe-load-error"));
        };
      });

      const frameWindow = iframe.contentWindow;
      const frameDocument = iframe.contentDocument;
      if (!frameWindow || !frameDocument) {
        throw new Error("iframe-content-missing");
      }

      await new Promise<void>((resolve, reject) => {
        const startedAt = Date.now();
        let stableReadyChecks = 0;
        const poll = () => {
          const loadingEl = frameDocument.querySelector(".norouz-home-loading");
          const rootEl = frameDocument.querySelector(
            ".norouz-home-root",
          ) as HTMLElement | null;
          const tableRows = frameDocument.querySelectorAll(
            ".norouz-table-wrap .norouz-table-row",
          ).length;
          const subjectHeaders = frameDocument.querySelectorAll(
            ".norouz-table-header .norouz-cell-subject",
          ).length;
          const hasBaseRender = Boolean(rootEl && !loadingEl && tableRows > 1);
          const hasSubjects = subjectHeaders > 0;

          if (hasBaseRender && (hasSubjects || Date.now() - startedAt > 4000)) {
            stableReadyChecks += 1;
            if (stableReadyChecks >= 2) {
              resolve();
              return;
            }
          } else {
            stableReadyChecks = 0;
          }

          if (Date.now() - startedAt > 30000) {
            reject(new Error("report-render-timeout"));
            return;
          }
          window.setTimeout(poll, 250);
        };
        poll();
      });

      const reportRoot = frameDocument.querySelector(
        ".norouz-home-root",
      ) as HTMLElement | null;
      if (!reportRoot) {
        throw new Error("report-root-missing");
      }

      const dashboardContainer = frameDocument.querySelector(
        ".dashboard-container",
      ) as HTMLElement | null;
      const tableScroll = frameDocument.querySelector(
        ".norouz-table-scroll",
      ) as HTMLElement | null;
      const tableWrap = frameDocument.querySelector(
        ".norouz-table-wrap",
      ) as HTMLElement | null;

      const originalStyles = {
        bodyWidth: frameDocument.body.style.width,
        bodyOverflowX: frameDocument.body.style.overflowX,
        dashboardMaxWidth: dashboardContainer?.style.maxWidth ?? "",
        dashboardWidth: dashboardContainer?.style.width ?? "",
        rootWidth: reportRoot.style.width,
        rootMinWidth: reportRoot.style.minWidth,
        tableScrollOverflowX: tableScroll?.style.overflowX ?? "",
        tableScrollOverflowY: tableScroll?.style.overflowY ?? "",
        tableScrollWidth: tableScroll?.style.width ?? "",
        tableWrapMinWidth: tableWrap?.style.minWidth ?? "",
        tableWrapWidth: tableWrap?.style.width ?? "",
      };

      frameDocument.body.style.overflowX = "visible";
      if (dashboardContainer) {
        dashboardContainer.style.maxWidth = "none";
        dashboardContainer.style.width = "max-content";
      }
      if (tableScroll) {
        tableScroll.style.overflowX = "visible";
        tableScroll.style.overflowY = "visible";
        tableScroll.style.width = "max-content";
      }
      if (tableWrap) {
        tableWrap.style.minWidth = "max-content";
        tableWrap.style.width = "max-content";
      }

      const tableBasedWidth = Math.max(
        tableScroll?.scrollWidth ?? 0,
        tableWrap?.scrollWidth ?? 0,
      );
      const fullContentWidth = Math.max(tableBasedWidth, 560);

      reportRoot.style.minWidth = `${fullContentWidth}px`;
      reportRoot.style.width = `${fullContentWidth}px`;
      frameDocument.body.style.width = `${fullContentWidth}px`;

      let canvas: HTMLCanvasElement;
      try {
        canvas = await html2canvas(reportRoot, {
          backgroundColor: "#ffffff",
          scale: 1.35,
          useCORS: true,
          windowWidth: fullContentWidth,
          windowHeight: Math.max(
            reportRoot.scrollHeight,
            frameDocument.documentElement.scrollHeight,
          ),
        });
      } finally {
        frameDocument.body.style.width = originalStyles.bodyWidth;
        frameDocument.body.style.overflowX = originalStyles.bodyOverflowX;
        if (dashboardContainer) {
          dashboardContainer.style.maxWidth = originalStyles.dashboardMaxWidth;
          dashboardContainer.style.width = originalStyles.dashboardWidth;
        }
        reportRoot.style.width = originalStyles.rootWidth;
        reportRoot.style.minWidth = originalStyles.rootMinWidth;
        if (tableScroll) {
          tableScroll.style.overflowX = originalStyles.tableScrollOverflowX;
          tableScroll.style.overflowY = originalStyles.tableScrollOverflowY;
          tableScroll.style.width = originalStyles.tableScrollWidth;
        }
        if (tableWrap) {
          tableWrap.style.minWidth = originalStyles.tableWrapMinWidth;
          tableWrap.style.width = originalStyles.tableWrapWidth;
        }
      }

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
      const imageData = canvas.toDataURL("image/jpeg", 0.72);
      const imageHeight = (canvas.height * contentWidth) / canvas.width;

      let renderedHeight = 0;
      doc.addImage(
        imageData,
        "JPEG",
        margin,
        margin,
        contentWidth,
        imageHeight,
        undefined,
        "FAST",
      );
      renderedHeight += contentHeight;

      while (renderedHeight < imageHeight) {
        doc.addPage();
        doc.addImage(
          imageData,
          "JPEG",
          margin,
          margin - renderedHeight,
          contentWidth,
          imageHeight,
          undefined,
          "FAST",
        );
        renderedHeight += contentHeight;
      }

      const fileName =
        report === "jam-bandi"
          ? "کارنامه-کتاب-جمع-بندی.pdf"
          : "کارنامه-کتاب-نوروز.pdf";
      doc.save(fileName);
      setIsProjectReportDialogOpen(false);
    } catch (error) {
      console.error("خطا در دانلود کارنامه پروژه", error);
      setProjectReportDialogError(
        "دانلود کارنامه ناموفق بود. دوباره تلاش کنید.",
      );
    } finally {
      iframe.remove();
      setIsProjectReportDownloading(false);
    }
  };

  const closeHistoryDialog = () => {
    if (isHistoryLoading) return;
    setIsHistoryDialogOpen(false);
    setHistoryError(null);
  };

  const extractHistoryFields = (item: Record<string, any>) => {
    const total =
      item.totalCount ?? item.TotalCount ?? item.count ?? item.Count ?? null;
    const correct = item.correctCount ?? item.CorrectCount ?? null;
    const correctEdit =
      item.correctCountByEdit ??
      item.CorrectCountByEdit ??
      item.norouzCorrectCountByEdit ??
      item.NorouzCorrectCountByEdit ??
      null;
    const modifyCount = item.modifyCount ?? item.ModifyCount ?? null;
    const wrong = item.wrongCount ?? item.WrongCount ?? null;
    const noAnswer = item.noAnswerCount ?? item.NoAnswerCount ?? null;
    const lastUpdate = item.lastUpdate ?? item.LastUpdate ?? null;
    const title =
      item.title ??
      item.Title ??
      item.courseTitle ??
      item.CourseTitle ??
      item.examTitle ??
      item.ExamTitle ??
      null;

    const rows: HistoryRow[] = [
      { label: "کل آزمون‌ها", value: total, key: "total" },
      { label: "تعداد صحیح", value: correct, key: "correct" },
      { label: "صحیح پس از ویرایش", value: correctEdit, key: "correctEdit" },
      { label: "تعداد ویرایش", value: modifyCount, key: "modifyCount" },
      { label: "تعداد غلط", value: wrong, key: "wrong" },
      { label: "بی‌پاسخ", value: noAnswer, key: "noAnswer" },
      { label: "آخرین به‌روزرسانی", value: lastUpdate, key: "lastUpdate" },
    ].filter((row) => {
      if (row.value === undefined || row.value === null) {
        return false;
      }
      if (row.value === "") {
        return false;
      }
      if (typeof row.value === "number" && row.value === 0) {
        return false;
      }
      if (
        typeof row.value === "string" &&
        row.value.trim() !== "" &&
        Number.isFinite(Number(row.value)) &&
        Number(row.value) === 0
      ) {
        return false;
      }
      return true;
    });

    return { title, rows };
  };

  const resolveHistoryCorrectNumber = (item: Record<string, unknown>) => {
    const value =
      (item as Record<string, any>).correctCount ??
      (item as Record<string, any>).CorrectCount ??
      (item as Record<string, any>).correct ??
      (item as Record<string, any>).Correct ??
      null;
    if (typeof value === "number") {
      return value;
    }
    if (typeof value === "string") {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  };

  const handleDownloadHistory = async (
    item: Record<string, any>,
    index: number,
  ) => {
    setHistoryError(null);
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
    if (!Number.isFinite(gradeId) || gradeId <= 0) {
      setHistoryError("شناسه پایه پیدا نشد.");
      return;
    }

    const { title } = extractHistoryFields(item);
    const weekNumberRaw =
      item.weekNumber ??
      item.WeekNumber ??
      item.weekId ??
      item.WeekId ??
      item.id ??
      item.Id ??
      index + 1;
    const weekNumber = Number.parseInt(String(weekNumberRaw ?? index + 1), 10);
    if (!Number.isFinite(weekNumber) || weekNumber <= 0) {
      setHistoryError("شماره هفته پیدا نشد.");
      return;
    }

    try {
      const [norouzHistoryResponse, calendarHistoryResponse] =
        await Promise.all([
          getNorouzBoard405HistoryV2(gradeId, weekNumber),
          getCalendarBoard405History(gradeId, weekNumber),
        ]);
      const norouzHistoryItems = (norouzHistoryResponse?.data ??
        norouzHistoryResponse?.Data ??
        []) as GetNorouzBoard405HistoryV2Item[];
      const calendarHistoryItems = (calendarHistoryResponse?.data ??
        calendarHistoryResponse?.Data ??
        []) as GetCalendarBoard405HistoryItem[];

      if (!norouzHistoryItems.length || !calendarHistoryItems.length) {
        setHistoryError("اطلاعاتی برای هفته انتخاب‌شده یافت نشد.");
        return;
      }

      const historyByDate = new Map<string, Map<number, SubjectCell>>();

      const toSubjectCell = (
        entry?: GetNorouzBoard405HistoryV2Item,
      ): SubjectCell => {
        if (!entry) {
          return { correct: null, total: null };
        }
        const correct =
          entry.norouzCorrectCountFirst ??
          entry.NorouzCorrectCountFirst ??
          null;
        const afternoon =
          entry.norouzCorrectCountByEdit ??
          entry.NorouzCorrectCountByEdit ??
          null;
        return { correct, total: afternoon };
      };

      const mergeSubjectCells = (
        existing: SubjectCell | undefined,
        next: SubjectCell,
      ): SubjectCell => ({
        correct: (existing?.correct ?? 0) + (next.correct ?? 0),
        total: (existing?.total ?? 0) + (next.total ?? 0),
      });

      norouzHistoryItems.forEach((entry) => {
        const dateKey = String(
          entry.jalaliDate ??
            entry.JalaliDate ??
            entry.jalaliDate ??
            entry.JalaliDate ??
            "",
        );
        if (!dateKey) {
          return;
        }
        const courseId = entry.courseId ?? entry.CourseId ?? 0;
        if (courseId <= 0) {
          return;
        }
        const dayMap =
          historyByDate.get(dateKey) ?? new Map<number, SubjectCell>();
        dayMap.set(
          courseId,
          mergeSubjectCells(dayMap.get(courseId), toSubjectCell(entry)),
        );
        historyByDate.set(dateKey, dayMap);
      });

      const buildHistorySubjectColumns = () => {
        const columns = subjectColumns.slice();
        const seenCourseIds = new Set<number>();
        columns.forEach((column) => {
          if (column.courseId > 0) {
            seenCourseIds.add(column.courseId);
          }
        });

        for (const entry of norouzHistoryItems) {
          const courseId = entry.courseId ?? entry.CourseId ?? 0;
          if (courseId <= 0 || seenCourseIds.has(courseId)) {
            continue;
          }
          seenCourseIds.add(courseId);
          const nextLevelId = columns.length + 1;
          const title =
            entry.courseTitle ?? entry.CourseTitle ?? `درس ${nextLevelId}`;
          columns.push({
            title,
            levelId: nextLevelId,
            courseId,
          });
        }

        return columns;
      };

      const pdfSubjectColumns = buildHistorySubjectColumns();

      const sortedCalendarRows = calendarHistoryItems.slice().sort((a, b) => {
        const aIndex = a.jDayNum ?? a.JDayNum ?? 0;
        const bIndex = b.jDayNum ?? b.JDayNum ?? 0;
        return aIndex - bIndex;
      });

      const pdfRows = sortedCalendarRows.map((row) => {
        const dateKey = String(
          row.jalaliDate ?? row.JalaliDate ?? row.jDayNum ?? row.JDayNum ?? "",
        );
        const lessons =
          historyByDate.get(dateKey) ?? new Map<number, SubjectCell>();
        const subjects = pdfSubjectColumns.map(
          (column) =>
            lessons.get(column.courseId ?? 0) ?? { correct: null, total: null },
        );
        return {
          dayName: row.jWeekDay ?? row.JWeekDay ?? "",
          dayDate: row.package ?? row.Package ?? "",
          morning: row.correctCountFirst ?? row.CorrectCountFirst ?? null,
          afternoon: row.correctCountByEdit ?? row.CorrectCountByEdit ?? null,
          subjects,
        };
      });

      const createDayCell = (day: { dayName: string; dayDate: string }) => {
        const container = document.createElement("div");
        container.style.display = "flex";
        container.style.flexDirection = "column";
        container.style.alignItems = "center";
        container.style.gap = "4px";

        const nameSpan = document.createElement("span");
        nameSpan.textContent = day.dayName ? toFaText(day.dayName) : "-";
        nameSpan.style.fontWeight = "600";
        container.appendChild(nameSpan);

        const dateSpan = document.createElement("span");
        dateSpan.textContent = day.dayDate ? toFaMaybeNumber(day.dayDate) : "-";
        dateSpan.style.fontSize = "18px";
        container.appendChild(dateSpan);

        return container;
      };

      const createSumCell = (
        morning: number | null,
        afternoon: number | null,
      ) => {
        const container = document.createElement("div");
        container.style.display = "flex";
        container.style.flexDirection = "column";
        container.style.alignItems = "center";
        container.style.gap = "2px";

        const total = (morning ?? 0) + (afternoon ?? 0);
        const totalSpan = document.createElement("span");
        if (morning === null && afternoon === null) {
          totalSpan.textContent = "-";
        } else {
          totalSpan.textContent = formatPdfNumber(total);
        }
        totalSpan.style.fontWeight = "600";
        container.appendChild(totalSpan);

        if (afternoon && afternoon !== 0) {
          const afternoonSpan = document.createElement("span");
          afternoonSpan.textContent = `عصر ${formatPdfNumber(afternoon)}+`;
          afternoonSpan.style.fontSize = "18px";
          container.appendChild(afternoonSpan);
        }

        return container;
      };

      const createSubjectCell = (cell: SubjectCell) => {
        if (cell.correct === null && cell.total === null) {
          return document.createTextNode("-");
        }
        const wrapper = document.createElement("div");
        wrapper.style.display = "flex";
        wrapper.style.flexDirection = "column";
        wrapper.style.alignItems = "center";
        wrapper.style.gap = "2px";

        const sumValue = (cell.correct ?? 0) + (cell.total ?? 0);
        if (sumValue === 0) {
          return document.createTextNode("-");
        }
        const sumSpan = document.createElement("span");
        sumSpan.textContent = formatPdfNumber(sumValue);
        sumSpan.style.fontWeight = "600";
        wrapper.appendChild(sumSpan);

        if (cell.total && cell.total !== 0) {
          const afternoonSpan = document.createElement("span");
          afternoonSpan.textContent = `عصر ${formatPdfNumber(cell.total)}+`;
          afternoonSpan.style.fontSize = "18px";
          afternoonSpan.style.fontWeight = "700";
          wrapper.appendChild(afternoonSpan);
        }

        return wrapper;
      };

      const fontBase64 = await loadVazirmatnFontBase64();
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "a4",
      });
      doc.addFileToVFS("Vazirmatn.woff2", fontBase64);
      doc.addFont("Vazirmatn.woff2", "Vazirmatn", "normal");
      doc.setFont("Vazirmatn", "normal");
      doc.setTextColor(17, 24, 39);
      const safeTitle = title ? toFaText(title) : null;
      const headerLabel = safeTitle ?? `گزارش هفته ${toFaDigits(weekNumber)}`;
      const infoLines = [
        `دانش‌آموز: ${studentName ?? "-"}`,
        ...(supportName ? [`پشتیبان: ${supportName}`] : []),
        `تاریخ گزارش: ${todayLabel ?? "-"}`,
      ];

      const tableContainer = document.createElement("div");
      tableContainer.style.position = "fixed";
      tableContainer.style.top = "-9999px";
      tableContainer.style.left = "-9999px";
      tableContainer.style.padding = "24px";
      tableContainer.style.backgroundColor = "#f7f7f8";
      tableContainer.style.borderRadius = "22px";
      tableContainer.style.boxShadow = "0 22px 35px rgba(15, 23, 42, 0.2)";
      tableContainer.style.fontFamily =
        'Vazirmatn, "Vazirmatn-Regular", "IranSans", sans-serif';
      tableContainer.style.color = "#1b1b1b";
      tableContainer.dir = "rtl";
      const headerBlock = document.createElement("div");
      headerBlock.style.textAlign = "center";
      headerBlock.style.marginBottom = "18px";
      headerBlock.style.lineHeight = "1.3";
      headerBlock.style.fontFamily =
        'Vazirmatn, "Vazirmatn-Regular", "IranSans", sans-serif';
      const titleEl = document.createElement("div");
      titleEl.textContent = headerLabel;
      titleEl.style.fontSize = "36px";
      titleEl.style.fontWeight = "700";
      titleEl.style.color = "#111827";
      headerBlock.appendChild(titleEl);
      const infoEl = document.createElement("div");
      infoEl.textContent = infoLines.join("  |  ");
      infoEl.style.fontSize = "18px";
      infoEl.style.color = "#3f414a";
      headerBlock.appendChild(infoEl);
      tableContainer.appendChild(headerBlock);

      const table = document.createElement("table");
      const baseWidth = 260 + pdfSubjectColumns.length * 140;
      table.style.width = `${Math.max(baseWidth, 620)}px`;
      table.style.borderCollapse = "separate";
      table.style.fontSize = "28px";
      table.style.textAlign = "center";
      table.style.direction = "rtl";
      table.style.borderSpacing = "6px";

      const headerRow = document.createElement("tr");
      [
        "روز",
        "جمع هفته",
        ...pdfSubjectColumns.map((column) => column.title),
      ].forEach((label, index) => {
        const th = document.createElement("th");
        th.textContent = label ? toFaText(label) : "-";
        th.style.padding = "16px";
        th.style.fontWeight = "700";
        th.style.border = "1px solid #d8dade";
        th.style.borderRadius = "10px";
        th.style.minWidth = "90px";
        if (index >= 2) {
          th.style.backgroundImage =
            "linear-gradient(180deg, #f9a11f, #eb9010)";
          th.style.color = "#111";
        } else {
          th.style.backgroundColor = "#f2f3f5";
          th.style.color = "#111";
        }
        headerRow.appendChild(th);
      });
      table.appendChild(headerRow);

      pdfRows.forEach((row, rowIndex) => {
        const tr = document.createElement("tr");
        tr.style.backgroundColor = rowIndex % 2 === 0 ? "#ffffff" : "#f5f6ff";

        const dayTd = document.createElement("td");
        dayTd.style.padding = "16px";
        dayTd.style.border = "1px solid #d8dade";
        dayTd.style.borderRadius = "10px";
        dayTd.style.backgroundColor = "#f2f3f5";
        dayTd.appendChild(createDayCell(row));
        tr.appendChild(dayTd);

        const sumTd = document.createElement("td");
        sumTd.style.padding = "16px";
        sumTd.style.border = "1px solid #d8dade";
        sumTd.style.borderRadius = "10px";
        sumTd.style.backgroundColor = "#f2f3f5";
        sumTd.appendChild(createSumCell(row.morning, row.afternoon));
        tr.appendChild(sumTd);

        row.subjects.forEach((cell) => {
          const td = document.createElement("td");
          td.style.padding = "16px";
          td.style.border = "1px solid #d8dade";
          td.style.borderRadius = "10px";
          td.style.backgroundColor = "#f2f3f5";
          const content = createSubjectCell(cell);
          td.appendChild(content);
          tr.appendChild(td);
        });

        table.appendChild(tr);
      });

      tableContainer.appendChild(table);
      document.body.appendChild(tableContainer);
      let canvas;
      try {
        canvas = await html2canvas(tableContainer, {
          backgroundColor: "#ffffff",
          scale: 2,
        });
      } finally {
        tableContainer.remove();
      }

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const headerSpace = 120;
      const maxHeight =
        doc.internal.pageSize.getHeight() - headerSpace - margin;
      let imageWidth = pageWidth - margin * 2;
      const widthRatio = imageWidth / canvas.width;
      let imageHeight = canvas.height * widthRatio;
      let imageX = margin;
      if (imageHeight > maxHeight) {
        const scale = maxHeight / imageHeight;
        imageHeight = maxHeight;
        imageWidth *= scale;
        imageX = margin + (pageWidth - margin * 2 - imageWidth) / 2;
      }
      doc.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        imageX,
        headerSpace,
        imageWidth,
        imageHeight,
      );

      const safeFileName = (headerLabel ?? `week-${weekNumber}`)
        .replace(/[\\/:*?"<>|]+/g, "")
        .replace(/\s+/g, "-");
      doc.save(`${safeFileName || `reports-week-${weekNumber}`}.pdf`);
    } catch (error) {
      console.error("خطا در دانلود گزارش تاریخچه", error);
      setHistoryError("دانلود گزارش ناموفق بود.");
    }
  };
  const handleOpenHistory = async () => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);
    setIsHistoryDialogOpen(true);
    setIsHistoryLoading(true);
    setHistoryError(null);
    setHistoryStats(null);

    if (!Number.isFinite(gradeId) || gradeId <= 0) {
      setHistoryError("شناسه پایه پیدا نشد.");
      setIsHistoryLoading(false);
      return;
    }

    try {
      const payload = await getBookHistoryCount(gradeId);
      const stats = (payload?.data ?? payload?.Data ?? null) as Record<
        string,
        unknown
      > | null;
      if (!stats || Object.keys(stats).length === 0) {
        setHistoryError("داده‌ای برای تاریخچه پیدا نشد.");
        setHistoryStats(null);
      } else {
        setHistoryStats(stats);
      }
    } catch (error) {
      console.error("خطا در دریافت تاریخچه آزمون", error);
      setHistoryError("دریافت تاریخچه ناموفق بود.");
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const handleGoalChange = (itemKey: string, goal: number) => {
    setGoalDialogItems((prev) =>
      prev.map((item) =>
        item.key === itemKey
          ? { ...item, goal: Math.max(0, Math.min(10, goal)) }
          : item,
      ),
    );
    setGoalDialogError(null);
  };

  const handleSaveGoals = async () => {
    const candidates = goalDialogItems;
    if (candidates.length === 0) {
      setGoalDialogError("برای آزمون‌ها اطلاعات ذخیره‌سازی هدف یافت نشد.");
      return;
    }

    setIsSavingGoals(true);
    setGoalDialogError(null);
    try {
      const requests = candidates.map((item) =>
        submitNorouzGoal({
          ...item.reference,
          goal: item.goal,
        }),
      );
      const results = await Promise.all(requests);
      const hasFailed = results.some(
        (result) => (result?.status ?? result?.Status ?? 200) >= 400,
      );
      if (hasFailed) {
        setGoalDialogError("ذخیره هدف‌گذاری برای بعضی آزمون‌ها ناموفق بود.");
        return;
      }
      closeGoalDialog();
    } catch (error) {
      console.error(`خطا در ذخیره هدف‌گذاری آزمون‌های ${programWord}`, error);
      setGoalDialogError("ذخیره هدف‌گذاری ناموفق بود.");
    } finally {
      setIsSavingGoals(false);
    }
  };

  if (isLoading) {
    return (
      <Box className="norouz-home-loading">
        <CircularProgress size={34} />
        <Typography className="norouz-home-loading-text">
          در حال دریافت اطلاعات...
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="norouz-home-root">
      {(() => {
        const hasSupportInfo = Boolean(supportName || branchName);
        return (
          <Paper className="norouz-user-card" elevation={0}>
            <Box className="norouz-user-chip">
              <AccountCircleRoundedIcon className="norouz-user-icon" />
              <Box>
                <Typography className="norouz-user-chip-value">
                  {studentName ?? "نام شما"}
                </Typography>
              </Box>
            </Box>

            {hasSupportInfo ? (
              <>
                <Box className="norouz-user-divider" />
                <Box className="norouz-user-chip">
                  <SupportAgentRoundedIcon className="norouz-user-icon support" />
                  <Box>
                    <Typography className="norouz-user-chip-value">
                      {supportName}
                    </Typography>
                  </Box>
                </Box>
              </>
            ) : null}
          </Paper>
        );
      })()}

      {!bookSummaryMode ? (
        <Box className="norouz-global-report">
          <Button
            variant="contained"
            fullWidth
            className="norouz-global-report-button"
            onClick={() => setIsProjectReportDialogOpen(true)}
          >
            <AssessmentRoundedIcon className="norouz-global-report-avatar" />
            <Typography className="norouz-global-report-label">
              کارنامه پروژه های قبلی
            </Typography>
            <ArrowBackIosRoundedIcon className="norouz-global-report-arrow" />
          </Button>
        </Box>
      ) : null}

      <Paper className="norouz-banner" elevation={0}>
        <Box className="norouz-banner-content">
          <Typography component="p" className="norouz-banner-overline">
            کارنامه شما در
          </Typography>
          <Typography component="h1" className="norouz-banner-title">
            {bannerTitle}
          </Typography>
        </Box>
      </Paper>

      <Paper className="norouz-report" elevation={0}>
        <Box
          className={`norouz-report-main${
            isBookSummary ? " norouz-report-main--summary" : ""
          }`}
        >
          {!isBookSummary && (
            <Box className="norouz-report-left">
              <Box className="norouz-report-head">
                <Typography className="norouz-report-title">
                  {reportTitle}
                </Typography>
                <Box className="norouz-report-divider" />
              </Box>

              <Box className="norouz-report-bottom-row">
                <Box className="norouz-report-score-box">
                  <Box className="norouz-report-score-head">
                    <Box className="norouz-report-score-kicker-wrap">
                      <Box className="norouz-report-score-icon-badge">
                        <TaskAltRoundedIcon className="norouz-report-score-icon" />
                      </Box>
                      <Typography className="norouz-report-score-kicker">
                        عملکرد امروز
                      </Typography>
                    </Box>
                    <Typography className="norouz-report-score-date">
                      {todayLabel}
                    </Typography>
                  </Box>
                  <Box className="norouz-report-score-body">
                    <Typography className="norouz-report-score-line-value">
                      {todayCorrectCount === null
                        ? "-"
                        : toFaDigits(todayCorrectCount)}{" "}
                      <span className="norouz-report-score-caption-inline">
                        پاسخ صحیح ثبت شده
                      </span>
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          )}

          <Box className="norouz-report-side">
            <Box className="norouz-circle-chart-wrapper">
              <Box className="norouz-circle-chart">
                <CircularProgress
                  variant="determinate"
                  value={100}
                  size="100%"
                  thickness={5}
                  className="norouz-circle-track"
                />
                <CircularProgress
                  variant="determinate"
                  value={chartPercent}
                  size="100%"
                  thickness={5}
                  className="norouz-circle-progress"
                />
                <Box className="norouz-circle-center">
                  <Typography className="norouz-circle-value">
                    {toFaDigits(displayedCorrectCount)}
                  </Typography>
                  <Typography className="norouz-circle-text">
                    تعداد درست‌ها
                  </Typography>
                </Box>
              </Box>
              {!hideHistoryButton && (
                <Box className="norouz-circle-chart-actions">
                  <Button
                    className="norouz-report-head-history"
                    startIcon={<HistoryRoundedIcon />}
                    onClick={() => {
                      void handleOpenHistory();
                    }}
                  >
                    تاریخچه آزمون‌ها
                  </Button>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Paper>

      {!isBookSummary && (
        <Typography className="norouz-table-help">
          <svg
            className="norouz-table-help-arrow"
            viewBox="0 0 88 74"
            aria-hidden="true"
          >
            <path d="M44 6V52" className="norouz-table-help-arrow-stroke" />
            <path
              d="M16 34L44 62L72 34"
              className="norouz-table-help-arrow-stroke"
            />
          </svg>
          <span className="norouz-table-help-text">
            برای شروع، روی نام درس کلیک کنید.
          </span>
          <svg
            className="norouz-table-help-arrow"
            viewBox="0 0 88 74"
            aria-hidden="true"
          >
            <path d="M44 6V52" className="norouz-table-help-arrow-stroke" />
            <path
              d="M16 34L44 62L72 34"
              className="norouz-table-help-arrow-stroke"
            />
          </svg>
        </Typography>
      )}

      <Box
        ref={tableScrollRef}
        className={`norouz-table-scroll ${isDraggingTable ? "is-dragging" : ""}`}
        onMouseDown={handleTableMouseDown}
        onMouseMove={handleTableMouseMove}
        onMouseUp={handleTableMouseUpOrLeave}
        onMouseLeave={handleTableMouseUpOrLeave}
      >
        <Stack
          className="norouz-table-wrap"
          spacing={0.8}
          sx={{ minWidth: tableMinWidth }}
        >
          <Box
            className="norouz-table-row norouz-table-header"
            sx={rowGridStyle}
          >
            <Box
              className={`norouz-cell norouz-cell-day${
                bookSummaryMode ? " book-summary-week-title" : ""
              }`}
            >
              {bookSummaryMode ? "هفته" : "روز"}
            </Box>
            <Box className="norouz-cell norouz-cell-mix">جمع هفته</Box>
            {subjectColumns.map((column) => {
              const clickable = column.courseId > 0;
              const isClickable = clickable && !isBookSummary;
              return (
                <Box
                  key={`${column.levelId}-${column.courseId}-${column.title}`}
                  className={`norouz-cell norouz-cell-subject active ${isClickable ? "norouz-clickable-subject" : ""}`}
                  role={isClickable ? "button" : undefined}
                  tabIndex={isClickable ? 0 : -1}
                  onClick={() => {
                    if (isClickable) {
                      void handleSubjectClick(column);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (!isClickable) return;
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      void handleSubjectClick(column);
                    }
                  }}
                >
                  {toFaText(column.title)}
                </Box>
              );
            })}
          </Box>

          {dayRows.map((row) => (
            <Box
              className={`norouz-table-row ${row.active ? "is-today-row" : ""}`}
              key={`${row.dayName}-${row.dayDate}`}
              sx={rowGridStyle}
            >
              <Box
                className={`norouz-cell norouz-cell-day ${row.active ? "is-active-day" : ""}`}
              >
                <Typography className="norouz-day-name">
                  {toFaText(row.dayName)}
                </Typography>
                {!bookSummaryMode && (
                  <Typography className="norouz-day-date">
                    {toFaMaybeNumber(row.dayDate)}
                  </Typography>
                )}
              </Box>

              <Box className="norouz-cell norouz-cell-mix">
                <Typography className="norouz-mix-total-line">
                  {(() => {
                    const sum = (row.morning ?? 0) + (row.afternoon ?? 0);
                    return sum === 0 ? "-" : toFaDigits(sum);
                  })()}
                </Typography>
                {row.afternoon !== null && row.afternoon !== 0 ? (
                  <Box className="norouz-mix-edit-row">
                    <Typography className="norouz-mix-edit-label">
                      عصر
                    </Typography>
                    <Typography className="norouz-mix-edit-value">
                      <span dir="ltr">{`+${toFaDigits(row.afternoon)}`}</span>
                    </Typography>
                  </Box>
                ) : null}
              </Box>

              {subjectColumns.map((column, subjectIndex) => {
                const cell = row.subjects[subjectIndex] ?? {
                  correct: null,
                  total: null,
                };
                return (
                  <Box
                    className="norouz-cell norouz-cell-subject"
                    key={`${row.dayName}-${column.levelId}-${subjectIndex}`}
                  >
                    {renderFraction(cell.correct, cell.total)}
                  </Box>
                );
              })}
            </Box>
          ))}
        </Stack>
      </Box>

      <MuiBox className="norouz-table-note" component="div">
        <WarningAmberRoundedIcon className="norouz-table-note-icon" />
        <Typography component="span">
          تعداد سوالات ویرایش شده در نوبت عصر نمایش داده می شود
        </Typography>
      </MuiBox>

      {!isBookSummary && (
        <Dialog
          open={isGoalDialogOpen}
          onClose={closeGoalDialog}
          fullWidth
          maxWidth="sm"
          classes={{ paper: "norouz-goal-dialog" }}
        >
          <DialogTitle className="norouz-goal-dialog-title">
            {programGoalTitle}
            <IconButton
              onClick={closeGoalDialog}
              className="norouz-goal-dialog-close"
              disabled={isSavingGoals}
              aria-label="بستن"
            >
              <CloseRoundedIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent className="norouz-goal-dialog-content">
            <Typography className="norouz-goal-dialog-subtitle">
              برای این آزمون ها هدف‌گذاری کن: به‌طور میانگین از هر ۱۰ سوال، چند
              پاسخ درست خواهی داشت؟
            </Typography>
            {isGoalDialogLoading ? (
              <Box className="norouz-goal-dialog-loading">
                <CircularProgress size={26} />
                <Typography>در حال دریافت لیست آزمون‌ها...</Typography>
              </Box>
            ) : (
              <Stack spacing={1.2}>
                {goalDialogItems.map((item) => (
                  <Paper
                    key={item.key}
                    className="norouz-goal-item"
                    elevation={0}
                  >
                    <Box className="norouz-goal-item-head">
                      <Typography className="norouz-goal-item-title">
                        {toFaText(item.courseTitle)} - آزمون{" "}
                        {toFaDigits(item.orderId)}
                      </Typography>
                      <Typography className="norouz-goal-item-value">
                        {toFaDigits(item.goal)} از {toFaDigits(10)}
                      </Typography>
                    </Box>
                    <Box className="norouz-goal-slider-row">
                      <Button
                        className="norouz-goal-step"
                        onClick={() =>
                          handleGoalChange(item.key, Math.max(0, item.goal - 1))
                        }
                        disabled={isSavingGoals}
                        aria-label="کاهش هدف"
                      >
                        <RemoveRoundedIcon />
                      </Button>
                      <Slider
                        className="norouz-goal-slider"
                        value={item.goal}
                        min={0}
                        max={10}
                        step={1}
                        marks
                        onChange={(_, value) =>
                          handleGoalChange(
                            item.key,
                            Array.isArray(value) ? value[0] : value,
                          )
                        }
                        disabled={isSavingGoals}
                      />
                      <Button
                        className="norouz-goal-step"
                        onClick={() =>
                          handleGoalChange(
                            item.key,
                            Math.min(10, item.goal + 1),
                          )
                        }
                        disabled={isSavingGoals}
                        aria-label="افزایش هدف"
                      >
                        <AddRoundedIcon />
                      </Button>
                    </Box>
                  </Paper>
                ))}
              </Stack>
            )}
            {goalDialogError ? (
              <Typography className="norouz-goal-dialog-error">
                {goalDialogError}
              </Typography>
            ) : null}
          </DialogContent>
          <DialogActions className="norouz-goal-dialog-actions">
            <Button
              onClick={closeGoalDialog}
              disabled={isSavingGoals}
              className="norouz-goal-dialog-cancel"
            >
              انصراف
            </Button>
            <Button
              className="norouz-goal-dialog-save"
              onClick={() => {
                void handleSaveGoals();
              }}
              disabled={
                isGoalDialogLoading ||
                isSavingGoals ||
                goalDialogItems.length === 0
              }
            >
              {isSavingGoals ? "در حال ذخیره..." : "ذخیره هدف‌ها"}
            </Button>
          </DialogActions>
        </Dialog>
      )}

      <Dialog
        open={isProjectReportDialogOpen}
        onClose={closeProjectReportDialog}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "norouz-goal-dialog" }}
      >
        <DialogTitle className="norouz-goal-dialog-title">
          انتخاب نوع کارنامه
          <IconButton
            onClick={closeProjectReportDialog}
            className="norouz-goal-dialog-close"
            disabled={isProjectReportDownloading}
            aria-label="بستن"
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent className="norouz-goal-dialog-content">
          <Typography className="norouz-goal-dialog-subtitle">
            {isProjectReportDownloading
              ? "در حال آماده‌سازی فایل PDF..."
              : "یکی از کارنامه‌های زیر را انتخاب کنید."}
          </Typography>
          <Stack spacing={1.2}>
            <Button
              className="norouz-goal-dialog-save"
              disabled={isProjectReportDownloading}
              onClick={() => {
                void handleSelectProjectReport("norouz");
              }}
            >
              کارنامه کتاب نوروز
            </Button>
            <Button
              className="norouz-goal-dialog-save"
              disabled={isProjectReportDownloading}
              onClick={() => {
                void handleSelectProjectReport("jam-bandi");
              }}
            >
              کارنامه کتاب جمع بندی
            </Button>
          </Stack>
          {projectReportDialogError ? (
            <Typography className="norouz-goal-dialog-error">
              {projectReportDialogError}
            </Typography>
          ) : null}
        </DialogContent>
        <DialogActions className="norouz-goal-dialog-actions">
          <Button
            onClick={closeProjectReportDialog}
            disabled={isProjectReportDownloading}
            className="norouz-goal-dialog-cancel"
          >
            انصراف
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isHistoryDialogOpen}
        onClose={closeHistoryDialog}
        fullWidth
        maxWidth="sm"
        classes={{ paper: "norouz-history-dialog" }}
      >
        <DialogTitle className="norouz-history-dialog-title">
          تاریخچه آزمون‌ها
          <IconButton
            onClick={closeHistoryDialog}
            className="norouz-goal-dialog-close"
            disabled={isHistoryLoading}
            aria-label="بستن"
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent className="norouz-history-dialog-content">
          {isHistoryLoading ? (
            <Box className="norouz-history-dialog-loading">
              <CircularProgress size={26} />
              <Typography>در حال دریافت تاریخچه...</Typography>
            </Box>
          ) : historyError ? (
            <Typography className="norouz-history-dialog-error">
              {historyError}
            </Typography>
          ) : historyStats ? (
            <Stack spacing={1.2}>
              {(() => {
                const items = (
                  Array.isArray(historyStats) ? historyStats : [historyStats]
                ) as Record<string, any>[];
                return items.map((item, index) => {
                  const { title, rows } = extractHistoryFields(item);
                  const cardTitle = title
                    ? toFaText(title)
                    : `مورد ${toFaDigits(index + 1)}`;

                  if (rows.length === 0) {
                    return (
                      <Paper
                        key={index}
                        className="norouz-history-raw"
                        elevation={0}
                      >
                        <Typography className="norouz-history-row-label">
                          {cardTitle}
                        </Typography>
                        <pre className="norouz-history-pre">
                          {JSON.stringify(item, null, 2)}
                        </pre>
                      </Paper>
                    );
                  }

                  return (
                    <Paper
                      key={index}
                      className="norouz-history-card"
                      elevation={0}
                    >
                      <Box className="norouz-history-card-head">
                        <Typography className="norouz-history-card-title">
                          {cardTitle}
                        </Typography>
                        <Button
                          size="small"
                          className="norouz-history-download"
                          startIcon={<DownloadRoundedIcon />}
                          onClick={() => {
                            void handleDownloadHistory(item, index);
                          }}
                        >
                          دانلود گزارش
                        </Button>
                      </Box>
                      <Box className="norouz-history-grid">
                        {rows.map((row) => {
                          const valueText = formatHistoryValue(row.value);
                          const pillClass = `norouz-history-pill-value${
                            row.key === "correct"
                              ? " norouz-history-pill-value--correct"
                              : ""
                          }`;

                          return (
                            <Box
                              key={row.label}
                              className="norouz-history-cell"
                            >
                              <span className={pillClass}>
                                <span className="norouz-history-pill-value-title">
                                  {row.label}
                                </span>
                                <span className="norouz-history-pill-value-number">
                                  {valueText}
                                </span>
                              </span>
                            </Box>
                          );
                        })}
                      </Box>
                    </Paper>
                  );
                });
              })()}
            </Stack>
          ) : (
            <Typography className="norouz-history-dialog-error">
              اطلاعاتی برای نمایش نیست.
            </Typography>
          )}
        </DialogContent>
        <DialogActions className="norouz-goal-dialog-actions">
          <Button
            onClick={closeHistoryDialog}
            disabled={isHistoryLoading}
            className="norouz-goal-dialog-cancel"
          >
            بستن
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

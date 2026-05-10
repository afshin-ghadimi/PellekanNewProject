import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Slider,
  Stack,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import EastRoundedIcon from "@mui/icons-material/EastRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getNorouzPellekanExamList,
  getNorouzCourseExamList405,
  submitNorouzGoal,
  type GetNorouzCourseExamList405Item,
  type GetNorouzPellekanExamListItem,
} from "../api/exam";
import {
  getPackageItemsList,
  type GetPackageItemsListItem,
  createOrder,
  startPayment,
} from "../api/payment";
import { getByUserIdAfterLogin } from "../api/auth";
import { safeMessage } from "../utils/message";
import {
  getProgramWord,
  getStoredGradeId,
  isJamBandGrade,
} from "../utils/program-labels";

type ExamItem = {
  examNo: number;
  title: string;
  norouz: number;
  norouzCorrectCount: number;
  norouzWrongCount: number;
  norouzQCount: number;
  kanoon: number;
  status: "done" | "start";
  stars: number;
  bookInfoId: number;
  orderId: number;
  levelId: number;
  courseId: number;
};

type SubjectData = {
  title: string;
  items: ExamItem[];
  selectedExams: {
    examId: number;
    examNo: number;
    examTitle: string;
    subjects: string;
    totalCount: number;
    correctCount: number;
    wrongCount: number;
    noAnswerCount: number;
    status: "done" | "start";
  }[];
  chartCorrectCount: number[];
  chartKanoon: number[];
};

type AnswerSheetMode =
  | "default"
  | "report"
  | "retry-wrong-noanswer"
  | "restart";

const toFaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const toFaText = (value: string) =>
  value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const toFaGrouped = (value: number) => {
  if (!Number.isFinite(value)) {
    return "۰";
  }
  return value.toLocaleString("fa-IR");
};

const subjectDefaults: Record<string, { title: string; courseId: number }> = {
  "biology-3": { title: "زیست ۳", courseId: 1 },
  "physics-3": { title: "فیزیک ۳", courseId: 2 },
  "chemistry-3": { title: "شیمی ۳", courseId: 3 },
  "math-3": { title: "ریاضی ۳", courseId: 4 },
};

const resolveNumber = (
  item: GetNorouzCourseExamList405Item,
  camel: keyof GetNorouzCourseExamList405Item,
  pascal: keyof GetNorouzCourseExamList405Item,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "number" ? value : null;
};

const resolveBool = (
  item: GetNorouzCourseExamList405Item,
  camel: keyof GetNorouzCourseExamList405Item,
  pascal: keyof GetNorouzCourseExamList405Item,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "boolean" ? value : false;
};

const resolveString = (
  item: GetNorouzCourseExamList405Item,
  camel: keyof GetNorouzCourseExamList405Item,
  pascal: keyof GetNorouzCourseExamList405Item,
) => {
  const value = item[camel] ?? item[pascal];
  return typeof value === "string" ? value : null;
};

const calculateNorouzFromTenWithNegative = (
  correctCount: number,
  wrongCount: number,
  totalCount: number,
) => {
  if (totalCount <= 0) {
    return 0;
  }

  const percentWithNegative =
    ((correctCount - wrongCount / 3) / totalCount) * 100;
  const fromTen = percentWithNegative / 10;

  return Math.max(0, Math.min(10, fromTen));
};

const toSubjectData = (
  title: string,
  courseId: number,
  items: GetNorouzCourseExamList405Item[],
  selectedExams: GetNorouzPellekanExamListItem[] = [],
): SubjectData => {
  const ordered = items
    .slice()
    .sort(
      (a, b) =>
        (resolveNumber(a, "orderId", "OrderId") ?? 0) -
        (resolveNumber(b, "orderId", "OrderId") ?? 0),
    );

  const mappedItems: ExamItem[] = ordered.map((item, index) => {
    const examNo = resolveNumber(item, "orderId", "OrderId") ?? index + 1;
    const titleValue =
      resolveString(item, "subjects", "Subjects") ?? "بدون عنوان";
    const norouzRaw = resolveNumber(item, "dahakNorouz", "DahakNorouz") ?? 0;
    const norouzCorrectCountRaw =
      resolveNumber(item, "norouzCorrectCount", "NorouzCorrectCount") ?? 0;
    const norouzQCountRaw =
      resolveNumber(item, "norouzQCount", "NorouzQCount") ?? 0;
    const norouzWrongCountRaw =
      resolveNumber(item, "wrongCount", "WrongCount") ?? 0;
    const kanoonRaw = resolveNumber(item, "dahakKanoon", "DahakKanoon") ?? 0;
    const starsRaw = resolveNumber(item, "orangeBullet", "OrangeBullet") ?? 0;
    const participated = resolveBool(item, "isParticipated", "IsParticipated");
    const bookInfoId = resolveNumber(item, "bookInfoId", "BookInfoId") ?? 0;
    const levelId = resolveNumber(item, "levelId", "LevelId") ?? 0;

    return {
      examNo,
      title: titleValue,
      norouz: Math.max(0, Math.round(norouzRaw)),
      norouzCorrectCount: Math.max(0, Math.round(norouzCorrectCountRaw)),
      norouzWrongCount: Math.max(0, Math.round(norouzWrongCountRaw)),
      norouzQCount: Math.max(0, Math.round(norouzQCountRaw)),
      kanoon: Math.max(0, Math.round(kanoonRaw)),
      status: participated ? "done" : "start",
      stars: Math.max(0, Math.min(5, Math.round(starsRaw))),
      bookInfoId,
      orderId: examNo,
      levelId,
      courseId,
    };
  });

  return {
    title,
    items: mappedItems,
    selectedExams: selectedExams
      .slice()
      .sort(
        (a, b) =>
          (typeof (a.pellekanExamId ?? a.PellekanExamId) === "number"
            ? ((a.pellekanExamId ?? a.PellekanExamId) as number)
            : 0) -
          (typeof (b.pellekanExamId ?? b.PellekanExamId) === "number"
            ? ((b.pellekanExamId ?? b.PellekanExamId) as number)
            : 0),
      )
      .map((item) => ({
        examId: item.pellekanExamId ?? item.PellekanExamId ?? 0,
        examNo: item.pellekanExamId ?? item.PellekanExamId ?? 0,
        examTitle: (item.examTitle ?? item.ExamTitle ?? "").trim(),
        subjects: (item.subjects ?? item.Subjects ?? "").trim(),
        totalCount: Math.max(
          0,
          Math.round(item.totalCount ?? item.TotalCount ?? 0),
        ),
        correctCount: Math.max(
          0,
          Math.round(item.correctCount ?? item.CorrectCount ?? 0),
        ),
        wrongCount: Math.max(
          0,
          Math.round(item.wrongCount ?? item.WrongCount ?? 0),
        ),
        noAnswerCount: Math.max(
          0,
          Math.round(item.noAnswerCount ?? item.NoAnswerCount ?? 0),
        ),
        status: (item.isParticipated ?? item.IsParticipated) ? "done" : "start",
      })),
    chartCorrectCount: mappedItems.map((item) => {
      return calculateNorouzFromTenWithNegative(
        item.norouzCorrectCount,
        item.norouzWrongCount,
        item.norouzQCount,
      );
    }),
    chartKanoon: mappedItems.map((item) => item.kanoon),
  };
};

function SubjectBoardPage() {
  const navigate = useNavigate();
  const { subjectId } = useParams<{ subjectId: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [resolvedGradeId, setResolvedGradeId] = useState(0);
  const [resolvedCourseId, setResolvedCourseId] = useState(0);
  const [data, setData] = useState<SubjectData>({
    title: "درس",
    items: [],
    selectedExams: [],
    chartCorrectCount: [],
    chartKanoon: [],
  });
  const [selectedExamForAction, setSelectedExamForAction] =
    useState<ExamItem | null>(null);
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const [selectedExamForGoal, setSelectedExamForGoal] =
    useState<ExamItem | null>(null);
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<number | null>(null);
  const [goalError, setGoalError] = useState<string | null>(null);
  const [isSavingGoal, setIsSavingGoal] = useState(false);

  const [basePackageItems, setBasePackageItems] = useState<
    GetPackageItemsListItem[]
  >([]);
  const [packageItems, setPackageItems] = useState<GetPackageItemsListItem[]>(
    [],
  );
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [packageDialogExamId, setPackageDialogExamId] = useState<number | null>(
    null,
  );
  const [selectedPackageItemId, setSelectedPackageItemId] = useState<
    number | null
  >(null);
  const [isPackageLoading, setIsPackageLoading] = useState(false);
  const [packageLoadError, setPackageLoadError] = useState<string | null>(null);
  const [isPackageCheckoutLoading, setIsPackageCheckoutLoading] =
    useState(false);

  const gradeId = getStoredGradeId();
  const programWord = getProgramWord(gradeId);
  var shouldShowGradeBasedSubtitle = isJamBandGrade(gradeId);
  shouldShowGradeBasedSubtitle = false;
  const fallbackMeta = useMemo(
    () => subjectDefaults[subjectId ?? ""] ?? { title: "درس", courseId: 0 },
    [subjectId],
  );

  useEffect(() => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const selectedCourseIdRaw = localStorage.getItem(
      "selected_subject_course_id",
    );
    const selectedSubjectTitle = localStorage.getItem("selected_subject_title");

    const gradeIdFromStorage = Number.parseInt(String(gradeIdRaw ?? ""), 10);
    const selectedCourseId = Number.parseInt(
      String(selectedCourseIdRaw ?? ""),
      10,
    );
    const routeCourseId = (() => {
      const matched = String(subjectId ?? "").match(/^course-(\d+)$/);
      if (!matched) return NaN;
      return Number.parseInt(matched[1], 10);
    })();
    const courseId =
      Number.isFinite(selectedCourseId) && selectedCourseId > 0
        ? selectedCourseId
        : Number.isFinite(routeCourseId) && routeCourseId > 0
          ? routeCourseId
          : fallbackMeta.courseId;
    const title = selectedSubjectTitle?.trim() || fallbackMeta.title;
    setResolvedCourseId(courseId);

    const loadSubject = async () => {
      setIsLoading(true);
      try {
        let gradeId = gradeIdFromStorage;
        if (!Number.isFinite(gradeId) || gradeId <= 0) {
          const studentPayload = await getByUserIdAfterLogin();
          const data = studentPayload?.data ?? studentPayload?.Data;
          const rawGradeId =
            data?.gradeId ??
            data?.GradeId ??
            data?.grade?.id ??
            data?.grade?.Id ??
            data?.Grade?.id ??
            data?.Grade?.Id;
          gradeId =
            typeof rawGradeId === "number"
              ? rawGradeId
              : Number.parseInt(String(rawGradeId ?? ""), 10);
          if (Number.isFinite(gradeId) && gradeId > 0) {
            localStorage.setItem("grade_id", String(gradeId));
            localStorage.setItem("gradeId", String(gradeId));
          }
        }

        if (!Number.isFinite(gradeId) || gradeId <= 0 || courseId <= 0) {
          setData({
            title,
            items: [],
            selectedExams: [],
            chartCorrectCount: [],
            chartKanoon: [],
          });
          return;
        }

        setResolvedGradeId(gradeId);

        const [payload, pellekanPayload, packagePayload] = await Promise.all([
          getNorouzCourseExamList405(gradeId, courseId),
          getNorouzPellekanExamList(gradeId),
          getPackageItemsList(gradeId, courseId, 0),
        ]);
        const items = payload?.data ?? payload?.Data ?? [];
        const pellekanItems = (
          pellekanPayload?.data ??
          pellekanPayload?.Data ??
          []
        ).filter((item) => {
          const courseValue = item.courseId ?? item.CourseId;
          return typeof courseValue === "number" && courseValue === courseId;
        });
        setBasePackageItems(packagePayload?.data ?? packagePayload?.Data ?? []);
        localStorage.setItem(
          "selected_subject_exam_list",
          JSON.stringify(items),
        );
        setData(toSubjectData(title, courseId, items, pellekanItems));
      } catch (error) {
        console.error("خطا در دریافت لیست آزمون‌های درس در صفحه درس", error);
        const cachedRaw = localStorage.getItem("selected_subject_exam_list");
        if (cachedRaw) {
          try {
            const cached = JSON.parse(
              cachedRaw,
            ) as GetNorouzCourseExamList405Item[];
            setData(toSubjectData(title, courseId, cached, []));
            return;
          } catch {
            // ignore invalid cache
          }
        }
        setData({
          title,
          items: [],
          selectedExams: [],
          chartCorrectCount: [],
          chartKanoon: [],
        });
      } finally {
        setIsLoading(false);
      }
    };

    void loadSubject();
  }, [fallbackMeta.courseId, fallbackMeta.title, subjectId]);

  const openAnswerSheet = (
    item: ExamItem,
    mode: AnswerSheetMode = "default",
  ) => {
    const gradeIdRaw =
      localStorage.getItem("grade_id") ?? localStorage.getItem("gradeId");
    const gradeId = Number.parseInt(String(gradeIdRaw ?? ""), 10);

    if (!Number.isFinite(gradeId) || gradeId <= 0) {
      return;
    }

    localStorage.setItem(
      "selected_answer_sheet_params",
      JSON.stringify({
        gradeId,
        courseId: item.courseId,
        bookInfoId: item.bookInfoId,
        orderId: item.orderId,
        levelId: item.levelId,
        title: item.title,
        examNo: item.examNo,
        mode,
      }),
    );
    navigate("/book");
  };

  const handleOpenDoneActions = (item: ExamItem) => {
    setSelectedExamForAction(item);
    setIsActionDialogOpen(true);
  };

  const handleCloseDoneActions = () => {
    setIsActionDialogOpen(false);
    setSelectedExamForAction(null);
  };

  const handleSelectDoneAction = (mode: AnswerSheetMode) => {
    if (!selectedExamForAction) {
      return;
    }
    openAnswerSheet(selectedExamForAction, mode);
    handleCloseDoneActions();
  };

  const handleOpenSelectedExamReport = (examId: number) => {
    if (examId > 0) {
      localStorage.setItem("selected_pellekan_exam_id", String(examId));
    }
    navigate("/exam-report");
  };

  const resolvePackageId = (item: GetPackageItemsListItem) => {
    const id = item.id ?? item.Id;
    return typeof id === "number" ? id : 0;
  };

  const resolvePackageTitle = (item: GetPackageItemsListItem) => {
    const title = item.title ?? item.Title;
    return typeof title === "string" ? title.trim() : "";
  };

  const resolvePackageDesc = (item: GetPackageItemsListItem) => {
    const desc = item.packageDesc ?? item.PackageDesc;
    return typeof desc === "string" ? desc.trim() : "";
  };

  const resolvePackagePrice = (item: GetPackageItemsListItem) => {
    const price = item.finalPrice ?? item.FinalPrice;
    return typeof price === "number" ? price : 0;
  };

  const resolvePackageIsBuy = (item: GetPackageItemsListItem) => {
    const value = item.isBuy ?? item.IsBuy;
    return typeof value === "boolean" ? value : false;
  };

  const resolvePackageItemId = (item: GetPackageItemsListItem) => {
    const value = item.packageItemId ?? item.PackageItemId;
    return typeof value === "number" ? value : 0;
  };

  const handleOpenPackageDialogForExam = async (examId: number) => {
    if (!Number.isFinite(resolvedGradeId) || resolvedGradeId <= 0) {
      setPackageLoadError("شناسه پایه نامعتبر است.");
      setIsPackageDialogOpen(true);
      return;
    }
    if (!Number.isFinite(resolvedCourseId) || resolvedCourseId <= 0) {
      setPackageLoadError("شناسه درس نامعتبر است.");
      setIsPackageDialogOpen(true);
      return;
    }
    if (!Number.isFinite(examId) || examId <= 0) {
      return;
    }

    setPackageDialogExamId(examId);
    setSelectedPackageItemId(null);
    setPackageLoadError(null);
    setIsPackageDialogOpen(true);
    setIsPackageLoading(true);

    try {
      const payload = await getPackageItemsList(
        resolvedGradeId,
        resolvedCourseId,
        examId,
      );
      setPackageItems(payload?.data ?? payload?.Data ?? []);
    } catch (error) {
      console.error("خطا در دریافت پکیج‌های آزمون", error);
      setPackageItems(basePackageItems);
      setPackageLoadError("دریافت پکیج‌ها با خطا مواجه شد.");
    } finally {
      setIsPackageLoading(false);
    }
  };

  const handleClosePackageDialog = () => {
    if (isPackageLoading || isPackageCheckoutLoading) {
      return;
    }
    setIsPackageDialogOpen(false);
    setPackageDialogExamId(null);
    setSelectedPackageItemId(null);
    setPackageItems([]);
    setPackageLoadError(null);
  };

  const handleConfirmPackageAndStartExam = async () => {
    if (!packageDialogExamId || packageDialogExamId <= 0) {
      return;
    }
    if (!selectedPackageItemId || selectedPackageItemId <= 0) {
      return;
    }

    const selectedItem = packageItems.find((item) => {
      const id = resolvePackageId(item);
      return id === selectedPackageItemId;
    });
    const isBuy = selectedItem ? resolvePackageIsBuy(selectedItem) : false;

    // If already purchased, skip payment and go straight to exam.
    if (isBuy) {
      localStorage.setItem(
        "selected_pellekan_exam_id",
        String(packageDialogExamId),
      );
      localStorage.setItem(
        "selected_package_item_id",
        String(selectedPackageItemId),
      );
      handleClosePackageDialog();
      navigate("/exam");
      return;
    }

    setIsPackageCheckoutLoading(true);
    setPackageLoadError(null);

    try {
      const packageItemId = selectedItem
        ? resolvePackageItemId(selectedItem)
        : 0;

      const orderPayload = await createOrder({
        gradeId: resolvedGradeId,
        courseId: resolvedCourseId,
        examId: packageDialogExamId,
        packageId: selectedPackageItemId,
        packageItemId: packageItemId > 0 ? packageItemId : undefined,
      });

      const orderData = orderPayload?.data ?? orderPayload?.Data;
      const orderId = orderData?.orderId ?? orderData?.OrderId ?? 0;
      const status = orderPayload?.status ?? orderPayload?.Status ?? 0;
      if (status >= 400 || orderId <= 0) {
        setPackageLoadError(
          safeMessage(
            orderPayload?.message ?? orderPayload?.Message,
            "ثبت سفارش ناموفق بود.",
          ),
        );
        return;
      }

      localStorage.setItem("selected_order_id", String(orderId));
      localStorage.setItem(
        "selected_pellekan_exam_id",
        String(packageDialogExamId),
      );
      localStorage.setItem(
        "selected_package_item_id",
        String(selectedPackageItemId),
      );

      const returnUrl = `${window.location.origin}${window.location.pathname}`;
      const paymentPayload = await startPayment({
        orderId,
        returnUrl,
      });

      const paymentData = paymentPayload?.data ?? paymentPayload?.Data;
      const gatewayUrl = (
        paymentData?.gatewayUrl ??
        paymentData?.GatewayUrl ??
        ""
      ).trim();
      const paymentStatus =
        paymentPayload?.status ?? paymentPayload?.Status ?? 0;

      if (paymentStatus >= 400 || !gatewayUrl) {
        setPackageLoadError(
          safeMessage(
            paymentPayload?.message ?? paymentPayload?.Message,
            "اتصال به درگاه ناموفق بود.",
          ),
        );
        return;
      }

      // Redirect user to the gateway.
      window.location.assign(gatewayUrl);
    } catch (error) {
      const apiError = (
        error as {
          response?: { data?: { message?: string; Message?: string } };
        }
      )?.response?.data;
      setPackageLoadError(
        safeMessage(
          apiError?.message ?? apiError?.Message,
          "اتصال به درگاه ناموفق بود.",
        ),
      );
    } finally {
      setIsPackageCheckoutLoading(false);
    }
  };

  const handleOpenGoalDialog = (item: ExamItem) => {
    setSelectedExamForGoal(item);
    setSelectedGoal(item.kanoon > 0 ? item.kanoon : 5);
    setGoalError(null);
    setIsGoalDialogOpen(true);
  };

  const handleCloseGoalDialog = () => {
    if (isSavingGoal) {
      return;
    }
    setIsGoalDialogOpen(false);
    setSelectedExamForGoal(null);
    setSelectedGoal(null);
    setGoalError(null);
  };

  const handleConfirmGoalAndStart = async () => {
    if (!selectedExamForGoal) {
      return;
    }
    if (selectedGoal === null) {
      setGoalError("لطفا هدف خودت را مشخص کن.");
      return;
    }

    setGoalError(null);
    setIsSavingGoal(true);
    try {
      const result = await submitNorouzGoal({
        bookInfoId: selectedExamForGoal.bookInfoId,
        orderId: selectedExamForGoal.orderId,
        levelId: selectedExamForGoal.levelId,
        goal: selectedGoal,
      });

      const status = result?.status ?? result?.Status ?? 0;
      if (status >= 400) {
        const message = safeMessage(
          result?.message ?? result?.Message,
          "ثبت هدف‌گذاری ناموفق بود.",
        );
        setGoalError(message);
        return;
      }

      const exam = selectedExamForGoal;
      handleCloseGoalDialog();
      openAnswerSheet(exam);
    } catch (error) {
      const apiError = (
        error as {
          response?: { data?: { message?: string; Message?: string } };
        }
      )?.response?.data;
      const message = safeMessage(
        apiError?.message ?? apiError?.Message,
        "ثبت هدف‌گذاری ناموفق بود.",
      );
      setGoalError(message);
    } finally {
      setIsSavingGoal(false);
    }
  };

  const chartHeightScale = 215 / 10;

  const resolvePackageVisual = (item: GetPackageItemsListItem) => {
    const rawTitle = resolvePackageTitle(item);
    const normalized = rawTitle.replace(/\s+/g, "").toLowerCase();
    const rawPackageId = item.packageId ?? item.PackageId;
    const packageId = typeof rawPackageId === "number" ? rawPackageId : 0;

    if (packageId === 2 || normalized.includes("آزمون")) {
      return {
        src: "/package-exam.svg",
      };
    }

    if (packageId === 3 || normalized.includes("درس")) {
      return {
        src: "/package-study.svg",
      };
    }

    if (normalized.includes("ماه") || normalized.includes("سال")) {
      return {
        src: "/package-calendar.svg",
      };
    }

    return {
      src: "/package-premium.svg",
    };
  };

  return (
    <Box className="subject-board-root">
      <Paper className="subject-board-title-card" elevation={0}>
        <Box className="subject-board-title-row">
          <IconButton
            className="subject-board-back-btn"
            onClick={() => navigate(-1)}
            aria-label="بازگشت"
          >
            <EastRoundedIcon />
          </IconButton>
          <Typography className="subject-board-title">
            {toFaText(data.title)}
          </Typography>
        </Box>
        {shouldShowGradeBasedSubtitle ? (
          <Typography className="subject-board-subtitle">
            درجه بندی با توجه به تعداد سوالات کنکور سراسری چهار سال اخیر.
          </Typography>
        ) : null}
      </Paper>

      {isLoading ? (
        <Paper className="subject-board-note" elevation={0}>
          <Typography>در حال دریافت اطلاعات...</Typography>
        </Paper>
      ) : null}

      {!isLoading && data.items.length === 0 ? (
        <Paper className="subject-board-note" elevation={0}>
          <Typography>داده‌ای برای این درس ثبت نشده است.</Typography>
        </Paper>
      ) : null}

      {data.items.length > 0 ? (
        <Paper
          className="subject-board-selected-card subject-board-norouz-card"
          elevation={0}
        >
          <Typography className="subject-board-chart-title subject-board-highlighted-title">
            {`کتاب ${programWord}`}
          </Typography>
          <Stack spacing={1.1} className="subject-board-list">
            {data.items.map((item) => {
              const norouzFromTen = calculateNorouzFromTenWithNegative(
                item.norouzCorrectCount,
                item.norouzWrongCount,
                item.norouzQCount,
              );
              const norouzFromTenText = Math.round(norouzFromTen);

              return (
                <Paper
                  key={`${item.examNo}-${item.title}`}
                  className="subject-board-item"
                  elevation={0}
                >
                  <Box className="subject-board-item-left">
                    <Box
                      className={`subject-board-badge ${item.status === "done" ? "is-done" : "is-start"}`}
                    >
                      {item.status === "done" ? (
                        <button
                          type="button"
                          className="subject-board-start-button"
                          onClick={() => handleOpenDoneActions(item)}
                        >
                          <Typography className="subject-board-badge-text">
                            {programWord}:{" "}
                            <strong>{toFaDigits(norouzFromTenText)}</strong> از{" "}
                            {toFaDigits(10)}
                          </Typography>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="subject-board-start-button"
                          onClick={() => handleOpenGoalDialog(item)}
                        >
                          <Typography className="subject-board-badge-text subject-board-badge-start">
                            شروع
                          </Typography>
                        </button>
                      )}
                    </Box>
                    <Typography className="subject-board-kanoon">
                      (هدف: {toFaDigits(item.kanoon)} از {toFaDigits(10)})
                    </Typography>
                  </Box>

                  <Box className="subject-board-item-right">
                    <Typography className="subject-board-exam-title">
                      آزمون {toFaDigits(item.examNo)}
                    </Typography>
                    <Typography className="subject-board-exam-topic">
                      {toFaText(item.title)}
                    </Typography>
                    <Box className="subject-board-stars">
                      {Array.from({ length: item.stars }).map((_, idx) => (
                        <span key={idx}>●</span>
                      ))}
                    </Box>
                  </Box>
                </Paper>
              );
            })}
          </Stack>
        </Paper>
      ) : null}

      {data.selectedExams.length > 0 ? (
        <Paper className="subject-board-selected-card" elevation={0}>
          <Typography className="subject-board-chart-title subject-board-highlighted-title">
            آزمون های منتخب
          </Typography>
          <Stack spacing={1} sx={{ mt: 1.3 }}>
            {data.selectedExams.map((item) => {
              const isDone = item.status === "done";
              const selectedExamTitle = toFaText(
                item.examTitle || `آزمون ${toFaDigits(item.examNo)}`,
              );
              const selectedExamSubjects = item.subjects || "بدون موضوع";
              return (
                <Box
                  key={`selected-${item.examId}-${item.examNo}`}
                  className={`subject-board-selected-item ${isDone ? "is-done" : "is-start"}`}
                >
                  <Box className="subject-board-selected-heading">
                    <Typography className="subject-board-selected-title">
                      {selectedExamTitle}
                    </Typography>
                    <Typography className="subject-board-exam-topic">
                      {selectedExamSubjects}
                    </Typography>
                  </Box>

                  {isDone ? (
                    <Box className="subject-board-selected-actions is-done">
                      <Button
                        type="button"
                        className="subject-board-selected-report-btn"
                        onClick={() =>
                          handleOpenSelectedExamReport(item.examId)
                        }
                      >
                        کارنامه
                      </Button>
                      <Box className="subject-board-selected-badges">
                        <Typography className="subject-board-selected-badge is-correct">
                          صحیح {toFaDigits(item.correctCount)}
                        </Typography>
                        <Typography className="subject-board-selected-badge is-wrong">
                          غلط {toFaDigits(item.wrongCount)}
                        </Typography>
                      </Box>
                    </Box>
                  ) : (
                    <Button
                      type="button"
                      className="subject-board-selected-start-btn"
                      onClick={() =>
                        handleOpenPackageDialogForExam(item.examId)
                      }
                    >
                      شروع
                    </Button>
                  )}
                </Box>
              );
            })}
          </Stack>
        </Paper>
      ) : null}

      <Paper className="subject-board-chart-card" elevation={0}>
        <Typography className="subject-board-chart-title">
          نمودار پیشرفت
        </Typography>
        <Box className="subject-board-chart">
          <Box className="subject-board-chart-axis">
            {Array.from({ length: 11 }).map((_, index) => {
              const value = 10 - index;
              return <Typography key={value}>{toFaDigits(value)}</Typography>;
            })}
          </Box>
          <Box className="subject-board-chart-bars-wrap">
            {data.items.map((item, index) => (
              <Box
                key={`${item.examNo}-${index}`}
                className="subject-board-bar-group"
              >
                <Box className="subject-board-bars">
                  <Box
                    className="subject-board-bar subject-board-bar-kanoon"
                    style={{
                      height: `${
                        Math.max(Math.min(data.chartKanoon[index], 10), 0) *
                        chartHeightScale
                      }px`,
                    }}
                  />
                  <Box
                    className="subject-board-bar subject-board-bar-norouz"
                    style={{
                      height: `${
                        Math.max(
                          Math.min(data.chartCorrectCount[index], 10),
                          0,
                        ) * chartHeightScale
                      }px`,
                    }}
                  />
                </Box>
                <Typography className="subject-board-bar-label">
                  آزمون {toFaDigits(item.examNo)}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
        <Box className="subject-board-chart-legend">
          <Typography>
            <span className="subject-board-dot subject-board-dot-kanoon" /> هدف
            گذاری
          </Typography>
          <Typography>
            <span className="subject-board-dot subject-board-dot-norouz" />{" "}
            تعداد درست‌ها
          </Typography>
        </Box>
      </Paper>

      <Dialog
        open={isGoalDialogOpen}
        onClose={handleCloseGoalDialog}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "subject-board-goal-dialog" }}
      >
        <IconButton
          className="subject-board-action-dialog-close"
          onClick={handleCloseGoalDialog}
          aria-label="بستن"
          disabled={isSavingGoal}
        >
          <CloseRoundedIcon />
        </IconButton>
        <DialogTitle className="subject-board-action-dialog-title">
          هدف‌گذاری آزمون
        </DialogTitle>
        <DialogContent className="subject-board-action-dialog-content">
          <Typography className="subject-board-action-dialog-text">
            برای این آزمون هدف‌گذاری کن: به‌طور میانگین از هر ۱۰ سوال، چند پاسخ
            درست خواهی داشت؟
          </Typography>
          <Box className="subject-board-goal-slider-wrap">
            <Box className="subject-board-goal-slider-row">
              <Button
                className="subject-board-goal-step"
                onClick={() => {
                  setSelectedGoal((prev) => {
                    const next = (prev ?? 5) - 1;
                    return next < 0 ? 0 : next;
                  });
                  setGoalError(null);
                }}
                disabled={isSavingGoal}
                aria-label="کاهش هدف"
              >
                <RemoveRoundedIcon />
              </Button>
              <Box className="subject-board-goal-slider-track">
                <Slider
                  className="subject-board-goal-slider"
                  value={selectedGoal ?? 5}
                  min={0}
                  max={10}
                  step={1}
                  onChange={(_, value) => {
                    setSelectedGoal(Array.isArray(value) ? value[0] : value);
                    setGoalError(null);
                  }}
                  disabled={isSavingGoal}
                  aria-label="هدف پاسخ صحیح از ۱۰"
                />
                <Box
                  className="subject-board-goal-live-value"
                  sx={{
                    left: `clamp(18px, ${((selectedGoal ?? 5) / 10) * 100}%, calc(100% - 18px))`,
                  }}
                >
                  {toFaDigits(selectedGoal ?? 5)}
                </Box>
              </Box>
              <Button
                className="subject-board-goal-step"
                onClick={() => {
                  setSelectedGoal((prev) => {
                    const next = (prev ?? 5) + 1;
                    return next > 10 ? 10 : next;
                  });
                  setGoalError(null);
                }}
                disabled={isSavingGoal}
                aria-label="افزایش هدف"
              >
                <AddRoundedIcon />
              </Button>
            </Box>
            <Typography className="subject-board-goal-slider-value">
              هدف شما: {toFaDigits(selectedGoal ?? 5)} از {toFaDigits(10)}
            </Typography>
          </Box>
          {goalError ? (
            <Typography className="subject-board-goal-error">
              {goalError}
            </Typography>
          ) : null}
        </DialogContent>
        <DialogActions className="subject-board-goal-actions">
          <Button
            className="subject-board-goal-cancel"
            onClick={handleCloseGoalDialog}
            disabled={isSavingGoal}
          >
            انصراف
          </Button>
          <Button
            className="subject-board-goal-confirm"
            onClick={handleConfirmGoalAndStart}
            disabled={isSavingGoal}
          >
            {isSavingGoal ? "در حال ثبت..." : "ثبت و شروع آزمون"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isPackageDialogOpen}
        onClose={handleClosePackageDialog}
        fullWidth
        maxWidth="sm"
        classes={{
          paper: "subject-board-action-dialog subject-board-package-dialog",
        }}
      >
        <IconButton
          className="subject-board-action-dialog-close"
          onClick={handleClosePackageDialog}
          aria-label="بستن"
          disabled={isPackageLoading}
        >
          <CloseRoundedIcon />
        </IconButton>
        <DialogTitle className="subject-board-action-dialog-title">
          انتخاب پکیج
        </DialogTitle>
        <DialogContent className="subject-board-action-dialog-content">
          {isPackageLoading ? (
            <Typography sx={{ py: 1.5 }}>در حال دریافت پکیج‌ها...</Typography>
          ) : packageLoadError ? (
            <Typography color="error" sx={{ py: 1.5 }}>
              {packageLoadError}
            </Typography>
          ) : null}

          {!isPackageLoading && packageItems.length === 0 ? (
            <Typography sx={{ py: 1.5 }}>
              پکیجی برای این آزمون یافت نشد.
            </Typography>
          ) : null}

          <Stack spacing={1} sx={{ mt: 1 }}>
            {packageItems.map((item) => {
              const id = resolvePackageId(item);
              if (id <= 0) {
                return null;
              }
              const title = resolvePackageTitle(item) || "پکیج بدون عنوان";
              const desc = resolvePackageDesc(item);
              const price = resolvePackagePrice(item);
              const isBuy = resolvePackageIsBuy(item);
              const isSelected = selectedPackageItemId === id;
              const visual = resolvePackageVisual(item);

              return (
                <Paper
                  key={id}
                  elevation={0}
                  onClick={() => setSelectedPackageItemId(id)}
                  className={`subject-board-package-card ${isSelected ? "is-selected" : ""}`}
                >
                  <Box className="subject-board-package-card-row">
                    <Box className="subject-board-package-card-main">
                      <Box className="subject-board-package-title-row">
                        <span className="subject-board-package-icon">
                          <img src={visual.src} alt="" loading="lazy" />
                        </span>
                        <Typography className="subject-board-package-title">
                          {toFaText(title)}
                        </Typography>
                      </Box>
                      {desc ? (
                        <Typography className="subject-board-package-desc">
                          {toFaText(desc)}
                        </Typography>
                      ) : null}
                    </Box>
                    <Box className="subject-board-package-card-meta">
                      <Box className="subject-board-package-price-wrap">
                        <Typography className="subject-board-package-price">
                          {toFaGrouped(price)}
                        </Typography>
                        <Typography className="subject-board-package-currency">
                          تومان
                        </Typography>
                      </Box>
                      {isBuy ? (
                        <Typography className="subject-board-package-badge">
                          خریداری شده
                        </Typography>
                      ) : null}
                    </Box>
                    <Box
                      className="subject-board-package-card-select"
                      aria-hidden="true"
                    >
                      <span
                        className={`subject-board-package-radio ${isSelected ? "is-selected" : ""}`}
                      />
                    </Box>
                  </Box>
                </Paper>
              );
            })}
          </Stack>
        </DialogContent>
        <DialogActions className="subject-board-action-dialog-actions">
          <Button
            className="subject-board-action-btn subject-board-action-btn-restart"
            onClick={handleClosePackageDialog}
            disabled={isPackageLoading || isPackageCheckoutLoading}
          >
            انصراف
          </Button>
          <Button
            className="subject-board-action-btn subject-board-action-btn-report"
            onClick={handleConfirmPackageAndStartExam}
            disabled={
              isPackageLoading ||
              isPackageCheckoutLoading ||
              !selectedPackageItemId
            }
          >
            {isPackageCheckoutLoading ? "در حال اتصال..." : "ادامه"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isActionDialogOpen}
        onClose={handleCloseDoneActions}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "subject-board-action-dialog" }}
      >
        <IconButton
          className="subject-board-action-dialog-close"
          onClick={handleCloseDoneActions}
          aria-label="بستن"
        >
          <CloseRoundedIcon />
        </IconButton>
        <DialogTitle className="subject-board-action-dialog-title">
          انتخاب نوع ورود به آزمون
        </DialogTitle>
        <DialogContent className="subject-board-action-dialog-content">
          <Typography className="subject-board-action-dialog-text">
            یک گزینه را انتخاب کنید:
          </Typography>
        </DialogContent>
        <DialogActions
          className="subject-board-action-dialog-actions"
          sx={{
            p: 2,
            pt: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 1.1,
          }}
        >
          <Button
            className="subject-board-action-btn subject-board-action-btn-report"
            onClick={() => handleSelectDoneAction("report")}
          >
            مشاهده کارنامه
          </Button>
          <Button
            className="subject-board-action-btn subject-board-action-btn-retry"
            onClick={() => handleSelectDoneAction("retry-wrong-noanswer")}
          >
            آزمون مجدد غلط و نزده
          </Button>
          <Button
            className="subject-board-action-btn subject-board-action-btn-restart"
            onClick={() => handleSelectDoneAction("restart")}
          >
            شروع دوباره کل آزمون
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default SubjectBoardPage;

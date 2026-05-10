import { getWithDedupe, http } from "./http";

export type GetCalendarBoard405Item = {
  jDayNum?: number;
  JDayNum?: number;
  jWeekDay?: string;
  JWeekDay?: string;
  shamsiDate?: string;
  ShamsiDate?: string;
  package?: string;
  Package?: string;
  correctCountFirst?: number;
  CorrectCountFirst?: number;
  correctCountByEdit?: number;
  CorrectCountByEdit?: number;
  isToday?: boolean;
  IsToday?: boolean;
};

export type GetCalendarBoard405HistoryItem = {
  jDayNum?: number;
  JDayNum?: number;
  jWeekDay?: string;
  JWeekDay?: string;
  shamsiDate?: string;
  ShamsiDate?: string;
  package?: string;
  Package?: string;
  correctCountFirst?: number;
  CorrectCountFirst?: number;
  correctCountByEdit?: number;
  CorrectCountByEdit?: number;
  isToday?: boolean;
  IsToday?: boolean;
  jalaliDate?: number;
  JalaliDate?: number;
};

export type GetNorouzBoard405Item = {
  bookInfoId?: number;
  BookInfoId?: number;
  courseId?: number;
  CourseId?: number;
  orderId?: number;
  OrderId?: number;
  levelId?: number;
  LevelId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  norouzQCount?: number;
  NorouzQCount?: number;
  norouzCorrectCountFirst?: number;
  NorouzCorrectCountFirst?: number;
  norouzCorrectCountByEdit?: number;
  NorouzCorrectCountByEdit?: number;
  goal?: number;
  Goal?: number;
  activeToday?: boolean;
  ActiveToday?: boolean;
};

export type GetNorouzBoard405HistoryItem = {
  bookInfoId?: number;
  BookInfoId?: number;
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  norouzQCount?: number;
  NorouzQCount?: number;
  answerDate?: string;
  AnswerDate?: string;
  norouzCorrectCountFirst?: number;
  NorouzCorrectCountFirst?: number;
  norouzCorrectCountByEdit?: number;
  NorouzCorrectCountByEdit?: number;
  norouzWrongCount?: number;
  NorouzWrongCount?: number;
  startDate?: string;
  StartDate?: string;
  endDate?: string;
  EndDate?: string;
  activeToday?: boolean;
  ActiveToday?: boolean;
};

export type GetNorouzBoard405HistoryV2Item = {
  bookInfoId?: number;
  BookInfoId?: number;
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  norouzQCount?: number;
  NorouzQCount?: number;
  norouzCorrectCountFirst?: number;
  NorouzCorrectCountFirst?: number;
  norouzCorrectCountByEdit?: number;
  NorouzCorrectCountByEdit?: number;
  norouzWrongCount?: number;
  NorouzWrongCount?: number;
  startDate?: string;
  StartDate?: string;
  endDate?: string;
  EndDate?: string;
  activeToday?: boolean;
  ActiveToday?: boolean;
  jalaliDate?: number;
  JalaliDate?: number;
};

export type GetNorouzBoard405V2Item = {
  bookInfoId?: number;
  BookInfoId?: number;
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  norouzQCount?: number;
  NorouzQCount?: number;
  answerDate?: string;
  AnswerDate?: string;
  norouzCorrectCountFirst?: number;
  NorouzCorrectCountFirst?: number;
  norouzCorrectCountByEdit?: number;
  NorouzCorrectCountByEdit?: number;
  activeToday?: boolean;
  ActiveToday?: boolean;
};

export type GetNorouzCourseExamList405Item = {
  bookInfoId?: number;
  BookInfoId?: number;
  orderId?: number;
  OrderId?: number;
  levelId?: number;
  LevelId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  norouzQCount?: number;
  NorouzQCount?: number;
  norouzCorrectCount?: number;
  NorouzCorrectCount?: number;
  dahakNorouz?: number;
  DahakNorouz?: number;
  dahakKanoon?: number;
  DahakKanoon?: number;
  wrongCount?: number;
  WrongCount?: number;
  noAnswerCount?: number;
  NoAnswerCount?: number;
  subjects?: string;
  Subjects?: string;
  konkourBudegets?: number;
  KonkourBudegets?: number;
  orangeBullet?: number;
  OrangeBullet?: number;
  isParticipated?: boolean;
  IsParticipated?: boolean;
};

export type GetNorouzPellekanExamListItem = {
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  pellekanExamId?: number;
  PellekanExamId?: number;
  subjects?: string;
  Subjects?: string;
  examTitle?: string;
  ExamTitle?: string;
  totalCount?: number;
  TotalCount?: number;
  correctCount?: number;
  CorrectCount?: number;
  wrongCount?: number;
  WrongCount?: number;
  noAnswerCount?: number;
  NoAnswerCount?: number;
  konkourSelected?: number;
  KonkourSelected?: number;
  isParticipated?: boolean;
  IsParticipated?: boolean;
};

export type GetOnlinExamsTranscriptItem = {
  courseId?: number;
  CourseId?: number;
  examTitle?: string;
  ExamTitle?: string;
  totalCount?: number;
  TotalCount?: number;
  correctCount?: number;
  CorrectCount?: number;
  wrongCount?: number;
  WrongCount?: number;
  noAnswerCount?: number;
  NoAnswerCount?: number;
  rank?: number;
  Rank?: number;
  transcriptTime?: string;
  TranscriptTime?: string;
  strategicPlans?: string;
  StrategicPlans?: string;
  duration?: number;
  Duration?: number;
  level?: number;
  Level?: number;
};

export type GetNorouzAnswerSheet405Item = {
  bookID?: number;
  BookID?: number;
  orderID?: number;
  OrderID?: number;
  levelID?: number;
  LevelID?: number;
  goal?: number;
  Goal?: number;
  questionNo?: number;
  QuestionNo?: number;
  key?: number;
  Key?: number;
  answer?: number;
  Answer?: number;
  correctFirstTime?: number;
  CorrectFirstTime?: number;
  correctSecondTime?: number;
  CorrectSecondTime?: number;
  correctThirdTime?: number;
  CorrectThirdTime?: number;
  wrong?: number;
  Wrong?: number;
  noAnswer?: number;
  NoAnswer?: number;
  repeatNumber?: number;
  RepaeatNumber?: number;
};

export type GetStudentTestQuestionItem = {
  examId?: number;
  ExamId?: number;
  questionId?: number;
  QuestionId?: number;
  key?: number;
  Key?: number;
  orderInExam?: number;
  OrderInExam?: number;
  questionBody?: string;
  QuestionBody?: string;
  answerBody?: string;
  AnswerBody?: string;
  choice1?: string;
  Choice1?: string;
  choice2?: string;
  Choice2?: string;
  choice3?: string;
  Choice3?: string;
  choice4?: string;
  Choice4?: string;
  answer?: number;
  Answer?: number;
};

export type GetPersonalReportCourseListItem = {
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  oneWrong?: number;
  OneWrong?: number;
  twoWrong?: number;
  TwoWrong?: number;
  notAnswered?: number;
  NotAnswered?: number;
};

export type GetPersonalReportItem = {
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  questionNo?: number;
  QuestionNo?: number;
};

export type GetPersonalReportHtmlItem = {
  id?: number;
  Id?: number;
  questionNo?: number;
  QuestionNo?: number;
  questionId?: number;
  QuestionId?: number;
  crsId?: number;
  CrsId?: number;
  objid?: number;
  Objid?: number;
  questionBody?: string;
  QuestionBody?: string;
  choice1?: string;
  Choice1?: string;
  choice2?: string;
  Choice2?: string;
  choice3?: string;
  Choice3?: string;
  choice4?: string;
  Choice4?: string;
  answerBody?: string;
  AnswerBody?: string;
  isHtml?: boolean;
  IsHtml?: boolean;
  renderType?: number;
  RenderType?: number;
  questionpic?: string;
  Questionpic?: string;
  answerPic?: string;
  AnswerPic?: string;
  isRtl?: boolean;
  IsRtl?: boolean;
};

export type SubmitKanoonBookAnswerSheetRequest = {
  gradeId: number;
  bookInfoId: number;
  orderId: number;
  answers: {
    questionNo: number;
    answer: number;
  }[];
};

export type GetBookHistoryCountResponse = {
  totalCount?: number;
  TotalCount?: number;
  correctCount?: number;
  CorrectCount?: number;
  wrongCount?: number;
  WrongCount?: number;
  noAnswerCount?: number;
  NoAnswerCount?: number;
  modifyCount?: number;
  ModifyCount?: number;
  lastUpdate?: string;
  LastUpdate?: string;
};

export type GetBookHistoryCountTotalItem = {
  id?: number;
  Id?: number;
  title?: string;
  Title?: string;
  correctCount?: number;
  CorrectCount?: number;
  modifyCount?: number;
  ModifyCount?: number;
};

export type GetNorouzBoard405HistoryTotalItem = {
  id?: number;
  Id?: number;
  title?: string;
  Title?: string;
  bookInfoId?: number;
  BookInfoId?: number;
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  norouzQCount?: number;
  NorouzQCount?: number;
  norouzCorrectCountFirst?: number;
  NorouzCorrectCountFirst?: number;
  norouzCorrectCountByEdit?: number;
  NorouzCorrectCountByEdit?: number;
  norouzWrongCount?: number;
  NorouzWrongCount?: number;
  startDate?: string;
  StartDate?: string;
  endDate?: string;
  EndDate?: string;
  activeToday?: boolean;
  ActiveToday?: boolean;
};

export type SubmitNorouzGoalRequest = {
  bookInfoId: number;
  orderId: number;
  levelId: number;
  goal: number;
};

export type SubmitTestAnswerSheetRequest = {
  testId: number;
  gradeId?: number;
  testType?: number;
  answers: {
    questionId: number;
    answer: number;
  }[];
};

export type ClearTestAnswerSheetRequest = {
  testId: number;
};

type ApiResult<T> = {
  status?: number;
  Status?: number;
  message?: string;
  Message?: string;
  data?: T;
  Data?: T;
};

export async function getCalendarBoard405(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetCalendarBoard405Item[]>>(
    `/Exam/GetCalendarBoard405?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function getNorouzBoard405(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetNorouzBoard405Item[]>>(
    `/Exam/GetNorouzBoard405?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function getNorouzBoard405History(gradeId: number, weekNumber: number) {
  const response = await getWithDedupe<ApiResult<GetNorouzBoard405HistoryItem[]>>(
    `/Exam/GetNorouzBoard405History?gradeId=${gradeId}&weekNumber=${weekNumber}`,
  );
  return response.data;
}

export async function getNorouzBoard405HistoryV2(gradeId: number, weekNumber: number) {
  const response = await getWithDedupe<ApiResult<GetNorouzBoard405HistoryV2Item[]>>(
    `/Exam/GetNorouzBoard405History_V2?gradeId=${gradeId}&weekNumber=${weekNumber}`,
  );
  return response.data;
}

export async function getNorouzBoard405HistoryTotal(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetNorouzBoard405HistoryTotalItem[]>>(
    `/Exam/GetNorouzBoard405HistoryTotal?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function getNorouzBoard405HistoryJamBandi(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetNorouzBoard405HistoryTotalItem[]>>(
    `/Exam/GetNorouzBoard405HistoryJamBandi?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function getCalendarBoard405History(gradeId: number, weekNumber: number) {
  const response = await getWithDedupe<ApiResult<GetCalendarBoard405HistoryItem[]>>(
    `/Exam/GetCalendarBoard405History?gradeId=${gradeId}&weekNumber=${weekNumber}`,
  );
  return response.data;
}

export async function getNorouzBoard405V2(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetNorouzBoard405V2Item[]>>(
    `/Exam/GetNorouzBoard405_V2?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function getNorouzCourseExamList405(gradeId: number, courseId: number) {
  const response = await getWithDedupe<ApiResult<GetNorouzCourseExamList405Item[]>>(
    `/Exam/GetNorouzCourseExamList405?gradeId=${gradeId}&courseId=${courseId}`,
  );
  return response.data;
}

export async function getNorouzPellekanExamList(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetNorouzPellekanExamListItem[]>>(
    `/Exam/GetNorouzPellekanExamList?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function getOnlinExamsTranscript(testId: number) {
  const response = await getWithDedupe<ApiResult<GetOnlinExamsTranscriptItem[]>>(
    `/Exam/GetOnlinExamsTranscript?testId=${testId}`,
  );
  return response.data;
}

export async function getNorouzAnswerSheet405(
  gradeId: number,
  courseId: number,
  orderId: number,
  levelId: number,
) {
  const response = await getWithDedupe<ApiResult<GetNorouzAnswerSheet405Item[]>>(
    `/Exam/GetNorouzAnswerSheet405?gradeId=${gradeId}&courseId=${courseId}&orderId=${orderId}&levelId=${levelId}`,
  );
  return response.data;
}


export async function getNorouzAnswerSheet405V2(
  gradeId: number,
  courseId: number,
  orderId: number,
  levelId: number,
  year: number,
) {
  const response = await getWithDedupe<ApiResult<GetNorouzAnswerSheet405Item[]>>(
    `/Exam/GetNorouzAnswerSheet405_V2?gradeId=${gradeId}&courseId=${courseId}&orderId=${orderId}&levelId=${levelId}&year=${year}`,
  );
  return response.data;
}

export async function getStudentTestQuestions(examId: number) {
  const response = await getWithDedupe<ApiResult<GetStudentTestQuestionItem[]>>(
    `/Exam/GetStudentTestQuestions?examId=${examId}`,
  );
  return response.data;
}

export async function getPersonalReportCourseList(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetPersonalReportCourseListItem[]>>(
    `/Exam/GetPersonalReportCourseList?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function getPersonalReport(gradeId: number, courseId: number, type: number) {
  const response = await getWithDedupe<ApiResult<GetPersonalReportItem[]>>(
    `/Exam/GetPersonalReport?gradeId=${gradeId}&courseId=${courseId}&type=${type}`,
  );
  return response.data;
}

export async function getPersonalReportHtml(gradeId: number, courseId: number, type: number) {
  const response = await getWithDedupe<ApiResult<GetPersonalReportHtmlItem[]>>(
    `/Exam/GetPersonalReportHtml?gradeId=${gradeId}&courseId=${courseId}&type=${type}`,
  );
  return response.data;
}

export async function getBookHistoryCount(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetBookHistoryCountResponse>>(
    `/Exam/GetBookHistoryCount?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function getBookHistoryCountTotal(gradeId: number) {
  const response = await getWithDedupe<ApiResult<GetBookHistoryCountTotalItem[]>>(
    `/Exam/GetBookHistoryCountTotal?gradeId=${gradeId}`,
  );
  return response.data;
}

export async function submitKanoonBookAnswerSheet(request: SubmitKanoonBookAnswerSheetRequest) {
  const response = await http.post<ApiResult<{ count?: number; Count?: number }>>(
    "/Exam/SubmitKanoonBookAnswerSheet",
    request,
  );
  return response.data;
}

export async function submitNorouzGoal(request: SubmitNorouzGoalRequest) {
  const response = await http.post<ApiResult<{
    bookInfoId?: number;
    BookInfoId?: number;
    orderId?: number;
    OrderId?: number;
    levelId?: number;
    LevelId?: number;
    goal?: number;
    Goal?: number;
  }>>(
    "/Exam/SubmitNorouzGoal",
    request,
  );
  return response.data;
}

export async function submitTestAnswerSheet(request: SubmitTestAnswerSheetRequest) {
  const response = await http.post<ApiResult<{ count?: number; Count?: number }>>(
    "/Exam/SubmitTestAnswerSheet",
    request,
  );
  return response.data;
}

export async function clearTestAnswerSheet(request: ClearTestAnswerSheetRequest) {
  const response = await http.post<ApiResult<{
    testId?: number;
    TestId?: number;
    deletedAnswerRows?: number;
    DeletedAnswerRows?: number;
    deletedTranscriptRows?: number;
    DeletedTranscriptRows?: number;
  }>>(
    "/Exam/ClearTestAnswerSheet",
    request,
  );
  return response.data;
}





import { http } from "./http";

export type ApiResult<T> = {
  status?: number;
  Status?: number;
  message?: string;
  Message?: string;
  data?: T;
  Data?: T;
};

const asApiResult = <T>(data: T): ApiResult<T> => ({
  status: 200,
  data,
});

export type BoardExamListItem = {
  jWeekDay?: string;
  JWeekDay?: string;
  jalaliDate?: string;
  JalaliDate?: string;
  examId?: number;
  ExamId?: number;
  examTitle?: string;
  ExamTitle?: string;
  questionCount?: number;
  QuestionCount?: number;
  description?: string;
  Description?: string;
  correctCount?: number;
  CorrectCount?: number;
  wrongCount?: number;
  WrongCount?: number;
  noAnswerCount?: number;
  NoAnswerCount?: number;
  level?: number | null;
  Level?: number | null;
  rank?: number | null;
  Rank?: number | null;
  isParticipated?: boolean;
  IsParticipated?: boolean;
  examType?: number;
  ExamType?: number;
  examTypeTitle?: string;
  ExamTypeTitle?: string;
};

export type CorrectCountSummary = {
  lastWeekCorrectCount?: number;
  LastWeekCorrectCount?: number;
  totalCorrectCount?: number;
  TotalCorrectCount?: number;
  activeDaysCount?: number;
  ActiveDaysCount?: number;
  currentWeekCorrectCount?: number;
  CurrentWeekCorrectCount?: number;
};

export type ExamsReport = {
  dateTitle?: string;
  DateTitle?: string;
  examId?: number;
  ExamId?: number;
  passedExams?: number;
  PassedExams?: number;
};

export type OnlineExamTranscriptItem = {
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
  duration?: number | null;
  Duration?: number | null;
  level?: number;
  Level?: number;
};

export type ReviewedReportItem = {
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  subjectId?: number;
  SubjectId?: number;
  subjectTitle?: string;
  SubjectTitle?: string;
  correctCount?: number;
  CorrectCount?: number;
  wrongCount?: number;
  WrongCount?: number;
  noAnswerCount?: number;
  NoAnswerCount?: number;
};

export type SubjectReportItem = ReviewedReportItem;

export type BoardQuestionItem = {
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  subjectId?: number;
  SubjectId?: number;
  subjectTitle?: string;
  SubjectTitle?: string;
  id?: number;
  Id?: number;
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
  isHtml?: boolean | null;
  IsHtml?: boolean | null;
  renderType?: number | null;
  RenderType?: number | null;
  questionpic?: string;
  Questionpic?: string;
  answerPic?: string;
  AnswerPic?: string;
  isRtl?: boolean | null;
  IsRtl?: boolean | null;
  questionStatuse?: string;
  QuestionStatuse?: string;
};

export type StudentTestQuestionItem = {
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
  questionPic?: string;
  QuestionPic?: string;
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
  answerBody?: string;
  AnswerBody?: string;
};

export type TestTranscriptResult = {
  id?: number;
  Id?: number;
  testId?: number;
  TestId?: number;
  userId?: string;
  UserId?: string;
  entryDate?: string;
  EntryDate?: string;
  questionCount?: number;
  QuestionCount?: number;
  correctCount?: number;
  CorrectCount?: number;
  wrongCount?: number;
  WrongCount?: number;
  noAnswerCount?: number;
  NoAnswerCount?: number;
  modifyCount?: number | null;
  ModifyCount?: number | null;
  score?: number;
  Score?: number;
  gradeId?: number | null;
  GradeId?: number | null;
  duration?: number | null;
  Duration?: number | null;
  level?: number | null;
  Level?: number | null;
  rank?: number | null;
  Rank?: number | null;
  studentId?: number;
  StudentId?: number;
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

export type SubmitTestAnswerSheetResult = {
  testId?: number;
  TestId?: number;
  count?: number;
  Count?: number;
};

export type ClearTestAnswerSheetResult = {
  testId?: number;
  TestId?: number;
  deletedAnswerRows?: number;
  DeletedAnswerRows?: number;
  deletedTranscriptRows?: number;
  DeletedTranscriptRows?: number;
};

export async function getBoardExamList(gradeId: number) {
  const response = await http.get<BoardExamListItem[]>(
    "/Board/GetBoardExamList",
    {
      params: { gradeId },
    },
  );
  return asApiResult(response.data);
}

export async function getCorrectCount(gradeId: number) {
  const response = await http.get<CorrectCountSummary>(
    "/Board/GetCorrectCount",
    {
      params: { gradeId },
    },
  );
  return asApiResult(response.data);
}

export async function getMonthlyExamsHistory(gradeId: number) {
  const response = await http.get<BoardExamListItem[]>(
    "/Board/GetMonthlyExamsHistory",
    {
      params: { gradeId },
    },
  );
  return asApiResult(response.data);
}

export async function getMonthlyExamsReport(gradeId: number) {
  const response = await http.get<ExamsReport>("/Board/GetMonthlyExamsReport", {
    params: { gradeId },
  });
  return asApiResult(response.data);
}

export async function getOnlineExamsTranscript(testId: number) {
  const response = await http.get<OnlineExamTranscriptItem[]>(
    "/Board/GetOnlinExamsTranscript",
    { params: { testId } },
  );
  return asApiResult(response.data);
}

export async function getReviewedQuestionList(params: {
  gradeId: number;
  courseId: number;
  subjectId: number;
}) {
  const response = await http.get<BoardQuestionItem[]>(
    "/Board/GetRevieddQuestionList",
    {
      params,
    },
  );
  return asApiResult(response.data);
}

export async function getReviewedReport(gradeId: number) {
  const response = await http.get<ReviewedReportItem[]>(
    "/Board/GetReviewedReport",
    {
      params: { gradeId },
    },
  );
  return asApiResult(response.data);
}

export async function getStudentTestQuestions(examId: number) {
  const response = await http.get<StudentTestQuestionItem[]>(
    "/Board/GetStudentTestQuestions",
    { params: { examId } },
  );
  return asApiResult(response.data);
}

export async function getSubjectQuestionList(params: {
  gradeId: number;
  courseId: number;
  subjectId: number;
  type: number;
  isReviewed: number;
}) {
  const response = await http.get<BoardQuestionItem[]>(
    "/Board/GetSubjectQuestionList",
    {
      params,
    },
  );
  return asApiResult(response.data);
}

export async function getSubjectReport(gradeId: number) {
  const response = await http.get<SubjectReportItem[]>(
    "/Board/GetSubjectReport",
    {
      params: { gradeId },
    },
  );
  return asApiResult(response.data);
}

export async function getWeeklyExamsHistory(gradeId: number) {
  const response = await http.get<BoardExamListItem[]>(
    "/Board/GetWeeklyExamsHistory",
    {
      params: { gradeId },
    },
  );
  return asApiResult(response.data);
}

export async function getWeeklyExamsReport(gradeId: number) {
  const response = await http.get<ExamsReport>("/Board/GetWeeklyExamsReport", {
    params: { gradeId },
  });
  return asApiResult(response.data);
}

export async function updateTestTranscript(testId: number) {
  const response = await http.post<TestTranscriptResult[]>(
    "/Board/UpdateTestTranscript",
    null,
    { params: { testId } },
  );
  return asApiResult(response.data);
}

export async function submitTestAnswerSheet(
  request: SubmitTestAnswerSheetRequest,
) {
  const response = await http.post<ApiResult<SubmitTestAnswerSheetResult>>(
    "/Board/SubmitTestAnswerSheet",
    request,
  );
  return response.data;
}

export async function clearTestAnswerSheet(
  request: ClearTestAnswerSheetRequest,
) {
  const response = await http.post<ApiResult<ClearTestAnswerSheetResult>>(
    "/Board/ClearTestAnswerSheet",
    request,
  );
  return response.data;
}

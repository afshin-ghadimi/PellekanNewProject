import {
  getOnlineExamsTranscript as getBoardOnlineExamsTranscript,
  getStudentTestQuestions as getBoardStudentTestQuestions,
  getSubjectReport,
  clearTestAnswerSheet as clearBoardTestAnswerSheet,
  submitTestAnswerSheet as submitBoardTestAnswerSheet,
  updateTestTranscript as updateBoardTestTranscript,
  type OnlineExamTranscriptItem,
  type StudentTestQuestionItem,
} from "./board";

export type GetStudentTestQuestionItem = StudentTestQuestionItem & {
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

export type GetOnlinExamsTranscriptItem = OnlineExamTranscriptItem & {
  examTitle?: string;
  ExamTitle?: string;
  strategicPlans?: string;
  StrategicPlans?: string;
  transcriptTime?: string;
  TranscriptTime?: string;
  level?: number;
  Level?: number;
  totalCount?: number;
  TotalCount?: number;
  correctCount?: number;
  CorrectCount?: number;
  wrongCount?: number;
  WrongCount?: number;
  noAnswerCount?: number;
  NoAnswerCount?: number;
};

export type GetPersonalReportCourseListItem = {
  courseId?: number;
  CourseId?: number;
  courseTitle?: string;
  CourseTitle?: string;
  subjectId?: number;
  SubjectId?: number;
  subjectTitle?: string;
  SubjectTitle?: string;
  correct?: number;
  Correct?: number;
  wrong?: number;
  Wrong?: number;
  noAnswer?: number;
  NoAnswer?: number;
  oneWrong?: number;
  OneWrong?: number;
  twoWrong?: number;
  TwoWrong?: number;
  notAnswered?: number;
  NotAnswered?: number;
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

export async function getStudentTestQuestions(examId: number) {
  return getBoardStudentTestQuestions(examId) as Promise<
    ApiResult<GetStudentTestQuestionItem[]>
  >;
}

export async function getOnlinExamsTranscript(testId: number) {
  return getBoardOnlineExamsTranscript(testId) as Promise<
    ApiResult<GetOnlinExamsTranscriptItem[]>
  >;
}

export async function getPersonalReportCourseList(
  gradeId: number,
): Promise<ApiResult<GetPersonalReportCourseListItem[]>> {
  const payload = await getSubjectReport(gradeId);
  const items = (payload.data ?? payload.Data ?? []).map((item) => ({
    courseId: item.courseId ?? item.CourseId,
    CourseId: item.courseId ?? item.CourseId,
    courseTitle: item.courseTitle ?? item.CourseTitle,
    CourseTitle: item.courseTitle ?? item.CourseTitle,
    subjectId: item.subjectId ?? item.SubjectId,
    SubjectId: item.subjectId ?? item.SubjectId,
    subjectTitle: item.subjectTitle ?? item.SubjectTitle,
    SubjectTitle: item.subjectTitle ?? item.SubjectTitle,
    correct: item.correctCount ?? item.CorrectCount ?? 0,
    Correct: item.correctCount ?? item.CorrectCount ?? 0,
    wrong: item.wrongCount ?? item.WrongCount ?? 0,
    Wrong: item.wrongCount ?? item.WrongCount ?? 0,
    noAnswer: item.noAnswerCount ?? item.NoAnswerCount ?? 0,
    NoAnswer: item.noAnswerCount ?? item.NoAnswerCount ?? 0,
    oneWrong: item.wrongCount ?? item.WrongCount ?? 0,
    OneWrong: item.wrongCount ?? item.WrongCount ?? 0,
    twoWrong: item.correctCount ?? item.CorrectCount ?? 0,
    TwoWrong: item.correctCount ?? item.CorrectCount ?? 0,
    notAnswered: item.noAnswerCount ?? item.NoAnswerCount ?? 0,
    NotAnswered: item.noAnswerCount ?? item.NoAnswerCount ?? 0,
  }));

  return {
    status: payload.status ?? payload.Status ?? 200,
    data: items,
  };
}

export async function submitTestAnswerSheet(request: SubmitTestAnswerSheetRequest) {
  return submitBoardTestAnswerSheet(request);
}

export async function clearTestAnswerSheet(request: ClearTestAnswerSheetRequest) {
  return clearBoardTestAnswerSheet(request);
}

export async function updateTestTranscript(testId: number) {
  return updateBoardTestTranscript(testId);
}

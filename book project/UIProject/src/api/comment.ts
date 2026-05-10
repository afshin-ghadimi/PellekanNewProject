import { http } from "./http";

type ApiResult<T> = {
  status?: number;
  Status?: number;
  message?: string;
  Message?: string;
  data?: T;
  Data?: T;
};

export type SubmitCommentRequest = {
  userID: string;
  rate: number;
  description: string;
  examId?: number;
  bookInfoId?: number;
  level?: number;
  order?: number;
  statuse?: number;
};

export type CommentDto = {
  id?: number;
  entryDate?: string;
  rate?: number;
  description?: string;
  examId?: number;
  statuse?: number;
  answer?: string;
  answerUserId?: string;
  answerDate?: string;
  userID?: string;
  bookInfoId?: number;
  level?: number;
  order?: number;
};

export async function submitComment(request: SubmitCommentRequest) {
  const response = await http.post<ApiResult<CommentDto>>("/comment", request);
  return response.data;
}

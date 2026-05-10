import { http } from "./http";

type ApiResult<T> = {
  status?: number;
  Status?: number;
  message?: string;
  Message?: string;
  data?: T;
  Data?: T;
};

export type GetPackageItemsListItem = {
  id?: number;
  Id?: number;
  packageItemId?: number;
  PackageItemId?: number;
  name?: string;
  Name?: string;
  description?: string;
  Description?: string;
  productId?: number;
  ProductId?: number;
  gradeId?: number;
  GradeId?: number;
  courseId?: number;
  CourseId?: number;
  courseID?: number;
  CourseID?: number;
  examId?: number;
  ExamId?: number;
  finalPrice?: number;
  FinalPrice?: number;
  isActive?: boolean;
  IsActive?: boolean;
  discount?: number;
  Discount?: number;
  questionQuant?: number;
  QuestionQuant?: number;
  packageId?: number;
  PackageId?: number;
  title?: string;
  Title?: string;
  packageDesc?: string;
  PackageDesc?: string;
  isBuy?: boolean;
  IsBuy?: boolean;
};

export async function getPackageItemsList(
  gradeId: number,
  courseId: number,
  examId: number,
) {
  const response = await http.get<ApiResult<GetPackageItemsListItem[]>>(
    `/Payment/GetPackageItemsList?gradeId=${gradeId}&courseId=${courseId}&examId=${examId}`,
  );
  return response.data;
}

export type CreateOrderRequest = {
  gradeId: number;
  courseId: number;
  examId: number;
  packageId: number;
  packageItemId?: number;
};

export type CreateOrderResponse = {
  orderId?: number;
  OrderId?: number;
  finalAmount?: number;
  FinalAmount?: number;
};

export async function createOrder(request: CreateOrderRequest) {
  const response = await http.post<ApiResult<CreateOrderResponse>>(
    "/Payment/CreateOrder",
    request,
  );
  return response.data;
}

export type StartPaymentRequest = {
  orderId: number;
  returnUrl?: string;
};

export type StartPaymentResponse = {
  paymentId?: number;
  PaymentId?: number;
  gatewayUrl?: string;
  GatewayUrl?: string;
};

export async function startPayment(request: StartPaymentRequest) {
  const response = await http.post<ApiResult<StartPaymentResponse>>(
    "/Payment/StartPayment",
    request,
  );
  return response.data;
}

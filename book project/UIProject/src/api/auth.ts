import { http } from "./http";

type LoginResponse = {
  accessToken?: string;
  AccessToken?: string;
  token?: string;
  Token?: string;
  message?: string;
  Message?: string;
};

type RegisterResponse = {
  accessToken?: string;
  AccessToken?: string;
  token?: string;
  Token?: string;
  message?: string;
  Message?: string;
};

type OtpCreateResponse = {
  status?: number;
  Status?: number;
  message?: string;
  Message?: string;
};

type OtpVerifyResponse = {
  status?: number;
  Status?: number;
  message?: string;
  Message?: string;
  data?: {
    jwtToken?: string;
    JWTToken?: string;
    token?: string;
    Token?: string;
  };
  Data?: {
    jwtToken?: string;
    JWTToken?: string;
    token?: string;
    Token?: string;
  };
};

type GetByUserIdResponse = {
  status?: number;
  Status?: number;
  message?: string;
  Message?: string;
  data?: {
    gradeId?: number;
    GradeId?: number;
    grade?: { id?: number; Id?: number };
    Grade?: { id?: number; Id?: number };
  };
  Data?: {
    gradeId?: number;
    GradeId?: number;
    grade?: { id?: number; Id?: number };
    Grade?: { id?: number; Id?: number };
  };
};

export type RegisterStateItem = {
  id: number;
  title: string;
};

export type RegisterCityItem = {
  id: number;
  title: string;
  stateId: number;
};

export type RegisterGradeItem = {
  id: number;
  title: string;
};

export async function loginWithPassword(payload: {
  userNameOrEmail: string;
  password: string;
}) {
  const response = await http.post<LoginResponse>("/Auth/login", payload);
  return response.data;
}

export async function registerWithPassword(payload: {
  phoneNumber: string;
  password: string;
  firstName?: string;
  lastName?: string;
  nationalCode?: string;
  stateId?: number;
  gradeId?: number;
  cityId?: number;
}) {
  const response = await http.post<RegisterResponse>("/Auth/register", payload);
  return response.data;
}

export async function completeRegisterAfterOtp(payload: {
  phoneNumber: string;
  password: string;
  firstName?: string;
  lastName?: string;
  nationalCode?: string;
  stateId?: number;
  gradeId?: number;
  cityId?: number;
}) {
  const response = await http.post<RegisterResponse>("/Auth/register-complete", payload);
  return response.data;
}

export async function getRegisterStates() {
  const response = await http.get<RegisterStateItem[]>("/Auth/register-states");
  return response.data;
}

export async function getRegisterCities(stateId: number) {
  const response = await http.get<RegisterCityItem[]>(
    `/Auth/register-cities?stateId=${stateId}`,
  );
  return response.data;
}

export async function getRegisterGrades() {
  const response = await http.get<RegisterGradeItem[]>("/Auth/register-grades");
  return response.data;
}

export async function loginOtpCreate(payload: { mobile: string }) {
  const response = await http.post<OtpCreateResponse>(
    "/Auth/login-otp-create",
    payload,
  );
  return response.data;
}

export async function loginOtpVerify(payload: { mobile: string; code: string }) {
  const response = await http.post<OtpVerifyResponse>(
    "/Auth/login-otp-verify",
    payload,
  );
  return response.data;
}

export async function getByUserIdAfterLogin() {
  const response = await http.post<GetByUserIdResponse>("/Auth/GetByUserIdAsync", {});
  return response.data;
}

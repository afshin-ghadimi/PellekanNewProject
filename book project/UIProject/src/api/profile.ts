import { getWithDedupe, http } from "./http";

export type ProfileDto = {
  userId?: string;
  UserId?: string;
  mobileNumber?: string;
  MobileNumber?: string;
  nationalCode?: string;
  NationalCode?: string;
  firstName?: string;
  FirstName?: string;
  lastName?: string;
  LastName?: string;
  gradeId?: number;
  GradeId?: number;
  gradeTitle?: string;
  GradeTitle?: string;
  cityId?: number;
  CityId?: number;
  cityTitle?: string;
  CityTitle?: string;
  stateId?: number;
  StateId?: number;
  stateTitle?: string;
  StateTitle?: string;
  birthDay?: string;
  BirthDay?: string;
};

export type UpdateProfileRequest = {
  mobileNumber?: string;
  nationalCode?: string;
  firstName?: string;
  lastName?: string;
  gradeId?: number;
  cityId?: number;
};

export type ChangePasswordRequest = {
  newPassword: string;
  confirmNewPassword: string;
};

export type StudentInfoItem = {
  fullName?: string;
  FullName?: string;
  name?: string;
  inspName?: string;
  InspName?: string;
  supportName?: string;
  branchName?: string;
  BranchName?: string;
  counter?: number;
  Counter?: number;
  gradeId?: number;
  GradeId?: number;
  gradeTitle?: string;
  GradeTitle?: string;
};

export async function getProfileByUserId(userId: string) {
  const response = await getWithDedupe<ProfileDto>(`/Profile/${userId}`);
  return response.data;
}

export async function updateProfileByUserId(userId: string, payload: UpdateProfileRequest) {
  await http.put(`/Profile/${userId}`, payload);
}

export async function changePassword(payload: ChangePasswordRequest) {
  await http.post("/Profile/change-password", payload);
}

export async function getStudentInfo(gradeId: number) {
  const response = await getWithDedupe<{ data?: StudentInfoItem[]; Data?: StudentInfoItem[] }>(
    `/Profile/student-info`,
    {
      params: { gradeId },
    },
  );
  const items = response.data?.data ?? response.data?.Data ?? [];
  return items;
}

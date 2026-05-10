import { http } from "./http";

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
  gradeId?: number | null;
  GradeId?: number | null;
  cityId?: number | null;
  CityId?: number | null;
  stateId?: number | null;
  StateId?: number | null;
  birthDay?: string | null;
  BirthDay?: string | null;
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

export async function getProfileMe() {
  const response = await http.get<ProfileDto>("/Profile/me");
  return response.data;
}

export async function updateProfileMe(payload: UpdateProfileRequest) {
  const response = await http.put<ProfileDto>("/Profile/me", payload);
  return response.data;
}

export async function updateProfileByUserId(
  userId: string,
  payload: UpdateProfileRequest,
) {
  const response = await http.put<ProfileDto>(`/Profile/${userId}`, payload);
  return response.data;
}

export async function changePassword(payload: ChangePasswordRequest) {
  await http.post("/Profile/change-password", payload);
}

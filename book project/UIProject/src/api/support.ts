import { http } from "./http";

export type CreateSupportTicketRequest = {
  fullName: string;
  mobile: string;
  grade?: string;
  issueType: string;
  description: string;
  status?: string;
};

export async function createSupportTicket(payload: CreateSupportTicketRequest) {
  const response = await http.post("/Support/ticket", payload);
  return response.data;
}

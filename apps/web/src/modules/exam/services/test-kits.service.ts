import { apiClient } from "@/shared/lib/api-client";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { TEST_KIT_PAGE_SIZE } from "../exam.constants";
import type { QuestionInput, TestKitInput } from "../exam.schemas";
import type { Question, TestKit } from "../exam.types";

const getTestKitUrl = (id: string) => `/test-kits/${encodeURIComponent(id)}`;

export async function listTestKits(search: string, page: number): Promise<PaginatedResponse<TestKit>> {
  const { data } = await apiClient.get<PaginatedResponse<TestKit>>("/test-kits", {
    params: { search, page, pageSize: TEST_KIT_PAGE_SIZE },
  });
  return data;
}

export async function getTestKit(id: string): Promise<TestKit> {
  const { data } = await apiClient.get<TestKit>(getTestKitUrl(id));
  return data;
}

export async function createTestKit(input: TestKitInput): Promise<void> {
  await apiClient.post("/test-kits", input);
}

export async function updateTestKit(id: string, input: TestKitInput): Promise<void> {
  await apiClient.patch(getTestKitUrl(id), input);
}

export async function deleteTestKit(id: string): Promise<void> {
  await apiClient.delete(getTestKitUrl(id));
}

export async function listQuestions(testKitId: string): Promise<Question[]> {
  const { data } = await apiClient.get<Question[]>(`${getTestKitUrl(testKitId)}/questions`);
  return data;
}

export async function createQuestion(testKitId: string, input: QuestionInput): Promise<void> {
  await apiClient.post(`${getTestKitUrl(testKitId)}/questions`, input);
}

export async function updateQuestion(testKitId: string, id: string, input: QuestionInput): Promise<void> {
  await apiClient.put(`${getTestKitUrl(testKitId)}/questions/${id}`, input);
}

export async function orderQuestions(testKitId: string, questionIds: string[]): Promise<void> {
  await apiClient.put(`${getTestKitUrl(testKitId)}/questions/order`, { questionIds });
}

export async function deleteQuestion(testKitId: string, id: string): Promise<void> {
  await apiClient.delete(`${getTestKitUrl(testKitId)}/questions/${id}`);
}

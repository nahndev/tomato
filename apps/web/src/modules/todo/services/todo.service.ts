import { apiClient } from "@/shared/lib/api-client";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { TODO_HISTORY_PAGE_SIZE } from "../todo.constants";
import type { CreateTodoInput, EditTodoInput, Todo, TodoRange } from "../todo.types";

const todosUrl = (departmentId: string) => `/departments/${departmentId}/todos`;

/** Todos of `ownerId`, or of every user of the department when left out. */
export async function listTodos(
  departmentId: string,
  range: TodoRange,
  ownerId?: string,
  signal?: AbortSignal,
): Promise<Todo[]> {
  const { data } = await apiClient.get<Todo[]>(todosUrl(departmentId), { params: { ...range, ownerId }, signal });
  return data;
}

export async function listTodoHistory(
  departmentId: string,
  before: string,
  page: number,
  ownerId?: string,
  signal?: AbortSignal,
): Promise<PaginatedResponse<Todo>> {
  const { data } = await apiClient.get<PaginatedResponse<Todo>>(`${todosUrl(departmentId)}/history`, {
    params: { before, page, pageSize: TODO_HISTORY_PAGE_SIZE, ownerId },
    signal,
  });
  return data;
}

export async function createTodo(departmentId: string, input: CreateTodoInput): Promise<Todo> {
  const { data } = await apiClient.post<Todo>(todosUrl(departmentId), input);
  return data;
}

export async function setTodoCompleted(departmentId: string, id: string, isCompleted: boolean): Promise<Todo> {
  const { data } = await apiClient.patch<Todo>(`${todosUrl(departmentId)}/${id}`, { isCompleted });
  return data;
}

export async function editTodo(departmentId: string, id: string, input: EditTodoInput): Promise<Todo> {
  const { data } = await apiClient.patch<Todo>(`${todosUrl(departmentId)}/${id}`, input);
  return data;
}

export async function deleteTodo(departmentId: string, id: string): Promise<void> {
  await apiClient.delete(`${todosUrl(departmentId)}/${id}`);
}

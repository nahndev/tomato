import { apiClient } from "@/shared/lib/api-client";
import type { PaginatedResponse } from "@/shared/types/api.types";
import { TODO_HISTORY_PAGE_SIZE } from "../todo.constants";
import type { CreateTodoInput, CreateTodoTagInput, EditTodoInput, Todo, TodoRange, TodoTag, UpdateTodoTagInput } from "../todo.types";

const todosUrl = (departmentId: string) => `/departments/${departmentId}/todos`;

export async function listTodos(departmentId: string, range: TodoRange, signal?: AbortSignal): Promise<Todo[]> {
  const { data } = await apiClient.get<Todo[]>(todosUrl(departmentId), { params: range, signal });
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

const todoTagsUrl = (departmentId: string) => `/departments/${departmentId}/todo-tags`;

export async function listTodoTags(departmentId: string, signal?: AbortSignal): Promise<TodoTag[]> {
  const { data } = await apiClient.get<TodoTag[]>(todoTagsUrl(departmentId), { signal });
  return data;
}

export async function createTodoTag(departmentId: string, input: CreateTodoTagInput): Promise<TodoTag> {
  const { data } = await apiClient.post<TodoTag>(todoTagsUrl(departmentId), input);
  return data;
}

export async function updateTodoTag(departmentId: string, id: string, input: UpdateTodoTagInput): Promise<TodoTag> {
  const { data } = await apiClient.patch<TodoTag>(`${todoTagsUrl(departmentId)}/${id}`, input);
  return data;
}

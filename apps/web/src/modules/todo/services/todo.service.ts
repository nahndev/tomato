import { apiClient } from "@/shared/lib/api-client";
import type { CreateTodoInput, Todo, TodoRange } from "../todo.types";

const todosUrl = (departmentId: string) => `/departments/${departmentId}/todos`;

export async function listTodos(departmentId: string, range: TodoRange, signal?: AbortSignal): Promise<Todo[]> {
  const { data } = await apiClient.get<Todo[]>(todosUrl(departmentId), { params: range, signal });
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

export async function deleteTodo(departmentId: string, id: string): Promise<void> {
  await apiClient.delete(`${todosUrl(departmentId)}/${id}`);
}

export interface Todo {
  id: string;
  departmentId: string;
  title: string;
  startAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TodoRange {
  from: string;
  to: string;
}

export interface CreateTodoInput {
  title: string;
  startAt?: string;
}

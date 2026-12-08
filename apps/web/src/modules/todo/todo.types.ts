export interface Todo {
  id: string;
  departmentId: string;
  ownerId: string;
  raw: string;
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

export interface TodoDraft {
  raw: string;
  title: string;
  startAt: Date | null;
}

export interface CreateTodoInput {
  raw: string;
  title: string;
  startAt?: string;
}

export interface EditTodoInput {
  raw: string;
  title: string;
  startAt: string | null;
}

export interface Todo {
  id: string;
  departmentId: string;
  ownerId: string;
  raw: string;
  title: string;
  deadlineAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TodoTag {
  id: string;
  departmentId: string;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTodoTagInput {
  name: string;
  color: string;
}

export type UpdateTodoTagInput = Partial<CreateTodoTagInput>;

export interface TodoRange {
  from: string;
  to: string;
}

export interface TodoDraft {
  raw: string;
  title: string;
  deadlineAt: Date | null;
}

export interface CreateTodoInput {
  raw: string;
  title: string;
  deadlineAt?: string;
}

export interface EditTodoInput {
  raw: string;
  title: string;
  deadlineAt: string | null;
}

/** Without them, todos are read-only (those of another user). */
export interface TodoHandlers {
  onToggle?: (id: string, isCompleted: boolean) => void;
  onDelete?: (id: string) => void;
  onEdit?: (id: string, draft: TodoDraft) => void;
}

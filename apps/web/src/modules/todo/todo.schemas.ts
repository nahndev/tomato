import { z } from "zod";
import { TODO_TITLE_MAX_LENGTH } from "./todo.constants";

export const todoTitleSchema = z.string().trim().min(1).max(TODO_TITLE_MAX_LENGTH);

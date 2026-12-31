import { z } from "zod";
import { SUBMISSION_TITLE_MAX_LENGTH } from "./board.constants";

export const createBoardSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

export type CreateBoardInput = z.infer<typeof createBoardSchema>;

export interface UpdateBoardInput {
  name?: string;
  templateIds?: string[];
}

export const createSubmissionSchema = z.object({
  templateId: z.string().min(1),
  title: z.string().trim().min(1).max(SUBMISSION_TITLE_MAX_LENGTH),
});

export type CreateSubmissionInput = z.infer<typeof createSubmissionSchema>;

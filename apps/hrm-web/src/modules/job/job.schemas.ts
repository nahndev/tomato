import { z } from "zod";
import { JOB_NAME_MAX_LENGTH } from "./job.constants";

export const jobSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(JOB_NAME_MAX_LENGTH, "This name is too long."),
});

export type JobInput = z.output<typeof jobSchema>;
export type JobDraft = z.input<typeof jobSchema>;

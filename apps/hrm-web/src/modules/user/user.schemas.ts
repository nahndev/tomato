import { z } from "zod";
import {
  USER_EID_MAX_LENGTH,
  USER_EMAIL_MAX_LENGTH,
  USER_MAX_JOBS,
  USER_NAME_MAX_LENGTH,
  USER_TEL_PATTERN,
} from "./user.constants";

const emptyToNull = (value: string) => value || null;

export const userSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(USER_NAME_MAX_LENGTH, "This name is too long."),
  familyName: z.string().trim().max(USER_NAME_MAX_LENGTH, "This name is too long.").transform(emptyToNull),
  email: z.string().trim().max(USER_EMAIL_MAX_LENGTH, "This email is too long.").pipe(z.email("Enter a valid email.")),
  eid: z.string().trim().max(USER_EID_MAX_LENGTH, "This EID is too long.").transform(emptyToNull),
  tel: z
    .string()
    .trim()
    .refine((value) => !value || USER_TEL_PATTERN.test(value), "Enter a valid phone number.")
    .transform(emptyToNull),
  jobIds: z.array(z.string()).min(1, "Choose at least one job.").max(USER_MAX_JOBS, "This is too many jobs."),
});

export type UserInput = z.output<typeof userSchema>;
export type UserDraft = z.input<typeof userSchema>;

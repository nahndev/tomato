import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@tomato/constants";
import { z } from "zod";

export const newPasswordSchema = z
  .object({ password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH), confirmation: z.string() })
  .refine(({ password, confirmation }) => password === confirmation);

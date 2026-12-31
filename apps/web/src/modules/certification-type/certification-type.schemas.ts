import { z } from "zod";
import {
  CERTIFICATION_TYPE_NAME_MAX_LENGTH,
  EXPIRING_SOON_MAX_DAYS,
  EXPIRING_SOON_MIN_DAYS,
} from "./certification-type.constants";

const DAYS_ERROR = `Enter a number of days from ${EXPIRING_SOON_MIN_DAYS} to ${EXPIRING_SOON_MAX_DAYS}.`;

export const certificationTypeSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(CERTIFICATION_TYPE_NAME_MAX_LENGTH, "This name is too long."),
  expiringSoonDays: z
    .string()
    .trim()
    .regex(/^\d+$/, DAYS_ERROR)
    .transform(Number)
    .refine((days) => days >= EXPIRING_SOON_MIN_DAYS && days <= EXPIRING_SOON_MAX_DAYS, DAYS_ERROR),
});

export type CertificationTypeInput = z.output<typeof certificationTypeSchema>;
export type CertificationTypeDraft = z.input<typeof certificationTypeSchema>;

import { z } from "zod";
import {
  CERTIFICATION_ISSUER_MAX_LENGTH,
  CERTIFICATION_NUMBER_MAX_LENGTH,
  CERTIFICATION_REASON_MAX_LENGTH,
} from "./certification.constants";
import { getToday } from "./certification.utils";

const emptyToNull = (value: string) => value || null;

export const certificationSchema = z
  .object({
    typeId: z.string().min(1, "Choose a type."),
    number: z.string().trim().max(CERTIFICATION_NUMBER_MAX_LENGTH, "This number is too long.").transform(emptyToNull),
    issuer: z.string().trim().max(CERTIFICATION_ISSUER_MAX_LENGTH, "This issuer is too long.").transform(emptyToNull),
    issuedOn: z
      .string()
      .min(1, "Enter the issue date.")
      .refine((value) => value <= getToday(), "The issue date cannot be in the future."),
    expiresOn: z.string().transform(emptyToNull),
  })
  .refine(({ issuedOn, expiresOn }) => !expiresOn || expiresOn > issuedOn, {
    path: ["expiresOn"],
    message: "The expiry date must be after the issue date.",
  });

export const reasonSchema = z
  .string()
  .trim()
  .min(1, "Enter a reason.")
  .max(CERTIFICATION_REASON_MAX_LENGTH, "This reason is too long.");

export type CertificationInput = z.output<typeof certificationSchema>;
export type CertificationDraft = z.input<typeof certificationSchema>;

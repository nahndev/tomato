import { CertificationStatus, type CertificationDisplay } from "./certification.constants";
import type { Certification } from "./certification.types";

/** The api compares days in UTC. */
export const getToday = () => new Date().toISOString().slice(0, 10);

export const toDateInput = (value: string | null) => value?.slice(0, 10) ?? "";

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export function getDisplay({ status, validity }: Pick<Certification, "status" | "validity">): CertificationDisplay {
  if (validity) return validity;
  // The api always gives a validity once approved.
  return status === CertificationStatus.APPROVED ? "active" : status;
}

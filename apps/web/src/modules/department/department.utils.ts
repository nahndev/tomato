import { HRM_URL } from "./department.constants";

export function getDepartmentHref(id: string) {
  return `/departments/${id}`;
}

export function getHrmHref(id: string) {
  return new URL(`/departments/${id}`, HRM_URL).href;
}

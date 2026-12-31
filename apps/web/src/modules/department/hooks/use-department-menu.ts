"use client";

import { useQuery } from "@tanstack/react-query";
import { departmentKeys } from "../department.keys";
import { listDepartments } from "../services/departments.service";

// Separate key: sharing the list query breaks hydration of DepartmentList.
export function useDepartmentMenu() {
  const { data } = useQuery({ queryKey: departmentKeys.menu(), queryFn: listDepartments });

  return { departments: data?.items ?? [] };
}

"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DEPARTMENT_PAGE_SIZE } from "../department.constants";
import { departmentKeys } from "../department.keys";
import { listDepartments } from "../services/departments.service";

export function useDepartments(search: string, page: number) {
  const { data, isLoading, isError } = useQuery({
    queryKey: departmentKeys.list(search, page),
    queryFn: () => listDepartments(search, page),
    placeholderData: keepPreviousData,
    retry: false,
  });

  return {
    departments: data?.items ?? [],
    pageCount: Math.max(1, Math.ceil((data?.total ?? 0) / DEPARTMENT_PAGE_SIZE)),
    isLoading,
    hasError: isError,
  };
}

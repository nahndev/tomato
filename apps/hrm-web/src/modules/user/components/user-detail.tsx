"use client";

import { PageLayout } from "@/modules/system";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import { DataState, Typography } from "@tomato/ui";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useUser } from "../hooks/use-user";
import { getUserFullName, getUserJobNames } from "../user.utils";

interface UserDetailProps {
  departmentId: string;
  userId: string;
  children: ReactNode;
}

export function UserDetail({ departmentId, userId, children }: UserDetailProps) {
  const { user, error } = useUser(departmentId, userId);

  if (!user)
    return (
      <PageLayout title="User" description="Details and certifications">
        <DataState
          isLoading={!error}
          hasError={Boolean(error)}
          errorMessage={
            getApiErrorCode(error) === ErrorCode.NOT_FOUND ? "This user does not exist." : "Could not load the user."
          }
        />
      </PageLayout>
    );

  const details = [
    { label: "Email", value: user.email },
    { label: "Tel", value: user.tel },
    { label: "EID", value: user.eid },
    { label: "Jobs", value: getUserJobNames(user) },
  ];

  return (
    <PageLayout title={getUserFullName(user)} description="Details and certifications">
      <div className="flex flex-col gap-4">
        <Link
          href={`/departments/${departmentId}`}
          className="flex w-fit items-center gap-1 rounded-md text-sm text-muted-foreground focus-ring hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <Typography>All users</Typography>
        </Link>
        <dl className="grid gap-4 rounded-lg border-2 border-border bg-card p-6 text-sm sm:grid-cols-2">
          {details.map(({ label, value }) => (
            <div key={label} className="flex min-w-0 flex-col gap-1">
              <Typography as="dt" className="text-muted-foreground">
                {label}
              </Typography>
              <Typography as="dd" className="break-words">
                {value || "—"}
              </Typography>
            </div>
          ))}
        </dl>
      </div>
      {children}
    </PageLayout>
  );
}

"use client";

import { getDepartmentHref } from "@/modules/department";
import { getUserFullName } from "@/modules/user";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiError } from "@/shared/lib/api-client";
import {
  Button,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  toast,
  Typography,
} from "@tomato/ui";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import {
  CertificationAction,
  CertificationReasonAction,
  CertificationStatus,
  CertificationValidity,
} from "../certification.constants";
import type { Certification } from "../certification.types";
import { formatDate, formatDateTime } from "../certification.utils";
import { useCertificationMutations } from "../hooks/use-certification-mutations";
import { CertificationBadge } from "./certification-badge";
import { CertificationReasonForm } from "./certification-reason-form";

function getHistory(certification: Certification): string[] {
  const { status, submittedAt, submittedBy, reviewedAt, reviewedBy, revokedAt, revokedBy } = certification;
  const reviewed = status === CertificationStatus.APPROVED ? "Approved" : "Rejected";

  return [
    submittedAt && `Submitted by ${submittedBy}, ${formatDateTime(submittedAt)}`,
    reviewedAt && `${reviewed} by ${reviewedBy}, ${formatDateTime(reviewedAt)}`,
    revokedAt && `Revoked by ${revokedBy}, ${formatDateTime(revokedAt)}`,
  ].filter((entry) => entry !== null);
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Typography as="dt" className="text-muted-foreground">
        {label}
      </Typography>
      <dd className="break-words whitespace-pre-line">{children}</dd>
    </div>
  );
}

interface CertificationDetailProps {
  departmentId: string;
  certification: Certification;
  onEdit: () => void;
  onClose: () => void;
}

function CertificationDetail({ departmentId, certification, onEdit, onClose }: CertificationDetailProps) {
  const { change, remove, isPending } = useCertificationMutations(departmentId);
  const [reasonAction, setReasonAction] = useState<CertificationReasonAction | null>(null);
  const { user, type, number, issuer, issuedOn, expiresOn, status, validity, rejectReason, revokeReason } =
    certification;
  const history = getHistory(certification);

  async function run(mutation: Promise<unknown>) {
    try {
      await mutation;
      setReasonAction(null);
    } catch (error) {
      if (getApiError(error)?.code === ErrorCode.CONFLICT) {
        setReasonAction(null);
        toast.error("This certification was changed by someone else");
      } else {
        toast.error("Could not change the certification");
      }
    }
  }

  if (reasonAction)
    return (
      <CertificationReasonForm
        action={reasonAction}
        isPending={isPending}
        onSubmit={(reason) => void run(change({ certification, action: reasonAction, reason }))}
        onCancel={() => setReasonAction(null)}
      />
    );

  const renderChange = (action: CertificationAction, label: string) => (
    <Button disabled={isPending} onClick={() => void run(change({ certification, action }))}>
      <Typography>{label}</Typography>
    </Button>
  );
  const renderReasonChange = (action: CertificationReasonAction, label: string) => (
    <Button variant="outline" className="danger" disabled={isPending} onClick={() => setReasonAction(action)}>
      <Typography>{label}</Typography>
    </Button>
  );

  return (
    <div className="grid gap-6">
      <DialogHeader>
        <DialogTitle>
          <Typography>{type.name}</Typography>
        </DialogTitle>
        <DialogDescription asChild>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`${getDepartmentHref(departmentId)}/user?user=${user.id}`}
              onClick={onClose}
              className="rounded-md underline underline-offset-4 focus-ring"
            >
              <Typography>{getUserFullName(user)}</Typography>
            </Link>
            <CertificationBadge certification={certification} />
          </div>
        </DialogDescription>
      </DialogHeader>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <Detail label="Number">
          <Typography>{number ?? "—"}</Typography>
        </Detail>
        <Detail label="Issuer">
          <Typography>{issuer ?? "—"}</Typography>
        </Detail>
        <Detail label="Issue date">
          <Typography>{formatDate(issuedOn)}</Typography>
        </Detail>
        <Detail label="Expiry date">
          <Typography>{expiresOn ? formatDate(expiresOn) : "Never expires"}</Typography>
        </Detail>
        {rejectReason && (
          <Detail label="Reason of the rejection">
            <Typography>{rejectReason}</Typography>
          </Detail>
        )}
        {revokeReason && (
          <Detail label="Reason of the revocation">
            <Typography>{revokeReason}</Typography>
          </Detail>
        )}
      </dl>
      {history.length > 0 && (
        <ul aria-label="History" className="grid gap-1 text-sm text-muted-foreground">
          {history.map((entry) => (
            <li key={entry}>
              <Typography>{entry}</Typography>
            </li>
          ))}
        </ul>
      )}
      <DialogFooter>
        {status === CertificationStatus.DRAFT && (
          <>
            <ConfirmDialog
              title="Delete this draft?"
              description="This action cannot be undone."
              destructive="Delete"
              onDestructive={() => void run(remove(certification))}
            >
              <Button variant="outline" className="danger" disabled={isPending}>
                <Typography>Delete</Typography>
              </Button>
            </ConfirmDialog>
            <Button variant="outline" disabled={isPending} onClick={onEdit}>
              <Typography>Edit</Typography>
            </Button>
            {renderChange(CertificationAction.SUBMIT, "Submit for approval")}
          </>
        )}
        {status === CertificationStatus.PENDING && (
          <>
            {renderReasonChange(CertificationReasonAction.REJECT, "Reject")}
            {renderChange(CertificationAction.APPROVE, "Approve")}
          </>
        )}
        {status === CertificationStatus.REJECTED && renderChange(CertificationAction.REOPEN, "Reopen as draft")}
        {status === CertificationStatus.APPROVED &&
          validity !== CertificationValidity.REVOKED &&
          renderReasonChange(CertificationReasonAction.REVOKE, "Revoke")}
      </DialogFooter>
    </div>
  );
}

interface CertificationDetailDialogProps extends Omit<CertificationDetailProps, "certification"> {
  certification: Certification | null;
}

export function CertificationDetailDialog({ certification, ...props }: CertificationDetailDialogProps) {
  return (
    <Dialog open={Boolean(certification)} onOpenChange={(nextOpen) => !nextOpen && props.onClose()}>
      <DialogContent>
        {certification && <CertificationDetail key={certification.id} certification={certification} {...props} />}
      </DialogContent>
    </Dialog>
  );
}

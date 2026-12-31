"use client";

import { type Account, useMe } from "@/modules/auth";
import { AccountRole, AccountStatus } from "@/shared/constants/account.constants";
import { ErrorCode } from "@/shared/constants/error-code.constants";
import { getApiErrorCode } from "@/shared/lib/api-client";
import { Badge, Button, DataState, DataTable, Input, toast, Typography, type DataTableColumn } from "@tomato/ui";
import { useEffect, useState } from "react";
import { AccountColumn, SEARCH_DELAY_MS } from "../accounts.constants";
import type { UpdateAccountInput } from "../accounts.types";
import { useAccounts } from "../hooks/use-accounts";
import { createPasswordLink } from "../services/accounts.service";
import { AccountRowActions } from "./account-row-actions";
import { CreateAccountDialog } from "./create-account-dialog";
import { type AccountPasswordLink, PasswordLinkDialog } from "./password-link-dialog";

const COLUMNS: DataTableColumn[] = [
  { id: AccountColumn.EMAIL, label: "EMAIL", size: { width: 4 } },
  { id: AccountColumn.ROLE, label: "ROLE", size: { width: 2 } },
  { id: AccountColumn.STATUS, label: "STATUS", size: { width: 2 } },
  { id: AccountColumn.CREATED, label: "CREATED", size: { width: 2 } },
];

function AccountCell({ column, account }: { column: DataTableColumn; account: Account }) {
  switch (column.id) {
    case AccountColumn.ROLE:
      return <Typography>{account.role === AccountRole.ADMIN ? "Admin" : "Member"}</Typography>;
    case AccountColumn.STATUS: {
      const isActive = account.status === AccountStatus.ACTIVE;
      return (
        <Badge className={isActive ? "success" : "neutral"}>
          <Typography>{isActive ? "Active" : "Disabled"}</Typography>
        </Badge>
      );
    }
    case AccountColumn.CREATED:
      return (
        <Typography className="text-muted-foreground">
          {new Date(account.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}
        </Typography>
      );
    default:
      return <Typography className="truncate font-medium">{account.email}</Typography>;
  }
}

export function AccountList() {
  const { account: me } = useMe();
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [link, setLink] = useState<AccountPasswordLink | null>(null);
  const { accounts, pageCount, isLoading, error, create, update } = useAccounts(search, page);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(input.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [input]);

  async function handleCreateLink({ id, email }: Account) {
    try {
      setLink({ ...(await createPasswordLink(id)), email });
    } catch {
      toast.error("Could not create the set-password link");
    }
  }

  async function handleUpdate(id: string, changes: UpdateAccountInput) {
    try {
      await update(id, changes);
    } catch {
      toast.error("Could not update the account");
    }
  }

  return (
    <section aria-labelledby="accounts-heading" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <Typography as="h1" id="accounts-heading" className="text-lg font-semibold">
          Accounts
        </Typography>
        <Input
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Search by email"
          aria-label="Search accounts by email"
          className="ml-auto w-full max-w-xs bg-card"
        />
        <CreateAccountDialog onCreate={create} onCreated={(account) => void handleCreateLink(account)} />
      </div>
      <DataState
        isLoading={isLoading}
        hasError={error !== null}
        isEmpty={accounts.length === 0}
        errorMessage={
          getApiErrorCode(error) === ErrorCode.FORBIDDEN
            ? "Only administrators can manage accounts."
            : "Could not load the accounts."
        }
        emptyMessage="No account matches."
      >
        <DataTable
          columns={COLUMNS}
          items={accounts}
          renderHeader={(column) => <Typography>{column.label}</Typography>}
          renderCell={(column, account) => <AccountCell column={column} account={account} />}
          renderRowActions={(account) => (
            <AccountRowActions
              account={account}
              isSelf={account.id === me?.id}
              onUpdate={(changes) => void handleUpdate(account.id, changes)}
              onCreateLink={() => void handleCreateLink(account)}
            />
          )}
        />
        {pageCount > 1 && (
          <nav aria-label="Pages" className="flex items-center justify-end gap-3">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
              <Typography>Previous</Typography>
            </Button>
            <Typography className="text-sm text-muted-foreground">
              Page {page} of {pageCount}
            </Typography>
            <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>
              <Typography>Next</Typography>
            </Button>
          </nav>
        )}
      </DataState>
      <PasswordLinkDialog link={link} onClose={() => setLink(null)} />
    </section>
  );
}

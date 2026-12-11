"use client";

import { getUserFullName, useAllUsers } from "@/modules/user";
import { VirtualMultiSelect } from "@tomato/ui/client";
import { USER_SHORT_ID_LENGTH } from "../../../template-widget.constants";
import type { FieldComponentProps } from "../../../template-widget.types";
import { toUserIds } from "../../../utils/users";

export function UsersWidgetItem({
  widget,
  value,
  onChange,
}: FieldComponentProps<string[]>) {
  const { users, isLoading } = useAllUsers(widget.departmentUuid);
  const selectedIds = toUserIds(value);
  const knownIds = new Set(users.map((user) => user.id));
  const options = [
    ...users.map((user) => ({
      value: user.id,
      label: `${getUserFullName(user)} (${user.email})`,
      shortLabel: getUserFullName(user),
    })),
    // A chosen user missing from the list (deleted, other department) stays visible and removable
    ...selectedIds
      .filter((id) => !knownIds.has(id))
      .map((id) => ({ value: id, label: `User ${id.slice(-USER_SHORT_ID_LENGTH)}` })),
  ];

  return (
    <VirtualMultiSelect
      aria-label={widget.label}
      options={options}
      value={selectedIds}
      onValueChange={(ids) => onChange?.(ids)}
      placeholder={isLoading ? "Loading users…" : "Add users"}
      searchPlaceholder="Search users"
      emptyMessage="No users"
      isDisabled={!onChange || isLoading}
      className="w-full"
    />
  );
}

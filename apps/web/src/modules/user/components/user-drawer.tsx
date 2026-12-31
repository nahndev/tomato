"use client";

import { UserCertifications } from "@/modules/certification";
import { DataState, Tabs, TabsContent, TabsList, TabsTrigger, Typography } from "@tomato/ui";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@tomato/ui/client";
import { useState } from "react";
import { useUser } from "../hooks/use-users";
import { USER_DETAIL_DRAWER_WIDTH } from "../user.constants";
import type { UserDetailInput } from "../user.schemas";
import { UserDetailForm } from "./user-detail-form";
import { UserProfilePanel } from "./user-profile-panel";

interface UserDetailActions {
  onSubmit: (id: string, input: UserDetailInput) => Promise<void>;
  onUploadAvatar: (id: string, fileId: string) => Promise<void>;
}

interface UserDetailContentProps extends UserDetailActions {
  departmentId: string;
  userId: string;
}

function UserDetailContent({
  departmentId,
  userId,
  onSubmit,
  onUploadAvatar,
}: UserDetailContentProps) {
  const { user, hasError } = useUser(departmentId, userId);

  if (!user) {
    return (
      <>
        <DrawerTitle className="sr-only"><Typography>User</Typography></DrawerTitle>
        <DrawerDescription className="sr-only"><Typography>User details</Typography></DrawerDescription>
        <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
          <DataState
            isLoading={!hasError}
            hasError={hasError}
            errorMessage="Could not load the user"
          />
        </div>
      </>
    );
  }

  return (
    <>
      <DrawerTitle className="sr-only">{user.name}</DrawerTitle>
      <DrawerDescription className="sr-only">{user.email}</DrawerDescription>
      <Tabs defaultValue="information" className="min-h-0 flex-1 gap-0">
        <div className="border-b border-border px-6 pt-3 pb-1">
          <TabsList variant="line">
            <TabsTrigger value="information"><Typography>Information</Typography></TabsTrigger>
            <TabsTrigger value="certifications"><Typography>Certifications</Typography></TabsTrigger>
            <TabsTrigger value="credential"><Typography>Credential</Typography></TabsTrigger>
            <TabsTrigger value="storage"><Typography>Storage</Typography></TabsTrigger>
          </TabsList>
        </div>
        {/* forceMount keeps unsaved edits when switching tabs */}
        <TabsContent
          value="information"
          forceMount
          className="@container min-h-0 data-[state=inactive]:hidden"
        >
          <div className="size-full flex flex-col items-start gap-4 p-4 overflow-y-auto @2xl:flex-row @2xl:overflow-hidden">
            <UserProfilePanel
              user={user}
              onUploadAvatar={(fileId) => onUploadAvatar(userId, fileId)}
            />
            <UserDetailForm
              key={userId}
              user={user}
              onSubmit={(input) => onSubmit(userId, input)}
            />
          </div>
        </TabsContent>
        <TabsContent value="certifications" className="min-h-0 overflow-y-auto p-6">
          <UserCertifications departmentId={departmentId} userId={userId} />
        </TabsContent>
        <TabsContent
          value="credential"
          className="flex items-center justify-center p-6"
        >
          <Typography as="p" className="text-sm text-muted-foreground">
            {user.accountId
              ? "Linked to an IAM account."
              : `Not linked yet: this happens on the first login with an IAM account whose email is ${user.email}.`}
          </Typography>
        </TabsContent>
      </Tabs>
    </>
  );
}

interface UserDrawerProps extends UserDetailActions {
  departmentId: string;
  userId: string | null;
  onClose: () => void;
}

export function UserDrawer({
  departmentId,
  userId,
  onClose,
  onSubmit,
  onUploadAvatar,
}: UserDrawerProps) {
  // Keeps the content rendered during the close animation, once `userId` is null.
  const [contentUserId, setContentUserId] = useState(userId);
  if (userId && userId !== contentUserId) setContentUserId(userId);

  return (
    <Drawer
      name="user-detail"
      defaultWidth={USER_DETAIL_DRAWER_WIDTH}
      open={Boolean(userId)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DrawerContent>
        {contentUserId && (
          <UserDetailContent
            departmentId={departmentId}
            userId={contentUserId}
            onSubmit={onSubmit}
            onUploadAvatar={onUploadAvatar}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}

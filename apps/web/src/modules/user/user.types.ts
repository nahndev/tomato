export interface UserAddress {
  street: string;
  city: string;
  postalCode: string | null;
  country: string;
}

export interface UserRole {
  roleId: string;
  role: { name: string; color: string };
}

export interface UserSettingPin {
  icon: string;
  label: string;
  link: string;
  idx: string;
}

export interface UserSetting {
  pins?: UserSettingPin[];
}

export interface User {
  id: string;
  departmentId: string;
  eid: string | null;
  name: string;
  familyName: string | null;
  email: string;
  /** IAM account, linked by the first login. */
  accountId: string | null;
  tel: string | null;
  avatarFileId: string | null;
  setting: UserSetting;
  addresses: UserAddress[];
  roles: UserRole[];
  jobs: { job: { id: string; name: string } }[];
  createdAt: string;
  updatedAt: string;
}

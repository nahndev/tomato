import type { User } from "./user.types";

export const getUserFullName = ({ name, familyName }: Pick<User, "name" | "familyName">) =>
  [name, familyName].filter(Boolean).join(" ");

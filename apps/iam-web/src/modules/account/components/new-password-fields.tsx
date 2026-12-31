import { FormField } from "@/shared/components/form-field";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../account.constants";

interface NewPasswordFieldsProps {
  password: string;
  confirmation: string;
  onPasswordChange: (value: string) => void;
  onConfirmationChange: (value: string) => void;
}

export function NewPasswordFields({
  password,
  confirmation,
  onPasswordChange,
  onConfirmationChange,
}: NewPasswordFieldsProps) {
  return (
    <>
      <FormField
        label="New password"
        type="password"
        autoComplete="new-password"
        maxLength={PASSWORD_MAX_LENGTH}
        required
        value={password}
        onChange={onPasswordChange}
        hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
      />
      <FormField
        label="Repeat the new password"
        type="password"
        autoComplete="new-password"
        required
        value={confirmation}
        onChange={onConfirmationChange}
        error={confirmation && !password.startsWith(confirmation) ? "The passwords are different." : null}
      />
    </>
  );
}

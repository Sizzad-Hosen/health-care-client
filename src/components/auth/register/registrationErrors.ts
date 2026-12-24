import { getApiErrorMessage } from "@/lib/errors";

export function getRegistrationErrorMessage(error: unknown) {
  return getApiErrorMessage(
    error,
    "Account creation failed. Check the details and try again.",
  );
}

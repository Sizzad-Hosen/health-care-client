type ApiErrorSource = {
  path?: string | number;
  message?: string;
};

type ApiErrorPayload = {
  status?: number | string;
  data?: {
    message?: string;
    error?: string;
    errorSources?: ApiErrorSource[];
    errors?: ApiErrorSource[];
  };
  error?: string;
  message?: string;
};

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!error) return fallback;

  if (typeof error === "string") {
    return error.trim() || fallback;
  }

  const apiError = error as ApiErrorPayload;

  if (apiError.status === "FETCH_ERROR") {
    return "Unable to connect to the server. Please check your connection and try again.";
  }

  const detailedSource =
    apiError.data?.errorSources?.[0]?.message ??
    apiError.data?.errors?.[0]?.message;

  if (detailedSource && detailedSource.trim()) {
    return detailedSource.trim();
  }

  if (apiError.data?.message && apiError.data.message.trim()) {
    return apiError.data.message.trim();
  }

  if (apiError.data?.error && apiError.data.error.trim()) {
    return apiError.data.error.trim();
  }

  if (apiError.error && apiError.error.trim()) {
    return apiError.error.trim();
  }

  if (apiError.message && apiError.message.trim()) {
    return apiError.message.trim();
  }

  return fallback;
}

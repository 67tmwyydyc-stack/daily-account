"use client";

import { useLanguage } from "@/lib/language";

import {
  claimIntegrationTranslations,
} from "@/lib/staff-claims/integration-translations";

type Props = {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

export default function ClaimRequestStatus({
  loading,
  error,
  onRetry,
}: Props) {
  const { language } = useLanguage();

  const t = claimIntegrationTranslations[language];

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border bg-white p-4 text-sm"
      >
        {t.loading}
      </div>
    );
  }

  if (!error) return null;

  const message =
    error === "AUTH_REQUIRED"
      ? t.loginRequired
      : error === "CLAIM_FEATURE_DISABLED"
        ? t.disabled
        : t.failed;

  return (
    <div
      role="alert"
      className="rounded-xl border border-amber-200 bg-amber-50 p-4"
    >
      <p className="text-sm text-amber-900">
        {message}
      </p>

      {error !== "CLAIM_FEATURE_DISABLED" && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 min-h-11 rounded-lg border bg-white px-4 text-sm font-medium"
        >
          {t.retry}
        </button>
      )}
    </div>
  );
}

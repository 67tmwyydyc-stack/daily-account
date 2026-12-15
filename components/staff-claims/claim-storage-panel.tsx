import {
  calculateClaimStorageUsage,
  formatClaimStorageBytes,
} from "@/lib/staff-claims/receipt-storage-engine";

import {
  claimReceiptTranslations,
} from "@/lib/staff-claims/receipt-translations";

type Props = {
  usedBytes: number;
  limitBytes: number;
  language: keyof typeof claimReceiptTranslations;
};

export default function ClaimStoragePanel({
  usedBytes,
  limitBytes,
  language,
}: Props) {
  const t = claimReceiptTranslations[language];

  const usage = calculateClaimStorageUsage(
    usedBytes,
    limitBytes
  );

  return (
    <section className="space-y-3 rounded-2xl border p-4">
      <h2 className="font-semibold">{t.storage}</h2>

      <div className="flex justify-between gap-2 text-sm">
        <span>
          {formatClaimStorageBytes(usedBytes)}
          {" / "}
          {formatClaimStorageBytes(limitBytes)}
        </span>

        <span>{usage.percentage.toFixed(1)}%</span>
      </div>

      <div
        role="progressbar"
        aria-label={t.storage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(usage.percentage)}
        className="h-2 overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className={
            usage.full
              ? "h-full bg-red-600"
              : usage.nearLimit
                ? "h-full bg-amber-500"
                : "h-full bg-emerald-600"
          }
          style={{ width: `${usage.percentage}%` }}
        />
      </div>

      <p className="text-xs text-gray-500">
        {t.remaining}:{" "}
        {formatClaimStorageBytes(usage.remainingBytes)}
      </p>

      {usage.nearLimit && (
        <p className="text-sm text-amber-700">
          {usage.full
            ? t.storageFull
            : t.storageWarning}
        </p>
      )}
    </section>
  );
}

import type {
  ClaimReceiptItem,
} from "@/lib/staff-claims/receipt-list-normalize";

import {
  claimReceiptTranslations,
} from "@/lib/staff-claims/receipt-translations";

import {
  formatClaimStorageBytes,
} from "@/lib/staff-claims/receipt-storage-engine";

type Props = {
  items: ClaimReceiptItem[];
  language: keyof typeof claimReceiptTranslations;
};

export default function ClaimReceiptList({
  items,
  language,
}: Props) {
  const t = claimReceiptTranslations[language];

  return (
    <section className="space-y-3 rounded-2xl border p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">
          {t.title}
        </h2>

        <span className="text-xs text-gray-500">
          {items.length}
        </span>
      </div>

      {items.length === 0 && (
        <p className="text-sm text-gray-500">
          {t.empty}
        </p>
      )}

      {items.map(item => (
        <div
          key={item.id}
          className="flex items-center gap-3 rounded-xl border p-3"
        >
          <div className="rounded-lg bg-gray-100 p-3 text-xs font-bold text-gray-700">
            {item.mimeType === "application/pdf"
              ? "PDF"
              : "IMG"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {item.originalName}
            </p>

            <p className="text-xs text-gray-500">
              {formatClaimStorageBytes(item.sizeBytes)}
            </p>
          </div>

          <span className="text-xs text-gray-500">
            {t.private}
          </span>
        </div>
      ))}

      <p className="text-xs text-gray-500">
        {t.uploadDisabled}
      </p>
    </section>
  );
}

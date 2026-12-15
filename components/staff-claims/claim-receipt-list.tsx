import type {
  ClaimReceipt,
} from "@/lib/staff-claims/receipt-types";

import {
  claimReceiptTranslations,
} from "@/lib/staff-claims/receipt-translations";

type Props = {
  receipts: ClaimReceipt[];
  language: "zh" | "en" | "ms";
};

export default function ClaimReceiptList({
  receipts,
  language,
}: Props) {
  const t = claimReceiptTranslations[language];

  return (
    <section className="rounded-2xl border border-[#DDE5DB] bg-white p-4">
      <h3 className="font-semibold text-[#174D3B]">
        {t.title}
      </h3>

      <p className="mt-2 text-xs text-slate-500">
        {t.private}
      </p>

      {receipts.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          {t.empty}
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {receipts.map(receipt => (
            <li
              key={receipt.id}
              className="rounded-xl border p-3"
            >
              <p className="break-all text-sm font-medium">
                {receipt.originalName}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {receipt.mimeType} ·{" "}
                {(receipt.sizeBytes / 1024).toFixed(1)} KB
              </p>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs text-slate-500">
        {t.limit}
      </p>
    </section>
  );
}

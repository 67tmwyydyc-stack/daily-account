"use client";

import { useEffect, useState } from "react";
import { getFundAccounts } from "@/lib/fund-accounts/api";
import {
  getAvailableFundAccounts,
  type FundAccount,
} from "@/lib/fund-accounts/config";
import { paymentUi } from "@/lib/scheduled-bills/payment-ui";

type Props = {
  bookId: string;
  date: string;
  value: string;
  language: "zh" | "en" | "ms";
  disabled?: boolean;
  onChange: (value: string) => void;
};

export default function PaymentAccountSelect({
  bookId,
  date,
  value,
  language,
  disabled,
  onChange,
}: Props) {
  const t = paymentUi[language];

  const [accounts, setAccounts] = useState<FundAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;

    getFundAccounts(bookId)
      .then((rows) => {
        if (!active) return;
        setAccounts(rows);
        setFailed(false);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setAccounts([]);
        setFailed(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookId, revision]);

  const available = getAvailableFundAccounts(accounts, date);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">
        {t.account}

        <select
          required
          value={available.some((a) => a.id === value) ? value : ""}
          disabled={disabled || loading || failed}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-3"
        >
          <option value="">
            {loading ? t.loading : "--"}
          </option>

          {available.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </label>

      {failed && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setLoading(true);
            setRevision((n) => n + 1);
          }}
          className="text-sm text-red-600"
        >
          {t.failed} - {t.retry}
        </button>
      )}
    </div>
  );
}

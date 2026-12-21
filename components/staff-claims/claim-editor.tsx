"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLanguage } from "@/lib/language";
import { getMalaysiaToday } from "@/lib/financial-calendar/date-utils";
import { validateStaffClaimForm } from "@/lib/staff-claims/form-validation";
import { executeClaimAction } from "@/lib/staff-claims/client-actions";
import { workspaceText } from "./workspace-text";
import type { ClaimListItem } from "@/lib/staff-claims/claim-list-normalize";

type Props = {
  companyId: string;
  claim?: ClaimListItem;
  onSaved: () => void;
  onCancel: () => void;
};

export default function ClaimEditor({
  companyId, claim, onSaved, onCancel,
}: Props) {
  const { language } = useLanguage();
  const t = workspaceText[language];

  const [date, setDate] = useState(claim?.expenseDate ?? getMalaysiaToday());
  const [category, setCategory] = useState(claim?.category ?? "");
  const [purpose, setPurpose] = useState(claim?.purpose ?? "");
  const [amount, setAmount] = useState(
    claim ? (claim.requestedCents / 100).toFixed(2) : ""
  );

  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const claimId = useRef(claim?.id ?? "");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (lock.current || uncertain) return;

    const form = {
      companyId,
      expenseDate: date,
      category,
      purpose,
      amount,
    };

    try {
      validateStaffClaimForm(form);
    } catch {
      setError(t.invalid);
      return;
    }

    lock.current = true;
    setBusy(true);
    setError("");

    try {
      if (!claimId.current) {
        claimId.current = crypto.randomUUID();
      }

      await executeClaimAction(
        claim ? "update" : "create",
        {
          ...form,
          claimId: claimId.current,
          ...(claim ? { expectedUpdatedAt: claim.updatedAt } : {}),
        }
      );

      onSaved();
    } catch {
      setUncertain(true);
      setError(t.unconfirmed);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const field = "w-full min-h-11 rounded-xl border p-3";

  return (
    <form onSubmit={save} className="space-y-4 rounded-2xl border bg-white p-4">
      <h2 className="font-semibold text-emerald-900">
        {claim ? t.edit : t.create}
      </h2>

      <fieldset disabled={busy || uncertain} className="space-y-3">
        <label className="block text-sm">
          {t.date}
          <input className={field} type="date" required
            min="1900-01-01" max={getMalaysiaToday()} value={date}
            onChange={e => setDate(e.target.value)} />
        </label>

        <label className="block text-sm">
          {t.category}
          <input className={field} required maxLength={80}
            value={category} onChange={e => setCategory(e.target.value)} />
        </label>

        <label className="block text-sm">
          {t.purpose}
          <textarea className={field} required maxLength={2000}
            value={purpose} onChange={e => setPurpose(e.target.value)} />
        </label>

        <label className="block text-sm">
          {t.amount}
          <input className={field} required inputMode="decimal" autoComplete="off" enterKeyHint="done"
            maxLength={12} value={amount}
            onChange={e => setAmount(e.target.value)} />
        </label>

        <button type="submit"
          className="min-h-11 w-full rounded-xl bg-emerald-700 px-4 text-white disabled:opacity-50">
          {busy ? t.pending : t.save}
        </button>
      </fieldset>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button type="button" disabled={busy}
        onClick={uncertain ? onSaved : onCancel}
        className="min-h-11 rounded-xl border px-4">
        {uncertain ? t.refresh : t.cancel}
      </button>
    </form>
  );
}

"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLanguage } from "@/lib/language";
import { getMalaysiaToday } from "@/lib/financial-calendar/date-utils";
import { STAFF_CLAIM_FEATURES } from "@/lib/staff-claims/config";
import { useClaimAction } from "@/lib/staff-claims/use-claim-action";
import { paymentWorkspaceText } from "@/lib/staff-claims/payment-workspace-text";
import {
  prepareClaimPayment, previewClaimPayment,
  CLAIM_PAYMENT_METHODS,
  type ClaimPaymentMethod,
} from "@/lib/staff-claims/payment-validation";
import type { ClaimListItem } from "@/lib/staff-claims/claim-list-normalize";

type Props = {
  claim: ClaimListItem;
  userId: string;
  role: "owner" | "approver" | "employee";
  onChanged: () => void;
};

export default function CompanyPaymentActions({
  claim, userId, role, onChanged,
}: Props) {
  const { language } = useLanguage();
  const t = paymentWorkspaceText[language];
  const action = useClaimAction();

  const outstanding = claim.approvedCents - claim.paidCents;

  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState((outstanding / 100).toFixed(2));
  const [date, setDate] = useState(getMalaysiaToday());
  const [method, setMethod] = useState<ClaimPaymentMethod>("bank_transfer");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [invalid, setInvalid] = useState(false);

  const preview = previewClaimPayment(amount, outstanding);
  const requestId = useRef("");

  if (
    !STAFF_CLAIM_FEATURES.payments ||
    role !== "owner" ||
    claim.employeeId === userId ||
    outstanding <= 0 ||
    !["approved", "partially_approved"].includes(claim.approvalStatus)
  ) return null;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (action.pending || action.error || preview.error || !confirmed) return;

    if (!requestId.current) {
      requestId.current = crypto.randomUUID();
    }

    const input = {
      companyId: claim.companyId,
      claimId: claim.id,
      requestId: requestId.current,
      amount,
      paymentDate: date,
      method,
      reference,
      notes,
      expectedUpdatedAt: claim.updatedAt,
    };

    try {
      const prepared = prepareClaimPayment(input);

      if (prepared.p_amount_cents > outstanding) {
        throw new Error("OVERPAYMENT");
      }

      setInvalid(false);
    } catch {
      setInvalid(true);
      return;
    }

    const success = await action.run("payment", input);

    if (success) onChanged();
  }

  const field = "mt-1 min-h-11 w-full rounded-lg border bg-white p-3";

  if (!open) {
    return (
      <button type="button"
        className="min-h-11 rounded-xl bg-emerald-700 px-4 text-white"
        onClick={() => setOpen(true)}>
        {t.record}
      </button>
    );
  }

  return (
    <form onSubmit={save}
      className="space-y-3 rounded-xl border bg-slate-50 p-3">

      <h3 className="font-semibold">{t.record}</h3>

      <p className="text-sm">
        {t.outstanding}: RM {(outstanding / 100).toFixed(2)}
      </p>

      <fieldset disabled={action.pending || Boolean(action.error)}
        className="space-y-3">

        <label className="block text-sm">
          {t.amount}
          <input className={field} required inputMode="decimal"
            maxLength={12} value={amount} autoComplete="off" enterKeyHint="next"
            aria-invalid={Boolean(preview.error)}
            onChange={e => {
              setInvalid(false);
              setAmount(e.target.value);
              setConfirmed(false);
            }} />
        </label>

        <p role="status" aria-live="polite"
          className={preview.error ? "text-sm text-red-700" : "text-sm font-medium text-emerald-800"}>
          {preview.error ? t[preview.error] : preview.remainingCents === 0
            ? t.settled : t.remaining + " RM " + (preview.remainingCents / 100).toFixed(2)}
        </p>

        <label className="block text-sm">
          {t.date}
          <input className={field} required type="date"
            min="1900-01-01" max={getMalaysiaToday()} value={date}
            onChange={e => {
              setDate(e.target.value);
              setConfirmed(false);
            }} />
        </label>

        <label className="block text-sm">
          {t.method}
          <select className={field} value={method}
            onChange={e => {
              setMethod(e.target.value as ClaimPaymentMethod);
              setConfirmed(false);
            }}>
            {CLAIM_PAYMENT_METHODS.map(item => (
              <option key={item} value={item}>{t[item]}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          {t.reference}
          <input className={field} maxLength={150}
            value={reference}
            onChange={e => {
              setReference(e.target.value);
              setConfirmed(false);
            }} />
        </label>

        <label className="block text-sm">
          {t.notes}
          <textarea className={field} maxLength={2000}
            value={notes}
            onChange={e => {
              setNotes(e.target.value);
              setConfirmed(false);
            }} />
        </label>

        <p className="text-xs text-slate-600">{t.notice}</p>

        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" disabled={Boolean(preview.error)} checked={confirmed}
            onChange={e => setConfirmed(e.target.checked)} />
          {t.confirm}
        </label>

        <button type="submit" disabled={!confirmed || Boolean(preview.error) || action.pending}
          className="min-h-11 w-full rounded-xl bg-emerald-700 text-white disabled:opacity-40">
          {action.pending ? t.pending : t.confirm}
        </button>
      </fieldset>

      {invalid && <p role="alert" className="text-red-700">{t.invalid}</p>}

      {action.error && (
        <p role="alert" className="text-red-700">{t.uncertain}</p>
      )}

      <button type="button" disabled={action.pending}
        onClick={action.error ? onChanged : () => {
          setConfirmed(false);
          setInvalid(false);
          setOpen(false);
        }}
        className="min-h-11 rounded-lg border bg-white px-4">
        {action.error ? t.refresh : t.cancel}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/language";
import { useEmployeeClaims } from "@/lib/staff-claims/use-employee-claims";
import { useCompanyClaims } from "@/lib/staff-claims/use-company-claims";
import { readCompanies, readClaims } from "@/lib/staff-claims/client-records";
import { STAFF_CLAIM_FEATURES } from "@/lib/staff-claims/config";
import type { ClaimListItem } from "@/lib/staff-claims/claim-list-normalize";

import CompanyManagement from "./company-management";
import ClaimRequestStatus from "./claim-request-status";
import ClaimPagination from "./claim-pagination";
import StaffClaimCard from "./staff-claim-card";
import ClaimReceiptManager from "./claim-receipt-manager";
import ClaimEditor from "./claim-editor";
import CompanyReviewActions from "./company-review-actions";
import CompanyPaymentActions from "./company-payment-actions";
import EmployeeClaimActions from "./employee-claim-actions";
import { workspaceText } from "./workspace-text";

type Props = {
  mode: "employee" | "company";
  userId: string;
};

export default function ClaimWorkspace({ mode, userId }: Props) {
  const { language } = useLanguage();
  const t = workspaceText[language];

  const enabled = mode === "employee"
    ? STAFF_CLAIM_FEATURES.employeePortal
    : STAFF_CLAIM_FEATURES.companyPortal;

  const employee = useEmployeeClaims(enabled, mode === "employee");
  const [selected, setSelected] = useState("");
  const [editor, setEditor] = useState<"new" | ClaimListItem | null>(null);

  const companies = readCompanies(employee.companies.data ?? []);
  const available = companies.filter(company =>
    mode === "employee" ||
    company.role === "owner" ||
    company.role === "approver"
  );

  const companyId = available.some(c => c.id === selected)
    ? selected
    : available[0]?.id ?? "";

  const company = useCompanyClaims(
    companyId || null,
    enabled && mode === "company"
  );

  const source = mode === "employee" ? employee.claims : company.claims;

  const items = readClaims(
    source.data ?? [],
    mode === "company" ? companyId || undefined : undefined,
    mode === "employee" ? userId : undefined
  );

  const page = mode === "employee" ? employee.page : company.page;

  function refresh() {
    setEditor(null);
    employee.refresh();
    company.refresh();
  }

  if (!enabled) return null;

  const management = (
    <CompanyManagement
      key={`${mode}:${userId}:${companyId}`}
      mode={mode}
      companyId={companyId || undefined}
      role={available.find(c => c.id === companyId)?.role}
      onChanged={refresh}
    />
  );

  return (
    <section className="space-y-4">
      {management}
      <ClaimRequestStatus
        loading={employee.companies.loading}
        error={employee.companies.error}
        onRetry={employee.companies.refresh}
      />

      {available.length > 0 && (
        <label className="block text-sm">
          {t.company}
          <select
            className="mt-1 min-h-11 w-full rounded-xl border bg-white p-3"
            value={companyId}
            onChange={e => {
              setEditor(null);
              setSelected(e.target.value);
            }}
          >
            {available.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
      )}

      {!employee.companies.loading &&
        !employee.companies.error &&
        available.length === 0 && <p>{t.noCompany}</p>}

      {mode === "employee" && companyId &&
        STAFF_CLAIM_FEATURES.submissions && !editor && (
          <button type="button"
            className="min-h-11 rounded-xl bg-emerald-700 px-4 text-white"
            onClick={() => setEditor("new")}>
            + {t.create}
          </button>
        )}

      {mode === "employee" && editor && companyId && (
        <ClaimEditor
          key={editor === "new" ? companyId : editor.id}
          companyId={editor === "new" ? companyId : editor.companyId}
          claim={editor === "new" ? undefined : editor}
          onSaved={refresh}
          onCancel={() => setEditor(null)}
        />
      )}

      <ClaimRequestStatus
        loading={source.loading}
        error={source.error}
        onRetry={source.refresh}
      />

      {!source.loading && !source.error && items.length === 0 && (
        <p className="rounded-xl border p-4 text-sm">{t.empty}</p>
      )}

      {!source.loading && !source.error && items.map(claim => (
        <div key={claim.id + ":" + claim.updatedAt}
          className="space-y-2 rounded-2xl border bg-white p-3">
          {claim.companyName && (
            <p className="text-sm font-medium">{claim.companyName}</p>
          )}

          {mode === "company" && (
            <p className="break-all text-xs text-slate-500">
              {t.employee}: {claim.employeeId}
            </p>
          )}

          <StaffClaimCard claim={claim} language={language} />

          {!source.loading && !source.error && (
            <ClaimReceiptManager
              companyId={claim.companyId}
              claimId={claim.id}
              expectedUpdatedAt={claim.updatedAt}
              employeeId={claim.employeeId}
              userId={userId}
              approvalStatus={claim.approvalStatus}
              onChanged={refresh}
            />
          )}

          {claim.decisionReason && (
            <p className="whitespace-pre-wrap break-words text-sm">
              {t.reason}: {claim.decisionReason}
            </p>
          )}

          {mode === "company" && (
            <CompanyReviewActions
              claim={claim}
              userId={userId}
              role={available.find(c => c.id === claim.companyId)?.role ?? "employee"}
              onChanged={refresh}
            />
          )}

          {mode === "company" && (
            <CompanyPaymentActions
              key={JSON.stringify([userId, claim.companyId, claim.id, claim.updatedAt])}
              claim={claim}
              userId={userId}
              role={available.find(c => c.id === claim.companyId)?.role ?? "employee"}
              onChanged={refresh}
            />
          )}

          {mode === "employee" && !editor && (
            <EmployeeClaimActions
              claim={claim}
              onEdit={() => setEditor(claim)}
              onChanged={refresh}
            />
          )}
        </div>
      ))}

      <ClaimPagination
        page={page}
        loading={source.loading}
        hasNext={items.length === 20}
        onPrevious={mode === "employee"
          ? employee.previousPage : company.previousPage}
        onNext={mode === "employee"
          ? employee.nextPage : company.nextPage}
      />

      <button type="button" onClick={refresh}
        className="min-h-11 rounded-xl border px-4 text-sm">
        {t.refresh}
      </button>
    </section>
  );
}

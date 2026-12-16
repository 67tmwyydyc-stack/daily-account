"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/lib/language";
import { STAFF_CLAIM_FEATURES } from "@/lib/staff-claims/config";
import { companyManagementText } from "@/lib/staff-claims/company-management-text";
import {
  createClaimCompany,
  createClaimInvitation,
  acceptClaimInvitation,
} from "@/lib/staff-claims/company-actions";

type Props = {
  mode: "employee" | "company";
  companyId?: string;
  role?: "owner" | "approver" | "employee";
  onChanged: () => void;
};

export default function CompanyManagement({
  mode,
  companyId,
  role,
  onChanged,
}: Props) {
  const { language } = useLanguage();
  const t = companyManagementText[language];

  const [name, setName] = useState("");
  const [token, setToken] = useState("");
  const [issuedToken, setIssuedToken] = useState("");
  const [inviteRole, setInviteRole] =
    useState<"employee" | "approver">("employee");

  const [pending, setPending] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [copied, setCopied] = useState(false);

  const locked = useRef(false);
  const requestId = useRef("");

  async function run(action: () => Promise<void>) {
    if (locked.current || uncertain) return;

    locked.current = true;
    setPending(true);

    try {
      await action();
    } catch {
      setUncertain(true);
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  const field =
    "min-h-11 w-full rounded-xl border bg-white p-3";

  const button =
    "min-h-11 rounded-xl bg-emerald-700 px-4 text-white disabled:opacity-40";

  return (
    <section className="space-y-4 rounded-2xl border bg-white p-4">
      {mode === "company" &&
        STAFF_CLAIM_FEATURES.companyCreation && (
          <form
            className="space-y-2"
            onSubmit={event => {
              event.preventDefault();

              void run(async () => {
                if (!requestId.current) {
                  requestId.current = crypto.randomUUID();
                }

                await createClaimCompany(
                  requestId.current,
                  name
                );

                requestId.current = "";
                setName("");
                onChanged();
              });
            }}
          >
            <label className="block text-sm font-medium">
              {t.name}
              <input
                className={field}
                value={name}
                maxLength={100}
                required
                disabled={pending || uncertain}
                onChange={event => setName(event.target.value)}
              />
            </label>

            <button
              className={button}
              disabled={pending || uncertain || !name.trim()}
            >
              {pending ? t.pending : t.create}
            </button>
          </form>
        )}

      {mode === "company" &&
        role === "owner" &&
        companyId &&
        STAFF_CLAIM_FEATURES.invitations && (
          <div className="space-y-2 border-t pt-3">
            <select
              className={field}
              value={inviteRole}
              disabled={pending || uncertain || !!issuedToken}
              onChange={event =>
                setInviteRole(
                  event.target.value as "employee" | "approver"
                )
              }
            >
              <option value="employee">{t.employee}</option>
              <option value="approver">{t.approver}</option>
            </select>

            <button
              type="button"
              className={button}
              disabled={pending || uncertain || !!issuedToken}
              onClick={() => {
                void run(async () => {
                  const result = await createClaimInvitation(
                    companyId,
                    inviteRole
                  );

                  setIssuedToken(result.token);
                  setCopied(false);
                });
              }}
            >
              {pending ? t.pending : t.invite}
            </button>

            {issuedToken && (
              <div className="space-y-2 rounded-xl bg-slate-50 p-3">
                <p className="text-xs">{t.expires}</p>

                <input
                  className={field}
                  readOnly
                  value={issuedToken}
                  aria-label={t.token}
                />

                <button
                  type="button"
                  className={button}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        issuedToken
                      );
                      setCopied(true);
                    } catch {
                      setCopied(false);
                    }
                  }}
                >
                  {copied ? t.copied : t.copy}
                </button>

                <button
                  type="button"
                  className="ml-2 min-h-11 rounded-xl border px-4"
                  onClick={() => {
                    setIssuedToken("");
                    setCopied(false);
                  }}
                >
                  {t.close}
                </button>
              </div>
            )}
          </div>
        )}

      {mode === "employee" &&
        STAFF_CLAIM_FEATURES.invitations && (
          <form
            className="space-y-2"
            onSubmit={event => {
              event.preventDefault();

              void run(async () => {
                await acceptClaimInvitation(token);
                setToken("");
                onChanged();
              });
            }}
          >
            <label className="block text-sm">
              {t.token}
              <input
                className={field}
                value={token}
                maxLength={64}
                autoComplete="off"
                spellCheck={false}
                disabled={pending || uncertain}
                onChange={event => setToken(event.target.value)}
              />
            </label>

            <button
              className={button}
              disabled={
                pending ||
                uncertain ||
                !/^[a-f0-9]{64}$/.test(token.trim())
              }
            >
              {pending ? t.pending : t.accept}
            </button>
          </form>
        )}

      {uncertain && (
        <div role="alert" className="space-y-2 text-sm text-red-700">
          <p>{t.uncertain}</p>
          <button
            type="button"
            className="min-h-11 rounded-xl border px-4"
            onClick={() => window.location.reload()}
          >
            {t.refresh}
          </button>
        </div>
      )}
    </section>
  );
}
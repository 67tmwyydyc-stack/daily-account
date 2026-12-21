"use client";

import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/language";

type Role = "manager" | "staff";

type Member = {
  member_id: string;
  user_id: string;
  member_name: string;
  member_role: Role;
  member_status: string;
  created_at: string;
};

type Invitation = {
  invitation_id: string;
  member_role: Role;
  invitation_status: string;
  expires_at: string;
};

const translations = {
  en: {
    title: "Member Management",
    invite: "Invite Member",
    manager: "Manager",
    staff: "Staff",
    generate: "Generate Invitation",
    copy: "Copy Code",
    copied: "Copied",
    expires: "Expires",
    hint: "Single use. Valid for 24 hours.",
    members: "Members",
    invitations: "Invitation History",
    refresh: "Refresh",
    revoke: "Revoke",
    change: "Change Role",
    confirm: "Confirm this operation?",
    empty: "No records.",
    loading: "Processing...",
    error: "Operation failed. Please refresh and try again.",
    active: "Active",
    revoked: "Revoked",
    pending: "Pending",
    accepted: "Accepted",
    expired: "Expired",
    close: "Close",
  },
  zh: {
    title: "成员管理",
    invite: "邀请新成员",
    manager: "管理员",
    staff: "员工",
    generate: "生成邀请码",
    copy: "复制邀请码",
    copied: "已复制",
    expires: "有效期至",
    hint: "仅限使用一次，有效期24小时。",
    members: "现有成员",
    invitations: "邀请码记录",
    refresh: "刷新",
    revoke: "撤销权限",
    change: "更改身份",
    confirm: "确定执行此操作？",
    empty: "暂无记录。",
    loading: "正在处理...",
    error: "操作失败，请刷新后重试。",
    active: "正常",
    revoked: "已撤销",
    pending: "等待加入",
    accepted: "已使用",
    expired: "已过期",
    close: "关闭",
  },
  ms: {
    title: "Pengurusan Ahli",
    invite: "Jemput Ahli",
    manager: "Pengurus",
    staff: "Pekerja",
    generate: "Jana Kod Jemputan",
    copy: "Salin Kod",
    copied: "Disalin",
    expires: "Tamat Tempoh",
    hint: "Sekali guna. Sah selama 24 jam.",
    members: "Ahli",
    invitations: "Sejarah Jemputan",
    refresh: "Muat Semula",
    revoke: "Batalkan",
    change: "Tukar Peranan",
    confirm: "Sahkan tindakan ini?",
    empty: "Tiada rekod.",
    loading: "Sedang diproses...",
    error: "Operasi gagal. Sila muat semula.",
    active: "Aktif",
    revoked: "Dibatalkan",
    pending: "Menunggu",
    accepted: "Diterima",
    expired: "Tamat Tempoh",
    close: "Tutup",
  },
};

export default function BookMembers(props: Parameters<typeof BookView>[0]) {
  return <BookView key={props.bookId} {...props} />;
}

function BookView({
  bookId,
}: {
  bookId: string;
}) {
  const { language } = useLanguage();
  const t = translations[language];

  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<Role>("staff");
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] =
    useState<Invitation[]>([]);

  const [generated, setGenerated] = useState<{
    invitation_code: string;
    expires_at: string;
  } | null>(null);

  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const operation = useRef(false);

  async function rpc(
    name: string,
    args: Record<string, string>
  ) {
    const supabase = createClient();
    const { data, error } = await supabase.rpc(name, args);

    if (error) throw new Error("MEMBER_OPERATION_FAILED");

    return data;
  }

  async function load() {
    const [memberData, invitationData] =
      await Promise.all([
        rpc("list_book_members_v2", {
          p_book_id: bookId,
        }),
        rpc("list_book_invitations", {
          p_book_id: bookId,
        }),
      ]);

    if (
      !Array.isArray(memberData) ||
      !Array.isArray(invitationData)
    ) {
      throw new Error("INVALID_RESPONSE");
    }

    setMembers(memberData as Member[]);
    setInvitations(invitationData as Invitation[]);
  }

  async function run(action: () => Promise<void>) {
    if (operation.current) return;

    operation.current = true;
    setBusy(true);
    setFailed(false);

    try {
      await action();
    } catch {
      setFailed(true);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  function showMembers() {
    setOpen(true);
    void run(load);
  }

  function close() {
    if (operation.current) return;

    setOpen(false);
    setGenerated(null);
    setCopied(false);
    setMembers([]);
    setInvitations([]);
    setFailed(false);
  }

  function generate() {
    void run(async () => {
      setGenerated(null);
      setCopied(false);

      const data = await rpc(
        "create_book_invitation",
        {
          p_book_id: bookId,
          p_role: role,
        }
      );

      const result = Array.isArray(data)
        ? data[0]
        : null;

      if (
        !result ||
        typeof result.invitation_code !== "string" ||
        !/^[0-9a-f]{32}$/i.test(result.invitation_code)
      ) {
        throw new Error("INVALID_INVITATION");
      }

      setGenerated({
        invitation_code: result.invitation_code,
        expires_at: result.expires_at,
      });

      await load();
    });
  }

  function mutate(
    name: string,
    args: Record<string, string>
  ) {
    if (operation.current) return;
    if (!window.confirm(t.confirm)) return;

    void run(async () => {
      const result = await rpc(name, args);

      if (result !== true) {
        throw new Error("OPERATION_NOT_CONFIRMED");
      }

      setGenerated(null);
      setCopied(false);

      await load();
    });
  }

  function statusLabel(status: string) {
    const labels: Record<string, string> = {
      active: t.active,
      revoked: t.revoked,
      pending: t.pending,
      accepted: t.accepted,
      expired: t.expired,
    };

    return labels[status] ?? status;
  }

  function formatDate(value: string) {
    return new Intl.DateTimeFormat(
      language === "zh"
        ? "zh-MY"
        : language === "ms"
          ? "ms-MY"
          : "en-MY",
      {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kuala_Lumpur",
      }
    ).format(new Date(value));
  }

  const button =
    "rounded-xl border border-[#DDE5DB] px-4 py-2 text-sm font-semibold disabled:opacity-40";

  const primary =
    "rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white disabled:opacity-40";

  return (
    <section className="mt-6 rounded-2xl border border-[#DDE5DB] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{t.title}</h2>

        <button
          type="button"
          disabled={busy}
          className={button}
          onClick={() => open ? close() : showMembers()}
        >
          {open ? t.close : t.title}
        </button>
      </div>

      {open && (
        <div className="mt-5 space-y-6">
          {failed && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {t.error}
            </p>
          )}

          {busy && (
            <p role="status" className="text-sm">
              {t.loading}
            </p>
          )}

          <fieldset
            disabled={busy}
            className="space-y-3 rounded-xl bg-[#F7F8F3] p-4"
          >
            <h3 className="font-bold">{t.invite}</h3>

            <select
              aria-label={t.invite}
              value={role}
              onChange={(event) =>
                setRole(event.target.value as Role)
              }
              className="h-12 w-full rounded-xl border border-[#DDE5DB] bg-white px-3"
            >
              <option value="staff">{t.staff}</option>
              <option value="manager">{t.manager}</option>
            </select>

            <button
              type="button"
              className={`${primary} w-full`}
              onClick={generate}
            >
              {t.generate}
            </button>

            <p className="text-xs text-[#68786F]">
              {t.hint}
            </p>

            {generated && (
              <div className="space-y-3 rounded-xl border border-[#DDE5DB] bg-white p-4">
                <input
                  aria-label={t.copy}
                  readOnly
                  value={generated.invitation_code}
                  className="w-full rounded-lg border p-3 font-mono text-sm"
                />

                <p className="text-xs">
                  {t.expires}: {formatDate(generated.expires_at)}
                </p>

                <button
                  type="button"
                  className={button}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        generated.invitation_code
                      );
                      setCopied(true);
                    } catch {
                      setFailed(true);
                    }
                  }}
                >
                  {copied ? t.copied : t.copy}
                </button>
              </div>
            )}
          </fieldset>

          <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F7F8F3] p-3">
            <div className="text-center">
              <p className="text-xs text-[#68786F]">Owner</p>
              <p className="mt-1 text-xl font-bold">1</p>
            </div>

            <div className="text-center">
              <p className="text-xs text-[#68786F]">
                {t.manager}
              </p>
              <p className="mt-1 text-xl font-bold">
                {members.filter(
                  (member) =>
                    member.member_status === "active" &&
                    member.member_role === "manager"
                ).length}
              </p>
            </div>

            <div className="text-center">
              <p className="text-xs text-[#68786F]">
                {t.staff}
              </p>
              <p className="mt-1 text-xl font-bold">
                {members.filter(
                  (member) =>
                    member.member_status === "active" &&
                    member.member_role === "staff"
                ).length}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h3 className="font-bold">{t.members}</h3>

            <button
              type="button"
              disabled={busy}
              className={button}
              onClick={() => void run(load)}
            >
              {t.refresh}
            </button>
          </div>

          {members.length === 0 && !busy && (
            <p className="text-sm">{t.empty}</p>
          )}

          {members.map((member) => (
            <article
              key={member.member_id}
              className="space-y-3 rounded-xl border border-[#DDE5DB] p-4"
            >
              <div className="space-y-1">
                <p className="break-words text-base font-bold">
                  {member.member_name?.trim() ||
                    `ID: ${member.user_id.slice(0, 8)}`}
                </p>

                <p className="text-xs text-[#68786F]">
                  {language === "zh"
                    ? "首次加入"
                    : language === "ms"
                      ? "Mula Menyertai"
                      : "First Joined"}
                  {": "}
                  {formatDate(member.created_at)}
                </p>

                <p className="font-mono text-xs text-[#68786F]">
                  ID: {member.user_id.slice(0, 8)}
                </p>
              </div>

              <p className="text-sm font-semibold">
                {t[member.member_role]} / {statusLabel(member.member_status)}
              </p>

              {member.member_status === "active" && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    className={button}
                    onClick={() =>
                      mutate("update_book_member_role", {
                        p_member_id: member.member_id,
                        p_role: member.member_role === "staff"
                          ? "manager"
                          : "staff",
                      })
                    }
                  >
                    {t.change}: {member.member_role === "staff"
                      ? t.manager
                      : t.staff}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    className={`${button} text-red-600`}
                    onClick={() =>
                      mutate("revoke_book_member", {
                        p_member_id: member.member_id,
                      })
                    }
                  >
                    {t.revoke}
                  </button>
                </div>
              )}
            </article>
          ))}

          <h3 className="font-bold">{t.invitations}</h3>

          {invitations.length === 0 && !busy && (
            <p className="text-sm">{t.empty}</p>
          )}

          {invitations.map((invitation) => (
            <article
              key={invitation.invitation_id}
              className="space-y-2 rounded-xl border border-[#DDE5DB] p-4"
            >
              <p className="text-sm font-semibold">
                {t[invitation.member_role]} / {statusLabel(invitation.invitation_status)}
              </p>

              <p className="text-xs text-[#68786F]">
                {t.expires}: {formatDate(invitation.expires_at)}
              </p>

              {invitation.invitation_status === "pending" && (
                <button
                  type="button"
                  disabled={busy}
                  className={`${button} text-red-600`}
                  onClick={() =>
                    mutate("revoke_book_invitation", {
                      p_invitation_id: invitation.invitation_id,
                    })
                  }
                >
                  {t.revoke}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
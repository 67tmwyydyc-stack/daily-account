import type {
  PlatformSecurityHealth,
} from "@/lib/platform-admin/security-health";

import {
  securityHealthTranslations,
} from "@/lib/platform-admin/security-health-translations";

type Props = {
  health: PlatformSecurityHealth;
  language: keyof typeof securityHealthTranslations;
};

export default function PlatformSecurityHealthPanel({
  health,
  language,
}: Props) {
  const t = securityHealthTranslations[language];

  const rows = [
    [t.tables, health.checkedTables],
    [t.buckets, health.checkedBuckets],
    [t.missingTables, health.missingTables],
    [t.rlsViolations, health.rlsViolations],
    [t.anonGrants, health.anonGrantViolations],
    [t.authGrants, health.authenticatedGrantViolations],
    [t.missingBuckets, health.missingBuckets],
    [t.publicBuckets, health.publicBuckets],
  ];

  return (
    <section className="space-y-4 rounded-2xl border p-5">
      <h2 className="text-xl font-bold">
        {t.title}
      </h2>

      <strong className={
        health.passed
          ? "text-emerald-700"
          : "text-red-700"
      }>
        {health.passed ? t.passed : t.failed}
      </strong>

      {rows.map(([label,value]) => (
        <div
          key={label}
          className="flex justify-between gap-2 border-b pb-2 text-sm"
        >
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}

      <div className="flex justify-between text-sm">
        <span>{t.storageRls}</span>
        <strong>
          {health.storageRlsEnabled
            ? t.enabled
            : t.disabled}
        </strong>
      </div>

      <p className="text-xs text-gray-500">
        {t.disclaimer}
      </p>
    </section>
  );
}

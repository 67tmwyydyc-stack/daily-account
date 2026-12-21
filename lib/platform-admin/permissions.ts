import type {
  PlatformAdminRole,
} from "./config";

export type PlatformAdminPermission =
  | "view_security"
  | "manage_billing"
  | "view_aggregates"
  | "manage_internal_entitlements";

const permissions: Record<
  PlatformAdminRole,
  readonly PlatformAdminPermission[]
> = {
  platform_owner: [
    "view_security",
    "manage_billing",
    "view_aggregates",
    "manage_internal_entitlements",
  ],
  security_admin: [
    "view_security",
  ],
  billing_admin: [
    "manage_billing",
  ],
  analytics_viewer: [
    "view_aggregates",
  ],
};

export function hasPlatformAdminPermission(
  role: PlatformAdminRole,
  permission: PlatformAdminPermission
): boolean {
  if (
    typeof role !== "string" ||
    !Object.prototype.hasOwnProperty.call(
      permissions, role
    )
  ) {
    return false;
  }

  return permissions[role].includes(permission);
}

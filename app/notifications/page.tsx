import { connection } from "next/server";
import { redirect, notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { NOTIFICATION_FEATURES } from "@/lib/notifications/features";

import NotificationCenter from "@/components/notifications/notification-center";

export default async function NotificationsPage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  if (!NOTIFICATION_FEATURES.notificationCenter) {
    notFound();
  }

  return (
    <NotificationCenter
      key={user.id}
      userId={user.id}
    />
  );
}

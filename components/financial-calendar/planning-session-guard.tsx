"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { createClient } from "@/lib/supabase/client";

export default function PlanningSessionGuard({
  userId,
  children,
}: {
  userId: string;
  children: ReactNode;
}) {
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    let disposed = false;
    let generation = 0;

    async function verify() {
      const request = ++generation;

      if (
        !navigator.onLine ||
        document.visibilityState !== "visible"
      ) {
        setAuthorized(false);
        return;
      }

      try {
        const { data, error } =
          await supabase.auth.getUser();

        if (
          !disposed &&
          request === generation
        ) {
          setAuthorized(
            !error && data.user?.id === userId
          );
        }
      } catch {
        if (
          !disposed &&
          request === generation
        ) {
          setAuthorized(false);
        }
      }
    }

    function recheck() {
      setAuthorized(false);
      void verify();
    }

    const { data: subscription } =
      supabase.auth.onAuthStateChange(
        (event, session) => {
          if (
            event === "SIGNED_OUT" ||
            !session ||
            session.user.id !== userId
          ) {
            generation++;
            setAuthorized(false);
          }
        }
      );

    void verify();

    const timer = window.setInterval(verify, 30000);

    window.addEventListener("online", recheck);
    window.addEventListener("offline", recheck);
    document.addEventListener(
      "visibilitychange",
      recheck
    );

    return () => {
      disposed = true;
      generation++;

      window.clearInterval(timer);

      subscription.subscription.unsubscribe();

      window.removeEventListener("online", recheck);
      window.removeEventListener("offline", recheck);
      document.removeEventListener(
        "visibilitychange",
        recheck
      );
    };
  }, [userId]);

  if (!authorized) return null;

  return <>{children}</>;
}

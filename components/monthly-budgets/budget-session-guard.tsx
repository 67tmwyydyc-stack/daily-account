"use client";

import type { ReactNode } from "react";

import PlanningSessionGuard from "@/components/financial-calendar/planning-session-guard";

export default function BudgetSessionGuard({
  userId,
  children,
}: {
  userId: string;
  children: ReactNode;
}) {
  return (
    <PlanningSessionGuard key={userId} userId={userId}>
      {children}
    </PlanningSessionGuard>
  );
}

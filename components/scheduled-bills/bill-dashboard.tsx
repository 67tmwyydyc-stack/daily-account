"use client";

import { useRouter } from "next/navigation";

import { useLanguage } from "@/lib/language";

import BillTools from "./bill-tools";
import UpcomingBills from "./upcoming-bills";

export default function BillDashboard({
  bookId,
}: {
  bookId: string;
}) {
  const router = useRouter();
  const { language } = useLanguage();

  const base = `/account-books/${bookId}/scheduled-bills`;

  return (
    <div className="min-w-0 space-y-5">
      <BillTools bookId={bookId} />

      <UpcomingBills
        bookId={bookId}
        language={language}
        onSelect={(bill) => {
          router.push(
            `${base}?type=${bill.bill_type}&bill=${encodeURIComponent(bill.id)}`
          );
        }}
        onViewAll={() => {
          router.push(base);
        }}
      />
    </div>
  );
}
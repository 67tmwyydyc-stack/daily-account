import {
  Wallet,
  Utensils,
  House,
  Store,
  Building2,
  ShoppingCart,
  Car,
  Coffee,
  PiggyBank,
  BriefcaseBusiness,
  HeartPulse,
  GraduationCap,
  Plane,
  Gift,
  Smartphone,
  Package,
  type LucideIcon,
} from "lucide-react";

import {
  BOOK_COLORS,
  DEFAULT_BOOK,
  type BookIcon as BookIconName,
  type BookColor,
} from "@/lib/account-books/config";

const ICON_MAP: Record<BookIconName, LucideIcon> = {
  wallet: Wallet,
  utensils: Utensils,
  house: House,
  store: Store,
  "building-2": Building2,
  "shopping-cart": ShoppingCart,
  car: Car,
  coffee: Coffee,
  "piggy-bank": PiggyBank,
  "briefcase-business": BriefcaseBusiness,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  plane: Plane,
  gift: Gift,
  smartphone: Smartphone,
  package: Package,
};

interface BookIconProps {
  icon: BookIconName;
  color?: BookColor;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-9 w-9 rounded-lg",
  md: "h-12 w-12 rounded-xl",
  lg: "h-16 w-16 rounded-2xl",
  xl: "h-20 w-20 rounded-2xl",
};

const ICON_SIZES = {
  sm: 18,
  md: 24,
  lg: 30,
  xl: 38,
};

export default function BookIcon({
  icon,
  color = DEFAULT_BOOK.color,
  size = "md",
  className = "",
}: BookIconProps) {
  const Icon = ICON_MAP[icon] ?? Wallet;

  const safeColor = BOOK_COLORS.includes(color)
    ? color
    : DEFAULT_BOOK.color;

  return (
    <div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center text-white ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: safeColor }}
    >
      <Icon
        size={ICON_SIZES[size]}
        strokeWidth={1.8}
      />
    </div>
  );
}
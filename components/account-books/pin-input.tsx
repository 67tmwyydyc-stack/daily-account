"use client";

import { useId } from "react";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export default function PinInput({
  label,
  value,
  onChange,
  disabled = false,
}: Props) {
  const id = useId();

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium"
      >
        {label}
      </label>

      <input
        id={id}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        pattern="[0-9]{4}"
        required
        disabled={disabled}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
              .replace(/[^0-9]/g, "")
              .slice(0, 4)
          )
        }
        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-center text-2xl tracking-[0.6em] text-gray-900 outline-none focus:border-[#174D3B] disabled:opacity-50"
      />
    </div>
  );
}
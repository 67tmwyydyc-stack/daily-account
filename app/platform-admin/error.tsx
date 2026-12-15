"use client";

export default function PlatformAdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <h1 className="text-xl font-bold">
        Administration unavailable
      </h1>

      <p className="text-sm text-gray-600">
        The administration service could not be loaded.
      </p>

      <button
        type="button"
        onClick={reset}
        className="rounded-xl bg-emerald-700 px-5 py-3 text-white"
      >
        Try again
      </button>
    </main>
  );
}

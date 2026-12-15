export default function PlatformAdminLoading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto max-w-7xl space-y-5 p-6"
    >
      <div className="h-8 w-64 animate-pulse rounded-lg bg-gray-200" />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map(index => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl bg-gray-100"
          />
        ))}
      </div>

      <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />
    </main>
  );
}

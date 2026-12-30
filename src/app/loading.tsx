export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 px-6 py-16 animate-pulse">
      <div className="h-8 w-1/3 rounded bg-muted" />
      <div className="h-4 w-2/3 rounded bg-muted" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="h-44 rounded-xl bg-muted" />
        <div className="h-44 rounded-xl bg-muted" />
      </div>
    </div>
  );
}

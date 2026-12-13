/** Shown at once while the server loads the library. */
export default function Loading() {
  return (
    <div aria-label="Loading bookmarks" role="status">
      <div className="h-14" />
      <div className="mx-auto w-full max-w-3xl animate-pulse px-4 pt-6">
        <div className="h-8 rounded-lg bg-muted" />
        <div className="mt-4 grid gap-2">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="h-11 rounded-xl bg-muted/60" />
          ))}
        </div>
      </div>
    </div>
  );
}

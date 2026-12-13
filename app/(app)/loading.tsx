/** Shown at once while the server loads the library. */
export default function Loading() {
  return (
    <div aria-label="Loading bookmarks" role="status">
      <div className="h-14" />
      <div className="mx-auto w-full max-w-2xl animate-pulse px-4 pt-6">
        <div className="h-8 rounded-lg bg-muted" />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="aspect-[4/3] rounded-xl bg-muted/60" />
          ))}
        </div>
      </div>
    </div>
  );
}

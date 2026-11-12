const PLACEHOLDER_HEIGHTS = [
  38, 52, 44, 61, 57, 70, 48, 66, 74, 59, 81, 69, 77, 63, 88, 72, 84, 79, 91, 68, 86, 95, 83, 90,
  97, 40,
];

export function ReportSkeleton() {
  return (
    <div aria-busy="true" aria-label="Counting pull requests" className="flex flex-col gap-6">
      <div className="h-[60px]" />
      <div className="rounded-lg border border-ink bg-card shadow-[4px_4px_0_0_var(--color-ink)]">
        <div className="border-b border-ink px-5 py-4 sm:px-8">
          <p className="caption">Shipper</p>
          <div className="mt-2 h-10 w-64 max-w-full animate-pulse rounded bg-grid" />
        </div>
        <div className="flex h-[400px] items-end gap-[1.5%] px-8 pt-10 pb-16 sm:px-20">
          {PLACEHOLDER_HEIGHTS.map((height, index) => (
            <div
              key={index}
              className="flex-1 animate-pulse rounded-t-[4px] bg-grid"
              style={{ height: `${height}%`, animationDelay: `${index * 40}ms` }}
            />
          ))}
        </div>
        <p className="border-t border-rule px-5 py-3.5 caption tracking-normal normal-case sm:px-8">
          Counting pull requests on GitHub…
        </p>
      </div>
    </div>
  );
}

import { SkeletonSteps } from "./skeleton-steps";

const PLACEHOLDER_HEIGHTS = [
  38, 52, 44, 61, 57, 70, 48, 66, 74, 59, 81, 69, 77, 63, 88, 72, 84, 79, 91, 68, 86, 95, 83, 90,
  97, 40,
];

export function ReportSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <div className="h-8" />
      <div className="rounded-md border border-rule bg-card">
        <div className="flex items-center gap-3 px-5 pt-5 sm:px-6">
          <div className="size-10 rounded-md bg-grid motion-safe:animate-pulse" />
          <div className="h-7 w-48 max-w-full rounded bg-grid motion-safe:animate-pulse" />
        </div>
        <div className="relative">
          <div
            aria-hidden
            className="flex h-[428px] items-end gap-[1.5%] px-8 pt-12 pb-16 sm:px-20"
          >
            {PLACEHOLDER_HEIGHTS.map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-[4px] bg-grid motion-safe:animate-pulse"
                style={{ height: `${height}%`, animationDelay: `${index * 40}ms` }}
              />
            ))}
          </div>
          <div className="absolute inset-0 grid place-items-center px-5">
            <SkeletonSteps />
          </div>
        </div>
      </div>
    </div>
  );
}

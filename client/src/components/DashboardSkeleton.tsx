export function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Loading weather dashboard">
      <div className="h-56 rounded-3xl bg-slate-200/90 dark:bg-slate-800/80" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-72 rounded-2xl bg-slate-200/80 lg:col-span-2 dark:bg-slate-800/70" />
        <div className="h-72 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70" />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70"
          />
        ))}
      </div>

      <div className="h-64 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70" />
    </div>
  );
}

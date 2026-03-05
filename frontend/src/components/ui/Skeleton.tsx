'use client';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-lg bg-bg-tertiary ${className}`} />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-bg-secondary border border-border rounded-lg p-5 space-y-4">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-32 w-full" />
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

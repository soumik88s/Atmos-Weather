import React from 'react';

export function LoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading live weather">
      {/* Hero Skeleton */}
      <div className="glass-panel rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-4">
            <div className="skeleton-block h-4 w-44 rounded-lg" />
            <div className="skeleton-block h-10 w-60 rounded-xl" />
            <div className="skeleton-block h-20 w-40 rounded-2xl" />
            <div className="skeleton-block h-4 w-56 rounded-lg" />
          </div>
          <div className="skeleton-block h-24 w-48 rounded-2xl" />
        </div>
      </div>

      {/* Hourly Skeleton */}
      <div className="glass-panel rounded-[24px] p-5 sm:p-6">
        <div className="skeleton-block mb-4 h-5 w-36 rounded-lg" />
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton-block h-24 rounded-2xl" />
          ))}
        </div>
      </div>

      {/* Split Details & Daily Skeleton */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-[24px] p-5 sm:p-6 lg:col-span-5">
          <div className="skeleton-block mb-4 h-5 w-32 rounded-lg" />
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="skeleton-block h-10 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="glass-panel rounded-[24px] p-5 sm:p-6 lg:col-span-7">
          <div className="skeleton-block mb-4 h-5 w-36 rounded-lg" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="skeleton-block h-24 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
